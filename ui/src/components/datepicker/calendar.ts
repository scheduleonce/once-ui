import { ComponentPortal, ComponentType, Portal } from '@angular/cdk/portal';
import {
  AfterContentInit,
  AfterViewChecked,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ErrorHandler,
  input,
  OnChanges,
  OnDestroy,
  output,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
  inject,
} from '@angular/core';
import { Subject, Subscription } from 'rxjs';
import { createMissingDateImplError } from './datepicker-errors';
import { OuiDatepickerIntl } from './datepicker-intl';
import {
  OuiCalendarSelection,
  isOuiCalendarDateRange,
} from './calendar-selection';
import { OuiMonthView } from './month-view';
import { OuiMultiYearView, yearsPerPage } from './multi-year-view';
import { OuiYearView } from './year-view';
import { OuiCalendarCellCssClasses } from './calendar-body';
import { DateAdapter } from './date-adapter';
import { OuiDateFormats, OUI_DATE_FORMATS } from './date-formats';
import { OuiIconRegistry } from '../icon/icon-registery';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS } from '../core/shared/icons';

/**
 * Possible views for the calendar.
 */
export type OuiCalendarView = 'month' | 'year' | 'multi-year';

/**
 * A calendar that is used as part of the datepicker.
 */
@Component({
  selector: 'oui-calendar',
  templateUrl: 'calendar.html',
  styleUrls: ['calendar.scss'],
  host: {
    class: 'oui-calendar',
  },
  exportAs: 'ouiCalendar',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class OuiCalendar<D>
  implements AfterContentInit, AfterViewChecked, OnDestroy, OnChanges
{
  private _dateAdapter = inject<DateAdapter<D>>(DateAdapter, {
    optional: true,
  })!;
  private _dateFormats = inject<OuiDateFormats>(OUI_DATE_FORMATS, {
    optional: true,
  })!;
  private _changeDetectorRef = inject(ChangeDetectorRef);
  private _errorHandler = inject(ErrorHandler);

  /** An input indicating the type of the header component, if set. */
  readonly headerComponent = input<ComponentType<any>>();

  /** A portal containing the header component type for this calendar. */
  _calendarHeaderPortal: Portal<any>;

  private _intlChanges: Subscription;

  /**
   * Used for scheduling that focus should be moved to the active cell on the next tick.
   * We need to schedule it, rather than do it immediately, because we have to wait
   * for Angular to re-evaluate the view children.
   */
  private _moveFocusOnNextTick = false;

  /** A date representing the period (month or year) to start the calendar in. */
  readonly startAt = input<D | null, D | null>(null, {
    transform: (value: D | null) =>
      this._getValidDateOrNull(this._dateAdapter.deserialize(value)),
  });

  /** Whether the calendar should be started in month or year view. */
  readonly startView = input<OuiCalendarView>('month');

  /** The first day of the week, indexed from 0 (Sunday) to 6 (Saturday). */
  readonly firstDayOfWeek = input<number | undefined>();

  /** Whether to show dates from the previous and next months. */
  readonly showAdjacentMonths = input(false);

  /** Whether to highlight the selected day or its full week. */
  readonly selectionMode = input<'day' | 'week'>('day');

  /** The selected date, or the selected week in week mode. */
  readonly selected = input<
    OuiCalendarSelection<D> | null,
    OuiCalendarSelection<D> | null
  >(null, {
    transform: (value: OuiCalendarSelection<D> | null) =>
      this._getValidSelectionOrNull(value),
  });

  /** A representative date for the year and multi-year views. */
  get _selectedDate(): D | null {
    const selection = this.selected();
    return isOuiCalendarDateRange(selection) ? selection.start : selection;
  }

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
  readonly selectedChange = output<OuiCalendarSelection<D>>();

  /**
   * Emits the year chosen in multiyear view.
   * This doesn't imply a change on the selected date.
   */
  readonly yearSelected = output<D>();

  /**
   * Emits the month chosen in year view.
   * This doesn't imply a change on the selected date.
   */
  readonly monthSelected = output<D>();

  /** Emits when any date is selected. */
  readonly _userSelection = output<void>();

  /** Reference to the current month view component. */
  @ViewChild(OuiMonthView) monthView: OuiMonthView<D>;

  /** Reference to the current year view component. */
  @ViewChild(OuiYearView) yearView: OuiYearView<D>;

  /** Reference to the current multi-year view component. */
  @ViewChild(OuiMultiYearView)
  multiYearView: OuiMultiYearView<D>;

  /**
   * The current active date. This determines which time period is shown and which date is
   * highlighted when using keyboard navigation.
   */
  get activeDate(): D {
    return this._clampedActiveDate;
  }
  set activeDate(value: D) {
    this._clampedActiveDate = this._dateAdapter.clampDate(
      value,
      this.minDate(),
      this.maxDate()
    );
    this.stateChanges.next();
  }
  private _clampedActiveDate: D;

  /** Whether the calendar is in month view. */
  get currentView(): OuiCalendarView {
    return this._currentView;
  }
  set currentView(value: OuiCalendarView) {
    this._currentView = value;
    this._moveFocusOnNextTick = true;
  }
  private _currentView: OuiCalendarView;

  /**
   * Emits whenever there is a state change that the header may need to respond to.
   */
  stateChanges = new Subject<void>();

  constructor() {
    const _intl = inject(OuiDatepickerIntl);
    const _changeDetectorRef = this._changeDetectorRef;

    if (!this._dateAdapter) {
      throw createMissingDateImplError('DateAdapter');
    }

    if (!this._dateFormats) {
      throw createMissingDateImplError('OuiDATE_FORMATS');
    }

    this._intlChanges = _intl.changes.subscribe({
      next: () => {
        _changeDetectorRef.markForCheck();
        this.stateChanges.next();
      },
      error: (err: Error) => this._errorHandler.handleError(err),
    });
  }

  ngAfterContentInit() {
    this._calendarHeaderPortal = new ComponentPortal(
      this.headerComponent() || OuiCalendarHeader
    );
    this.activeDate = this.startAt() || this._dateAdapter.today();

    // Assign to the private property since we don't want to move focus on init.
    this._currentView = this.startView();
  }

  ngAfterViewChecked() {
    if (this._moveFocusOnNextTick) {
      this._moveFocusOnNextTick = false;
      this.focusActiveCell();
    }
  }

  ngOnDestroy() {
    this._intlChanges.unsubscribe();
    this.stateChanges.complete();
  }

  ngOnChanges(changes: SimpleChanges) {
    const change = changes.minDate || changes.maxDate || changes.dateFilter;

    if (change && !change.firstChange) {
      const view = this._getCurrentViewComponent();

      if (view) {
        // We need to `detectChanges` manually here, because the `minDate`, `maxDate` etc. are
        // passed down to the view via data bindings which won't be up-to-date when we call `_init`.
        this._changeDetectorRef.detectChanges();
        view._init();
      }
    }

    this.stateChanges.next();
  }

  focusActiveCell() {
    this._getCurrentViewComponent()._focusActiveCell();
  }

  /** Updates today's date after an update of the active date */
  updateTodaysDate() {
    const view =
      this.currentView === 'month'
        ? this.monthView
        : this.currentView === 'year'
        ? this.yearView
        : this.multiYearView;

    view.ngAfterContentInit();
  }

  /** Handles date selection in the month view. */
  _dateSelected(selection: OuiCalendarSelection<D>): void {
    const current = this.selected();
    const isSame = isOuiCalendarDateRange(selection)
      ? isOuiCalendarDateRange(current) &&
        this._dateAdapter.sameDate(selection.start, current.start) &&
        this._dateAdapter.sameDate(selection.end, current.end)
      : !isOuiCalendarDateRange(current) &&
        this._dateAdapter.sameDate(selection, current);

    if (!isSame) {
      this.selectedChange.emit(selection);
    }
  }

  /** Handles year selection in the multiyear view. */
  _yearSelectedInMultiYearView(normalizedYear: D) {
    this.yearSelected.emit(normalizedYear);
  }

  /** Handles month selection in the year view. */
  _monthSelectedInYearView(normalizedMonth: D) {
    this.monthSelected.emit(normalizedMonth);
  }

  _userSelected(): void {
    this._userSelection.emit();
  }

  /** Handles year/month selection in the multi-year/year views. */
  _goToDateInView(date: D, view: 'month' | 'year' | 'multi-year'): void {
    this.activeDate = date;
    this.currentView = view;
  }

  private _getValidSelectionOrNull(
    value: OuiCalendarSelection<D> | null
  ): OuiCalendarSelection<D> | null {
    if (isOuiCalendarDateRange(value)) {
      const start = this._getValidDateOrNull(
        this._dateAdapter.deserialize(value.start)
      );
      const end = this._getValidDateOrNull(
        this._dateAdapter.deserialize(value.end)
      );
      return start && end && this._dateAdapter.compareDate(start, end) <= 0
        ? { start, end }
        : null;
    }

    return this._getValidDateOrNull(this._dateAdapter.deserialize(value));
  }

  /** Returns the given object if it is a valid date, otherwise null. */
  private _getValidDateOrNull(obj: any): D | null {
    return this._dateAdapter.isDateInstance(obj) &&
      this._dateAdapter.isValid(obj as D)
      ? obj
      : null;
  }

  /** Returns the component instance that corresponds to the current calendar view. */
  private _getCurrentViewComponent() {
    return this.monthView || this.yearView || this.multiYearView;
  }
}

/** Default header for OuiCalendar */
@Component({
  selector: 'oui-calendar-header',
  templateUrl: 'calendar-header.html',
  exportAs: 'ouiCalendarHeader',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: false,
})
export class OuiCalendarHeader<D> {
  private _intl = inject(OuiDatepickerIntl);
  calendar = inject<OuiCalendar<D>>(OuiCalendar);
  private _dateAdapter = inject<DateAdapter<D>>(DateAdapter, {
    optional: true,
  })!;
  private ouiIconRegistry = inject(OuiIconRegistry);
  private domSanitizer = inject(DomSanitizer);
  private _errorHandler = inject(ErrorHandler);

  constructor() {
    const changeDetectorRef = inject(ChangeDetectorRef);

    this.calendar.stateChanges.subscribe({
      next: () => changeDetectorRef.markForCheck(),
      error: (err: Error) => this._errorHandler.handleError(err),
    });
    this.ouiIconRegistry.addSvgIconLiteral(
      `arrow-icon`,
      this.domSanitizer.bypassSecurityTrustHtml(ICONS.ARROW_ICON)
    );
  }

  /** The label for the current calendar view. */
  get periodButtonText(): string {
    if (this.calendar.currentView === 'month') {
      return (
        this._dateAdapter.getMonthNames('short')[
          this._dateAdapter.getMonth(this.calendar.activeDate)
        ] +
        ' ' +
        this._dateAdapter.getYearName(this.calendar.activeDate)
      );
    }
    if (this.calendar.currentView === 'year') {
      return this._dateAdapter.getYearName(this.calendar.activeDate);
    }
    const activeYear = this._dateAdapter.getYear(this.calendar.activeDate);
    const firstYearInView = this._dateAdapter.getYearName(
      this._dateAdapter.createDate(activeYear - (activeYear % 24), 0, 1)
    );
    const lastYearInView = this._dateAdapter.getYearName(
      this._dateAdapter.createDate(
        activeYear + yearsPerPage - 1 - (activeYear % 24),
        0,
        1
      )
    );
    return `${firstYearInView} \u2013 ${lastYearInView}`;
  }

  get periodButtonLabel(): string {
    return this.calendar.currentView === 'month'
      ? this._intl.switchToMultiYearViewLabel
      : this._intl.switchToMonthViewLabel;
  }

  /** The label for the the previous button. */
  get prevButtonLabel(): string {
    return {
      month: this._intl.prevMonthLabel,
      year: this._intl.prevYearLabel,
      'multi-year': this._intl.prevMultiYearLabel,
    }[this.calendar.currentView];
  }

  /** The label for the the next button. */
  get nextButtonLabel(): string {
    return {
      month: this._intl.nextMonthLabel,
      year: this._intl.nextYearLabel,
      'multi-year': this._intl.nextMultiYearLabel,
    }[this.calendar.currentView];
  }

  /** Handles user clicks on the period label. */
  currentPeriodClicked(): void {
    this.calendar.currentView =
      this.calendar.currentView === 'month' ? 'multi-year' : 'month';
  }

  /** Handles user clicks on the previous button. */
  previousClicked(): void {
    this.calendar.activeDate =
      this.calendar.currentView === 'month'
        ? this._dateAdapter.addCalendarMonths(this.calendar.activeDate, -1)
        : this._dateAdapter.addCalendarYears(
            this.calendar.activeDate,
            this.calendar.currentView === 'year' ? -1 : -yearsPerPage
          );
  }

  /** Handles user clicks on the next button. */
  nextClicked(): void {
    this.calendar.activeDate =
      this.calendar.currentView === 'month'
        ? this._dateAdapter.addCalendarMonths(this.calendar.activeDate, 1)
        : this._dateAdapter.addCalendarYears(
            this.calendar.activeDate,
            this.calendar.currentView === 'year' ? 1 : yearsPerPage
          );
  }

  /** Whether the previous period button is enabled. */
  previousEnabled(): boolean {
    if (!this.calendar.minDate()) {
      return true;
    }
    return (
      !this.calendar.minDate() ||
      !this._isSameView(this.calendar.activeDate, this.calendar.minDate()!)
    );
  }

  /** Whether the next period button is enabled. */
  nextEnabled(): boolean {
    return (
      !this.calendar.maxDate() ||
      !this._isSameView(this.calendar.activeDate, this.calendar.maxDate()!)
    );
  }

  /** Whether the two dates represent the same view in the current view mode (month or year). */
  private _isSameView(date1: D, date2: D): boolean {
    if (this.calendar.currentView === 'month') {
      return (
        this._dateAdapter.getYear(date1) === this._dateAdapter.getYear(date2) &&
        this._dateAdapter.getMonth(date1) === this._dateAdapter.getMonth(date2)
      );
    }
    if (this.calendar.currentView === 'year') {
      return (
        this._dateAdapter.getYear(date1) === this._dateAdapter.getYear(date2)
      );
    }
    // Otherwise we are in 'multi-year' view.
    return (
      Math.floor(this._dateAdapter.getYear(date1) / yearsPerPage) ===
      Math.floor(this._dateAdapter.getYear(date2) / yearsPerPage)
    );
  }
}
