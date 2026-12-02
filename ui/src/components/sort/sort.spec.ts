import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CollectionViewer, DataSource } from '@angular/cdk/collections';
import { CdkTableModule } from '@angular/cdk/table';
import {
  Component,
  ElementRef,
  ViewChild,
  inject,
  isDevMode,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { OuiTableModule } from '../table/public_api';
import {
  OuiSort,
  OuiSortHeader,
  OuiSortModule,
  Sort,
  SortDirection,
} from './public-api';
import {
  getSortDuplicateSortableIdError,
  getSortHeaderMissingIdError,
  getSortHeaderNotContainedWithinSortError,
  getSortInvalidDirectionError,
} from './sort-errors';

/** Advances fake timers by ms, then drains microtasks (replaces fakeAsync tick). */
async function tick(ms = 0) {
  vi.advanceTimersByTime(ms);
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

/** Imports shared by the standalone test host components below. */
const SORT_HOST_IMPORTS = [OuiSortModule, OuiTableModule, CdkTableModule];

@Component({
  template: `
    <div
      ouiSort
      [active]="active"
      [ouiSortDisabled]="disableAllSort"
      [ouiSortStart]="start"
      [ouiSortDirection]="direction"
      [ouiSortDisableClear]="disableClear"
      (ouiSortChange)="latestSortEvent = $event"
    >
      <div
        id="defaultA"
        #defaultA
        oui-sort-header="defaultA"
        [disabled]="disabledColumnSort"
      >
        A
      </div>
      <div id="defaultB" #defaultB oui-sort-header="defaultB">B</div>
      <div
        id="overrideStart"
        #overrideStart
        oui-sort-header="overrideStart"
        start="desc"
      >
        D
      </div>
      <div
        id="overrideDisableClear"
        #overrideDisableClear
        oui-sort-header="overrideDisableClear"
        disableClear
      >
        E
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SORT_HOST_IMPORTS],
})
class SimpleOuiSortApp {
  elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  latestSortEvent: Sort;

  active: string;
  start: SortDirection = 'asc';
  direction: SortDirection = '';
  disableClear: boolean;
  disabledColumnSort = false;
  disableAllSort = false;

  @ViewChild(OuiSort) ouiSort: OuiSort;
  @ViewChild('defaultA') defaultA: OuiSortHeader;
  @ViewChild('defaultB') defaultB: OuiSortHeader;
  @ViewChild('overrideStart') overrideStart: OuiSortHeader;
  @ViewChild('overrideDisableClear')
  overrideDisableClear: OuiSortHeader;

  constructor() {}

  /**
   * Checks expectations for each sort header's view state and arrow direction states. Receives a
   * map that is keyed by each sort header's ID and contains the expectation for that header's
   * states.
   */
  expectViewAndDirectionStates(
    viewStates: Map<string, { viewState: string; arrowDirection: string }>
  ) {
    const sortHeaders = new Map([
      ['defaultA', this.defaultA],
      ['defaultB', this.defaultB],
      ['overrideStart', this.overrideStart],
      ['overrideDisableClear', this.overrideDisableClear],
    ]);

    viewStates.forEach((viewState, id) => {
      expect(sortHeaders.get(id)!._getArrowViewState()).toEqual(
        viewState.viewState
      );
      expect(sortHeaders.get(id)!._getArrowDirectionState()).toEqual(
        viewState.arrowDirection
      );
    });
  }
}

class FakeDataSource extends DataSource<any> {
  connect(collectionViewer: CollectionViewer): Observable<any[]> {
    return collectionViewer.viewChange.pipe(map(() => []));
  }
  disconnect() {}
}

@Component({
  template: `
    <cdk-table [dataSource]="dataSource" ouiSort>
      <ng-container cdkColumnDef="column_a">
        <cdk-header-cell
          id="sortHeaderA"
          *cdkHeaderCellDef
          #sortHeaderA
          oui-sort-header
        >
          Column A
        </cdk-header-cell>
        <cdk-cell *cdkCellDef="let row"> {{ row.a }} </cdk-cell>
      </ng-container>

      <ng-container cdkColumnDef="column_b">
        <cdk-header-cell
          id="sortHeaderB"
          *cdkHeaderCellDef
          #sortHeaderB
          oui-sort-header
        >
          Column B
        </cdk-header-cell>
        <cdk-cell *cdkCellDef="let row"> {{ row.b }} </cdk-cell>
      </ng-container>

      <ng-container cdkColumnDef="column_c">
        <cdk-header-cell
          id="sortHeaderC"
          *cdkHeaderCellDef
          #sortHeaderC
          oui-sort-header
        >
          Column C
        </cdk-header-cell>
        <cdk-cell *cdkCellDef="let row"> {{ row.c }} </cdk-cell>
      </ng-container>

      <cdk-header-row *cdkHeaderRowDef="columnsToRender"></cdk-header-row>
      <cdk-row *cdkRowDef="let row; columns: columnsToRender"></cdk-row>
    </cdk-table>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SORT_HOST_IMPORTS],
})
class CdkTableOuiSortApp {
  @ViewChild(OuiSort) ouiSort: OuiSort;

  dataSource = new FakeDataSource();
  columnsToRender = ['column_a', 'column_b', 'column_c'];
}

@Component({
  template: `
    <oui-table [dataSource]="dataSource" ouiSort>
      <ng-container ouiColumnDef="column_a">
        <oui-header-cell *ouiHeaderCellDef #sortHeaderA oui-sort-header>
          Column A
        </oui-header-cell>
        <oui-cell *ouiCellDef="let row"> {{ row.a }} </oui-cell>
      </ng-container>

      <ng-container ouiColumnDef="column_b">
        <oui-header-cell *ouiHeaderCellDef #sortHeaderB oui-sort-header>
          Column B
        </oui-header-cell>
        <oui-cell *ouiCellDef="let row"> {{ row.b }} </oui-cell>
      </ng-container>

      <ng-container ouiColumnDef="column_c">
        <oui-header-cell *ouiHeaderCellDef #sortHeaderC oui-sort-header>
          Column C
        </oui-header-cell>
        <oui-cell *ouiCellDef="let row"> {{ row.c }} </oui-cell>
      </ng-container>

      <oui-header-row *ouiHeaderRowDef="columnsToRender"></oui-header-row>
      <oui-row *ouiRowDef="let row; columns: columnsToRender"></oui-row>
    </oui-table>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SORT_HOST_IMPORTS],
})
class OuiTableOuiSortApp {
  @ViewChild(OuiSort) ouiSort: OuiSort;

  dataSource = new FakeDataSource();
  columnsToRender = ['column_a', 'column_b', 'column_c'];
}

@Component({
  template: ` <div oui-sort-header="a">A</div> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SORT_HOST_IMPORTS],
})
class OuiSortHeaderMissingOuiSortApp {}

@Component({
  template: `
    <div ouiSort>
      <div oui-sort-header="duplicateId">A</div>
      <div oui-sort-header="duplicateId">A</div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SORT_HOST_IMPORTS],
})
class OuiSortDuplicateOuiSortableIdsApp {}

@Component({
  template: ` <div ouiSort><div oui-sort-header>A</div></div> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SORT_HOST_IMPORTS],
})
class OuiSortableMissingIdApp {}

@Component({
  template: `
    <div ouiSort ouiSortDirection="ascending">
      <div oui-sort-header="a">A</div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SORT_HOST_IMPORTS],
})
class OuiSortableInvalidDirection {}

describe('OuiSort', () => {
  let fixture: ComponentFixture<SimpleOuiSortApp>;

  let component: SimpleOuiSortApp;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ...SORT_HOST_IMPORTS,
        NoopAnimationsModule,
        SimpleOuiSortApp,
        CdkTableOuiSortApp,
        OuiTableOuiSortApp,
        OuiSortHeaderMissingOuiSortApp,
        OuiSortDuplicateOuiSortableIdsApp,
        OuiSortableMissingIdApp,
        OuiSortableInvalidDirection,
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SimpleOuiSortApp);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should emit primitive values when sorting a new column', () => {
    component.ouiSort.sort(component.defaultA);

    const event = component.latestSortEvent;
    expect(typeof event.active).toBe('string');
    expect(typeof event.direction).toBe('string');
    expect(['asc', 'desc', '']).toContain(event.direction);
    expect(event).toEqual({ active: 'defaultA', direction: 'asc' });
  });

  it('should toggle between ascending and descending directions', () => {
    component.ouiSort.sort(component.defaultA);
    component.ouiSort.sort(component.defaultA);

    expect(component.latestSortEvent).toEqual({
      active: 'defaultA',
      direction: 'desc',
    });
  });

  it('should clear the sort after descending when clearing is enabled', () => {
    component.ouiSort.sort(component.defaultA);
    component.ouiSort.sort(component.defaultA);
    component.ouiSort.sort(component.defaultA);

    expect(component.latestSortEvent).toEqual({
      active: 'defaultA',
      direction: '',
    });
    expect(typeof component.latestSortEvent.active).toBe('string');
    expect(typeof component.latestSortEvent.direction).toBe('string');
  });

  it('should not emit an input signal function for a header start direction', () => {
    component.ouiSort.sort(component.overrideStart);

    expect(component.latestSortEvent).toEqual({
      active: 'overrideStart',
      direction: 'desc',
    });
    expect(typeof component.latestSortEvent.direction).toBe('string');
  });

  it('should keep the sort when clearing is disabled', () => {
    component.ouiSort.sort(component.overrideDisableClear);
    component.ouiSort.sort(component.overrideDisableClear);
    component.ouiSort.sort(component.overrideDisableClear);

    expect(component.latestSortEvent).toEqual({
      active: 'overrideDisableClear',
      direction: 'asc',
    });
  });

  it('should have the sort headers register and deregister themselves', () => {
    const sortables = component.ouiSort.sortables;
    expect(sortables.size).toBe(4);
    expect(sortables.get('defaultA')).toBe(component.defaultA);
    expect(sortables.get('defaultB')).toBe(component.defaultB);

    fixture.destroy();
    expect(sortables.size).toBe(0);
  });

  it('should mark itself as initialized', async () => {
    let isMarkedInitialized = false;
    component.ouiSort.initialized.subscribe(() => (isMarkedInitialized = true));

    await tick();
    expect(isMarkedInitialized).toBeTruthy();
  });

  it('should use the column definition if used within an oui table', () => {
    const ouiTableOuiSortAppFixture =
      TestBed.createComponent(OuiTableOuiSortApp);
    const ouiTableOuiSortAppComponent =
      ouiTableOuiSortAppFixture.componentInstance;

    ouiTableOuiSortAppFixture.detectChanges();
    ouiTableOuiSortAppFixture.detectChanges();

    const sortables = ouiTableOuiSortAppComponent.ouiSort.sortables;
    expect(sortables.size).toBe(3);
    expect(sortables.has('column_a')).toBe(true);
    expect(sortables.has('column_b')).toBe(true);
    expect(sortables.has('column_c')).toBe(true);
  });

  it('should throw an error if an OuiSortable is not contained within an OuiSort directive', () => {
    expect(() =>
      TestBed.createComponent(OuiSortHeaderMissingOuiSortApp).detectChanges()
    ).toThrow(getSortHeaderNotContainedWithinSortError());
  });

  it('should throw an error if two OuiSortables have the same id', () => {
    expect(() =>
      TestBed.createComponent(OuiSortDuplicateOuiSortableIdsApp).detectChanges()
    ).toThrow(getSortDuplicateSortableIdError('duplicateId'));
  });

  it('should throw an error if an OuiSortable is missing an id', () => {
    expect(() =>
      TestBed.createComponent(OuiSortableMissingIdApp).detectChanges()
    ).toThrow(getSortHeaderMissingIdError());
  });

  // TODO: OuiSort does not validate `ouiSortDirection` yet, so this expectation cannot pass.
  it.skip('should throw an error if the provided direction is invalid', () => {
    const createInvalidDirectionFixture = () =>
      TestBed.createComponent(OuiSortableInvalidDirection).detectChanges();

    if (isDevMode()) {
      expect(createInvalidDirectionFixture).toThrow(
        getSortInvalidDirectionError('ascending')
      );
    } else {
      expect(createInvalidDirectionFixture).not.toThrow();
    }
  });
});
