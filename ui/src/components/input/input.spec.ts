import { describe, expect, it } from 'vitest';
import { PlatformModule } from '@angular/cdk/platform';
import {
  Component,
  Type,
  Provider,
  ViewChild,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  UntypedFormControl,
  UntypedFormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { OuiFormFieldModule } from '../form-field/form-field-module';
import { By } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { OuiInput, OuiInputModule } from './index';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { getOuiFormFieldMissingControlError } from '../form-field/form-field-errors';
import {
  OUI_FORM_FIELD_DEFAULT_OPTIONS,
  OuiFormField,
  OuiFormFieldAppearance,
} from '..';

const TEST_IMPORTS = [
  FormsModule,
  ReactiveFormsModule,
  OuiFormFieldModule,
  OuiInputModule,
];

@Component({
  template: `
    <oui-form-field>
      <input oui-input id="test-id" placeholder="test" />
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithId {}

@Component({
  template: `
    <oui-form-field><input oui-input [required]="required" /></oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithRequired {
  required: boolean;
}

@Component({
  template: `
    <oui-form-field><input oui-input [type]="type" /></oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithType {
  type: string;
}

@Component({
  template: `
    <oui-form-field>
      <input oui-input placeholder="Hello" [formControl]="formControl" />
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithFormControl {
  formControl = new UntypedFormControl();
}

@Component({
  template: `
    <form [formGroup]="formGroup">
      <oui-form-field>
        <input oui-input formControlName="subTitleName" />
      </oui-form-field>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithFormControlName {
  formGroup = new UntypedFormGroup({
    subTitleName: new UntypedFormControl('testing value'),
  });
}

@Component({
  template: `
    <oui-form-field
      ><input oui-input [placeholder]="placeholder"
    /></oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputPlaceholderAttrTestComponent {
  placeholder = '';
}

@Component({
  template: `
    <oui-form-field>
      <input oui-input [inlineEdit]="isInlineEdit" />
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithInlineEdit {
  isInlineEdit = true;
}

@Component({
  template: `
    <oui-form-field>
      <input oui-input [inlineEdit]="isInlineEdit" />
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithoutInlineEdit {
  isInlineEdit = false;
}

@Component({
  template: `
    <oui-form-field><input oui-input type="file" /></oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputInvalidTypeTestController {}

@Component({
  template: `
    <oui-form-field>
      <input oui-input type="text" placeholder="Placeholder" />
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputTextTestController {}

@Component({
  template: `
    <oui-form-field>
      <textarea
        oui-input
        [rows]="rows"
        [cols]="cols"
        [wrap]="wrap"
        placeholder="Snacks"
      >
      </textarea>
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputTextareaWithBindings {
  rows = 4;
  cols = 8;
  wrap = 'hard';
}

@Component({
  template: ` <oui-form-field><input /></oui-form-field> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputMissingOuiInputTestController {}

@Component({
  template: `
    <oui-form-field>
      @if (renderInput) {
      <input oui-input />
      }
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithNgIf {
  renderInput = true;
}

@Component({
  template: `
    <oui-form-field [appearance]="appearance">
      <input oui-input placeholder="Placeholder" />
    </oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithAppearance {
  @ViewChild(OuiFormField) formField: OuiFormField;
  appearance: OuiFormFieldAppearance;
}

@Component({
  template: ` <oui-form-field> <input oui-input /> </oui-form-field> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithoutPlaceholder {}

@Component({
  template: `
    <oui-form-field
      ><input oui-input [spellcheck]="spellcheck"
    /></oui-form-field>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: TEST_IMPORTS,
})
class OuiInputWithSpellcheck {
  spellcheck = true;
}

describe('OuiInput without forms', () => {
  it('should add id', () => {
    const fixture = createComponent(OuiInputTextTestController);
    fixture.detectChanges();

    const inputElement: HTMLInputElement = fixture.debugElement.query(
      By.css('input')
    ).nativeElement;

    expect(inputElement.id).toBeTruthy();
  });

  it('should not overwrite existing id', () => {
    const fixture = createComponent(OuiInputWithId);
    fixture.detectChanges();

    const inputElement: HTMLInputElement = fixture.debugElement.query(
      By.css('input')
    ).nativeElement;

    expect(inputElement.id).toBe('test-id');
  });

  it('should update aria-required when required changes', () => {
    const fixture = createComponent(OuiInputWithRequired);
    fixture.detectChanges();

    const inputDebugElement = fixture.debugElement.query(
      By.directive(OuiInput)
    );
    const inputElement: HTMLInputElement = inputDebugElement.nativeElement;

    expect(inputElement.getAttribute('aria-required')).toBe('false');

    fixture.componentInstance.required = true;
    fixture.detectChanges();

    expect(inputElement.getAttribute('aria-required')).toBe('true');
  });

  it('validates that ouiInput child is present', () => {
    const fixture = createComponent(OuiInputMissingOuiInputTestController);

    expect(() => fixture.detectChanges()).toThrow(
      getOuiFormFieldMissingControlError().message
    );
  });

  it('throws when the ouiInput child is removed after initialization', () => {
    const fixture = createComponent(OuiInputWithNgIf);

    expect(() => fixture.detectChanges()).not.toThrow();

    fixture.componentInstance.renderInput = false;
    expect(() => fixture.detectChanges()).toThrow(
      getOuiFormFieldMissingControlError().message
    );
  });

  it('validates the type', () => {
    expect(() => {
      const fixture = createComponent(OuiInputInvalidTypeTestController);
      fixture.detectChanges();
    }).toThrow(/* new OuiInputUnsupportedTypeError('file') */);
  });

  it('updates placeholder when it changes', () => {
    const fixture = createComponent(OuiInputPlaceholderAttrTestComponent);
    fixture.detectChanges();

    const inputDebugElement = fixture.debugElement.query(
      By.directive(OuiInput)
    );
    const inputEl = inputDebugElement.nativeElement as HTMLInputElement;

    expect(inputEl.placeholder).toBe('');

    fixture.componentInstance.placeholder = 'Other placeholder';
    fixture.detectChanges();

    expect(inputEl.placeholder).toBe('Other placeholder');
  });

  it('applies the oui-input-inline-edit class when inlineEdit is true', async () => {
    const fixture = createComponent(OuiInputWithInlineEdit);
    fixture.detectChanges();
    await fixture.whenStable();

    const inputElement: HTMLInputElement = fixture.debugElement.query(
      By.css('input')
    ).nativeElement;

    expect(inputElement.classList.contains('oui-input-inline-edit')).toBe(true);
  });

  it('does not apply the oui-input-inline-edit class when inlineEdit is false', async () => {
    const fixture = createComponent(OuiInputWithoutInlineEdit);
    fixture.detectChanges();
    await fixture.whenStable();

    const inputElement: HTMLInputElement = fixture.debugElement.query(
      By.css('input')
    ).nativeElement;

    expect(inputElement.classList.contains('oui-input-inline-edit')).toBe(
      false
    );
  });

  it('updates required attribute when it changes', () => {
    const fixture = createComponent(OuiInputWithRequired);
    fixture.detectChanges();

    const inputDebugElement = fixture.debugElement.query(
      By.directive(OuiInput)
    );
    const inputEl = inputDebugElement.nativeElement as HTMLInputElement;

    expect(inputEl.required).toBe(false);

    fixture.componentInstance.required = true;
    fixture.detectChanges();

    expect(inputEl.required).toBe(true);
  });

  it('updates type attribute when it changes', () => {
    const fixture = createComponent(OuiInputWithType);
    fixture.detectChanges();

    const inputDebugElement = fixture.debugElement.query(
      By.directive(OuiInput)
    );
    const inputEl = inputDebugElement.nativeElement as HTMLInputElement;

    expect(inputEl.type).toBe('text');

    fixture.componentInstance.type = 'password';
    fixture.detectChanges();

    expect(inputEl.type).toBe('password');
  });

  it('supports textarea', () => {
    const fixture = createComponent(OuiInputTextareaWithBindings);
    fixture.detectChanges();

    const textarea: HTMLTextAreaElement =
      fixture.nativeElement.querySelector('textarea');
    expect(textarea).not.toBeNull();
  });

  it('should not add the `placeholder` attribute if there is no placeholder', () => {
    const fixture = createComponent(OuiInputWithoutPlaceholder);
    fixture.detectChanges();
    const input = fixture.debugElement.query(By.css('input')).nativeElement;

    expect(input.hasAttribute('placeholder')).toBe(false);
  });

  it('updates spellcheck when it changes', () => {
    const fixture = createComponent(OuiInputWithSpellcheck);
    fixture.detectChanges();

    const inputDebugElement = fixture.debugElement.query(
      By.directive(OuiInput)
    );
    const inputEl = inputDebugElement.nativeElement as HTMLInputElement;

    expect(inputEl.spellcheck).toBe(true);

    fixture.componentInstance.spellcheck = false;
    fixture.detectChanges();

    expect(inputEl.spellcheck).toBe(false);
  });
});

describe('OuiInput with forms', () => {
  it('should display the value assigned through formControlName without a value binding', () => {
    const fixture = createComponent(OuiInputWithFormControlName);
    fixture.detectChanges();

    const input = fixture.debugElement.query(By.css('input'))
      .nativeElement as HTMLInputElement;

    expect(input.value).toBe('testing value');

    fixture.componentInstance.formGroup.controls['subTitleName'].setValue(
      'updated value'
    );
    fixture.detectChanges();

    expect(input.value).toBe('updated value');
  });

  it('should update the value when using FormControl.setValue', () => {
    const fixture = createComponent(OuiInputWithFormControl);
    fixture.detectChanges();

    const input = fixture.debugElement
      .query(By.directive(OuiInput))
      .injector.get<OuiInput>(OuiInput);

    expect(input.value).toBeFalsy();

    fixture.componentInstance.formControl.setValue('something');

    expect(input.value).toBe('something');
  });

  it('should display disabled styles when using FormControl.disable()', () => {
    const fixture = createComponent(OuiInputWithFormControl);
    fixture.detectChanges();

    const formFieldEl = fixture.debugElement.query(
      By.css('.oui-form-field')
    ).nativeElement;
    const inputEl = fixture.debugElement.query(By.css('input')).nativeElement;

    expect(formFieldEl.classList.contains('oui-form-field-disabled')).toBe(
      false
    );
    expect(inputEl.disabled).toBe(false);

    fixture.componentInstance.formControl.disable();
    fixture.detectChanges();

    expect(formFieldEl.classList.contains('oui-disabled')).toBe(true);
    expect(inputEl.disabled).toBe(true);

    // TODO: Add coverage for re-enabling the FormControl and verifying that the
    // native input and form-field disabled styling are restored.
    // fixture.componentInstance.formControl.enable();
    // fixture.detectChanges();

    // expect(formFieldEl.classList.contains('oui-disabled')).toBe(false);
    // expect(inputEl.disabled).toBe(false);
  });
});

describe('OuiFormField default options', () => {
  it('should be standard appearance if no default options provided', () => {
    const fixture = createComponent(OuiInputWithAppearance);
    fixture.detectChanges();
    expect(fixture.componentInstance.formField.appearance).toBe('standard');
  });

  it('should be standard appearance if empty default options provided', () => {
    const fixture = createComponent(OuiInputWithAppearance, [
      {
        provide: OUI_FORM_FIELD_DEFAULT_OPTIONS,
        useValue: {},
      },
    ]);

    fixture.detectChanges();
    expect(fixture.componentInstance.formField.appearance).toBe('standard');
  });

  it('should be custom default appearance if custom appearance specified in default options', () => {
    const fixture = createComponent(OuiInputWithAppearance, [
      {
        provide: OUI_FORM_FIELD_DEFAULT_OPTIONS,
        useValue: { appearance: 'underline' },
      },
    ]);
    fixture.detectChanges();
    expect(fixture.componentInstance.formField.appearance).toBe('underline');
  });
});

function createComponent<T>(
  component: Type<T>,
  providers: Provider[] = []
): ComponentFixture<T> {
  TestBed.configureTestingModule({
    imports: [BrowserAnimationsModule, PlatformModule, component],
    providers,
  }).compileComponents();

  return TestBed.createComponent<T>(component);
}
