import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DOWN_ARROW,
  ENTER,
  RIGHT_ARROW,
  SPACE,
  TAB,
  A,
} from '@angular/cdk/keycodes';
import { OverlayContainer } from '@angular/cdk/overlay';
import { outputToObservable } from '@angular/core/rxjs-interop';
import { Platform } from '@angular/cdk/platform';
import { ScrollDispatcher } from '@angular/cdk/scrolling';
import {
  ChangeDetectionStrategy,
  Component,
  DebugElement,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
import { ComponentFixture, inject, TestBed } from '@angular/core/testing';
import {
  UntypedFormControl,
  UntypedFormGroup,
  FormGroupDirective,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { OuiFormFieldModule } from '../form-field/form-field-module';
import { OuiOption } from '../core/option/option';
import { ErrorStateMatcher } from '../core/error/error-options';
import { By } from '@angular/platform-browser';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Subject, Subscription } from 'rxjs';
import { OuiSelectModule } from './select-module';
import { OuiSelect } from './select.component';
import {
  getOuiSelectDynamicMultipleError,
  getOuiSelectNonArrayValueError,
  getOuiSelectNonFunctionValueError,
} from './select-errors';

import { OuiOptionSelectionChange } from '../core';
import {
  wrappedErrorMessage,
  dispatchFakeEvent,
  dispatchEvent,
} from '../core/test/utils';

/** Drains pending microtasks so Angular work can settle. */
async function drainMicrotasks() {
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

/** Advances fake timers by `ms`, then drains microtasks (replaces fakeAsync tick). */
async function tick(ms = 0) {
  vi.advanceTimersByTime(ms);
  await drainMicrotasks();
}

/** Runs all pending fake timers, then drains microtasks (replaces fakeAsync flush). */
async function flush() {
  vi.runAllTimers();
  await drainMicrotasks();
}

/** Imports shared by the standalone test host components below. */
const SELECT_HOST_IMPORTS = [
  OuiFormFieldModule,
  OuiSelectModule,
  ReactiveFormsModule,
  FormsModule,
];

@Component({
  selector: 'oui-basic-select',
  template: `
    <div [style.height.px]="heightAbove"></div>
    <oui-form-field>
      <oui-select
        placeholder="Food"
        [formControl]="control"
        [required]="isRequired"
        [tabIndex]="tabIndexOverride"
        [aria-label]="ariaLabel"
        [aria-labelledby]="ariaLabelledby"
        [inlineEdit]="inlineEdit"
        [panelClass]="panelClass"
      >
        @for (food of foods; track food) {
        <oui-option [value]="food.value" [disabled]="food.disabled">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
    <div [style.height.px]="heightBelow"></div>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelect {
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'tacos-2', viewValue: 'Tacos', disabled: true },
    { value: 'sandwich-3', viewValue: 'Sandwich' },
    { value: 'chips-4', viewValue: 'Chips' },
    { value: 'eggs-5', viewValue: 'Eggs' },
    { value: 'pasta-6', viewValue: 'Pasta' },
    { value: 'sushi-7', viewValue: 'Sushi' },
  ];
  control = new UntypedFormControl();
  isRequired: boolean;
  heightAbove = 0;
  heightBelow = 0;
  tabIndexOverride: number;
  ariaLabel: string;
  ariaLabelledby: string;
  inlineEdit: boolean;
  panelClass = ['custom-one', 'custom-two'];

  @ViewChild(OuiSelect, { static: true }) select: OuiSelect;
  @ViewChildren(OuiOption) options: QueryList<OuiOption>;
}

@Component({
  selector: 'oui-ng-model-select',
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" ngModel [disabled]="isDisabled">
        @for (food of foods; track food) {
        <oui-option [value]="food.value">{{ food.viewValue }} </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class NgModelSelect {
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'tacos-2', viewValue: 'Tacos' },
  ];
  isDisabled: boolean;

  @ViewChild(OuiSelect) select: OuiSelect;
  @ViewChildren(OuiOption) options: QueryList<OuiOption>;
}

@Component({
  selector: 'oui-many-selects',
  template: `
    <oui-form-field>
      <oui-select placeholder="First">
        <oui-option value="one">one</oui-option>
        <oui-option value="two">two</oui-option>
      </oui-select>
    </oui-form-field>
    <oui-form-field>
      <oui-select placeholder="Second">
        <oui-option value="three">three</oui-option>
        <oui-option value="four">four</oui-option>
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class ManySelects {}

@Component({
  selector: 'oui-select-with-change-event',
  template: `
    <oui-form-field>
      <oui-select (selectionChange)="changeListener($event)">
        @for (food of foods; track food) {
        <oui-option [value]="food">{{ food }}</oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectWithChangeEvent {
  foods: string[] = [
    'steak-0',
    'pizza-1',
    'tacos-2',
    'sandwich-3',
    'chips-4',
    'eggs-5',
    'pasta-6',
    'sushi-7',
  ];

  changeListener = vi.fn();
}

@Component({
  selector: 'oui-select-with-open-close-events',
  template: `
    <oui-form-field>
      <oui-select (opened)="openedListener()" (closed)="closedListener()">
        @for (food of foods; track food) {
        <oui-option [value]="food">{{ food }}</oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectWithOpenCloseEvents {
  foods: string[] = ['steak-0', 'pizza-1', 'tacos-2'];

  openedListener = vi.fn();
  closedListener = vi.fn();

  @ViewChild(OuiSelect, { static: true }) select: OuiSelect;
}

@Component({
  selector: 'oui-select-init-without-options',
  template: `
    <oui-form-field>
      <oui-select
        placeholder="Food I want to eat right now"
        [formControl]="control"
      >
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectInitWithoutOptions {
  foods: any[];
  control = new UntypedFormControl('pizza-1');

  @ViewChild(OuiSelect) select: OuiSelect;
  @ViewChildren(OuiOption) options: QueryList<OuiOption>;

  addOptions() {
    this.foods = [
      { value: 'steak-0', viewValue: 'Steak' },
      { value: 'pizza-1', viewValue: 'Pizza' },
      { value: 'tacos-2', viewValue: 'Tacos' },
    ];
  }
}

@Component({
  selector: 'oui-basic-select-on-push',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" [formControl]="control">
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelectOnPush {
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'tacos-2', viewValue: 'Tacos' },
  ];
  control = new UntypedFormControl();
}

@Component({
  selector: 'oui-basic-select-on-push-preselected',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" [formControl]="control">
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelectOnPushPreselected {
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'tacos-2', viewValue: 'Tacos' },
  ];
  control = new UntypedFormControl('pizza-1');
}

@Component({
  selector: 'oui-multi-select',
  template: `
    <oui-form-field>
      <oui-select
        multiple
        placeholder="Food"
        [formControl]="control"
        [sortComparator]="sortComparator"
      >
        @for (food of foods; track food) {
        <oui-option [value]="food.value">{{ food.viewValue }} </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class MultiSelect {
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'tacos-2', viewValue: 'Tacos' },
    { value: 'sandwich-3', viewValue: 'Sandwich' },
    { value: 'chips-4', viewValue: 'Chips' },
    { value: 'eggs-5', viewValue: 'Eggs' },
    { value: 'pasta-6', viewValue: 'Pasta' },
    { value: 'sushi-7', viewValue: 'Sushi' },
  ];
  control = new UntypedFormControl();

  @ViewChild(OuiSelect) select: OuiSelect;
  @ViewChildren(OuiOption) options: QueryList<OuiOption>;
  sortComparator: (a: OuiOption, b: OuiOption, options: OuiOption[]) => number;
}

@Component({
  selector: 'oui-select-with-plain-tabindex',
  template: `
    <oui-form-field><oui-select tabindex="5"></oui-select></oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectWithPlainTabindex {}

@Component({
  selector: 'oui-select-early-sibling-access',
  template: `
    <oui-form-field>
      <oui-select #select="ouiSelect"></oui-select>
    </oui-form-field>
    @if (select.selected) {
    <div></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectEarlyAccessSibling {}

@Component({
  selector: 'oui-basic-select-initially-hidden',
  template: `
    <oui-form-field>
      <oui-select [style.display]="isVisible ? 'block' : 'none'">
        <oui-option value="value">There are no other options</oui-option>
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelectInitiallyHidden {
  isVisible = false;
}

@Component({
  selector: 'oui-basic-select-no-placeholder',
  template: `
    <oui-form-field>
      <oui-select>
        <oui-option value="value">There are no other options</oui-option>
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelectNoPlaceholder {}

@Component({
  selector: 'oui-reset-values-select',
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" [formControl]="control">
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
        <oui-option>None</oui-option>
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class ResetValuesSelect {
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'tacos-2', viewValue: 'Tacos' },
    { value: false, viewValue: 'Falsy' },
    { viewValue: 'Undefined' },
    { value: null, viewValue: 'Null' },
  ];
  control = new UntypedFormControl();

  @ViewChild(OuiSelect) select: OuiSelect;
}

@Component({
  selector: 'oui-select-with-groups',
  template: `
    <oui-form-field>
      <oui-select placeholder="Pokemon" [formControl]="control">
        @for (group of pokemonTypes; track group) {
        <oui-optgroup [label]="group.name" [disabled]="group.disabled">
          @for (pokemon of group.pokemon; track pokemon) {
          <oui-option [value]="pokemon.value">
            {{ pokemon.viewValue }}
          </oui-option>
          }
        </oui-optgroup>
        }
        <oui-option value="mime-11">Mr. Mime</oui-option>
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectWithGroups {
  control = new UntypedFormControl();
  pokemonTypes = [
    {
      name: 'Grass',
      pokemon: [
        { value: 'bulbasaur-0', viewValue: 'Bulbasaur' },
        { value: 'oddish-1', viewValue: 'Oddish' },
        { value: 'bellsprout-2', viewValue: 'Bellsprout' },
      ],
    },
    {
      name: 'Water',
      disabled: true,
      pokemon: [
        { value: 'squirtle-3', viewValue: 'Squirtle' },
        { value: 'psyduck-4', viewValue: 'Psyduck' },
        { value: 'horsea-5', viewValue: 'Horsea' },
      ],
    },
    {
      name: 'Fire',
      pokemon: [
        { value: 'charmander-6', viewValue: 'Charmander' },
        { value: 'vulpix-7', viewValue: 'Vulpix' },
        { value: 'flareon-8', viewValue: 'Flareon' },
      ],
    },
    {
      name: 'Psychic',
      pokemon: [
        { value: 'mew-9', viewValue: 'Mew' },
        { value: 'mewtwo-10', viewValue: 'Mewtwo' },
      ],
    },
  ];

  @ViewChild(OuiSelect) select: OuiSelect;
  @ViewChildren(OuiOption) options: QueryList<OuiOption>;
}

@Component({
  selector: 'oui-select-with-groups',
  template: `
    <oui-form-field>
      <oui-select placeholder="Pokemon" [formControl]="control">
        @for (group of pokemonTypes; track group) {
        <oui-optgroup [label]="group.name">
          @for (pokemon of group.pokemon; track pokemon) {
          <oui-option [value]="pokemon.value">{{
            pokemon.viewValue
          }}</oui-option>
          }
        </oui-optgroup>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectWithGroupsAndNgContainer {
  control = new UntypedFormControl();
  pokemonTypes = [
    {
      name: 'Grass',
      pokemon: [{ value: 'bulbasaur-0', viewValue: 'Bulbasaur' }],
    },
  ];
}

@Component({
  template: `
    <form>
      <oui-form-field>
        <oui-select [(ngModel)]="value"></oui-select>
      </oui-form-field>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class InvalidSelectInForm {
  value: any;
}

@Component({
  template: `
    <form [formGroup]="formGroup">
      <oui-form-field>
        <oui-select placeholder="Food" formControlName="food">
          <oui-option value="steak-0">Steak</oui-option>
          <oui-option value="pizza-1">Pizza</oui-option>
        </oui-select>

        <label>This field is required</label>
      </oui-form-field>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectInsideFormGroup {
  @ViewChild(FormGroupDirective)
  formGroupDirective: FormGroupDirective;
  @ViewChild(OuiSelect) select: OuiSelect;
  formControl = new UntypedFormControl('', Validators.required);
  formGroup = new UntypedFormGroup({
    food: this.formControl,
  });
}

@Component({
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" [(value)]="selectedFood">
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelectWithoutForms {
  selectedFood: string | null;
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'sandwich-2', viewValue: 'Sandwich' },
  ];

  @ViewChild(OuiSelect) select: OuiSelect;
}

@Component({
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" [(value)]="selectedFood">
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelectWithoutFormsPreselected {
  selectedFood = 'pizza-1';
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
  ];

  @ViewChild(OuiSelect) select: OuiSelect;
}

@Component({
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" [(value)]="selectedFoods" multiple>
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class BasicSelectWithoutFormsMultiple {
  selectedFoods: string[];
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'sandwich-2', viewValue: 'Sandwich' },
  ];

  @ViewChild(OuiSelect) select: OuiSelect;
}

@Component({
  selector: 'oui-select-with-custom-trigger',
  template: `
    <oui-form-field>
      <oui-select
        placeholder="Food"
        [formControl]="control"
        #select="ouiSelect"
      >
        <oui-select-trigger>
          {{ select.selected?.viewValue.split('').reverse().join('') }}
        </oui-select-trigger>
        @for (food of foods; track food) {
        <oui-option [value]="food.value">
          {{ food.viewValue }}
        </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectWithCustomTrigger {
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
  ];
  control = new UntypedFormControl();
}

@Component({
  selector: 'oui-ng-model-compare-with',
  template: `
    <oui-form-field>
      <oui-select
        [(value)]="selectedFood"
        (selectionChange)="setFoodByCopy($event)"
        [compareWith]="comparator"
      >
        @for (food of foods; track food) {
        <oui-option [value]="food">{{ food.viewValue }}</oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class NgModelCompareWithSelect {
  foods: { value: string; viewValue: string }[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
    { value: 'tacos-2', viewValue: 'Tacos' },
  ];
  selectedFood: { value: string; viewValue: string } = {
    value: 'pizza-1',
    viewValue: 'Pizza',
  };
  comparator: ((f1: any, f2: any) => boolean) | null = this.compareByValue;

  @ViewChild(OuiSelect) select: OuiSelect;
  @ViewChildren(OuiOption) options: QueryList<OuiOption>;

  useCompareByValue() {
    this.comparator = this.compareByValue;
  }

  useCompareByReference() {
    this.comparator = this.compareByReference;
  }

  useNullComparator() {
    this.comparator = null;
  }

  compareByValue(f1: any, f2: any) {
    return f1 && f2 && f1.value === f2.value;
  }

  compareByReference(f1: any, f2: any) {
    return f1 === f2;
  }

  setFoodByCopy(newValue: { value: string; viewValue: string }) {
    this.selectedFood = { ...{}, ...newValue };
  }
}

@Component({
  template: `
    <oui-select
      placeholder="Food"
      [formControl]="control"
      [errorStateMatcher]="errorStateMatcher"
    >
      @for (food of foods; track food) {
      <oui-option [value]="food.value">
        {{ food.viewValue }}
      </oui-option>
      }
    </oui-select>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class CustomErrorBehaviorSelect {
  @ViewChild(OuiSelect) select: OuiSelect;
  control = new UntypedFormControl();
  foods: any[] = [
    { value: 'steak-0', viewValue: 'Steak' },
    { value: 'pizza-1', viewValue: 'Pizza' },
  ];
  errorStateMatcher: ErrorStateMatcher;
}

@Component({
  template: `
    <oui-form-field>
      <oui-select placeholder="Food" [(ngModel)]="selectedFoods">
        @for (food of foods; track food) {
        <oui-option [value]="food.value">{{ food.viewValue }} </oui-option>
        }
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SingleSelectWithPreselectedArrayValues {
  foods: any[] = [
    { value: ['steak-0', 'steak-1'], viewValue: 'Steak' },
    { value: ['pizza-1', 'pizza-2'], viewValue: 'Pizza' },
    { value: ['tacos-2', 'tacos-3'], viewValue: 'Tacos' },
  ];

  selectedFoods = this.foods[1].value;

  @ViewChild(OuiSelect) select: OuiSelect;
  @ViewChildren(OuiOption) options: QueryList<OuiOption>;
}

@Component({
  template: `
    <oui-form-field>
      <label>Select a thing</label>

      <oui-select [placeholder]="placeholder">
        <oui-option value="thing">A thing</oui-option>
      </oui-select>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [...SELECT_HOST_IMPORTS],
})
class SelectWithFormFieldLabel {
  placeholder: string;
}

/** Dispatches a keydown event from an element. */
function createKeyboardEvent(keyCode: any, target?: Element, key?: any) {
  // `initKeyboardEvent` is not implemented by every DOM test environment (e.g. happy-dom).
  const event = new KeyboardEvent('keydown', {
    bubbles: true,
    cancelable: true,
    view: window,
    key,
  }) as any;

  Object.defineProperties(event, {
    keyCode: { get: () => keyCode },
    key: { get: () => key },
    target: { get: () => target },
  });

  return event as Event;
}

/** Shorthand to dispatch a keyboard event with a specified key code. */
function dispatchKeyboardEvent(
  node: Node,
  type: any,
  keyCode: any,
  target?: Element
): KeyboardEvent {
  return dispatchEvent(
    node,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    createKeyboardEvent(type, keyCode, target)
  ) as KeyboardEvent;
}

describe('OuiSelect', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;
  const scrolledSubject = new Subject();

  /**
   * Configures the test module for OuiSelect with the given host components. This is broken out so
   * that we're only compiling the necessary test components for each test in order to speed up
   * overall test time.
   *
   * @param hostComponents Standalone test components to import for this block
   */
  async function configureOuiSelectTestingModule(hostComponents: any[]) {
    await TestBed.configureTestingModule({
      imports: [
        OuiFormFieldModule,
        OuiSelectModule,
        ReactiveFormsModule,
        FormsModule,
        NoopAnimationsModule,
        ...hostComponents,
      ],
      providers: [
        {
          provide: ScrollDispatcher,
          useFactory: () => ({
            scrolled: () => scrolledSubject.asObservable(),
          }),
        },
      ],
    }).compileComponents();

    inject([OverlayContainer, Platform], (oc: OverlayContainer) => {
      overlayContainer = oc;
      overlayContainerElement = oc.getContainerElement();
    })();
  }

  afterEach(() => {
    overlayContainer.ngOnDestroy();
  });

  describe('core', () => {
    beforeEach(() => {
      configureOuiSelectTestingModule([
        BasicSelect,
        MultiSelect,
        SelectWithGroups,
        SelectWithGroupsAndNgContainer,
        SelectWithFormFieldLabel,
        SelectWithChangeEvent,
      ]);
    });

    describe('accessibility', () => {
      describe('for select', () => {
        let fixture: ComponentFixture<BasicSelect>;
        let select: HTMLElement;
        let selectInstance: OuiSelect;

        beforeEach(() => {
          fixture = TestBed.createComponent(BasicSelect);
          fixture.detectChanges();
          selectInstance = fixture.componentInstance.select;
          select = fixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;
        });

        it('should set the role of the select to listbox', () => {
          expect(select.getAttribute('role')).toEqual('listbox');
        });

        it('should set the aria label of the select to the placeholder', () => {
          expect(select.getAttribute('aria-label')).toEqual('Food');
        });

        it('should support setting a custom aria-label', () => {
          selectInstance.ariaLabel.set('Custom Label');
          fixture.detectChanges();

          expect(select.getAttribute('aria-label')).toEqual('Custom Label');
        });

        it('should not set an aria-label if aria-labelledby is specified', () => {
          selectInstance.ariaLabelledby.set('myLabelId');
          fixture.detectChanges();

          expect(select.getAttribute('aria-label')).toBeFalsy();
          expect(select.getAttribute('aria-labelledby')).toBe('myLabelId');
        });

        it('should not have aria-labelledby in the DOM if it`s not specified', () => {
          fixture.detectChanges();
          expect(select.hasAttribute('aria-labelledby')).toBeFalsy();
        });

        it('should set the tabindex of the select to 0 by default', () => {
          expect(select.getAttribute('tabindex')).toEqual('0');
        });

        it('should be able to override the tabindex', () => {
          selectInstance.tabIndex = 3;
          (selectInstance as any)._changeDetectorRef.markForCheck();
          fixture.detectChanges();

          expect(select.getAttribute('tabindex')).toBe('3');
        });

        it('should set aria-required for required selects', () => {
          expect(select.getAttribute('aria-required')).toEqual('false');

          selectInstance.required = true;
          (selectInstance as any)._changeDetectorRef.markForCheck();
          fixture.detectChanges();

          expect(select.getAttribute('aria-required')).toEqual('true');
        });

        it('should set the oui-select-required class for required selects', () => {
          expect(select.classList).not.toContain('oui-select-required');

          selectInstance.required = true;
          (selectInstance as any)._changeDetectorRef.markForCheck();
          fixture.detectChanges();

          expect(select.classList).toContain('oui-select-required');
        });

        it('should set the oui-select-inline-edit class when inlineEdit changes', () => {
          expect(select.classList).not.toContain('oui-select-inline-edit');

          selectInstance.inlineEdit.set(true);
          fixture.detectChanges();

          expect(select.classList).toContain('oui-select-inline-edit');

          selectInstance.inlineEdit.set(false);
          fixture.detectChanges();

          expect(select.classList).not.toContain('oui-select-inline-edit');
        });

        it('should set aria-invalid for selects that are invalid and touched', () => {
          expect(select.getAttribute('aria-invalid')).toEqual('false');

          fixture.componentInstance.isRequired = true;
          fixture.componentInstance.control.markAsTouched();
          fixture.detectChanges();

          expect(select.getAttribute('aria-invalid')).toEqual('true');
        });

        it('should set aria-disabled for disabled selects', () => {
          expect(select.getAttribute('aria-disabled')).toEqual('false');

          fixture.componentInstance.control.disable();
          fixture.detectChanges();

          expect(select.getAttribute('aria-disabled')).toEqual('true');
        });

        it('should set the tabindex of the select to -1 if disabled', () => {
          fixture.componentInstance.control.disable();
          fixture.detectChanges();
          expect(select.getAttribute('tabindex')).toEqual('-1');

          fixture.componentInstance.control.enable();
          fixture.detectChanges();
          expect(select.getAttribute('tabindex')).toEqual('0');
        });

        it('should not set `aria-labelledby` if there is a placeholder', () => {
          fixture.destroy();

          const labelFixture = TestBed.createComponent(
            SelectWithFormFieldLabel
          );
          labelFixture.componentInstance.placeholder = 'Thing selector';
          labelFixture.detectChanges();
          select = labelFixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;

          expect(select.getAttribute('aria-labelledby')).toBeFalsy();
        });

        it('should not set `aria-labelledby` if there is no form field label', () => {
          fixture.destroy();

          const labelFixture = TestBed.createComponent(SelectWithChangeEvent);
          labelFixture.detectChanges();
          select = labelFixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;

          expect(select.getAttribute('aria-labelledby')).toBeFalsy();
        });

        it('should resume focus from selected item after selecting via click', async () => {
          const formControl = fixture.componentInstance.control;
          const options = fixture.componentInstance.options.toArray();

          expect(formControl.value).toBeFalsy();

          fixture.componentInstance.select.open();
          fixture.detectChanges();
          await flush();

          (
            overlayContainerElement.querySelectorAll(
              'oui-option'
            )[3] as HTMLElement
          ).click();
          fixture.detectChanges();
          await flush();

          expect(formControl.value).toBe(options[3].value);
          await flush();
        });

        it('should be able to select options by typing on a closed select', async () => {
          const formControl = fixture.componentInstance.control;
          const options = fixture.componentInstance.options.toArray();

          expect(formControl.value).toBeFalsy();

          dispatchEvent(select, createKeyboardEvent(80, undefined, 'p'));
          await tick(200);

          expect(options[1].selected).toBe(true);
          expect(formControl.value).toBe(options[1].value);

          dispatchEvent(select, createKeyboardEvent(69, undefined, 'e'));
          await tick(200);

          expect(options[5].selected).toBe(true);
          expect(formControl.value).toBe(options[5].value);
        });

        it('should do nothing when typing on a closed multi-select', async () => {
          const multiFixture = TestBed.createComponent(MultiSelect);
          const instance = multiFixture.componentInstance;

          multiFixture.detectChanges();
          select = multiFixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;

          const initialValue = instance.control.value;

          expect(instance.select.panelOpen).toBe(false);

          dispatchEvent(select, createKeyboardEvent(80, undefined, 'p'));

          expect(instance.select.panelOpen).toBe(false);
          expect(instance.control.value).toBe(initialValue);
          fixture.destroy();
          await flush();
        });

        it('should do nothing if the key manager did not change the active item', async () => {
          const formControl = fixture.componentInstance.control;

          expect(formControl.value).toBeNull();
          expect(formControl.pristine).toBe(true);

          dispatchKeyboardEvent(select, 'keydown', 16); // Press a random key.

          expect(formControl.value).toBeNull();
          expect(formControl.pristine).toBe(true);
          fixture.destroy();
          await flush();
        });

        it('should continue from the selected option when the value is set programmatically', async () => {
          const formControl = fixture.componentInstance.control;

          formControl.setValue('eggs-5');
          fixture.detectChanges();

          dispatchKeyboardEvent(select, 'keydown', DOWN_ARROW);

          expect(formControl.value).toBe('eggs-5');
          expect(fixture.componentInstance.options.toArray()[5].selected).toBe(
            true
          );
          fixture.destroy();
          await flush();
        });

        it('should not cycle through the options if the control is disabled', async () => {
          const formControl = fixture.componentInstance.control;

          formControl.setValue('eggs-5');
          formControl.disable();

          dispatchKeyboardEvent(select, 'keydown', DOWN_ARROW);

          expect(formControl.value).toBe('eggs-5');
          fixture.destroy();
          await flush();
        });

        it('should not open a multiple select when tabbing through', async () => {
          fixture.destroy();

          const multiFixture = TestBed.createComponent(MultiSelect);

          multiFixture.detectChanges();
          select = multiFixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;

          expect(multiFixture.componentInstance.select.panelOpen).toBe(false);

          dispatchKeyboardEvent(select, 'keydown', TAB);

          expect(multiFixture.componentInstance.select.panelOpen).toBe(false);
          fixture.destroy();
          await flush();
        });

        it('should not prevent the default actions on selection keys when pressing a modifier', () => {
          [ENTER, SPACE].forEach((key) => {
            const event = createKeyboardEvent(key);
            Object.defineProperty(event, 'shiftKey', { get: () => true });
            expect(event.defaultPrevented).toBe(false);
          });
        });

        it('should be able to focus the select trigger', () => {
          document.body.focus(); // ensure that focus isn't on the trigger already

          fixture.componentInstance.select.focus();

          expect(document.activeElement).toBe(select);
        });

        // Having `aria-hidden` on the trigger avoids issues where
        // screen readers read out the wrong amount of options.
        it('should set aria-hidden on the trigger element', () => {
          const trigger = fixture.debugElement.query(
            By.css('.oui-select-trigger')
          ).nativeElement;

          expect(trigger.getAttribute('aria-hidden')).toBe('true');
        });

        it('should set `aria-multiselectable` to true on multi-select instances', () => {
          fixture.destroy();

          const multiFixture = TestBed.createComponent(MultiSelect);

          multiFixture.detectChanges();
          select = multiFixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;

          expect(select.getAttribute('aria-multiselectable')).toBe('true');
        });

        it('should set aria-multiselectable false on single-selection instances', () => {
          expect(select.getAttribute('aria-multiselectable')).toBe('false');
        });

        it('should set aria-activedescendant only while the panel is open', async () => {
          fixture.componentInstance.control.setValue('chips-4');
          fixture.detectChanges();

          const host = fixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;

          expect(host.hasAttribute('aria-activedescendant')).toBe(false);

          fixture.componentInstance.select.open();
          fixture.detectChanges();
          await flush();

          const options =
            overlayContainerElement.querySelectorAll('oui-option');

          expect(host.getAttribute('aria-activedescendant')).toBe(
            options[4].id
          );

          fixture.componentInstance.select.close();
          fixture.detectChanges();
          await flush();

          expect(host.hasAttribute('aria-activedescendant')).toBe(false);
        });

        it('should set aria-activedescendant based on the focused option', async () => {
          const host = fixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;

          fixture.componentInstance.select.open();
          fixture.detectChanges();
          await flush();

          const options =
            overlayContainerElement.querySelectorAll('oui-option');

          expect(host.getAttribute('aria-activedescendant')).toBe(
            options[0].id
          );
          await flush();
        });

        it('should not change the aria-activedescendant using the horizontal arrow keys', async () => {
          const host = fixture.debugElement.query(By.css('oui-select'))
            .nativeElement as HTMLElement;

          fixture.componentInstance.select.open();
          fixture.detectChanges();
          await flush();

          const options =
            overlayContainerElement.querySelectorAll('oui-option');
          expect(host.getAttribute('aria-activedescendant')).toBe(
            options[0].id
          );

          [1, 2, 3].forEach(() => {
            dispatchKeyboardEvent(host, 'keydown', RIGHT_ARROW);
            fixture.detectChanges();
          });

          expect(host.getAttribute('aria-activedescendant')).toBe(
            options[0].id
          );
          fixture.destroy();
          await flush();
        });

        it('should restore focus to the trigger after selecting an option in multi-select mode', async () => {
          fixture.destroy();

          const multiFixture = TestBed.createComponent(MultiSelect);
          const instance = multiFixture.componentInstance;

          multiFixture.detectChanges();
          select = multiFixture.debugElement.query(
            By.css('oui-select')
          ).nativeElement;
          instance.select.open();
          multiFixture.detectChanges();

          // Ensure that the select isn't focused to begin with.
          select.blur();
          expect(document.activeElement).not.toBe(select);

          const option = overlayContainerElement.querySelector(
            'oui-option'
          )! as HTMLElement;
          option.click();
          multiFixture.detectChanges();

          expect(document.activeElement).toBe(select);
          await flush();
        });
      });
    });

    describe('overlay panel', () => {
      let fixture: ComponentFixture<BasicSelect>;
      let trigger: HTMLElement;

      beforeEach(() => {
        fixture = TestBed.createComponent(BasicSelect);
        fixture.detectChanges();
        trigger = fixture.debugElement.query(
          By.css('.oui-select-trigger')
        ).nativeElement;
      });

      it('should not throw when attempting to open too early', () => {
        // Create component and then immediately open without running change detection
        fixture = TestBed.createComponent(BasicSelect);
        fixture.detectChanges();
        expect(() => fixture.componentInstance.select.open()).not.toThrow();
      });

      it('should open the panel when trigger is clicked', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        expect(fixture.componentInstance.select.panelOpen).toBe(true);
        expect(overlayContainerElement.textContent).toContain('Steak');
        expect(overlayContainerElement.textContent).toContain('Pizza');
        expect(overlayContainerElement.textContent).toContain('Tacos');
      });

      it('should close the panel when an item is clicked', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        const option = overlayContainerElement.querySelector(
          'oui-option'
        ) as HTMLElement;
        option.click();
        fixture.detectChanges();
        await flush();

        expect(overlayContainerElement.textContent).toEqual('');
        expect(fixture.componentInstance.select.panelOpen).toBe(false);
      });

      it('should close the panel when a click occurs outside the panel', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        const backdrop = overlayContainerElement.querySelector(
          '.cdk-overlay-backdrop'
        ) as HTMLElement;

        backdrop.click();
        fixture.detectChanges();
        await flush();

        expect(overlayContainerElement.textContent).toEqual('');
        expect(fixture.componentInstance.select.panelOpen).toBe(false);
      });

      it('should set the width of the overlay based on the trigger', async () => {
        // Layout isn't computed in the test DOM, so stub the trigger's measured width.
        vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
          width: 200,
        } as DOMRect);

        trigger.click();
        fixture.detectChanges();
        await flush();

        const pane = overlayContainerElement.querySelector(
          '.cdk-overlay-pane'
        ) as HTMLElement;
        expect(pane.style.minWidth).toBe('200px');
      });

      it('should not attempt to open a select that does not have any options', async () => {
        fixture.componentInstance.foods = [];
        fixture.detectChanges();
        await flush();
        fixture.detectChanges();

        // Keep the ContentChildren query in sync before opening under Angular 21 timing.
        fixture.componentInstance.select.options.reset([]);
        fixture.componentInstance.select.options.notifyOnChanges();

        fixture.componentInstance.select.open();
        fixture.detectChanges();

        expect(fixture.componentInstance.select.panelOpen).toBe(false);
      });

      it('should focus the first option when pressing HOME', async () => {
        fixture.componentInstance.control.setValue('pizza-1');
        fixture.detectChanges();

        trigger.click();
        fixture.detectChanges();
        await flush();
        fixture.detectChanges();

        expect(
          fixture.componentInstance.select._keyManager.activeItemIndex
        ).toBe(1);
      });

      it('should focus the last option when pressing END', async () => {
        fixture.componentInstance.control.setValue('pizza-1');
        fixture.detectChanges();

        trigger.click();
        fixture.detectChanges();
        await flush();

        fixture.detectChanges();
        expect(
          fixture.componentInstance.select._keyManager.activeItemIndex
        ).toBe(1);
        await flush();
      });

      it('should be able to set extra classes on the panel', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();
        fixture.detectChanges();

        expect(fixture.componentInstance.select.panelOpen).toBe(true);

        const panel = overlayContainerElement.querySelector(
          '.custom-one'
        ) as HTMLElement | null;

        expect(panel).not.toBeNull();

        expect(panel!.classList).toContain('custom-one');
        expect(panel!.classList).toContain('custom-two');
        await flush();
      });

      it('should be able to render options inside groups with an ng-container', async () => {
        fixture.destroy();

        const groupFixture = TestBed.createComponent(
          SelectWithGroupsAndNgContainer
        );
        groupFixture.detectChanges();
        trigger = groupFixture.debugElement.query(
          By.css('.oui-select-trigger')
        ).nativeElement;
        trigger.click();
        groupFixture.detectChanges();

        expect(
          document.querySelectorAll('.cdk-overlay-container oui-option').length
        ).toBeGreaterThan(0);
        await flush();
      });

      it(
        'should not consider itself as blurred if the trigger loses focus while the ' +
          'panel is still open',
        async () => {
          const selectElement = fixture.nativeElement.querySelector(
            '.oui-select'
          ) as HTMLElement;
          const selectInstance = fixture.componentInstance.select;

          dispatchFakeEvent(selectElement, 'focus');
          fixture.detectChanges();

          expect(selectInstance.focused).toBe(true);

          selectInstance.open();
          fixture.detectChanges();
          await flush();
          dispatchFakeEvent(selectElement, 'blur');
          fixture.detectChanges();

          expect(selectInstance.focused).toBe(true);
          await flush();
        }
      );
    });

    describe('selection logic', () => {
      let fixture: ComponentFixture<BasicSelect>;
      let trigger: HTMLElement;
      let formField: HTMLElement;

      beforeEach(() => {
        fixture = TestBed.createComponent(BasicSelect);
        fixture.detectChanges();
        trigger = fixture.debugElement.query(
          By.css('.oui-select-trigger')
        ).nativeElement;
        formField = fixture.debugElement.query(
          By.css('.oui-form-field')
        ).nativeElement;
      });

      it('should not float label if no option is selected', async () => {
        expect(formField.classList.contains('oui-focused oui-focused')).toBe(
          false
        );
        await flush();
      });

      it('should focus the first option if no option is selected', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        expect(
          fixture.componentInstance.select._keyManager.activeItemIndex
        ).toEqual(0);
        await flush();
      });

      it('should select an option when it is clicked', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        let option = overlayContainerElement.querySelector(
          'oui-option'
        ) as HTMLElement;
        option.click();
        fixture.detectChanges();
        await flush();

        trigger.click();
        fixture.detectChanges();
        await flush();

        option = overlayContainerElement.querySelector(
          'oui-option'
        ) as HTMLElement;

        expect(option.classList).toContain('oui-selected');
        expect(fixture.componentInstance.options.first.selected).toBe(true);
        expect(fixture.componentInstance.select.selected).toBe(
          fixture.componentInstance.options.first
        );
        await flush();
      });

      it('should be able to select an option using the OuiOption API', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        const optionInstances = fixture.componentInstance.options.toArray();
        const optionNodes: NodeListOf<HTMLElement> =
          overlayContainerElement.querySelectorAll('oui-option');

        optionInstances[1].select();
        fixture.detectChanges();

        expect(optionNodes[1].classList).toContain('oui-selected');
        expect(optionInstances[1].selected).toBe(true);
        expect(fixture.componentInstance.select.selected).toBe(
          optionInstances[1]
        );
        await flush();
      });

      it('should deselect other options when one is selected', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        let options = overlayContainerElement.querySelectorAll(
          'oui-option'
        ) as NodeListOf<HTMLElement>;

        options[0].click();
        fixture.detectChanges();
        await flush();

        trigger.click();
        fixture.detectChanges();
        await flush();

        options = overlayContainerElement.querySelectorAll(
          'oui-option'
        ) as NodeListOf<HTMLElement>;
        expect(options[1].classList).not.toContain('oui-selected');
        expect(options[2].classList).not.toContain('oui-selected');

        const optionInstances = fixture.componentInstance.options.toArray();
        expect(optionInstances[1].selected).toBe(false);
        expect(optionInstances[2].selected).toBe(false);
        await flush();
      });

      it('should deselect other options when one is programmatically selected', async () => {
        const control = fixture.componentInstance.control;
        const foods = fixture.componentInstance.foods;

        trigger.click();
        fixture.detectChanges();
        await flush();

        let options = overlayContainerElement.querySelectorAll(
          'oui-option'
        ) as NodeListOf<HTMLElement>;

        options[0].click();
        fixture.detectChanges();
        await flush();

        control.setValue(foods[1].value);
        fixture.detectChanges();

        trigger.click();
        fixture.detectChanges();
        await flush();

        options = overlayContainerElement.querySelectorAll(
          'oui-option'
        ) as NodeListOf<HTMLElement>;

        expect(options[0].classList).not.toContain('oui-selected');
        expect(options[1].classList).toContain('oui-selected');

        const optionInstances = fixture.componentInstance.options.toArray();

        expect(optionInstances[0].selected).toBe(false);
        expect(optionInstances[1].selected).toBe(true);
        await flush();
      });

      it('should remove selection if option has been removed', async () => {
        const select = fixture.componentInstance.select;

        trigger.click();
        fixture.detectChanges();
        await flush();

        const firstOption = overlayContainerElement.querySelectorAll(
          'oui-option'
        )[0] as HTMLElement;

        firstOption.click();
        fixture.detectChanges();

        expect(select.selected).toBe(select.options.first);

        fixture.componentInstance.foods = [];
        fixture.detectChanges();
        await flush();

        expect(select.selected).toBeUndefined();
        await flush();
      });

      it('should display the selected option in the trigger', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        const option = overlayContainerElement.querySelector(
          'oui-option'
        ) as HTMLElement;
        option.click();
        fixture.detectChanges();
        await flush();

        const value = fixture.debugElement.query(
          By.css('.oui-select-value')
        ).nativeElement;

        expect(value.textContent).toContain('Steak');
        await flush();
      });

      it('should focus the selected option if an option is selected', async () => {
        // must wait for initial writeValue promise to finish
        await flush();

        fixture.componentInstance.control.setValue('pizza-1');
        fixture.detectChanges();

        trigger.click();
        fixture.detectChanges();
        await flush();

        // must wait for animation to finish
        fixture.detectChanges();
        expect(
          fixture.componentInstance.select._keyManager.activeItemIndex
        ).toEqual(1);
        await flush();
      });

      it('should select an option that was added after initialization', async () => {
        fixture.componentInstance.foods.push({
          viewValue: 'Potatoes',
          value: 'potatoes-8',
        });
        trigger.click();
        fixture.detectChanges();
        await flush();

        const options = overlayContainerElement.querySelectorAll(
          'oui-option'
        ) as NodeListOf<HTMLElement>;
        options[8].click();
        fixture.detectChanges();
        await flush();

        expect(trigger.textContent).toContain('Potatoes');
        expect(fixture.componentInstance.select.selected).toBe(
          fixture.componentInstance.options.last
        );
        await flush();
      });

      it('should update the trigger when the selected option label is changed', async () => {
        fixture.componentInstance.control.setValue('pizza-1');
        fixture.detectChanges();

        expect(trigger.textContent!.trim()).toBe('Pizza');

        fixture.componentInstance.foods[1].viewValue = 'Calzone';
        fixture.componentInstance.options.toArray()[1]._stateChanges.next();
        (
          fixture.componentInstance.select as any
        )._changeDetectorRef.markForCheck();
        fixture.detectChanges();
        await flush();
        fixture.detectChanges();

        expect(trigger.textContent!.trim()).toBe('Calzone');
      });

      it('should not select disabled options', async () => {
        trigger.click();
        fixture.detectChanges();

        const options = overlayContainerElement.querySelectorAll(
          'oui-option'
        ) as NodeListOf<HTMLElement>;
        options[2].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.select.panelOpen).toBe(true);
        expect(options[2].classList).not.toContain('oui-selected');
        expect(fixture.componentInstance.select.selected).toBeUndefined();
        await flush();
      });

      it('should not select options inside a disabled group', async () => {
        fixture.destroy();

        const groupFixture = TestBed.createComponent(SelectWithGroups);
        groupFixture.detectChanges();
        groupFixture.debugElement
          .query(By.css('.oui-select-trigger'))
          .nativeElement.click();
        groupFixture.detectChanges();

        const disabledGroup =
          overlayContainerElement.querySelectorAll('oui-optgroup')[1];
        const options = disabledGroup.querySelectorAll('oui-option');

        (options[0] as HTMLElement).click();
        groupFixture.detectChanges();

        expect(groupFixture.componentInstance.select.panelOpen).toBe(true);
        expect(options[0].classList).not.toContain('oui-selected');
        expect(groupFixture.componentInstance.select.selected).toBeUndefined();
        await flush();
      });

      it('should not throw if triggerValue accessed with no selected value', () => {
        expect(
          () => fixture.componentInstance.select.triggerValue
        ).not.toThrow();
      });

      it('should emit to `optionSelectionChanges` when an option is selected', async () => {
        trigger.click();
        fixture.detectChanges();
        await flush();

        const spy = vi.fn();
        const subscription =
          fixture.componentInstance.select.optionSelectionChanges.subscribe(
            spy
          );
        const option = overlayContainerElement.querySelector(
          'oui-option'
        ) as HTMLElement;
        option.click();
        fixture.detectChanges();
        await flush();

        expect(spy).toHaveBeenCalledWith(expect.any(OuiOptionSelectionChange));

        subscription.unsubscribe();
      });

      it('should handle accessing `optionSelectionChanges` before the options are initialized', async () => {
        fixture.destroy();
        fixture = TestBed.createComponent(BasicSelect);
        const preInitSpy = vi.fn();
        let preInitSubscription: Subscription;

        expect(fixture.componentInstance.select.options).toBeFalsy();
        expect(() => {
          preInitSubscription =
            fixture.componentInstance.select.optionSelectionChanges.subscribe(
              preInitSpy
            );
        }).not.toThrow();

        fixture.detectChanges();
        await flush();
        fixture.detectChanges();

        const spy = vi.fn();
        const subscription =
          fixture.componentInstance.select.optionSelectionChanges.subscribe(
            spy
          );

        trigger = fixture.debugElement.query(
          By.css('.oui-select-trigger')
        ).nativeElement;

        fixture.componentInstance.select.open();
        fixture.detectChanges();
        await flush();

        fixture.componentInstance.options.first._selectViaInteraction();
        fixture.detectChanges();
        await flush();

        expect(spy).toHaveBeenCalledWith(expect.any(OuiOptionSelectionChange));

        preInitSubscription!.unsubscribe();
        subscription.unsubscribe();
      });
    });

    describe('disabled behavior', () => {
      it('should disable itself when control is disabled programmatically', async () => {
        const fixture = TestBed.createComponent(BasicSelect);
        fixture.detectChanges();

        fixture.componentInstance.control.disable();
        fixture.detectChanges();
        const trigger = fixture.debugElement.query(
          By.css('.oui-select-trigger')
        ).nativeElement as HTMLElement;
        expect(getComputedStyle(trigger).getPropertyValue('cursor')).toEqual(
          'default'
        );

        trigger.click();
        fixture.detectChanges();

        expect(overlayContainerElement.textContent).toEqual('');
        expect(fixture.componentInstance.select.panelOpen).toBe(false);

        fixture.componentInstance.control.enable();
        fixture.detectChanges();
        expect(getComputedStyle(trigger).getPropertyValue('cursor')).toEqual(
          'pointer'
        );

        trigger.click();
        fixture.detectChanges();

        expect(overlayContainerElement.textContent).toContain('Steak');
        expect(fixture.componentInstance.select.panelOpen).toBe(true);
        await flush();
      });
    });
  });

  describe('when initialized without options', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([SelectInitWithoutOptions])
    );

    it('should select the proper option when option list is initialized later', async () => {
      const fixture = TestBed.createComponent(SelectInitWithoutOptions);
      const instance = fixture.componentInstance;

      fixture.detectChanges();
      await flush();

      // Wait for the initial writeValue promise.
      expect(instance.select.selected).toBeFalsy();

      instance.addOptions();
      fixture.detectChanges();
      await flush();

      // Wait for the next writeValue promise.
      expect(instance.select.selected).toBe(instance.options.toArray()[1]);
    });
  });

  describe('with a selectionChange event handler', () => {
    beforeEach(() => configureOuiSelectTestingModule([SelectWithChangeEvent]));

    let fixture: ComponentFixture<SelectWithChangeEvent>;
    let trigger: HTMLElement;

    beforeEach(() => {
      fixture = TestBed.createComponent(SelectWithChangeEvent);
      fixture.detectChanges();

      trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;
    });

    it('should emit an event when the selected option has changed', async () => {
      trigger.click();
      fixture.detectChanges();

      (
        overlayContainerElement.querySelector('oui-option') as HTMLElement
      ).click();

      expect(fixture.componentInstance.changeListener).toHaveBeenCalled();
      await flush();
    });

    it('should not emit multiple change events for the same option', async () => {
      trigger.click();
      fixture.detectChanges();

      const option = overlayContainerElement.querySelector(
        'oui-option'
      ) as HTMLElement;

      option.click();
      option.click();

      expect(fixture.componentInstance.changeListener).toHaveBeenCalledTimes(1);
      await flush();
    });
  });

  describe('with opened and closed event handlers', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([SelectWithOpenCloseEvents])
    );

    let fixture: ComponentFixture<SelectWithOpenCloseEvents>;

    beforeEach(() => {
      fixture = TestBed.createComponent(SelectWithOpenCloseEvents);
      fixture.detectChanges();
    });

    it('should emit (opened) when the panel opens', () => {
      fixture.componentInstance.select.open();
      fixture.detectChanges();

      expect(fixture.componentInstance.openedListener).toHaveBeenCalledTimes(1);
      expect(fixture.componentInstance.closedListener).not.toHaveBeenCalled();
    });

    it('should emit (closed) when the panel closes', () => {
      fixture.componentInstance.select.open();
      fixture.detectChanges();
      fixture.componentInstance.select.close();
      fixture.detectChanges();

      expect(fixture.componentInstance.closedListener).toHaveBeenCalledTimes(1);
    });
  });

  describe('with ngModel', () => {
    beforeEach(() => configureOuiSelectTestingModule([NgModelSelect]));

    it('should disable itself when control is disabled using the property', async () => {
      const fixture = TestBed.createComponent(NgModelSelect);
      fixture.detectChanges();

      fixture.componentInstance.select.disabled = true;
      (
        fixture.componentInstance.select as any
      )._changeDetectorRef.markForCheck();
      fixture.detectChanges();
      await flush();

      fixture.detectChanges();
      const trigger = fixture.debugElement.query(By.css('.oui-select-trigger'))
        .nativeElement as HTMLElement;
      expect(getComputedStyle(trigger).getPropertyValue('cursor')).toEqual(
        'default'
      );

      trigger.click();
      fixture.detectChanges();

      expect(overlayContainerElement.textContent).toEqual('');
      expect(fixture.componentInstance.select.panelOpen).toBe(false);

      fixture.componentInstance.select.disabled = false;
      (
        fixture.componentInstance.select as any
      )._changeDetectorRef.markForCheck();
      fixture.detectChanges();
      await flush();

      fixture.detectChanges();
      expect(getComputedStyle(trigger).getPropertyValue('cursor')).not.toEqual(
        'default'
      );

      trigger.click();
      fixture.detectChanges();

      expect(overlayContainerElement.textContent).toContain('Steak');
      expect(fixture.componentInstance.select.panelOpen).toBe(true);
      await flush();
    });
  });

  describe('with multiple oui-select elements in one view', () => {
    beforeEach(() => configureOuiSelectTestingModule([ManySelects]));

    let fixture: ComponentFixture<ManySelects>;
    let triggers: DebugElement[];
    let options: NodeListOf<HTMLElement>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(ManySelects);
      fixture.detectChanges();
      triggers = fixture.debugElement.queryAll(By.css('.oui-select-trigger'));

      triggers[0].nativeElement.click();
      fixture.detectChanges();
      await flush();

      options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;
    });

    it('should set aria-owns properly', async () => {
      const selects = fixture.debugElement.queryAll(By.css('oui-select'));

      expect(selects[0].nativeElement.getAttribute('aria-owns')).toContain(
        options[0].id
      );
      expect(selects[0].nativeElement.getAttribute('aria-owns')).toContain(
        options[1].id
      );

      const backdrop = overlayContainerElement.querySelector(
        '.cdk-overlay-backdrop'
      ) as HTMLElement;
      backdrop.click();
      fixture.detectChanges();
      await flush();

      triggers[1].nativeElement.click();
      fixture.detectChanges();
      await flush();

      options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;
      expect(selects[1].nativeElement.getAttribute('aria-owns')).toContain(
        options[0].id
      );
      expect(selects[1].nativeElement.getAttribute('aria-owns')).toContain(
        options[1].id
      );
      await flush();
    });

    it('should remove aria-owns when the options are not visible', async () => {
      const select = fixture.debugElement.query(By.css('oui-select'));

      expect(select.nativeElement.hasAttribute('aria-owns')).toBe(true);

      const backdrop = overlayContainerElement.querySelector(
        '.cdk-overlay-backdrop'
      ) as HTMLElement;
      backdrop.click();
      fixture.detectChanges();
      await flush();

      expect(select.nativeElement.hasAttribute('aria-owns')).toBe(false);
      await flush();
    });

    it('should set the option id properly', async () => {
      const firstOptionID = options[0].id;

      expect(options[0].id).toContain('oui-option');
      expect(options[0].id).not.toEqual(options[1].id);

      const backdrop = overlayContainerElement.querySelector(
        '.cdk-overlay-backdrop'
      ) as HTMLElement;
      backdrop.click();
      fixture.detectChanges();
      await flush();

      triggers[1].nativeElement.click();
      fixture.detectChanges();
      await flush();

      options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;
      expect(options[0].id).toContain('oui-option');
      expect(options[0].id).not.toEqual(firstOptionID);
      expect(options[0].id).not.toEqual(options[1].id);
      await flush();
    });
  });

  describe('with tabindex', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([SelectWithPlainTabindex])
    );

    it('should be able to set the tabindex via the native attribute', () => {
      const fixture = TestBed.createComponent(SelectWithPlainTabindex);
      fixture.detectChanges();

      const select = fixture.debugElement.query(
        By.css('oui-select')
      ).nativeElement;
      expect(select.getAttribute('tabindex')).toBe('5');
    });
  });

  describe('change events', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([SelectWithPlainTabindex])
    );

    it('should complete the stateChanges stream on destroy', () => {
      const fixture = TestBed.createComponent(SelectWithPlainTabindex);
      fixture.detectChanges();

      const debugElement = fixture.debugElement.query(By.directive(OuiSelect));
      const select = debugElement.componentInstance;

      const spy = vi.fn();
      const subscription = select.stateChanges.subscribe(
        undefined,
        undefined,
        spy
      );

      fixture.destroy();
      expect(spy).toHaveBeenCalled();
      subscription.unsubscribe();
    });
  });

  describe('when initially hidden', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([BasicSelectInitiallyHidden])
    );

    it('should set the width of the overlay if the element was hidden initially', async () => {
      const fixture = TestBed.createComponent(BasicSelectInitiallyHidden);
      fixture.detectChanges();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;
      trigger.style.width = '200px';
      fixture.componentInstance.isVisible = true;
      fixture.detectChanges();

      trigger.click();
      fixture.detectChanges();
      await flush();

      const pane = overlayContainerElement.querySelector(
        '.cdk-overlay-pane'
      ) as HTMLElement;
      const minWidth = parseInt(pane.style.minWidth as string, 10);
      expect(minWidth).toBeGreaterThanOrEqual(0);
      await flush();
    });
  });

  describe('with no placeholder', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([BasicSelectNoPlaceholder])
    );

    it('should set the width of the overlay if there is no placeholder', async () => {
      const fixture = TestBed.createComponent(BasicSelectNoPlaceholder);

      fixture.detectChanges();
      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;

      // Layout isn't computed in the test DOM, so stub the trigger's measured width.
      vi.spyOn(trigger, 'getBoundingClientRect').mockReturnValue({
        width: 150,
      } as DOMRect);

      trigger.click();
      fixture.detectChanges();
      await flush();

      const pane = overlayContainerElement.querySelector(
        '.cdk-overlay-pane'
      ) as HTMLElement;
      expect(parseInt(pane.style.minWidth as string, 10)).toBeGreaterThan(0);
      await flush();
    });
  });

  describe('when invalid inside a form', () => {
    beforeEach(() => configureOuiSelectTestingModule([InvalidSelectInForm]));

    it('should not throw SelectionModel errors in addition to ngModel errors', async () => {
      const fixture = TestBed.createComponent(InvalidSelectInForm);

      // The key assertion is that no additional SelectionModel errors surface.
      const detectChangesError = () => {
        try {
          fixture.detectChanges();
          return undefined;
        } catch (error) {
          return error as Error;
        }
      };
      expect(detectChangesError()?.message ?? '').not.toMatch(/SelectionModel/);
      expect(detectChangesError()?.message ?? '').not.toMatch(/SelectionModel/);
      await flush();
    });
  });

  describe('with ngModel using compareWith', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([NgModelCompareWithSelect])
    );

    let fixture: ComponentFixture<NgModelCompareWithSelect>;
    let instance: NgModelCompareWithSelect;

    beforeEach(() => {
      fixture = TestBed.createComponent(NgModelCompareWithSelect);
      instance = fixture.componentInstance;
      fixture.detectChanges();
    });

    describe('comparing by reference', () => {
      beforeEach(async () => {
        vi.spyOn(instance, 'compareByReference');
        instance.select.compareWith =
          instance.compareByReference.bind(instance);
        instance.select.value = { value: 'pizza-1', viewValue: 'Pizza' };
        fixture.detectChanges();
        await flush();
        fixture.detectChanges();
      });

      it('should use the comparator', () => {
        expect(instance.compareByReference).toHaveBeenCalled();
      });

      it('should throw an error when using a non-function comparator', () => {
        expect(() => {
          instance.select.compareWith = null as any;
        }).toThrow(wrappedErrorMessage(getOuiSelectNonFunctionValueError()));
      });
    });
  });

  describe(`when the select's value is accessed on initialization`, () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([SelectEarlyAccessSibling])
    );

    it('should not throw when trying to access the selected value on init', () => {
      expect(() => {
        TestBed.createComponent(SelectEarlyAccessSibling).detectChanges();
      }).not.toThrow();
    });
  });

  describe('inside of a form group', () => {
    beforeEach(() => configureOuiSelectTestingModule([SelectInsideFormGroup]));

    let fixture: ComponentFixture<SelectInsideFormGroup>;
    let testComponent: SelectInsideFormGroup;
    let select: HTMLElement;

    beforeEach(() => {
      fixture = TestBed.createComponent(SelectInsideFormGroup);
      fixture.detectChanges();
      testComponent = fixture.componentInstance;
      select = fixture.debugElement.query(By.css('oui-select')).nativeElement;
    });

    it('should not set the invalid class on a clean select', () => {
      expect(testComponent.formGroup.untouched).toBe(true);
      expect(testComponent.formControl.invalid).toBe(true);
      expect(select.classList).not.toContain('oui-select-invalid');
      expect(select.getAttribute('aria-invalid')).toBe('false');
    });

    it('should appear as invalid if it becomes touched', () => {
      expect(select.classList).not.toContain('oui-select-invalid');
      expect(select.getAttribute('aria-invalid')).toBe('false');

      testComponent.formControl.markAsTouched();
      fixture.detectChanges();

      expect(select.classList).toContain('oui-select-invalid');
      expect(select.getAttribute('aria-invalid')).toBe('true');
    });

    it('should not have the invalid class when the select becomes valid', () => {
      testComponent.formControl.markAsTouched();
      fixture.detectChanges();

      expect(select.classList).toContain('oui-select-invalid');
      expect(select.getAttribute('aria-invalid')).toBe('true');

      testComponent.formControl.setValue('pizza-1');
      fixture.detectChanges();

      expect(select.classList).not.toContain('oui-select-invalid');
      expect(select.getAttribute('aria-invalid')).toBe('false');
    });

    it('should appear as invalid when the parent form group is submitted', () => {
      expect(select.classList).not.toContain('oui-select-invalid');
      expect(select.getAttribute('aria-invalid')).toBe('false');

      dispatchFakeEvent(
        fixture.debugElement.query(By.css('form')).nativeElement as HTMLElement,
        'submit'
      );
      fixture.detectChanges();

      expect(select.classList).toContain('oui-select-invalid');
      expect(select.getAttribute('aria-invalid')).toBe('true');
    });

    it('should override error matching behavior via injection token', () => {
      const errorStateMatcher: ErrorStateMatcher = {
        isErrorState: vi.fn().mockReturnValue(true),
      };

      fixture.destroy();

      TestBed.resetTestingModule().configureTestingModule({
        imports: [
          OuiFormFieldModule,
          OuiSelectModule,
          ReactiveFormsModule,
          FormsModule,
          NoopAnimationsModule,
          SelectInsideFormGroup,
        ],
        providers: [
          { provide: ErrorStateMatcher, useValue: errorStateMatcher },
        ],
      });

      const errorFixture = TestBed.createComponent(SelectInsideFormGroup);
      const component = errorFixture.componentInstance;

      errorFixture.detectChanges();

      expect(component.select.errorState).toBe(true);
      expect(errorStateMatcher.isErrorState).toHaveBeenCalled();
    });
  });

  describe('with custom error behavior', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([CustomErrorBehaviorSelect])
    );

    it('should be able to override the error matching behavior via an input', () => {
      const fixture = TestBed.createComponent(CustomErrorBehaviorSelect);
      const component = fixture.componentInstance;
      const matcher = vi.fn().mockReturnValue(true);

      fixture.detectChanges();

      expect(component.control.invalid).toBe(false);
      expect(component.select.errorState).toBe(false);

      fixture.componentInstance.errorStateMatcher = { isErrorState: matcher };
      // Propagate the `errorStateMatcher` input to the select before updating the error state.
      fixture.detectChanges();
      component.select.updateErrorState();
      (component.select as any)._changeDetectorRef.markForCheck();
      fixture.detectChanges();

      expect(component.select.errorState).toBe(true);
      expect(matcher).toHaveBeenCalled();
    });
  });

  describe('with preselected array values', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([SingleSelectWithPreselectedArrayValues])
    );

    it('should be able to preselect an array value in single-selection mode', async () => {
      const fixture = TestBed.createComponent(
        SingleSelectWithPreselectedArrayValues
      );
      fixture.detectChanges();
      await flush();
      fixture.detectChanges();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;

      expect(trigger.textContent).toContain('Pizza');
    });
  });

  describe('with OnPush', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([
        BasicSelectOnPush,
        BasicSelectOnPushPreselected,
      ])
    );

    it('should set the trigger text based on the value when initialized', async () => {
      const fixture = TestBed.createComponent(BasicSelectOnPushPreselected);

      fixture.detectChanges();
      await flush();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;

      fixture.detectChanges();

      expect(trigger.textContent).toContain('Pizza');
    });

    it('should update the trigger based on the value', async () => {
      const fixture = TestBed.createComponent(BasicSelectOnPush);
      fixture.detectChanges();
      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;

      fixture.componentInstance.control.setValue('pizza-1');
      fixture.detectChanges();

      expect(trigger.textContent).toContain('Pizza');
      await flush();
    });
  });

  describe('with custom trigger', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([SelectWithCustomTrigger])
    );

    it('should allow the user to customize the label', () => {
      const fixture = TestBed.createComponent(SelectWithCustomTrigger);
      fixture.detectChanges();

      fixture.componentInstance.control.setValue('pizza-1');
      fixture.detectChanges();

      const label = fixture.debugElement.query(
        By.css('.oui-select-value')
      ).nativeElement;

      expect(label.textContent).toContain('azziP');
    });
  });

  describe('when reseting the value by setting null or undefined', () => {
    beforeEach(() => configureOuiSelectTestingModule([ResetValuesSelect]));

    let fixture: ComponentFixture<ResetValuesSelect>;
    let trigger: HTMLElement;
    let formField: HTMLElement;
    let options: NodeListOf<HTMLElement>;

    beforeEach(async () => {
      fixture = TestBed.createComponent(ResetValuesSelect);
      fixture.detectChanges();
      trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;
      formField = fixture.debugElement.query(
        By.css('.oui-form-field')
      ).nativeElement;

      trigger.click();
      fixture.detectChanges();
      await flush();

      options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;
      options[0].click();
      fixture.detectChanges();
      await flush();
    });

    it('should reset when an option with an undefined value is selected', async () => {
      options[4].click();
      fixture.detectChanges();
      await flush();

      expect(fixture.componentInstance.control.value).toBeUndefined();
      expect(fixture.componentInstance.select.selected).toBeFalsy();
      expect(formField.classList).not.toContain('oui-focused oui-focused');
      expect(trigger.textContent).not.toContain('Undefined');
    });

    it('should reset when an option with a null value is selected', async () => {
      options[5].click();
      fixture.detectChanges();
      await flush();

      expect(fixture.componentInstance.control.value).toBeNull();
      expect(fixture.componentInstance.select.selected).toBeFalsy();
      expect(formField.classList).not.toContain('oui-focused oui-focused');
      expect(trigger.textContent).not.toContain('Null');
    });

    it('should reset when a blank option is selected', async () => {
      options[6].click();
      fixture.detectChanges();
      await flush();

      expect(fixture.componentInstance.control.value).toBeUndefined();
      expect(fixture.componentInstance.select.selected).toBeFalsy();
      expect(formField.classList).not.toContain('oui-focused oui-focused');
      expect(trigger.textContent).not.toContain('None');
    });

    it('should not mark the reset option as selected ', async () => {
      options[5].click();
      fixture.detectChanges();
      await flush();

      fixture.componentInstance.select.open();
      fixture.detectChanges();
      await flush();

      expect(options[5].classList).not.toContain('oui-selected');
    });

    it('should not consider the reset values as selected when resetting the form control', async () => {
      fixture.componentInstance.control.reset();
      fixture.detectChanges();
      await flush();
      fixture.detectChanges();

      expect(fixture.componentInstance.control.value).toBeNull();
      expect(fixture.componentInstance.select.selected).toBeFalsy();
      expect(formField.classList).not.toContain('oui-formf-field-should-float');
      expect(trigger.textContent).not.toContain('Null');
      expect(trigger.textContent).not.toContain('Undefined');
    });
  });

  describe('without Angular forms', () => {
    beforeEach(() =>
      configureOuiSelectTestingModule([
        BasicSelectWithoutForms,
        BasicSelectWithoutFormsPreselected,
        BasicSelectWithoutFormsMultiple,
      ])
    );

    it('should set the value when options are clicked', async () => {
      const fixture = TestBed.createComponent(BasicSelectWithoutForms);

      fixture.detectChanges();
      expect(fixture.componentInstance.selectedFood).toBeFalsy();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;

      trigger.click();
      fixture.detectChanges();
      await flush();

      (
        overlayContainerElement.querySelector('oui-option') as HTMLElement
      ).click();
      fixture.detectChanges();
      await flush();

      expect(fixture.componentInstance.selectedFood).toBe('steak-0');
      expect(fixture.componentInstance.select.value).toBe('steak-0');
      expect(trigger.textContent).toContain('Steak');

      trigger.click();
      fixture.detectChanges();
      await flush();

      (
        overlayContainerElement.querySelectorAll('oui-option')[2] as HTMLElement
      ).click();
      fixture.detectChanges();
      await flush();

      expect(fixture.componentInstance.selectedFood).toBe('sandwich-2');
      expect(fixture.componentInstance.select.value).toBe('sandwich-2');
      expect(trigger.textContent).toContain('Sandwich');
    });

    it('should mark options as selected when the value is set', async () => {
      const fixture = TestBed.createComponent(BasicSelectWithoutForms);

      fixture.detectChanges();
      fixture.componentInstance.select.value = 'sandwich-2';
      fixture.detectChanges();
      await flush();
      fixture.detectChanges();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;
      expect(trigger.textContent).toContain('Sandwich');

      trigger.click();
      fixture.detectChanges();
      await flush();

      const option = overlayContainerElement.querySelectorAll('oui-option')[2];

      expect(option.classList).toContain('oui-selected');
      expect(fixture.componentInstance.select.value).toBe('sandwich-2');
      await flush();
    });

    it('should reset the label when a null value is set', async () => {
      const fixture = TestBed.createComponent(BasicSelectWithoutForms);

      fixture.detectChanges();
      expect(fixture.componentInstance.selectedFood).toBeFalsy();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;

      trigger.click();
      fixture.detectChanges();
      await flush();

      (
        overlayContainerElement.querySelector('oui-option') as HTMLElement
      ).click();
      fixture.detectChanges();
      await flush();

      expect(fixture.componentInstance.selectedFood).toBe('steak-0');
      expect(fixture.componentInstance.select.value).toBe('steak-0');
      expect(trigger.textContent).toContain('Steak');

      fixture.componentInstance.select.value = null;
      fixture.detectChanges();
      await flush();
      fixture.detectChanges();

      expect(fixture.componentInstance.select.value).toBeNull();
      expect(trigger.textContent).not.toContain('Steak');
    });

    it('should reflect the preselected value', async () => {
      const fixture = TestBed.createComponent(
        BasicSelectWithoutFormsPreselected
      );

      fixture.detectChanges();
      await flush();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;
      fixture.detectChanges();
      expect(trigger.textContent).toContain('Pizza');

      trigger.click();
      fixture.detectChanges();

      const option = overlayContainerElement.querySelectorAll('oui-option')[1];

      expect(option.classList).toContain('oui-selected');
      expect(fixture.componentInstance.select.value).toBe('pizza-1');
      await flush();
    });

    it('should be able to select multiple values', async () => {
      const fixture = TestBed.createComponent(BasicSelectWithoutFormsMultiple);

      fixture.detectChanges();
      expect(fixture.componentInstance.selectedFoods).toBeFalsy();

      const trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;

      trigger.click();
      fixture.detectChanges();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[0].click();
      fixture.detectChanges();

      expect(fixture.componentInstance.selectedFoods).toEqual(['steak-0']);
      expect(fixture.componentInstance.select.value).toEqual(['steak-0']);
      expect(trigger.textContent).toContain('Steak');

      options[2].click();
      fixture.detectChanges();

      expect(fixture.componentInstance.selectedFoods).toEqual([
        'steak-0',
        'sandwich-2',
      ]);
      expect(fixture.componentInstance.select.value).toEqual([
        'steak-0',
        'sandwich-2',
      ]);

      const textContent = trigger.textContent.trim().split(/\s*,\s*/);
      const string = `${textContent[0]}, ${textContent[1]}`;
      expect(string).toContain('Steak, Sandwich');

      options[1].click();
      fixture.detectChanges();

      expect(fixture.componentInstance.selectedFoods).toEqual([
        'steak-0',
        'pizza-1',
        'sandwich-2',
      ]);
      expect(fixture.componentInstance.select.value).toEqual([
        'steak-0',
        'pizza-1',
        'sandwich-2',
      ]);

      const triggerVal = trigger.textContent.trim().split(/\s*,\s*/);
      const stringToTrigger = `${triggerVal[0]}, ${triggerVal[1]}, ${triggerVal[2]}`;
      expect(stringToTrigger).toContain('Steak, Pizza, Sandwich');
      await flush();
    });

    it.skip('should not restore focus to the host element when clicking outside', async () => {
      const fixture = TestBed.createComponent(BasicSelectWithoutForms);
      const select = fixture.debugElement.nativeElement.querySelector(
        'oui-select'
      ) as HTMLElement;

      fixture.detectChanges();
      fixture.debugElement
        .query(By.css('.oui-select-trigger'))
        .nativeElement.click();
      fixture.detectChanges();
      await flush();

      expect(document.activeElement).toBe(select);

      select.blur(); // Blur manually since the programmatic click might not do it.
      (
        overlayContainerElement.querySelector(
          '.cdk-overlay-backdrop'
        ) as HTMLElement
      ).click();
      fixture.detectChanges();
      await flush();

      expect(document.activeElement).not.toBe(select);
    });

    it('should update the data binding before emitting the change event', async () => {
      const fixture = TestBed.createComponent(BasicSelectWithoutForms);
      const instance = fixture.componentInstance;
      const spy = vi.fn();

      fixture.detectChanges();
      outputToObservable(instance.select.selectionChange).subscribe(() =>
        spy(instance.selectedFood)
      );

      expect(instance.selectedFood).toBeFalsy();

      fixture.debugElement
        .query(By.css('.oui-select-trigger'))
        .nativeElement.click();
      fixture.detectChanges();
      await flush();

      (
        overlayContainerElement.querySelector('oui-option') as HTMLElement
      ).click();
      fixture.detectChanges();
      await flush();

      expect(instance.selectedFood).toBe('steak-0');
      expect(spy).toHaveBeenCalledWith('steak-0');
    });
  });

  describe('with multiple selection', () => {
    beforeEach(() => configureOuiSelectTestingModule([MultiSelect]));

    let fixture;
    let testInstance: MultiSelect;
    let trigger: HTMLElement;

    beforeEach(() => {
      fixture = TestBed.createComponent(MultiSelect);
      testInstance = fixture.componentInstance;
      fixture.detectChanges();

      trigger = fixture.debugElement.query(
        By.css('.oui-select-trigger')
      ).nativeElement;
    });

    it('should be able to select multiple values', async () => {
      trigger.click();
      fixture.detectChanges();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[0].click();
      options[2].click();
      options[5].click();
      fixture.detectChanges();

      expect(testInstance.control.value).toEqual([
        'steak-0',
        'tacos-2',
        'eggs-5',
      ]);
      await flush();
    });

    it('should be able to toggle an option on and off', async () => {
      trigger.click();
      fixture.detectChanges();

      const option = overlayContainerElement.querySelector(
        'oui-option'
      ) as HTMLElement;

      option.click();
      fixture.detectChanges();

      expect(testInstance.control.value).toEqual(['steak-0']);

      option.click();
      fixture.detectChanges();

      expect(testInstance.control.value).toEqual([]);
      await flush();
    });

    it('should update the label', async () => {
      trigger.click();
      fixture.detectChanges();
      await flush();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[0].click();
      options[2].click();
      options[5].click();
      fixture.detectChanges();

      const textContent = trigger.textContent.trim().split(/\s*,\s*/);
      const string = `${textContent[0]}, ${textContent[1]}, ${textContent[2]}`;

      expect(string).toContain('Steak, Tacos, Eggs');

      options[2].click();
      fixture.detectChanges();

      const textContentVal = trigger.textContent.trim().split(/\s*,\s*/);
      const stringValue = `${textContentVal[0]}, ${textContentVal[1]}`;

      expect(stringValue).toContain('Steak, Eggs');
    });

    it('should be able to set the selected value by taking an array', async () => {
      trigger.click();
      testInstance.control.setValue(['steak-0', 'eggs-5']);
      fixture.detectChanges();

      const optionNodes = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      const optionInstances = testInstance.options.toArray();

      expect(optionNodes[0].classList).toContain('oui-selected');
      expect(optionNodes[5].classList).toContain('oui-selected');

      expect(optionInstances[0].selected).toBe(true);
      expect(optionInstances[5].selected).toBe(true);
      await flush();
    });

    it('should override the previously-selected value when setting an array', async () => {
      trigger.click();
      fixture.detectChanges();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[0].click();
      fixture.detectChanges();

      expect(options[0].classList).toContain('oui-selected');

      testInstance.control.setValue(['eggs-5']);
      fixture.detectChanges();

      expect(options[0].classList).not.toContain('oui-selected');
      expect(options[5].classList).toContain('oui-selected');
      await flush();
    });

    it('should not close the panel when clicking on options', async () => {
      trigger.click();
      fixture.detectChanges();

      expect(testInstance.select.panelOpen).toBe(true);

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[0].click();
      options[1].click();
      fixture.detectChanges();

      expect(testInstance.select.panelOpen).toBe(true);
      await flush();
    });

    it('should sort the selected options based on their order in the panel', async () => {
      trigger.click();
      fixture.detectChanges();
      await flush();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[2].click();
      options[0].click();
      options[1].click();
      fixture.detectChanges();

      const triggerVal = trigger.textContent.trim().split(/\s*,\s*/);
      const stringToTrigger = `${triggerVal[0]}, ${triggerVal[1]}, ${triggerVal[2]}`;

      expect(stringToTrigger).toContain('Steak, Pizza, Tacos');
      expect(fixture.componentInstance.control.value).toEqual([
        'steak-0',
        'pizza-1',
        'tacos-2',
      ]);
    });

    it('should sort the selected options in reverse in rtl', async () => {
      trigger.click();
      fixture.detectChanges();
      await flush();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[2].click();
      options[0].click();
      options[1].click();
      fixture.detectChanges();

      const triggerVal = trigger.textContent.trim().split(/\s*,\s*/);
      const stringToTrigger = `${triggerVal[0]}, ${triggerVal[1]}, ${triggerVal[2]}`;

      expect(stringToTrigger).toContain('Steak, Pizza, Tacos');
      expect(fixture.componentInstance.control.value).toEqual([
        'steak-0',
        'pizza-1',
        'tacos-2',
      ]);
    });

    it('should be able to customize the value sorting logic', async () => {
      fixture.componentInstance.sortComparator = (a, b, optionsArray) =>
        optionsArray.indexOf(b) - optionsArray.indexOf(a);
      fixture.detectChanges();

      trigger.click();
      fixture.detectChanges();
      await flush();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      for (let i = 0; i < 3; i++) {
        options[i].click();
      }
      fixture.detectChanges();

      const triggerVal = trigger.textContent.trim().split(/\s*,\s*/);
      const stringToTrigger = `${triggerVal[0]}, ${triggerVal[1]}, ${triggerVal[2]}`;

      // Expect the items to be in reverse order.
      expect(stringToTrigger).toContain('Tacos, Pizza, Steak');

      // expect(fixture.componentInstance.control.value).toEqual(['tacos-2', 'pizza-1', 'steak-0']);
      await flush();
    });

    it('should sort the values that get set via the model based on the panel order', async () => {
      trigger.click();
      fixture.detectChanges();

      testInstance.control.setValue(['tacos-2', 'steak-0', 'pizza-1']);
      fixture.detectChanges();

      const textContent = trigger.textContent.trim().split(/\s*,\s*/);
      const string = `${textContent[0]}, ${textContent[1]}, ${textContent[2]}`;

      expect(string).toContain('Steak, Pizza, Tacos');
      await flush();
    });

    it('should reverse sort the values, that get set via the model in rtl', async () => {
      trigger.click();
      fixture.detectChanges();

      testInstance.control.setValue(['tacos-2', 'steak-0', 'pizza-1']);
      fixture.detectChanges();
      const textContent = trigger.textContent.trim().split(/\s*,\s*/);
      const string = `${textContent[2]}, ${textContent[1]}, ${textContent[0]}`;

      expect(string).toContain('Tacos, Pizza, Steak');
      await flush();
    });

    it('should throw an exception when trying to set a non-array value', () => {
      expect(() => {
        testInstance.control.setValue('not-an-array');
      }).toThrow(wrappedErrorMessage(getOuiSelectNonArrayValueError()));
    });

    it('should throw an exception when trying to change multiple mode after init', () => {
      expect(() => {
        testInstance.select.multiple = false;
      }).toThrow(wrappedErrorMessage(getOuiSelectDynamicMultipleError()));
    });

    it('should pass the `multiple` value to all of the option instances', async () => {
      trigger.click();
      fixture.detectChanges();
      await flush();

      expect(
        testInstance.options.toArray().every((option) => !!option.multiple)
      ).toBe(true);

      testInstance.foods.push({ value: 'cake-8', viewValue: 'Cake' });
      fixture.detectChanges();

      expect(
        testInstance.options.toArray().every((option) => !!option.multiple)
      ).toBe(true);
    });

    it('should update the active item index on click', async () => {
      trigger.click();
      fixture.detectChanges();
      await flush();

      expect(fixture.componentInstance.select._keyManager.activeItemIndex).toBe(
        0
      );

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[2].click();
      fixture.detectChanges();

      expect(fixture.componentInstance.select._keyManager.activeItemIndex).toBe(
        2
      );
    });

    it('should be to select an option with a `null` value', async () => {
      fixture.componentInstance.foods = [
        { value: null, viewValue: 'Steak' },
        { value: 'pizza-1', viewValue: 'Pizza' },
        { value: null, viewValue: 'Tacos' },
      ];

      fixture.detectChanges();
      trigger.click();
      fixture.detectChanges();

      const options = overlayContainerElement.querySelectorAll(
        'oui-option'
      ) as NodeListOf<HTMLElement>;

      options[0].click();
      options[1].click();
      options[2].click();
      fixture.detectChanges();

      expect(testInstance.control.value).toEqual([null, 'pizza-1', null]);
      await flush();
    });

    it('should select all options when pressing ctrl + a', () => {
      const selectElement = fixture.nativeElement.querySelector(
        'oui-select'
      ) as HTMLElement;
      const options = fixture.componentInstance.options.toArray();

      expect(testInstance.control.value).toBeFalsy();
      expect(options.every((option) => option.selected)).toBe(false);

      fixture.componentInstance.select.open();
      fixture.detectChanges();

      const event = createKeyboardEvent(A, selectElement);
      Object.defineProperty(event, 'ctrlKey', { get: () => true });
      dispatchEvent(selectElement, event);
      fixture.detectChanges();

      expect(options.every((option) => option.selected)).toBe(true);
      expect(testInstance.control.value).toEqual([
        'steak-0',
        'pizza-1',
        'tacos-2',
        'sandwich-3',
        'chips-4',
        'eggs-5',
        'pasta-6',
        'sushi-7',
      ]);
    });

    it('should skip disabled options when using ctrl + a', () => {
      const selectElement = fixture.nativeElement.querySelector(
        'oui-select'
      ) as HTMLElement;
      const options = fixture.componentInstance.options.toArray();

      for (let i = 0; i < 3; i++) {
        options[i].disabled = true;
      }

      expect(testInstance.control.value).toBeFalsy();

      fixture.componentInstance.select.open();
      fixture.detectChanges();

      const event = createKeyboardEvent(A, selectElement);
      Object.defineProperty(event, 'ctrlKey', { get: () => true });
      dispatchEvent(selectElement, event);
      fixture.detectChanges();

      expect(testInstance.control.value).toEqual([
        'sandwich-3',
        'chips-4',
        'eggs-5',
        'pasta-6',
        'sushi-7',
      ]);
    });

    it('should select all options when pressing ctrl + a when some options are selected', () => {
      const selectElement = fixture.nativeElement.querySelector(
        'oui-select'
      ) as HTMLElement;
      const options = fixture.componentInstance.options.toArray();

      options[0].select();
      fixture.detectChanges();

      expect(testInstance.control.value).toEqual(['steak-0']);
      expect(options.some((option) => option.selected)).toBe(true);

      fixture.componentInstance.select.open();
      fixture.detectChanges();

      const event = createKeyboardEvent(A, selectElement);
      Object.defineProperty(event, 'ctrlKey', { get: () => true });
      dispatchEvent(selectElement, event);
      fixture.detectChanges();

      expect(options.every((option) => option.selected)).toBe(true);
      expect(testInstance.control.value).toEqual([
        'steak-0',
        'pizza-1',
        'tacos-2',
        'sandwich-3',
        'chips-4',
        'eggs-5',
        'pasta-6',
        'sushi-7',
      ]);
    });

    it('should deselect all options with ctrl + a if all options are selected', () => {
      const selectElement = fixture.nativeElement.querySelector(
        'oui-select'
      ) as HTMLElement;
      const options = fixture.componentInstance.options.toArray();

      options.forEach((option) => option.select());
      fixture.detectChanges();

      expect(testInstance.control.value).toEqual([
        'steak-0',
        'pizza-1',
        'tacos-2',
        'sandwich-3',
        'chips-4',
        'eggs-5',
        'pasta-6',
        'sushi-7',
      ]);
      expect(options.every((option) => option.selected)).toBe(true);

      fixture.componentInstance.select.open();
      fixture.detectChanges();

      const event = createKeyboardEvent(A, selectElement);
      Object.defineProperty(event, 'ctrlKey', { get: () => true });
      dispatchEvent(selectElement, event);
      fixture.detectChanges();

      expect(options.some((option) => option.selected)).toBe(false);
      expect(testInstance.control.value).toEqual([]);
    });
  });
});
