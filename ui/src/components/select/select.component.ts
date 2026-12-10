import { ActiveDescendantKeyManager, FocusMonitor } from '@angular/cdk/a11y';
import { Directionality } from '@angular/cdk/bidi';
import { SelectionModel } from '@angular/cdk/collections';
import {
  A,
  DOWN_ARROW,
  END,
  ENTER,
  HOME,
  LEFT_ARROW,
  RIGHT_ARROW,
  SPACE,
  UP_ARROW,
  hasModifierKey,
  TAB,
} from '@angular/cdk/keycodes';
import { CdkConnectedOverlay } from '@angular/cdk/overlay';
import {
  AfterContentInit,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ContentChild,
  ContentChildren,
  Directive,
  DoCheck,
  ElementRef,
  ErrorHandler,
  booleanAttribute,
  effect,
  input,
  model,
  isDevMode,
  NgZone,
  OnChanges,
  OnDestroy,
  OnInit,
  output,
  QueryList,
  SimpleChanges,
  ViewChild,
  ViewEncapsulation,
  inject,
  HostAttributeToken,
} from '@angular/core';
import {
  outputFromObservable,
  outputToObservable,
} from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormGroupDirective,
  NgControl,
  NgForm,
} from '@angular/forms';
import {
  _countGroupLabelsBeforeOption,
  _getOptionScrollPosition,
  CanDisable,
  CanDisableCtor,
  CanUpdateErrorState,
  CanUpdateErrorStateCtor,
  HasTabIndex,
  HasTabIndexCtor,
  OuiOptionSelectionChange,
  mixinErrorState,
  mixinTabIndex,
  mixinDisabled,
} from '../core';
import { OuiFormField, OuiFormFieldControl } from '../form-field/public-api';
import { DOCUMENT } from '@angular/common';
import { OUI_OPTION_PARENT_COMPONENT, OuiOption } from '../core/option/option';
import { OuiOptgroup } from '../core/option/optgroup';
import { ErrorStateMatcher } from '../core/error/error-options';
import { defer, merge, Observable, Subject } from 'rxjs';
import {
  distinctUntilChanged,
  filter,
  map,
  startWith,
  switchMap,
  take,
  takeUntil,
} from 'rxjs/operators';
import {
  getOuiSelectDynamicMultipleError,
  getOuiSelectNonArrayValueError,
  getOuiSelectNonFunctionValueError,
} from './select-errors';
import { OuiIconRegistry } from '../icon/icon-registery';
import { DomSanitizer } from '@angular/platform-browser';
import { ICONS } from '../core/shared/icons';

let nextUniqueId = 0;

/**
 * The following style constants are necessary to save here in order
 * to properly calculate the alignment of the selected option over
 * the trigger element.
 */

/** The height of each select option. */
export const SELECT_OPTION_HEIGHT = 40;

/** The panel's padding on the x-axis */
export const SELECT_PANEL_PADDING_X = 16;

/** The panel's x axis padding if it is indented (e.g. there is an option group). */
export const SELECT_PANEL_INDENT_PADDING_X = SELECT_PANEL_PADDING_X * 2;

/** The height of the select items in `em` units. */
export const SELECT_ITEM_HEIGHT_EM = 3;

/** The total height of the select panel. */
export const SELECT_PANEL_HEIGHT = 200;

// TODO(josephperrott): Revert to a constant after 2018 spec updates are fully merged.
/**
 * Distance between the panel edge and the option text in
 * multi-selection mode.
 *
 * Calculated as:
 * (SELECT_PANEL_PADDING_X * 1.5) + 20 = 44
 * The padding is multiplied by 1.5 because the checkbox's margin is half the padding.
 * The checkbox width is 16px.
 */
export let SELECT_MULTIPLE_PANEL_PADDING_X = 0;

/**
 * The select panel will only "fit" inside the viewport if it is positioned at
 * this value or more away from the viewport boundary.
 */
export const SELECT_PANEL_VIEWPORT_PADDING = 8;

/** Change event object that is emitted when the select value has changed. */
export class OuiSelectChange {
  constructor(
    /** Reference to the select that emitted the change event. */
    public source: OuiSelect,
    /** Current value of the select that emitted the event. */
    public value: any
  ) {}
}

// Boilerplate for applying mixins to OuiSelect.
/** @docs-private */
export class OuiSelectBase {
  constructor(
    public _elementRef: ElementRef,
    public _defaultErrorStateMatcher: ErrorStateMatcher,
    public _parentForm: NgForm,
    public _parentFormGroup: FormGroupDirective,
    public ngControl: NgControl
  ) {}
}

export const _OuiSelectMixinBase: CanDisableCtor &
  HasTabIndexCtor &
  CanUpdateErrorStateCtor &
  typeof OuiSelectBase = mixinTabIndex(
  mixinDisabled(mixinErrorState(OuiSelectBase))
);

/**
 * Allows the user to customize the trigger that is displayed when the select has a value.
 */
@Directive({
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: 'oui-select-trigger',
  standalone: false,
})
export class OuiSelectTrigger {}

@Component({
  selector: 'oui-select',
  exportAs: 'ouiSelect',
  templateUrl: 'select.html',
  styleUrls: ['select.scss'],
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'tabIndex'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    role: 'listbox',
    '[attr.id]': 'id',
    '[attr.tabindex]': 'tabIndex',
    '[attr.aria-label]': '_getAriaLabel()',
    '[attr.aria-labelledby]': '_getAriaLabelledby()',
    '[attr.aria-required]': 'required.toString()',
    '[attr.aria-disabled]': 'disabled.toString()',
    '[attr.aria-invalid]': 'errorState',
    '[attr.aria-owns]': 'panelOpen ? _optionIds : null',
    '[attr.aria-multiselectable]': 'multiple',
    '[attr.aria-describedby]': '_ariaDescribedby || null',
    '[attr.aria-activedescendant]': '_getAriaActiveDescendant()',
    '[class.oui-select-disabled]': 'disabled',
    '[class.oui-select-invalid]': 'errorState',
    '[class.oui-select-required]': 'required',
    '[class.oui-select-empty]': 'empty',
    '[class.oui-select-inline-edit]': 'inlineEdit()',
    class: 'oui-select oui-input',
    '(keydown)': '_handleKeydown($event)',
    '(focus)': '_onFocus()',
    '(blur)': '_onBlur()',
  },
  providers: [
    { provide: OuiFormFieldControl, useExisting: OuiSelect },
    { provide: OUI_OPTION_PARENT_COMPONENT, useExisting: OuiSelect },
  ],
  standalone: false,
})
export class OuiSelect
  extends _OuiSelectMixinBase
  implements
    AfterContentInit,
    OnChanges,
    OnDestroy,
    OnInit,
    DoCheck,
    ControlValueAccessor,
    CanDisable,
    HasTabIndex,
    OuiFormFieldControl<any>,
    CanUpdateErrorState
{
  private _changeDetectorRef = inject(ChangeDetectorRef);
  private _ngZone = inject(NgZone);
  private _focusMonitor = inject(FocusMonitor);
  private _dir = inject(Directionality, { optional: true })!;
  private _parentFormField = inject(OuiFormField, { optional: true })!;
  ngControl: NgControl;
  private _document = inject(DOCUMENT, { optional: true })!;
  _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  _ouiIconRegistry = inject(OuiIconRegistry);
  private _domSanitizer = inject(DomSanitizer);
  private _errorHandler = inject(ErrorHandler);

  /**Holds selected values after done */
  readonly savedValues = model<any[]>([]);
  /**Done button disabled until dropdown is dirty */
  disableDoneButton = true;
  /** Whether or not the overlay panel is open. */
  private _panelOpen = false;

  /** Whether filling out the select is required in the form. */
  private _required = false;

  /** Whether filling out the select is required in the form. */
  private _actionItems = false;
  private _singleActionItems = false;

  /** Whether the component is in multiple selection mode. */
  private _multiple = false;

  /** The scroll position of the overlay panel, calculated to center the selected option. */
  private _scrollTop = 0;

  /** The placeholder displayed in the trigger of the select. */
  private _placeholder: string;

  /** Search input field **/
  isSearchFieldPresent: boolean;

  /** Unique id for this input. */
  private _uid = `oui-select-${nextUniqueId++}`;

  /** The last measured value for the trigger's client bounding rect. */
  _triggerRect: ClientRect;

  /** The aria-describedby attribute on the select for improved a11y. */
  _ariaDescribedby: string;

  /** The cached font-size of the trigger element. */
  _triggerFontSize = 0;

  /** Deals with the selection logic. */
  _selectionModel: SelectionModel<OuiOption>;

  /** Manages keyboard events for options in the panel. */
  _keyManager: ActiveDescendantKeyManager<OuiOption>;

  /** The IDs of child options to be passed to the aria-owns attribute. */
  _optionIds = '';

  /** The value of the select panel's transform-origin property. */
  _transformOrigin = 'top';

  /** If there is search input field a class is added dynamically to the perfect scrollbar **/
  ouiSelectInputOuterClassName: string;

  /** Adding top class to overlay panel */
  cdkConnectionOverlayPanel = '';

  /**
   * The y-offset of the overlay panel in relation to the trigger's top start corner.
   * This must be adjusted to align the selected option text over the trigger text.
   * when the panel opens. Will change based on the y-position of the selected option.
   */
  _offsetY = 0;

  /**
   * This position config ensures that the top "start" corner of the overlay
   * is aligned with with the top "start" of the origin by default (overlapping
   * the trigger completely). If the panel cannot fit below the trigger, it
   * will fall back to a position above the trigger.
   */
  _positions = [
    {
      originX: 'start',
      originY: 'top',
      overlayX: 'start',
      overlayY: 'top',
    },
    {
      originX: 'start',
      originY: 'bottom',
      overlayX: 'start',
      overlayY: 'bottom',
    },
  ];
  /** Emits whenever the component is destroyed. */
  private readonly _destroy = new Subject<void>();

  private _focused = false;

  /** A name for this control that can be used by `oui-form-field`. */
  controlType = 'oui-select';

  /** Trigger that opens the select. */
  @ViewChild('trigger') trigger: ElementRef;

  /** Trigger that opens the select. */
  @ViewChild('ddCancelButton', { read: ElementRef }) ddCancelButton: ElementRef;

  /** Trigger that opens the select. */
  @ViewChild('ddDoneButton', { read: ElementRef }) ddDoneButton: ElementRef;

  /** Trigger that opens the select. */
  @ViewChild('singleButton', { read: ElementRef }) singleButton: ElementRef;

  /** Panel containing the select options. */
  @ViewChild('panel', { read: ElementRef }) panel: ElementRef;

  private _value: any;

  /**
   * Function used to sort the values in a select in multiple mode.
   * Follows the same logic as `Array.prototype.sort`.
   */
  readonly sortComparator =
    input<(a: OuiOption, b: OuiOption, options: OuiOption[]) => number>();

  /** Aria label of the select. If not specified, the placeholder will be used as label. */
  readonly ariaLabel = model('', { alias: 'aria-label' });

  /** Input that can be used to specify the `aria-labelledby` attribute. */
  readonly ariaLabelledby = model<string | undefined>(undefined, {
    alias: 'aria-labelledby',
  });
  readonly large = input(false, { transform: booleanAttribute });
  readonly inlineEdit = model<boolean>(false);
  _monitorSubscription: any;
  previouslySelected: any[] = [];
  setSelectedOptions: string[] = [];

  private _id: string;

  /** Event emitted when the select panel has been toggled. */
  readonly openedChange = output<boolean>();

  /** Combined stream of all of the child options' change events. */
  readonly optionSelectionChanges: Observable<OuiOptionSelectionChange> = defer(
    (): Observable<OuiOptionSelectionChange> => {
      if (this.options) {
        return merge(
          ...this.options.map((option) =>
            outputToObservable(option.onSelectionChange)
          )
        );
      }

      return this._ngZone.onStable.asObservable().pipe(
        take(1),
        switchMap(() => this.optionSelectionChanges)
      );
    }
  );

  /**
   * Event that emits whenever the raw value of the select changes. This is here primarily
   * to facilitate the two-way binding for the `value` input.
   *
   * @docs-private
   */
  readonly valueChange = output<any>();

  /** Object used to control when error messages are shown. */
  errorStateMatcher: ErrorStateMatcher;
  readonly errorStateMatcherInput = input<ErrorStateMatcher | undefined>(
    undefined,
    { alias: 'errorStateMatcher' }
  );

  /** All of the defined select options. */
  @ContentChildren(OuiOption, { descendants: true })
  options: QueryList<OuiOption>;

  /** Event emitted when the select has been opened. */
  // eslint-disable-next-line @angular-eslint/no-output-rename
  readonly _openedStream: Observable<void> = outputToObservable(
    this.openedChange
  ).pipe(
    filter((o) => o),
    map(() => {})
  );

  /** Event emitted when the select has been closed. */
  // eslint-disable-next-line @angular-eslint/no-output-rename
  readonly _closedStream: Observable<void> = outputToObservable(
    this.openedChange
  ).pipe(
    filter((o) => !o),
    map(() => {
      this.isSearchFieldPresent = false;
    })
  );

  /** Output for `(opened)`: emits when the select has been opened. */
  readonly openedOutput = outputFromObservable(this._openedStream, {
    alias: 'opened',
  });

  /** Output for `(closed)`: emits when the select has been closed. */
  readonly closedOutput = outputFromObservable(this._closedStream, {
    alias: 'closed',
  });

  /** Event emitted when the selected value has been changed by the user. */
  readonly selectionChange = output<OuiSelectChange>();

  /** Event emitted when the selected value has been changed and saved by the user. */
  readonly saveSelectionChange = output<OuiSelectChange>();

  /** Can pass any method to be triggered on singleActionItem click. */
  readonly singleSelectionChange = output<void>();

  /** All of the defined groups of options. */
  @ContentChildren(OuiOptgroup) optionGroups: QueryList<OuiOptgroup>;

  /** User-supplied override of the trigger element. */
  @ContentChild(OuiSelectTrigger)
  customTrigger: OuiSelectTrigger;

  /** Classes to be passed to the select panel. Supports the same syntax as `ngClass`. */
  readonly panelClass = input<
    string | string[] | Set<string> | { [key: string]: any }
  >();

  /** Overlay pane containing the options. */
  @ViewChild(CdkConnectedOverlay)
  overlayDir: CdkConnectedOverlay;

  /** Emits when the panel element is finished transforming in. */
  _panelDoneAnimatingStream = new Subject<string>();

  /** Comparison function to specify which option is displayed. Defaults to object equality. */
  private _compareWith = (o1: any, o2: any) => o1 === o2;

  /** Whether the select is focused. */
  get focused(): boolean {
    return this._focused || this._panelOpen;
  }
  /**
   * @deprecated Setter to be removed as this property is intended to be readonly.
   */
  set focused(value: boolean) {
    this._focused = value;
  }
  /** `View -> model callback called when value changes` */
  _onChange: (value: any) => void = () => {};

  /** `View -> model callback called when select has been touched` */
  _onTouched = () => {};

  /** Placeholder to be shown if no value has been selected. */
  readonly placeholderInput = input<string | undefined>(undefined, {
    alias: 'placeholder',
  });
  get placeholder(): string {
    return this._placeholder;
  }
  set placeholder(value: string) {
    this._placeholder = value;
    this.stateChanges.next();
  }

  /** In case of multiple the cancelLabel to be shown on cancel action button. */
  readonly cancelLabel = input('Cancel');

  /** In case of multiple the doneLabel to be shown on apply action button. */
  readonly doneLabel = input('Done');

  /** In case of singleSelect and multiSelect the singleActionLabel to be shown on actionItem. */
  readonly singleActionLabel = input('New action button');

  /** Whether the user should be allowed to select multiple options. */
  readonly multipleInput = input(false, {
    alias: 'multiple',
    transform: booleanAttribute,
  });
  get multiple(): boolean {
    return this._multiple;
  }
  set multiple(value: boolean) {
    const newValue = booleanAttribute(value);
    if (this._selectionModel && this._multiple !== newValue) {
      throw getOuiSelectDynamicMultipleError();
    }

    this._multiple = newValue;
  }

  /** Whether the action items are required and use saveSelectionChange instead of selectionChange. */
  readonly actionItemsInput = input(false, {
    alias: 'actionItems',
    transform: booleanAttribute,
  });
  get actionItems(): boolean {
    return this._actionItems;
  }
  set actionItems(value: boolean) {
    if (this._multiple) {
      this._actionItems = booleanAttribute(value);
      this.stateChanges.next();
    }
  }

  readonly singleActionItemInput = input(false, {
    alias: 'singleActionItem',
    transform: booleanAttribute,
  });
  get singleActionItem(): boolean {
    return this._singleActionItems;
  }
  set singleActionItem(value: boolean) {
    this._singleActionItems = booleanAttribute(value);
    this.stateChanges.next();
  }

  /** Whether the user should be allowed to select no option in case of multiple options. */
  readonly allowNoSelection = input(false, { transform: booleanAttribute });

  /** Whether to center the active option over the trigger. */
  readonly disableOptionCentering = input(false, {
    transform: booleanAttribute,
  });

  /**
   * Function to compare the option values with the selected values. The first argument
   * is a value from an option. The second is a value from the selection. A boolean
   * should be returned.
   */
  readonly compareWithInput = input<
    ((o1: any, o2: any) => boolean) | undefined
  >(undefined, { alias: 'compareWith' });
  get compareWith() {
    return this._compareWith;
  }
  set compareWith(fn: (o1: any, o2: any) => boolean) {
    if (typeof fn !== 'function') {
      throw getOuiSelectNonFunctionValueError();
    }
    this._compareWith = fn;
    if (this._selectionModel) {
      this._initializeSelection();
    }
  }

  /** Value of the select control. */
  readonly valueInput = input<any>(undefined, { alias: 'value' });
  get value(): any {
    return this._value;
  }
  set value(newValue: any) {
    if (newValue !== this._value) {
      this.writeValue(newValue);
      this._value = newValue;
    }
  }

  /** Whether the component is required. */
  readonly requiredInput = input(false, {
    alias: 'required',
    transform: booleanAttribute,
  });
  get required(): boolean {
    return this._required;
  }
  set required(value: boolean) {
    this._required = booleanAttribute(value);
    this.stateChanges.next();
  }

  /** Unique id of the element. */
  readonly idInput = input<string | undefined>(undefined, { alias: 'id' });
  get id(): string {
    return this._id;
  }
  set id(value: string) {
    this._id = value || this._uid;
    this.stateChanges.next();
  }

  /**
   * Function to compare the option values with the selected values. The first argument
   * is a value from an option. The second is a value from the selection. A boolean
   * should be returned.
   */
  constructor() {
    const _defaultErrorStateMatcher = inject(ErrorStateMatcher);
    const elementRef = inject(ElementRef);
    const _parentForm = inject(NgForm, { optional: true })!;
    const _parentFormGroup = inject(FormGroupDirective, { optional: true })!;
    const ngControl = inject(NgControl, { self: true, optional: true })!;
    const tabIndex = inject(new HostAttributeToken('tabindex'), {
      optional: true,
    })!;

    super(
      elementRef,
      _defaultErrorStateMatcher,
      _parentForm,
      _parentFormGroup,
      ngControl
    );
    this.ngControl = ngControl;

    effect(() => {
      this.errorStateMatcher =
        this.errorStateMatcherInput() as ErrorStateMatcher;
      this.placeholder = this.placeholderInput() as string;
      this.multiple = this.multipleInput();
      this.actionItems = this.actionItemsInput();
      this.singleActionItem = this.singleActionItemInput();
      this.required = this.requiredInput();
      this.id = this.idInput() as string;
      const compareWith = this.compareWithInput();
      if (compareWith !== undefined) {
        this.compareWith = compareWith;
      }
      const value = this.valueInput();
      if (value !== undefined) {
        this.value = value;
      }
      // Track the aria/inline-edit inputs so that host bindings re-evaluate when
      // they change via `setInput` or template bindings.
      this.ariaLabel();
      this.ariaLabelledby();
      this.inlineEdit();
      this._changeDetectorRef.markForCheck();
    });

    this._monitorSubscription = this._focusMonitor
      .monitor(this._elementRef, true)
      .subscribe({
        next: () => this._ngZone.run(() => {}),
        error: (err: Error) => this._errorHandler.handleError(err),
      });
    this._ouiIconRegistry.addSvgIconLiteral(
      `select-arrow-icon`,
      this._domSanitizer.bypassSecurityTrustHtml(ICONS.SELECT_ARROW_ICON)
    );

    if (this.ngControl) {
      // Note: we provide the value accessor through here, instead of
      // the `providers` to avoid running into a circular import.
      this.ngControl.valueAccessor = this;
    }

    this.tabIndex = parseInt(tabIndex, 10) || 0;

    // Force setter to be called in case id was not specified.
    this.id = this.id;
  }

  ngOnInit() {
    // Synchronize the signal input value before the selection model is created,
    // because the constructor effect runs after initialization.
    this._multiple = this.multipleInput();
    this._selectionModel = new SelectionModel<OuiOption>(this.multiple);
    this.stateChanges.next();

    // We need `distinctUntilChanged` here, because some browsers will
    // fire the animation end event twice for the same animation. See:
    // https://github.com/angular/angular/issues/24084
    this._panelDoneAnimatingStream
      .pipe(distinctUntilChanged(), takeUntil(this._destroy))
      .subscribe({
        next: () => {
          if (this.panelOpen) {
            this._scrollTop = 0;
            this.openedChange.emit(true);
          } else {
            this.openedChange.emit(false);
            this.overlayDir.offsetX = 0;
            this._changeDetectorRef.markForCheck();
          }
        },
        error: (err: Error) => this._errorHandler.handleError(err),
      });
  }

  ngAfterContentInit() {
    this._initKeyManager();

    this._selectionModel.changed.pipe(takeUntil(this._destroy)).subscribe({
      next: (event) => {
        event.added.forEach((option) => option.select());
        event.removed.forEach((option) => option.deselect());
      },
      error: (err: Error) => this._errorHandler.handleError(err),
    });
    this.options.changes
      .pipe(startWith(null), takeUntil(this._destroy))
      .subscribe({
        next: () => {
          this._resetOptions();
          this._initializeSelection();
        },
        error: (err: Error) => this._errorHandler.handleError(err),
      });
  }

  ngDoCheck() {
    if (this.ngControl) {
      this.updateErrorState();
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    // Updating the disabled state is handled by `mixinDisabled`, but we need to additionally let
    // the parent form field know to run change detection when the disabled state changes.
    if (changes.disabled) {
      this.stateChanges.next();
    }
  }

  ngOnDestroy() {
    this._monitorSubscription.unsubscribe();
    this._focusMonitor.stopMonitoring(this._elementRef);
    this._destroy.next();
    this._destroy.complete();
    this.stateChanges.complete();
  }

  /** Toggles the overlay panel open or closed. */
  toggle(): void {
    this.disableDoneButton = true;
    if (this.panelOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  /** Opens the overlay panel. */
  open(): void {
    if (
      this.disabled ||
      !this.options ||
      !this.options.length ||
      this._panelOpen
    ) {
      return;
    }

    this._triggerRect = this.trigger.nativeElement.getBoundingClientRect();

    this._panelOpen = true;
    this._keyManager.withHorizontalOrientation(null);

    this._highlightCorrectOption();
    this._changeDetectorRef.markForCheck();
    this.openedChange.emit(true);
    this._elementRef.nativeElement.classList.add(
      'oui-select-list-options-opened'
    );
  }

  /** Closes the overlay panel and focuses the host element. */
  close(): void {
    if (this._panelOpen) {
      this._panelOpen = false;
      this._keyManager.withHorizontalOrientation(this._isRtl() ? 'rtl' : 'ltr');
      this._changeDetectorRef.markForCheck();
      this._onTouched();
      this.openedChange.emit(false);
      this._elementRef.nativeElement.classList.remove(
        'oui-select-list-options-opened'
      );
      setTimeout((_) => (this._document.activeElement as HTMLElement)?.blur());
    }
  }

  /**
   * Sets the select's value. Part of the ControlValueAccessor interface
   * required to integrate with Angular's core forms API.
   *
   * @param value New value to be written to the model.
   */
  writeValue(value: any): void {
    if (this.options) {
      this._setSelectionByValue(value);
    }
  }

  /**
   * Saves a callback function to be invoked when the select's value
   * changes from user input. Part of the ControlValueAccessor interface
   * required to integrate with Angular's core forms API.
   *
   * @param fn Callback to be triggered when the value changes.
   */
  registerOnChange(fn: (value: any) => void): void {
    this._onChange = fn;
  }

  /**
   * Saves a callback function to be invoked when the select is blurred
   * by the user. Part of the ControlValueAccessor interface required
   * to integrate with Angular's core forms API.
   *
   * @param fn Callback to be triggered when the component has been touched.
   */
  registerOnTouched(fn: () => {}): void {
    this._onTouched = fn;
  }

  /**
   * Disables the select. Part of the ControlValueAccessor interface required
   * to integrate with Angular's core forms API.
   *
   * @param isDisabled Sets whether the component is disabled.
   */
  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this._changeDetectorRef.markForCheck();
    this.stateChanges.next();
  }

  /** Whether or not the overlay panel is open. */
  get panelOpen(): boolean {
    return this._panelOpen;
  }

  /** The currently selected option. */
  get selected(): OuiOption | OuiOption[] {
    return this.multiple
      ? this._selectionModel.selected
      : this._selectionModel.selected[0];
  }

  /** The value displayed in the trigger. */
  get triggerValue(): string {
    if (this.empty) {
      return '';
    }
    if (this._multiple) {
      const selectedOptions = this._selectionModel.selected.map(
        (option) => option.viewValueForSelect
      );

      if (this._isRtl()) {
        selectedOptions.reverse();
      }
      return selectedOptions.join(', ');
    }
    return this._selectionModel.selected[0].viewValueForSelect;
  }

  /** Whether the element is in RTL mode. */
  _isRtl(): boolean {
    return this._dir ? this._dir.value === 'rtl' : false;
  }

  /** Handles all keydown events on the select. */
  _handleKeydown(event: KeyboardEvent): void {
    if (!this.disabled) {
      if (this.panelOpen) {
        this._handleOpenKeydown(event);
      } else {
        this._handleClosedKeydown(event);
      }
    }
  }

  /** Handles keyboard events while the select is closed. */
  private _handleClosedKeydown(event: KeyboardEvent): void {
    const keyCode = event.keyCode;
    const isArrowKey =
      keyCode === DOWN_ARROW ||
      keyCode === UP_ARROW ||
      keyCode === LEFT_ARROW ||
      keyCode === RIGHT_ARROW;
    const isOpenKey = keyCode === ENTER || keyCode === SPACE;
    const manager = this._keyManager;

    // Open the select on ALT + arrow key to match the native <select>
    if (
      (isOpenKey && !hasModifierKey(event)) ||
      ((this.multiple || event.altKey) && isArrowKey)
    ) {
      event.preventDefault(); // prevents the page from scrolling down when pressing space
      this.open();
    } else if (!this.multiple) {
      if (keyCode === HOME || keyCode === END) {
        if (keyCode === HOME) {
          manager.setFirstItemActive();
        } else {
          manager.setLastItemActive();
        }
        event.preventDefault();
      } else {
        manager.onKeydown(event);
      }
    }
  }

  /** On Tab key press select the buttons at the bottom if singleActionItem is enabled*/
  singleTabKeySelection(singleButtonFocused) {
    const singleButtonRef = this.singleButton
      ?.nativeElement as HTMLButtonElement;
    const searchQueryString = '.oui-select-search-input';
    const searchInput = this._document.querySelector(
      searchQueryString
    ) as HTMLElement;
    if (!singleButtonFocused) {
      setTimeout(() => {
        singleButtonRef.focus();
      });
    } else if (this.isSearchFieldPresent && singleButtonFocused) {
      searchInput?.focus();
    } else {
      this.close();
    }
  }

  /** On Tab key press select the buttons at the bottom if actionItems is enabled and searchbar*/
  private tabKeySelection(focused: boolean, doneDisabled: boolean): void {
    const searchQueryString = '.oui-select-search-input';
    const searchInput = this._document.querySelector(
      searchQueryString
    ) as HTMLElement;
    const doneButtonRef = this.ddDoneButton?.nativeElement;
    const cancelButtonRef = this.ddCancelButton?.nativeElement;
    if (!focused) {
      if (!doneDisabled && !doneButtonRef.classList.contains('cdk-focused')) {
        doneButtonRef.focus();
      } else if (
        doneDisabled &&
        !cancelButtonRef.classList.contains('cdk-focused')
      ) {
        cancelButtonRef.focus();
      } else {
        cancelButtonRef.focus();
      }
    } else {
      if (doneDisabled && cancelButtonRef.classList.contains('cdk-focused')) {
        this.close();
      } else if (
        !doneDisabled &&
        cancelButtonRef.classList.contains('cdk-focused')
      ) {
        if (this.isSearchFieldPresent) {
          searchInput?.focus();
        } else {
          doneButtonRef.focus();
        }
      } else {
        cancelButtonRef.focus();
      }
    }
  }
  /** Handles TAB press when panel is open to focus the cancel || done button */
  tabbedKeyMethod(event: KeyboardEvent) {
    const manager = this._keyManager;
    const isTabKey = event.code === 'Tab';
    const doneDisabled: boolean = this.ddDoneButton?.nativeElement['disabled'];
    const cancelFocused: boolean =
      this.ddCancelButton?.nativeElement.classList.contains('cdk-focused');
    const singleButtonFocused: boolean =
      this.singleButton?.nativeElement.classList.contains('cdk-focused');
    if (isTabKey) {
      if (this.multiple) {
        event.preventDefault();
        event.stopPropagation();
        manager.setActiveItem(-1);
        if (this.actionItems) {
          this.tabKeySelection(cancelFocused, doneDisabled);
        } else if (this.singleActionItem) {
          this.singleTabKeySelection(singleButtonFocused);
        }
      } else if (!this.multiple && this.singleActionItem) {
        event.preventDefault();
        event.stopPropagation();
        manager.setActiveItem(-1);
        this.singleTabKeySelection(singleButtonFocused);
      } else {
        this.close();
      }
    }
  }
  /**Home || End keys pressed */
  homeOrEndPressed(
    keyCode: number,
    manager: ActiveDescendantKeyManager<OuiOption>
  ) {
    if (keyCode === HOME) {
      manager.setFirstItemActive();
    } else {
      manager.setLastItemActive();
    }
  }
  /** Check if search input field is present in select box */
  searchCheck() {
    const searchField = <HTMLInputElement>event.target;
    return (
      searchField &&
      searchField.tagName &&
      searchField.tagName.toLowerCase() === 'input'
    );
  }
  /** Handles keyboard events when the selected is open. */
  private _handleOpenKeydown(event: KeyboardEvent): void {
    const keyCode = event.keyCode;
    const isArrowKey = keyCode === DOWN_ARROW || keyCode === UP_ARROW;
    const manager = this._keyManager;
    const normalNavigationCheck =
      (keyCode !== TAB || !this.multiple) &&
      !(keyCode === ENTER || keyCode === SPACE);
    // Handles TAB press when panel is open to focus the cancel || done button
    this.tabbedKeyMethod(event);
    // There is search field inside the list
    if (this.searchCheck()) {
      this.isSearchFieldPresent = true;
      if (keyCode === SPACE) {
        return;
      }
    }
    if (keyCode === HOME || keyCode === END) {
      event.preventDefault();
      this.homeOrEndPressed(keyCode, manager);
    } else if (isArrowKey && event.altKey) {
      // Close the select on ALT + arrow key to match the native <select>
      event.preventDefault();
      this.close();
    } else if (
      (keyCode === ENTER || keyCode === SPACE) &&
      manager.activeItem &&
      !hasModifierKey(event)
    ) {
      event.preventDefault();
      manager.activeItem._selectViaInteraction();
    } else if (this._multiple && keyCode === A && event.ctrlKey) {
      event.preventDefault();
      this.handleCtrlKey();
    } else if (normalNavigationCheck) {
      // Check for non multiple select dropdown that the key pressed is not Tab, Space, Enter
      if (!this.isSearchFieldPresent) this.focus();
      this.handleScrolling(manager, event, isArrowKey, keyCode);
    }
  }

  /**
   * Handle ctrl key
   */
  private handleCtrlKey() {
    const hasDeselectedOptions = this.options.some(
      (opt) => !opt.disabled && !opt.selected
    );

    this.options.forEach((option) => {
      if (!option.disabled) {
        if (hasDeselectedOptions) {
          option.select();
        } else {
          option.deselect();
        }
      }
    });
  }

  /**
   * @param manager
   * @param event
   * @param isArrowKey
   * @param keyCode
   */
  private handleScrolling(
    manager: ActiveDescendantKeyManager<OuiOption>,
    event: KeyboardEvent,
    isArrowKey: boolean,
    keyCode: number
  ) {
    const previouslyFocusedIndex = manager.activeItemIndex;

    manager.onKeydown(event);

    if (
      this._multiple &&
      isArrowKey &&
      event.shiftKey &&
      manager.activeItem &&
      manager.activeItemIndex !== previouslyFocusedIndex
    ) {
      manager.activeItem._selectViaInteraction();
    }
    if (isArrowKey && manager.activeItemIndex !== previouslyFocusedIndex) {
      this._scrollToOption();
    } else {
      // First or last
      if (keyCode === DOWN_ARROW) {
        manager.setFirstItemActive();
        this._setScrollTop(0);
      }
      if (keyCode === UP_ARROW) {
        manager.setLastItemActive();
        this._scrollToOption();
      }
    }
  }

  _onFocus() {
    if (!this.disabled) {
      this._focused = true;
      this.stateChanges.next();
    }
  }

  /**
   * Calls the touched callback only if the panel is closed. Otherwise, the trigger will
   * "blur" to the panel when it opens, causing a false positive.
   */
  _onBlur() {
    this._focused = false;
    // this.isSearchFieldPresent = false;

    if (!this.disabled && !this.panelOpen) {
      this._onTouched();
      this._changeDetectorRef.markForCheck();
      this.stateChanges.next();
    }
  }

  /**
   * Callback that is invoked when the overlay panel has been attached.
   */
  _onAttached(): void {
    this.overlayDir.positionChange.pipe(take(1)).subscribe({
      next: () => {
        this._setPseudoCheckboxPaddingSize();
        this._changeDetectorRef.detectChanges();
        this.panel.nativeElement.scrollTop = this._scrollTop;
      },
      error: (err: Error) => this._errorHandler.handleError(err),
    });
  }

  /** Returns the theme to be used on the panel. */
  _getPanelTheme(): string {
    return this._parentFormField ? `oui-${this._parentFormField.color}` : '';
  }

  // TODO(josephperrott): Remove after 2018 spec updates are fully merged.
  /** Sets the pseudo checkbox padding size based on the width of the pseudo checkbox. */
  private _setPseudoCheckboxPaddingSize() {
    if (!SELECT_MULTIPLE_PANEL_PADDING_X && this.multiple) {
      const pseudoCheckbox = this.panel.nativeElement.querySelector(
        '.oui-pseudo-checkbox'
      );
      if (pseudoCheckbox) {
        SELECT_MULTIPLE_PANEL_PADDING_X =
          SELECT_PANEL_PADDING_X * 1.5 + <number>pseudoCheckbox.offsetWidth;
      }
    }
  }

  /** Whether the select has a value. */
  get empty(): boolean {
    return !this._selectionModel || this._selectionModel.isEmpty();
  }

  private _initializeSelection(): void {
    // Defer setting the value in order to avoid the "Expression
    // has changed after it was checked" errors from Angular.
    Promise.resolve().then(() => {
      this._setSelectionByValue(
        this.ngControl ? this.ngControl.value : this._value
      );
      if (this.multiple) {
        this._highlightFirstFilteredOption();
      }
    });
  }

  /**
   * Sets the selected option based on a value. If no option can be
   * found with the designated value, the select trigger is cleared.
   */
  private _setSelectionByValue(value: any): void {
    if (this.multiple && value) {
      if (!Array.isArray(value)) {
        throw getOuiSelectNonArrayValueError();
      }

      this._selectionModel.clear();
      value.forEach((currentValue: any) => this._selectValue(currentValue));
      this._sortValues();
    } else {
      this._selectionModel.clear();
      const correspondingOption = this._selectValue(value);
      // Shift focus to the active item. Note that we shouldn't do this in multiple
      // mode, because we don't know what option the user interacted with last.
      if (correspondingOption) {
        this._keyManager.setActiveItem(correspondingOption);
      }
    }
    this._changeDetectorRef.markForCheck();
  }

  /**
   * Finds and selects and option based on its value.
   *
   * @returns Option that has the corresponding value.
   */
  private _selectValue(value: any): OuiOption | undefined {
    const correspondingOption = this.options.find((option: OuiOption) => {
      try {
        // Treat null as a special reset value.
        return option.value != null && this._compareWith(option.value, value);
      } catch (error) {
        if (isDevMode()) {
          // Notify developers of errors in their comparator.
          console.warn(error);
        }
        return false;
      }
    });

    if (correspondingOption) {
      this._selectionModel.select(correspondingOption);
    }

    return correspondingOption;
  }

  /** Sets up a key manager to listen to keyboard events on the overlay panel. */
  private _initKeyManager() {
    this._keyManager = new ActiveDescendantKeyManager<OuiOption>(this.options)
      .withTypeAhead()
      .withVerticalOrientation()
      .withHorizontalOrientation(this._isRtl() ? 'rtl' : 'ltr')
      .withAllowedModifierKeys(['shiftKey']);

    this._keyManager.tabOut.pipe(takeUntil(this._destroy)).subscribe({
      next: () => {
        // Restore focus to the trigger before closing. Ensures that the focus
        // position won't be lost if the user got focus into the overlay.
        if (!this.singleActionItem) {
          this.focus();
          this.close();
        }
      },
      error: (err: Error) => this._errorHandler.handleError(err),
    });

    this._keyManager.change.pipe(takeUntil(this._destroy)).subscribe({
      next: () => {
        if (this._panelOpen && this.panel) {
          // Panel is opened
          // Need not to scroll
        } else if (
          !this._panelOpen &&
          !this.multiple &&
          this._keyManager.activeItem
        ) {
          this._keyManager.activeItem._selectViaInteraction();
        }
      },
      error: (err: Error) => this._errorHandler.handleError(err),
    });
  }

  /** Drops current option subscriptions and IDs and resets from scratch. */
  private _resetOptions(): void {
    const changedOrDestroyed = merge(this.options.changes, this._destroy);
    this.optionSelectionChanges.pipe(takeUntil(changedOrDestroyed)).subscribe({
      next: (event) => {
        this._onSelect(event.source, event.isUserInput);

        if (event.isUserInput && !this.multiple && this._panelOpen) {
          this.close();
          this.focus();
        }
      },
      error: (err: Error) => this._errorHandler.handleError(err),
    });

    // Listen to changes in the internal state of the options and react accordingly.
    // Handles cases like the labels of the selected options changing.
    merge(...this.options.map((option) => option._stateChanges))
      .pipe(takeUntil(changedOrDestroyed))
      .subscribe({
        next: () => {
          this._changeDetectorRef.markForCheck();
          this.stateChanges.next();
        },
        error: (err: Error) => this._errorHandler.handleError(err),
      });

    this._setOptionIds();
  }

  /** Invoked when an option is clicked. */
  private _onSelect(option: OuiOption, isUserInput: boolean): void {
    const wasSelected = this._selectionModel.isSelected(option);

    if (option.value == null && !this._multiple) {
      option.deselect();
      this._selectionModel.clear();
      this._propagateChanges(option.value);
    } else {
      if (option.selected) {
        this._selectionModel.select(option);
      } else {
        this._selectionModel.deselect(option);
      }

      if (isUserInput) {
        this._keyManager.setActiveItem(option);
      }

      if (this.multiple) {
        this._sortValues();

        if (isUserInput) {
          // In case the user selected the option with their mouse, we
          // want to restore focus back to the trigger, in order to
          // prevent the select keyboard controls from clashing with
          // the ones from `oui-option`.
          this.focus();
        }
      }
    }

    if (wasSelected !== this._selectionModel.isSelected(option)) {
      this._propagateChanges();
    }
    if (Array.isArray(this.selected) && this.selected.length <= 0) {
      this.disableDoneButton = true;
    }
    if (
      this.multiple &&
      isUserInput &&
      Array.isArray(this.selected) &&
      this.selected.length > 0
    ) {
      this.disableDoneButton = this._isDoneButtonDisabled();
    }
    this.stateChanges.next();
  }
  discardRecentChanges() {
    this.value = this.savedValues();
    this._setSelectionByValue(this.value);
    this.disableDoneButton = true;
    this.close();
  }
  doneRecentChanges() {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    this.savedValues.set(this.value);
    this.disableDoneButton = true;
    this.previouslySelected = this.setSelectedOptions.slice();
    this.saveSelectionChange.emit(new OuiSelectChange(this, this.value));
    this.close();
  }

  handleSingleActionItemClick() {
    this.singleSelectionChange.emit();
    this.close();
  }

  /** Determine whether the "Done" button should be enabled or disabled based on the selection state */
  _isDoneButtonDisabled() {
    const selectedItems = (this.selected as OuiOption[]).map(
      (option) => option.value
    );
    if (this.allowNoSelection()) {
      return false;
    }
    return selectedItems.length === 0;
  }

  /** Sorts the selected values in the selected based on their order in the panel. */
  private _sortValues() {
    if (this.multiple) {
      const options = this.options.toArray();

      this._selectionModel.sort((a, b) =>
        this.sortComparator()
          ? this.sortComparator()(a, b, options)
          : options.indexOf(a) - options.indexOf(b)
      );
      this.stateChanges.next();
    }
  }

  /** Emits change event to set the model value. */
  private _propagateChanges(fallbackValue?: any): void {
    let valueToEmit: any = null;

    if (this.multiple) {
      valueToEmit = (this.selected as OuiOption[]).map(
        (option) => option.value
      );
    } else {
      valueToEmit = this.selected
        ? (this.selected as OuiOption).value
        : fallbackValue;
    }

    this._value = valueToEmit;
    this.valueChange.emit(valueToEmit);
    this._onChange(valueToEmit);
    this.selectionChange.emit(new OuiSelectChange(this, valueToEmit));
    this._changeDetectorRef.markForCheck();
  }

  /** Records option IDs to pass to the aria-owns property. */
  private _setOptionIds() {
    this._optionIds = this.options.map((option) => option.id).join(' ');
  }

  /**
   * Highlights the selected item. If no option is selected, it will highlight
   * the first item instead.
   */
  private _highlightCorrectOption(): void {
    if (this.multiple) {
      this._highlightFirstFilteredOption();
    } else if (this._keyManager) {
      if (this.empty) {
        this._keyManager.setFirstItemActive();
      } else {
        this._keyManager.setActiveItem(this._selectionModel.selected[0]);
      }
    }
  }

  /**
   * Highlights the first of the filtered options if no element is currently highlighted
   */
  private _highlightFirstFilteredOption(): void {
    if (this._keyManager) {
      const activeElement = this._keyManager.activeItem?._getHostElement();
      // activeElement is not part of DOM if there is no parent element
      if (!activeElement || !activeElement.parentElement) {
        // highlight first element if there is no active element or active element is not part of DOM
        this._keyManager.setFirstItemActive();
      }
    }
  }

  /** Focuses the select element. */
  focus(): void {
    this._elementRef.nativeElement.focus();
  }

  /** Returns the aria-label of the select component. */
  _getAriaLabel(): string | null {
    // If an ariaLabelledby value has been set by the consumer, the select should not overwrite the
    // `aria-labelledby` value by setting the ariaLabel to the placeholder.
    return this.ariaLabelledby() ? null : this.ariaLabel() || this.placeholder;
  }

  /** Returns the aria-labelledby of the select component. */
  _getAriaLabelledby(): string | null {
    if (this.ariaLabelledby()) {
      return this.ariaLabelledby()!;
    }

    return null;
  }

  /** Determines the `aria-activedescendant` to be set on the host. */
  _getAriaActiveDescendant(): string | null {
    if (this.panelOpen && this._keyManager && this._keyManager.activeItem) {
      return this._keyManager.activeItem.id;
    }

    return null;
  }

  /**
   * Implemented as part of OuiFormFieldControl.
   *
   * @docs-private
   */
  setDescribedByIds(ids: string[]) {
    this._ariaDescribedby = ids.join(' ');
  }

  /**
   * Implemented as part of OuiFormFieldControl.
   *
   * @docs-private
   */
  onContainerClick() {
    this.focus();
    this.open();
  }

  /**
   * Implemented as part of OuiFormFieldControl.
   *
   * @docs-private
   */
  get shouldLabelFloat(): boolean {
    return this._panelOpen || !this.empty;
  }

  /**
   * Add outer class to perfect scrollbar
   * This is added only when there is a search field
   */
  ouiSelectInputOuter() {
    this.ouiSelectInputOuterClassName = 'oui-select-input-outer';
  }

  /**
   * Custom overlay class for cdk overlay container
   */
  openCdk() {
    this.overlayDir.positionChange.pipe(take(1)).subscribe({
      next: (e) => {
        this.cdkConnectionOverlayPanel = '';
        if (e.connectionPair.originY === 'top') {
          this.cdkConnectionOverlayPanel = 'select-overlay-top';
        }
        this._changeDetectorRef.detectChanges();
        setTimeout((_) => this._scrollToOption());
      },
      error: (err: Error) => this._errorHandler.handleError(err),
    });

    const cdkOverLayContainer = this._document.querySelector(
      '.cdk-overlay-container'
    );
    const ouiSelectPanel = this._document.querySelector(
      '.oui-select-panel'
    ) as HTMLElement;
    if (cdkOverLayContainer) {
      cdkOverLayContainer.classList.add('oui-select-overlay-container');
    }
    const containerWidth = this._elementRef.nativeElement.offsetWidth;
    if (ouiSelectPanel) {
      ouiSelectPanel.style.width = `${containerWidth}px`;
    }
    const searchQueryString = '.oui-select-search-inner';
    if (this._document.querySelector(searchQueryString)) {
      this.scrollCalc(searchQueryString);
    }
  }
  scrollCalc(selectQueryString: string) {
    const searchInput = this._document.querySelector(
      selectQueryString
    ) as HTMLElement;
    const outter = this._document.querySelector(
      '.oui-select-panel'
    ) as HTMLElement;
    let inner = this._document.querySelector('.oui-option') as HTMLElement;
    if (inner === null) {
      inner = { offsetWidth: 0 } as HTMLElement;
    }
    const scrollbarWidth = outter.offsetWidth - inner.offsetWidth;
    if (scrollbarWidth > 5) {
      searchInput.style.width = `${inner.offsetWidth}px`;
    } else {
      searchInput.style.width = '100%';
    }
  }

  /**
   * Given that we are not actually focusing active options, we must manually adjust scroll
   * to reveal options below the fold. First, we find the offset of the option from the top
   * of the panel. If that offset is below the fold, the new scrollTop will be the offset -
   * the panel height + the option height, so the active option will be just visible at the
   * bottom of the panel. If that offset is above the top of the visible panel, the new scrollTop
   * will become the offset. If that offset is visible within the panel already, the scrollTop is
   * not adjusted.
   */
  private _scrollToOption(): void {
    const manager = this._keyManager;
    const index = manager.activeItemIndex || 0;
    const labelCount = _countGroupLabelsBeforeOption(
      index,
      this.options,
      this.optionGroups
    );
    const selectedOption = manager.activeItem?._getHostElement();
    const selectActionWrapperElement = this._document.querySelector(
      '.oui-select-action-wrapper'
    ) as HTMLElement;
    const selectPanelElement = this._document.querySelector(
      '.oui-select-panel'
    ) as HTMLElement;
    const selectSearchBox = this._document.querySelector(
      '.oui-select-search-inner'
    ) as HTMLElement;
    const selectOptionsWrapper = this._document.querySelector(
      '.oui-select-options-wrapper'
    ) as HTMLElement;
    const labelHeight = labelCount ? (labelCount - 1) * 10 : 0;
    const optionHeight = selectedOption?.clientHeight || SELECT_OPTION_HEIGHT;
    const ouiSelectActionWrapperHeight =
      selectActionWrapperElement?.clientHeight ?? 0;
    const selectSearchBoxheight = selectSearchBox?.clientHeight - 10 || 0;
    const selectPanelHeight =
      selectPanelElement?.clientHeight -
        ouiSelectActionWrapperHeight -
        selectSearchBoxheight -
        20 -
        labelHeight || SELECT_PANEL_HEIGHT;
    const selectOptionsWrapperRect =
      selectOptionsWrapper?.getBoundingClientRect();
    const selectedOptionRect = selectedOption?.getBoundingClientRect();
    const selectedOptionOffset =
      selectedOptionRect?.top -
      selectSearchBoxheight -
      selectOptionsWrapperRect?.top -
      10;
    const scrollTop = this._getScrollTop();
    const newScrollPosition = _getOptionScrollPosition(
      index + labelCount,
      optionHeight,
      scrollTop,
      selectPanelHeight,
      selectedOptionOffset
    );
    this._setScrollTop(newScrollPosition);
  }

  /**
   * Sets the panel scrollTop. This allows us to manually scroll to display options
   * above or below the fold, as they are not actually being focused when active.
   */
  _setScrollTop(scrollTop: number): void {
    if (this.panel) {
      this.panel.nativeElement.querySelector('.oui-select-options').scrollTop =
        scrollTop;
    }
  }

  /** Returns the panel's scrollTop. */
  _getScrollTop(): number {
    return this.panel
      ? this.panel.nativeElement.querySelector('.oui-select-options').scrollTop
      : 0;
  }
}
