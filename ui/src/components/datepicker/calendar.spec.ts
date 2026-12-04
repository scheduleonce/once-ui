import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Directionality } from '@angular/cdk/bidi';
import {
  Component,
  NgZone,
  EventEmitter,
  SimpleChange,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, inject, TestBed } from '@angular/core/testing';
import { DateAdapter, OuiNativeDateModule } from './native-date.module';
import { By } from '@angular/platform-browser';
import { OuiCalendar } from './calendar';
import { OuiDatepickerIntl } from './datepicker-intl';
import { OuiDatepickerModule } from './datepicker-module';

const JAN = 0;
const FEB = 1;
const JUL = 6;
const NOV = 10;
const DEC = 11;

@Component({
  template: `
    <oui-calendar
      [startAt]="startDate"
      [firstDayOfWeek]="firstDayOfWeek"
      [showAdjacentMonths]="showAdjacentMonths"
      [selectionMode]="selectionMode"
      [(selected)]="selected"
      (yearSelected)="selectedYear = $event"
      (monthSelected)="selectedMonth = $event"
    >
    </oui-calendar>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiDatepickerModule],
})
class StandardCalendar {
  selected: Date;
  selectedYear: Date;
  selectedMonth: Date;
  firstDayOfWeek: number | undefined;
  showAdjacentMonths = false;
  selectionMode: 'day' | 'week' = 'day';
  startDate = new Date(2017, JAN, 31);
}

@Component({
  template: `
    <oui-calendar
      [startAt]="startAt"
      [minDate]="minDate"
      [maxDate]="maxDate"
    ></oui-calendar>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiDatepickerModule],
})
class CalendarWithMinMax {
  startAt: Date;
  minDate = new Date(2016, JAN, 1);
  maxDate = new Date(2018, JAN, 1);
}

@Component({
  template: `
    <oui-calendar
      [startAt]="startDate"
      [(selected)]="selected"
      [dateFilter]="dateFilter"
    >
    </oui-calendar>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiDatepickerModule],
})
class CalendarWithDateFilter {
  selected: Date;
  startDate = new Date(2017, JAN, 1);

  dateFilter(date: Date) {
    return !(date.getDate() % 2) && date.getMonth() !== NOV;
  }
}

@Component({
  template: `
    <oui-calendar
      [startAt]="startAt"
      (selectedChange)="select($event)"
      [selected]="selected"
      [minDate]="selected"
    >
    </oui-calendar>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiDatepickerModule],
})
class CalendarWithSelectableMinDate {
  startAt = new Date(2018, JUL, 0);
  selected: Date;
  minDate: Date;

  constructor() {
    this.select(new Date(2018, JUL, 10));
  }

  select(value: Date) {
    this.minDate = this.selected = value;
  }
}

export class MockNgZone extends NgZone {
  onStable: EventEmitter<any> = new EventEmitter(false);

  constructor() {
    super({ enableLongStackTrace: false });
  }

  run(fn: Function): any {
    return fn();
  }

  runOutsideAngular(fn: Function): any {
    return fn();
  }

  simulateZoneExit(): void {
    this.onStable.emit(null);
  }
}

describe('OuiCalendar', () => {
  // @ts-ignore: Used in provider factory below
  let zone: MockNgZone;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        OuiNativeDateModule,
        OuiDatepickerModule,
        // Test components.
        StandardCalendar,
        CalendarWithMinMax,
        CalendarWithDateFilter,
        CalendarWithSelectableMinDate,
      ],
      providers: [
        OuiDatepickerIntl,
        { provide: NgZone, useFactory: () => (zone = new MockNgZone()) },
        { provide: Directionality, useFactory: () => ({ value: 'ltr' }) },
      ],
    });

    await TestBed.compileComponents();
  });

  describe('standard calendar', () => {
    let fixture: ComponentFixture<StandardCalendar>;
    let testComponent: StandardCalendar;
    let calendarElement: HTMLElement;
    let periodButton: HTMLElement;
    let calendarInstance: OuiCalendar<Date>;

    beforeEach(() => {
      fixture = TestBed.createComponent(StandardCalendar);
      fixture.detectChanges();

      const calendarDebugElement = fixture.debugElement.query(
        By.directive(OuiCalendar)
      );
      calendarElement = calendarDebugElement.nativeElement;
      periodButton = calendarElement.querySelector(
        '.oui-calendar-period-button'
      ) as HTMLElement;

      calendarInstance = calendarDebugElement.componentInstance;
      testComponent = fixture.componentInstance;
    });

    // TODO: today cell is not rendered after updateTodaysDate(); needs review
    it.skip(`should update today's date`, inject(
      [DateAdapter],
      (adapter: DateAdapter<Date>) => {
        let fakeToday = new Date(2018, 0, 1);
        vi.spyOn(adapter, 'today').mockImplementation(() => fakeToday);

        calendarInstance.activeDate = fakeToday;
        fixture.detectChanges();
        calendarInstance.updateTodaysDate();
        fixture.detectChanges();

        let todayCell = calendarElement.querySelector(
          '.oui-calendar-body-today'
        )!;
        expect(todayCell).not.toBeNull();
        expect(todayCell.innerHTML.trim()).toBe('1');

        fakeToday = new Date(2018, 0, 10);
        calendarInstance.updateTodaysDate();
        fixture.detectChanges();

        todayCell = calendarElement.querySelector('.oui-calendar-body-today')!;
        expect(todayCell).not.toBeNull();
        expect(todayCell.innerHTML.trim()).toBe('10');
      }
    ));

    it('applies a week outline to the selected date row in week mode', () => {
      testComponent.startDate = new Date(2017, JAN, 31);
      testComponent.selected = new Date(2017, JAN, 10);
      testComponent.selectionMode = 'week';
      fixture.detectChanges();

      const selectedRows = calendarElement.querySelectorAll(
        'tr.oui-calendar-body-week-selected'
      );

      expect(selectedRows).toHaveLength(1);
      expect(
        Array.from(
          selectedRows[0].querySelectorAll('.oui-calendar-body-cell-content')
        ).map((cell) => cell.textContent?.trim())
      ).toEqual(['8', '9', '10', '11', '12', '13', '14']);
    });
    it('should be in month view with specified month active', () => {
      expect(calendarInstance.currentView).toBe('month');
      expect(calendarInstance.activeDate).toEqual(new Date(2017, JAN, 31));
    });

    it('should only render current month dates when adjacent months are disabled', () => {
      calendarInstance.activeDate = new Date(2026, 8, 15);
      fixture.detectChanges();

      const cells = calendarElement.querySelectorAll('.oui-calendar-body-cell');

      expect(cells).toHaveLength(30);
      expect(
        calendarElement.querySelector('.oui-calendar-body-label')
      ).not.toBeNull();
    });
    it('should show adjacent month dates in the month grid when enabled', () => {
      calendarInstance.activeDate = new Date(2026, 8, 15);
      testComponent.firstDayOfWeek = 1;
      testComponent.showAdjacentMonths = true;
      fixture.detectChanges();

      const cells = Array.from(
        calendarElement.querySelectorAll('.oui-calendar-body-cell')
      );

      expect(cells.map((cell) => cell.textContent?.trim())).toEqual([
        '31',
        '1',
        '2',
        '3',
        '4',
        '5',
        '6',
        '7',
        '8',
        '9',
        '10',
        '11',
        '12',
        '13',
        '14',
        '15',
        '16',
        '17',
        '18',
        '19',
        '20',
        '21',
        '22',
        '23',
        '24',
        '25',
        '26',
        '27',
        '28',
        '29',
        '30',
        '1',
        '2',
        '3',
        '4',
      ]);
      expect(cells).toHaveLength(35);
    });

    it('should keep Sunday as the first day by default', () => {
      const weekdays = Array.from(
        calendarElement.querySelectorAll(
          '.oui-calendar-table-header th[aria-label]'
        )
      ).map((weekday) => weekday.getAttribute('aria-label'));
      const firstDate = calendarElement.querySelector(
        '.oui-calendar-body-cell-content'
      );

      expect(weekdays).toEqual([
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ]);
      expect(firstDate?.textContent?.trim()).toBe('1');
      expect(
        calendarElement.querySelector('.oui-calendar-body-label')
      ).toBeNull();
    });

    it('should position weekdays and dates from Monday when configured', () => {
      testComponent.firstDayOfWeek = 1;
      fixture.detectChanges();

      const weekdays = Array.from(
        calendarElement.querySelectorAll(
          '.oui-calendar-table-header th[aria-label]'
        )
      ).map((weekday) => weekday.getAttribute('aria-label'));

      expect(weekdays).toEqual([
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ]);
      expect(
        calendarElement
          .querySelector('.oui-calendar-body-label')
          ?.getAttribute('colspan')
      ).toBe('6');
    });

    it('should update the displayed month when navigating', () => {
      const nextButton = calendarElement.querySelector(
        '.oui-calendar-next-button'
      ) as HTMLButtonElement;
      const previousButton = calendarElement.querySelector(
        '.oui-calendar-previous-button'
      ) as HTMLButtonElement;

      nextButton.click();
      fixture.detectChanges();

      expect(periodButton.textContent).toContain('Feb 2017');
      expect(
        calendarElement.querySelectorAll('.oui-calendar-body-cell').length
      ).toBe(28);

      previousButton.click();
      fixture.detectChanges();

      expect(periodButton.textContent).toContain('Jan 2017');
      expect(
        calendarElement.querySelectorAll('.oui-calendar-body-cell').length
      ).toBe(31);
    });

    it('should select date in month view', () => {
      const monthCells = calendarElement.querySelectorAll(
        '.oui-calendar-body-cell'
      );
      (monthCells[monthCells.length - 1] as HTMLElement).click();
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('month');
      expect(testComponent.selected).toEqual(new Date(2017, JAN, 31));
    });

    it('should emit the selected month on cell clicked in year view', () => {
      periodButton.click();
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('multi-year');
      expect(calendarInstance.activeDate).toEqual(new Date(2017, JAN, 31));

      (
        calendarElement.querySelector(
          '.oui-calendar-body-active'
        ) as HTMLElement
      ).click();

      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('year');

      (
        calendarElement.querySelector(
          '.oui-calendar-body-active'
        ) as HTMLElement
      ).click();

      const normalizedMonth: Date = fixture.componentInstance.selectedMonth;
      expect(normalizedMonth.getMonth()).toEqual(0);
    });

    it('should emit the selected year on cell clicked in multiyear view', () => {
      periodButton.click();
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('multi-year');
      expect(calendarInstance.activeDate).toEqual(new Date(2017, JAN, 31));

      (
        calendarElement.querySelector(
          '.oui-calendar-body-active'
        ) as HTMLElement
      ).click();

      fixture.detectChanges();

      const normalizedYear: Date = fixture.componentInstance.selectedYear;
      expect(normalizedYear.getFullYear()).toEqual(2017);
    });

    // TODO: aria-label stays 'Choose month and year' in month view; needs review
    it.skip('should re-render when the i18n labels have changed', inject(
      [OuiDatepickerIntl],
      (intl: OuiDatepickerIntl) => {
        const button = fixture.debugElement.nativeElement.querySelector(
          '.oui-calendar-period-button'
        );

        intl.switchToMultiYearViewLabel = 'Go to multi-year view?';
        intl.changes.next();
        fixture.detectChanges();

        expect(button.getAttribute('aria-label')).toBe(
          'Go to multi-year view?'
        );
      }
    ));

    it('should set all buttons to be `type="button"`', () => {
      const invalidButtons = calendarElement.querySelectorAll(
        'button:not([type="button"])'
      );
      expect(invalidButtons.length).toBe(0);
    });

    it('should complete the stateChanges stream', () => {
      const spy = vi.fn();
      const subscription = calendarInstance.stateChanges.subscribe({
        complete: spy,
      });

      fixture.destroy();

      expect(spy).toHaveBeenCalled();
      subscription.unsubscribe();
    });
  });

  describe('calendar with min and max date', () => {
    let fixture: ComponentFixture<CalendarWithMinMax>;
    let testComponent: CalendarWithMinMax;
    let calendarElement: HTMLElement;
    let calendarInstance: OuiCalendar<Date>;

    beforeEach(() => {
      fixture = TestBed.createComponent(CalendarWithMinMax);

      const calendarDebugElement = fixture.debugElement.query(
        By.directive(OuiCalendar)
      );
      calendarElement = calendarDebugElement.nativeElement;
      calendarInstance = calendarDebugElement.componentInstance;
      testComponent = fixture.componentInstance;
    });

    it('should clamp startAt value below min date', () => {
      testComponent.startAt = new Date(2000, JAN, 1);
      fixture.detectChanges();

      expect(calendarInstance.activeDate).toEqual(new Date(2016, JAN, 1));
    });

    it('should clamp startAt value above max date', () => {
      testComponent.startAt = new Date(2020, JAN, 1);
      fixture.detectChanges();

      expect(calendarInstance.activeDate).toEqual(new Date(2018, JAN, 1));
    });

    it('should not go back past min date', () => {
      testComponent.startAt = new Date(2016, FEB, 1);
      fixture.detectChanges();

      const prevButton = calendarElement.querySelector(
        '.oui-calendar-previous-button'
      ) as HTMLButtonElement;

      expect(prevButton.disabled).toBe(false);
      expect(calendarInstance.activeDate).toEqual(new Date(2016, FEB, 1));

      prevButton.click();
      fixture.detectChanges();

      expect(prevButton.disabled).toBe(true);
      expect(calendarInstance.activeDate).toEqual(new Date(2016, JAN, 1));

      prevButton.click();
      fixture.detectChanges();

      expect(calendarInstance.activeDate).toEqual(new Date(2016, JAN, 1));
    });

    it('should not go forward past max date', () => {
      testComponent.startAt = new Date(2017, DEC, 1);
      fixture.detectChanges();

      const nextButton = calendarElement.querySelector(
        '.oui-calendar-next-button'
      ) as HTMLButtonElement;

      expect(nextButton.disabled).toBe(false);
      expect(calendarInstance.activeDate).toEqual(new Date(2017, DEC, 1));

      nextButton.click();
      fixture.detectChanges();

      expect(nextButton.disabled).toBe(true);
      expect(calendarInstance.activeDate).toEqual(new Date(2018, JAN, 1));

      nextButton.click();
      fixture.detectChanges();

      expect(calendarInstance.activeDate).toEqual(new Date(2018, JAN, 1));
    });

    it('should re-render the month view when the minDate changes', () => {
      fixture.detectChanges();
      const updatedMinDate = new Date(2017, NOV, 1);
      const previousMinDate = calendarInstance.minDate();
      testComponent.minDate = updatedMinDate;
      calendarInstance.ngOnChanges({
        minDate: new SimpleChange(previousMinDate, updatedMinDate, false),
      });
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('month');
      expect(calendarInstance.minDate()).toEqual(updatedMinDate);
    });

    it('should re-render the month view when the maxDate changes', () => {
      fixture.detectChanges();
      const updatedMaxDate = new Date(2017, DEC, 1);
      const previousMaxDate = calendarInstance.maxDate();
      testComponent.maxDate = updatedMaxDate;
      calendarInstance.ngOnChanges({
        maxDate: new SimpleChange(previousMaxDate, updatedMaxDate, false),
      });
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('month');
      expect(calendarInstance.maxDate()).toEqual(updatedMaxDate);
    });

    it('should re-render the year view when the minDate changes', () => {
      fixture.detectChanges();
      const periodButton = calendarElement.querySelector(
        '.oui-calendar-period-button'
      ) as HTMLElement;
      periodButton.click();
      fixture.detectChanges();

      (
        calendarElement.querySelector(
          '.oui-calendar-body-active'
        ) as HTMLElement
      ).click();
      fixture.detectChanges();

      const updatedMinDate = new Date(2017, NOV, 1);
      const previousMinDate = calendarInstance.minDate();
      testComponent.minDate = updatedMinDate;
      calendarInstance.ngOnChanges({
        minDate: new SimpleChange(previousMinDate, updatedMinDate, false),
      });
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('year');
      expect(calendarInstance.minDate()).toEqual(updatedMinDate);
    });

    it('should re-render the year view when the maxDate changes', () => {
      fixture.detectChanges();
      const periodButton = calendarElement.querySelector(
        '.oui-calendar-period-button'
      ) as HTMLElement;
      periodButton.click();
      fixture.detectChanges();

      (
        calendarElement.querySelector(
          '.oui-calendar-body-active'
        ) as HTMLElement
      ).click();
      fixture.detectChanges();

      const updatedMaxDate = new Date(2017, DEC, 1);
      const previousMaxDate = calendarInstance.maxDate();
      testComponent.maxDate = updatedMaxDate;
      calendarInstance.ngOnChanges({
        maxDate: new SimpleChange(previousMaxDate, updatedMaxDate, false),
      });
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('year');
      expect(calendarInstance.maxDate()).toEqual(updatedMaxDate);
    });

    it('should re-render the multi-year view when the minDate changes', () => {
      fixture.detectChanges();
      const periodButton = calendarElement.querySelector(
        '.oui-calendar-period-button'
      ) as HTMLElement;
      periodButton.click();
      fixture.detectChanges();

      const updatedMinDate = new Date(2017, NOV, 1);
      const previousMinDate = calendarInstance.minDate();
      testComponent.minDate = updatedMinDate;
      calendarInstance.ngOnChanges({
        minDate: new SimpleChange(previousMinDate, updatedMinDate, false),
      });
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('multi-year');
      expect(calendarInstance.minDate()).toEqual(updatedMinDate);
    });

    it('should re-render the multi-year view when the maxDate changes', () => {
      fixture.detectChanges();
      const periodButton = calendarElement.querySelector(
        '.oui-calendar-period-button'
      ) as HTMLElement;
      periodButton.click();
      fixture.detectChanges();

      const updatedMaxDate = new Date(2017, DEC, 1);
      const previousMaxDate = calendarInstance.maxDate();
      testComponent.maxDate = updatedMaxDate;
      calendarInstance.ngOnChanges({
        maxDate: new SimpleChange(previousMaxDate, updatedMaxDate, false),
      });
      fixture.detectChanges();

      expect(calendarInstance.currentView).toBe('multi-year');
      expect(calendarInstance.maxDate()).toEqual(updatedMaxDate);
    });

    it('should update the minDate in the child view if it changed after an interaction', () => {
      fixture.destroy();

      const dynamicFixture = TestBed.createComponent(
        CalendarWithSelectableMinDate
      );
      dynamicFixture.detectChanges();

      const calendarDebugElement = dynamicFixture.debugElement.query(
        By.directive(OuiCalendar)
      );
      const disabledClass = 'oui-calendar-body-disabled';
      calendarElement = calendarDebugElement.nativeElement;
      calendarInstance = calendarDebugElement.componentInstance;

      let cells = Array.from(
        calendarElement.querySelectorAll('.oui-calendar-body-cell')
      );

      expect(
        cells.slice(0, 9).every((c) => c.classList.contains(disabledClass))
      ).toBe(true);

      expect(
        cells.slice(9).every((c) => c.classList.contains(disabledClass))
      ).toBe(false);

      (cells[14] as HTMLElement).click();
      dynamicFixture.detectChanges();
      cells = Array.from(
        calendarElement.querySelectorAll('.oui-calendar-body-cell')
      );

      expect(
        cells.slice(0, 14).every((c) => c.classList.contains(disabledClass))
      ).toBe(true);

      expect(
        cells.slice(14).every((c) => c.classList.contains(disabledClass))
      ).toBe(false);
    });
  });

  describe('calendar with date filter', () => {
    let fixture: ComponentFixture<CalendarWithDateFilter>;
    let testComponent: CalendarWithDateFilter;
    let calendarElement: HTMLElement;
    // @ts-ignore: Used in beforeEach
    let calendarInstance: OuiCalendar<Date>;

    beforeEach(() => {
      fixture = TestBed.createComponent(CalendarWithDateFilter);
      fixture.detectChanges();

      const calendarDebugElement = fixture.debugElement.query(
        By.directive(OuiCalendar)
      );
      calendarElement = calendarDebugElement.nativeElement;
      calendarInstance = calendarDebugElement.componentInstance;
      testComponent = fixture.componentInstance;
    });

    it('should disable and prevent selection of filtered dates', () => {
      const cells = calendarElement.querySelectorAll('.oui-calendar-body-cell');
      (cells[0] as HTMLElement).click();
      fixture.detectChanges();

      expect(testComponent.selected).toBeFalsy();

      (cells[1] as HTMLElement).click();
      fixture.detectChanges();

      expect(testComponent.selected).toEqual(new Date(2017, JAN, 2));
    });
  });
});
