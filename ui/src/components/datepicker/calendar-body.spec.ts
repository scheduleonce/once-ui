import { beforeEach, describe, expect, it } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Component, ChangeDetectionStrategy } from '@angular/core';
import {
  OuiCalendarBody,
  OuiCalendarCell,
  OuiCalendarCellCssClasses,
} from './calendar-body';
import { By } from '@angular/platform-browser';
import { OuiDatepickerModule } from './datepicker-module';

@Component({
  template: `
    <table
      oui-calendar-body
      [label]="label"
      [rows]="rows"
      [todayValue]="todayValue"
      [selectedValue]="selectedValue"
      [labelMinRequiredCells]="labelMinRequiredCells"
      [numCols]="numCols"
      [selectionMode]="selectionMode"
      [activeCell]="10"
      (selectedValueChange)="onSelect($event)"
    ></table>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiDatepickerModule],
})
class StandardCalendarBody {
  label = 'Jan 2017';
  rows = [
    [1, 2, 3, 4, 5, 6, 7],
    [8, 9, 10, 11, 12, 13, 14],
  ].map((row) =>
    row.map((cell) => createCell(cell, cell % 2 === 0 ? 'even' : undefined))
  );
  todayValue = 3;
  selectedValue = 4;
  labelMinRequiredCells = 3;
  numCols = 7;
  selectionMode: 'day' | 'week' = 'day';

  onSelect(value: number) {
    this.selectedValue = value;
  }
}

function createCell(
  value: number,
  cellClasses?: OuiCalendarCellCssClasses,
  isOtherMonth = false
) {
  return new OuiCalendarCell(
    value,
    `${value}`,
    `${value}-label`,
    !isOtherMonth,
    cellClasses,
    isOtherMonth
  );
}
describe('OuiCalendarBody', () => {
  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [OuiDatepickerModule, StandardCalendarBody],
    });

    await TestBed.compileComponents();
  });

  describe('standard calendar body', () => {
    let fixture: ComponentFixture<StandardCalendarBody>;
    let calendarBodyNativeElement: Element;
    let rowEls: Element[];
    let labelEls: Element[];
    let cellEls: Element[];

    function refreshElementLists() {
      rowEls = Array.from(calendarBodyNativeElement.querySelectorAll('tr'));
      labelEls = Array.from(
        calendarBodyNativeElement.querySelectorAll('.oui-calendar-body-label')
      );
      cellEls = Array.from(
        calendarBodyNativeElement.querySelectorAll('.oui-calendar-body-cell')
      );
    }

    beforeEach(() => {
      fixture = TestBed.createComponent(StandardCalendarBody);
      fixture.detectChanges();

      const calendarBodyDebugElement = fixture.debugElement.query(
        By.directive(OuiCalendarBody)
      );
      calendarBodyNativeElement = calendarBodyDebugElement.nativeElement;
      refreshElementLists();
    });

    it.skip('creates body', () => {
      expect(rowEls.length).toBe(3);
      expect(labelEls.length).toBe(1);
      expect(cellEls.length).toBe(14);
    });

    it('highlights today', () => {
      const todayCell = calendarBodyNativeElement.querySelector(
        '.oui-calendar-body-today'
      )!;
      expect(todayCell).not.toBeNull();
      expect(todayCell.innerHTML.trim()).toBe('3');
    });

    it('highlights selected', () => {
      const selectedCell = calendarBodyNativeElement.querySelector(
        '.oui-calendar-body-selected'
      )!;
      expect(selectedCell).not.toBeNull();
      expect(selectedCell.innerHTML.trim()).toBe('4');
    });

    it('should set aria-selected correctly', () => {
      const selectedCells = cellEls.filter(
        (c) => c.getAttribute('aria-selected') === 'true'
      );
      const deselectedCells = cellEls.filter(
        (c) => c.getAttribute('aria-selected') === 'false'
      );

      expect(selectedCells.length).toBe(1);
      expect(deselectedCells.length).toBe(cellEls.length - 1);
    });

    it('places label in first row if space is available', () => {
      const localFixture = TestBed.createComponent(StandardCalendarBody);
      localFixture.componentInstance.rows[0] =
        localFixture.componentInstance.rows[0].slice(3);
      localFixture.componentInstance.rows =
        localFixture.componentInstance.rows.slice();
      localFixture.detectChanges();

      const localElement = localFixture.debugElement.query(
        By.directive(OuiCalendarBody)
      ).nativeElement as Element;
      const localRowEls = Array.from(localElement.querySelectorAll('tr'));
      const localLabelEls = Array.from(
        localElement.querySelectorAll('.oui-calendar-body-label')
      );
      const localCellEls = Array.from(
        localElement.querySelectorAll('.oui-calendar-body-cell')
      );

      expect(localRowEls.length).toBe(2);
      expect(localLabelEls.length).toBe(1);
      expect(localCellEls.length).toBe(11);
      expect(localRowEls[0].firstElementChild!.classList).toContain(
        'oui-calendar-body-label'
      );
      expect(localLabelEls[0].getAttribute('colspan')).toBe('3');
    });

    it('cell should be selected on click', () => {
      const todayElement = calendarBodyNativeElement.querySelector(
        '.oui-calendar-body-today'
      ) as HTMLElement;
      todayElement.click();
      fixture.detectChanges();

      expect(todayElement.classList).toContain('oui-calendar-body-selected');
    });

    it('marks selected week cell as the rounded outline endpoints', () => {
      const fixture = TestBed.createComponent(StandardCalendarBody);
      fixture.componentInstance.rows = [
        [1, 2, 3, 4, 5, 6, 7].map((day) => createCell(day)),
        [8, 9, 10, 11, 12, 13, 14].map((day) => createCell(day)),
      ];
      fixture.componentInstance.selectionMode = 'week';
      fixture.componentInstance.selectedValue = 11;
      fixture.detectChanges();

      const selectedCells = Array.from(
        fixture.nativeElement.querySelectorAll(
          'tr.oui-calendar-body-week-selected .oui-calendar-body-cell'
        )
      ) as HTMLElement[];

      expect(selectedCells).toHaveLength(7);
      expect(selectedCells[0].classList).toContain(
        'oui-calendar-body-week-selected-start'
      );
      expect(selectedCells[6].classList).toContain(
        'oui-calendar-body-week-selected-end'
      );
      expect(getComputedStyle(selectedCells[0]).borderTopStyle).toBe('');
      expect(getComputedStyle(selectedCells[6]).borderBottomStyle).toBe('');
    });
    it('outlines only the week containing the selected date when weeks share day numbers', () => {
      const fixture = TestBed.createComponent(StandardCalendarBody);
      fixture.componentInstance.rows = [
        [27, 28, 29, 30, 31, 1, 2].map((day) => createCell(day)),
        [3, 4, 5, 6, 7, 8, 9].map((day) => createCell(day)),
        [10, 11, 12, 13, 14, 15, 16].map((day) => createCell(day)),
      ];
      fixture.componentInstance.selectionMode = 'week';
      fixture.componentInstance.selectedValue = 4;
      fixture.detectChanges();

      const selectedRows = fixture.nativeElement.querySelectorAll(
        'tr.oui-calendar-body-week-selected'
      );
      const roundedStarts = fixture.nativeElement.querySelectorAll(
        '.oui-calendar-body-week-selected-start'
      );
      const roundedEnds = fixture.nativeElement.querySelectorAll(
        '.oui-calendar-body-week-selected-end'
      );

      expect(selectedRows).toHaveLength(1);
      expect(roundedStarts).toHaveLength(1);
      expect(roundedEnds).toHaveLength(1);
      expect(roundedStarts[0].textContent?.trim()).toBe('3');
      expect(roundedEnds[0].textContent?.trim()).toBe('9');
    });
    it('does not outline a second row for a repeated adjacent-month day number', () => {
      const fixture = TestBed.createComponent(StandardCalendarBody);
      fixture.componentInstance.rows = [
        [29, 30, 1, 2, 3, 4, 5].map((day, index) =>
          createCell(day, undefined, index < 2)
        ),
        [27, 28, 29, 30, 31, 1, 2].map((day, index) =>
          createCell(day, undefined, index >= 5)
        ),
      ];
      fixture.componentInstance.selectionMode = 'week';
      fixture.componentInstance.selectedValue = 2;
      fixture.detectChanges();

      const selectedWeeks = fixture.nativeElement.querySelectorAll(
        'tr.oui-calendar-body-week-selected'
      );

      expect(selectedWeeks).toHaveLength(1);
      expect(
        Array.from(
          selectedWeeks[0].querySelectorAll('.oui-calendar-body-cell')
        ).map((cell: Element) => cell.textContent?.trim())
      ).toEqual(['29', '30', '1', '2', '3', '4', '5']);
    });
    it('adds week selection class to every cell in the selected week', () => {
      const fixture = TestBed.createComponent(StandardCalendarBody);
      fixture.componentInstance.rows = [
        [1, 2, 3, 4, 5, 6, 7].map((day) => createCell(day)),
        [8, 9, 10, 11, 12, 13, 14].map((day) => createCell(day)),
      ];
      fixture.componentInstance.selectionMode = 'week';
      fixture.componentInstance.selectedValue = 11;
      fixture.detectChanges();

      const selectedWeek = fixture.nativeElement.querySelector(
        'tr.oui-calendar-body-week-selected'
      );

      expect(selectedWeek).not.toBeNull();
      expect(
        Array.from(
          selectedWeek.querySelectorAll('.oui-calendar-body-cell')
        ).map((cell: Element) => cell.textContent?.trim())
      ).toEqual(['8', '9', '10', '11', '12', '13', '14']);
    });
    it('keeps the circular selection for day mode', () => {
      const fixture = TestBed.createComponent(StandardCalendarBody);
      fixture.detectChanges();

      const selectedCell = fixture.nativeElement.querySelector(
        '.oui-calendar-body-selected'
      );

      expect(selectedCell?.textContent?.trim()).toBe('4');
      expect(
        fixture.nativeElement.querySelector(
          'tr.oui-calendar-body-week-selected'
        )
      ).toBeNull();
    });

    it('does not apply week styling when no day is selected', () => {
      const fixture = TestBed.createComponent(StandardCalendarBody);
      fixture.componentInstance.selectionMode = 'week';
      fixture.componentInstance.selectedValue = undefined;
      fixture.detectChanges();

      expect(
        fixture.nativeElement.querySelector(
          'tr.oui-calendar-body-week-selected'
        )
      ).toBeNull();
    });
    it('should mark active date', () => {
      expect((cellEls[10] as HTMLElement).innerText.trim()).toBe('11');
      expect(cellEls[10].classList).toContain('oui-calendar-body-active');
    });

    it('should set a class on even dates', () => {
      expect((cellEls[0] as HTMLElement).innerText.trim()).toBe('1');
      expect((cellEls[1] as HTMLElement).innerText.trim()).toBe('2');
      expect(cellEls[0].classList).not.toContain('even');
      expect(cellEls[1].classList).toContain('even');
    });
  });
});
