import {
  DOWN_ARROW,
  END,
  ENTER,
  HOME,
  LEFT_ARROW,
  PAGE_DOWN,
  PAGE_UP,
  RIGHT_ARROW,
  UP_ARROW,
  SPACE,
} from '@angular/cdk/keycodes';
import {
  AfterContentInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  effect,
  input,
  linkedSignal,
  output,
  untracked,
  ViewEncapsulation,
  ViewChild,
  inject,
} from '@angular/core';
import { Directionality } from '@angular/cdk/bidi';
import {
  OuiCalendarBody,
  OuiCalendarCell,
  OuiCalendarCellCssClasses,
} from './calendar-body';
import { createMissingDateImplError } from './datepicker-errors';
import { OuiDateFormats, OUI_DATE_FORMATS } from './date-formats';
import { DateAdapter } from './date-adapter';
import {
  OuiCalendarDateRange,
  OuiCalendarSelection,
  isOuiCalendarDateRange,
} from './calendar-selection';

const DAYS_PER_WEEK = 7;

/**
 * An internal component used to display a single month in the datepicker.
 */
@Component({
  selector: 'oui-month-view',
  templateUrl: 'month-view.html',
  exportAs: 'ouiMonthView',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class OuiMonthView<D> implements AfterContentInit {
  private _changeDetectorRef = inject(ChangeDetectorRef);
  private _dateFormats = inject<OuiDateFormats>(OUI_DATE_FORMATS, {
    optional: true,
  })!;
  _dateAdapter = inject<DateAdapter<D>>(DateAdapter, { optional: true })!;
  private _dir = inject(Directionality, { optional: true });

  /** The first day of the week, indexed from 0 (Sunday) to 6 (Saturday). */
  readonly firstDayOfWeek = input<number | undefined>();

  /** Whether to show dates from the previous and next months. */
  readonly showAdjacentMonths = input(false);

  /** Whether to highlight the selected day or its full week. */
  readonly selectionMode = input<'day' | 'week'>('day');

  /**
   * The date to display in this month view (everything other than the month and year is ignored).
   */
  readonly activeDateInput = input<D>(undefined as D, { alias: 'activeDate' });
  readonly activeDate = linkedSignal(this.activeDateInput);

  /** The selected date, or the selected week in week mode. */
  readonly selectedInput = input<OuiCalendarSelection<D> | null>(null, {
    alias: 'selected',
  });
  readonly selected = linkedSignal(this.selectedInput);

  /** The minimum selectable date. */
  readonly minDate = input<D | null, D | null>(null, {
    transform: (value: D | null) =>
      this._getValidDateOrNull(this._dateAdapter.deserialize(value)),
  });

  /** The maximum selectable date. */
  readonly maxDate = input<D | null, D | null>(null, {
    transform: (value: D | null) =>
      this._getValidDateOrNull(this._dateAdapter.deserialize(value)),
  });

  /** Function used to filter which dates are selectable. */
  readonly dateFilter = input<(date: D) => boolean>();

  /** Function that can be used to add custom CSS classes to dates. */
  readonly dateClass = input<(date: D) => OuiCalendarCellCssClasses>();

  /** Emits a date in day mode or a start/end range in week mode. */
  readonly selectedChange = output<OuiCalendarSelection<D> | null>();

  /** Emits when any date is selected. */
  readonly _userSelection = output<void>();

  /** Emits when any date is activated. */
  readonly activeDateChange = output<D>();

  /** The body of calendar table */
  @ViewChild(OuiCalendarBody)
  _ouiCalendarBody: OuiCalendarBody;

  /** The label for this month (e.g. "January 2017"). */
  _monthLabel: string;

  /** Grid of calendar cells representing the dates of the month. */
  _weeks: OuiCalendarCell[][];

  /** The number of blank cells in the first row before the 1st of the month. */
  _firstWeekOffset: number;

  /**
   * The date of the month that the currently selected Date falls on.
   * Null if the currently selected Date is in another month.
   */
  _selectedDate: number | null;

  /** The date of the month that today falls on. Null if today is in another month. */
  _todayDate: number | null;

  /** The names of the weekdays. */
  get _weekdays(): { long: string; narrow: string }[] {
    const narrowWeekdays = this._dateAdapter.getDayOfWeekNames('narrow');
    const longWeekdays = this._dateAdapter.getDayOfWeekNames('long');
    const weekdays = longWeekdays.map((long, i) => ({
      long,
      narrow: narrowWeekdays[i],
    }));

    const firstDayOfWeek =
      this.firstDayOfWeek() ?? this._dateAdapter.getFirstDayOfWeek();

    return weekdays
      .slice(firstDayOfWeek)
      .concat(weekdays.slice(0, firstDayOfWeek));
  }

  constructor() {
    if (!this._dateAdapter) {
      throw createMissingDateImplError('DateAdapter');
    }
    if (!this._dateFormats) {
      throw createMissingDateImplError('OUI_DATE_FORMATS');
    }

    this.activeDate.set(this._dateAdapter.today());

    effect(() => {
      this.activeDateInput();
      this.firstDayOfWeek();
      this.showAdjacentMonths();
      this.selectionMode();
      this.selectedInput();
      untracked(() => this._init());
    });
  }

  ngAfterContentInit() {
    this._init();
  }

  /** Handles when a new date is selected. */
  _dateSelected(date: number) {
    const selectedDate = this._dateAdapter.createDate(
      this._dateAdapter.getYear(this.activeDate()),
      this._dateAdapter.getMonth(this.activeDate()),
      date
    );
    const selection =
      this.selectionMode() === 'week'
        ? this._getWeekRange(selectedDate)
        : selectedDate;
    const current = this.selected();
    const isSame = isOuiCalendarDateRange(selection)
      ? isOuiCalendarDateRange(current) &&
        this._dateAdapter.sameDate(selection.start, current.start) &&
        this._dateAdapter.sameDate(selection.end, current.end)
      : !isOuiCalendarDateRange(current) &&
        this._dateAdapter.sameDate(selection, current);

    this._selectedDate = date;
    this.selected.set(selection);
    if (!isSame) {
      this.selectedChange.emit(selection);
    }
    this._userSelection.emit();
  }

  private _getWeekRange(date: D): OuiCalendarDateRange<D> {
    const firstDayOfWeek =
      this.firstDayOfWeek() ?? this._dateAdapter.getFirstDayOfWeek();
    const weekStartOffset =
      (this._dateAdapter.getDayOfWeek(date) - firstDayOfWeek + DAYS_PER_WEEK) %
      DAYS_PER_WEEK;

    return {
      start: this._dateAdapter.addCalendarDays(date, -weekStartOffset),
      end: this._dateAdapter.addCalendarDays(
        date,
        DAYS_PER_WEEK - weekStartOffset - 1
      ),
    };
  }

  /** Handles keydown events on the calendar body when calendar is in month view. */
  _handleCalendarBodyKeydown(event: KeyboardEvent): void {
    // TODO(mmalerba): We currently allow keyboard navigation to disabled dates, but just prevent
    // disabled ones from being selected. This may not be ideal, we should look into whether
    // navigation should skip over disabled dates, and if so, how to implement that efficiently.

    const oldActiveDate = this.activeDate();
    const isRtl = this._isRtl();

    switch (event.keyCode) {
      case LEFT_ARROW:
        this.activeDate.set(
          this._dateAdapter.addCalendarDays(this.activeDate(), isRtl ? 1 : -1)
        );
        break;
      case RIGHT_ARROW:
        this.activeDate.set(
          this._dateAdapter.addCalendarDays(this.activeDate(), isRtl ? -1 : 1)
        );
        break;
      case UP_ARROW:
        this.activeDate.set(
          this._dateAdapter.addCalendarDays(this.activeDate(), -7)
        );
        break;
      case DOWN_ARROW:
        this.activeDate.set(
          this._dateAdapter.addCalendarDays(this.activeDate(), 7)
        );
        break;
      case HOME:
        this.activeDate.set(
          this._dateAdapter.addCalendarDays(
            this.activeDate(),
            1 - this._dateAdapter.getDate(this.activeDate())
          )
        );
        break;
      case END:
        this.activeDate.set(
          this._dateAdapter.addCalendarDays(
            this.activeDate(),
            this._dateAdapter.getNumDaysInMonth(this.activeDate()) -
              this._dateAdapter.getDate(this.activeDate())
          )
        );
        break;
      case PAGE_UP:
        this.activeDate.set(
          event.altKey
            ? this._dateAdapter.addCalendarYears(this.activeDate(), -1)
            : this._dateAdapter.addCalendarMonths(this.activeDate(), -1)
        );
        break;
      case PAGE_DOWN:
        this.activeDate.set(
          event.altKey
            ? this._dateAdapter.addCalendarYears(this.activeDate(), 1)
            : this._dateAdapter.addCalendarMonths(this.activeDate(), 1)
        );
        break;
      case ENTER:
      case SPACE:
        if (!this.dateFilter() || this.dateFilter()(this.activeDate())) {
          this._dateSelected(this._dateAdapter.getDate(this.activeDate()));
          this._userSelection.emit();
          // Prevent unexpected default actions such as form submission.
          event.preventDefault();
        }
        return;
      default:
        // Don't prevent default or focus active cell on keys that we don't explicitly handle.
        return;
    }

    if (this._dateAdapter.compareDate(oldActiveDate, this.activeDate())) {
      this.activeDateChange.emit(this.activeDate());
    }

    this._focusActiveCell();
    // Prevent unexpected default actions such as form submission.
    event.preventDefault();
  }

  /** Initializes this month view. */
  _init() {
    this._selectedDate = this._getSelectedDateInCurrentMonth();
    this._todayDate = this._getDateInCurrentMonth(this._dateAdapter.today());
    this._monthLabel =
      this._dateAdapter.getMonthNames('short')[
        this._dateAdapter.getMonth(this.activeDate())
      ];

    const firstOfMonth = this._dateAdapter.createDate(
      this._dateAdapter.getYear(this.activeDate()),
      this._dateAdapter.getMonth(this.activeDate()),
      1
    );
    this._firstWeekOffset =
      (DAYS_PER_WEEK +
        this._dateAdapter.getDayOfWeek(firstOfMonth) -
        (this.firstDayOfWeek() ?? this._dateAdapter.getFirstDayOfWeek())) %
      DAYS_PER_WEEK;

    this._createWeekCells();
    this._changeDetectorRef.markForCheck();
  }

  /** Focuses the active cell after the microtask queue is empty. */
  _focusActiveCell() {
    this._ouiCalendarBody._focusActiveCell();
  }

  /** Creates OuiCalendarCells for the dates in this month. */
  private _createWeekCells() {
    const daysInMonth = this._dateAdapter.getNumDaysInMonth(this.activeDate());
    const dateNames = this._dateAdapter.getDateNames();
    const monthStart = this._dateAdapter.createDate(
      this._dateAdapter.getYear(this.activeDate()),
      this._dateAdapter.getMonth(this.activeDate()),
      1
    );
    const startDate = this._dateAdapter.addCalendarDays(
      monthStart,
      -this._firstWeekOffset
    );
    const totalCells = this.showAdjacentMonths()
      ? Math.ceil((this._firstWeekOffset + daysInMonth) / DAYS_PER_WEEK) *
        DAYS_PER_WEEK
      : this._firstWeekOffset + daysInMonth;
    this._weeks = [[]];

    for (let i = 0; i < totalCells; i++) {
      if (i > 0 && i % DAYS_PER_WEEK === 0) {
        this._weeks.push([]);
      }

      if (!this.showAdjacentMonths() && i < this._firstWeekOffset) {
        continue;
      }

      const date = this._dateAdapter.addCalendarDays(startDate, i);
      const isOtherMonth =
        this._dateAdapter.getMonth(date) !==
          this._dateAdapter.getMonth(this.activeDate()) ||
        this._dateAdapter.getYear(date) !==
          this._dateAdapter.getYear(this.activeDate());
      const day = this._dateAdapter.getDate(date);
      const enabled = !isOtherMonth && this._shouldEnableDate(date);
      const ariaLabel = this._dateAdapter.format(
        date,
        this._dateFormats.display.dateA11yLabel
      );
      const cellClasses =
        !isOtherMonth && this.dateClass() ? this.dateClass()(date) : undefined;

      this._weeks[this._weeks.length - 1].push(
        new OuiCalendarCell(
          day,
          isOtherMonth ? String(day) : dateNames[day - 1],
          ariaLabel,
          enabled,
          cellClasses,
          isOtherMonth
        )
      );
    }
  }

  /** Date filter for the month */
  private _shouldEnableDate(date: D): boolean {
    return (
      !!date &&
      (!this.dateFilter() || this.dateFilter()(date)) &&
      (!this.minDate() ||
        this._dateAdapter.compareDate(date, this.minDate()!) >= 0) &&
      (!this.maxDate() ||
        this._dateAdapter.compareDate(date, this.maxDate()!) <= 0)
    );
  }

  private _getSelectedDateInCurrentMonth(): number | null {
    const selection = this.selected();
    if (!isOuiCalendarDateRange(selection)) {
      return this._getDateInCurrentMonth(selection);
    }

    const monthStart = this._dateAdapter.createDate(
      this._dateAdapter.getYear(this.activeDate()),
      this._dateAdapter.getMonth(this.activeDate()),
      1
    );
    const date =
      this._dateAdapter.compareDate(selection.start, monthStart) < 0
        ? monthStart
        : selection.start;
    return this._dateAdapter.compareDate(date, selection.end) <= 0
      ? this._getDateInCurrentMonth(date)
      : null;
  }

  /**
   * Gets the date in this month that the given Date falls on.
   * Returns null if the given Date is in another month.
   */
  private _getDateInCurrentMonth(date: D | null): number | null {
    return date && this._hasSameMonthAndYear(date, this.activeDate())
      ? this._dateAdapter.getDate(date)
      : null;
  }

  /** Checks whether the 2 dates are non-null and fall within the same month of the same year. */
  private _hasSameMonthAndYear(d1: D | null, d2: D | null): boolean {
    return !!(
      d1 &&
      d2 &&
      this._dateAdapter.getMonth(d1) === this._dateAdapter.getMonth(d2) &&
      this._dateAdapter.getYear(d1) === this._dateAdapter.getYear(d2)
    );
  }

  private _getValidDateOrNull(obj: any): D | null {
    return this._dateAdapter.isDateInstance(obj) &&
      this._dateAdapter.isValid(obj as any as D)
      ? obj
      : null;
  }
  /**
   * @param obj The object to check.
   * @returns The given object if it is both a date instance and valid, otherwise null.
   */
  /** Determines whether the user has the RTL layout direction. */
  private _isRtl() {
    return this._dir && this._dir.value === 'rtl';
  }
}
