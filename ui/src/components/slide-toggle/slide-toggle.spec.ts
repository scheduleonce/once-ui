import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OuiSlideToggle } from './slide-toggle';
import { OuiSlideToggleModule } from './slide-toggle-module';

describe('OuiSlideToggle', () => {
  let component: OuiSlideToggle;
  let fixture: ComponentFixture<OuiSlideToggle>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OuiSlideToggleModule],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(OuiSlideToggle);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should trigger toggle function event mouse click', () => {
    vi.spyOn(component, 'toggle').mockReturnValue(undefined);
    fixture.nativeElement.children[0].children[0].dispatchEvent(
      new Event('click')
    );
    fixture.detectChanges();
    expect(component.toggle).toHaveBeenCalled();
  });

  it('should update checked on mouse click', () => {
    component.checked.set(true);
    fixture.nativeElement.children[0].children[0].dispatchEvent(
      new Event('click')
    );
    fixture.detectChanges();
    expect(component.checked()).toBeFalsy();
  });

  it('should support null checked values as false', () => {
    component.writeValue(null);

    expect(() => fixture.detectChanges()).not.toThrow();
    expect(component.checked()).toBeFalsy();
    expect(
      fixture.nativeElement.querySelector('input').getAttribute('aria-checked')
    ).toBe('false');
  });

  it('should not change on click when disabled', () => {
    component.checked.set(false);
    component.disabled.set(true);
    fixture.nativeElement.children[0].children[0].dispatchEvent(
      new Event('click')
    );
    fixture.detectChanges();
    expect(component.checked()).toBeFalsy();
  });

  it('should not emit change event on click when disabled', () => {
    const changeSpy = vi.fn();
    component.change.subscribe(changeSpy);
    component.disabled.set(true);
    fixture.detectChanges();

    fixture.nativeElement.children[0].children[0].dispatchEvent(
      new Event('click')
    );
    fixture.detectChanges();

    expect(changeSpy).not.toHaveBeenCalled();
  });

  it('should use user defined id when provided', () => {
    fixture.componentRef.setInput('id', 'test');
    fixture.detectChanges();
    expect(fixture.nativeElement.children[0].children[0]).toBeDefined();
  });
  describe('OuiSlideToggle', () => {
    beforeEach(() => {
      fixture = TestBed.createComponent(OuiSlideToggle);
      component = fixture.componentInstance;
      fixture.componentRef.setInput('id', 'test');
      fixture.detectChanges();
    });

    it('should use user defined id when provided', () => {
      fixture.componentRef.setInput('id', 'test');
      fixture.detectChanges();
      expect(fixture.nativeElement.children[0].children[0].id).toBe('test');
    });
  });
});
