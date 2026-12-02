import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OverlayContainer } from '@angular/cdk/overlay';
import { FocusMonitor } from '@angular/cdk/a11y';
import {
  Type,
  Provider,
  Component,
  ViewChild,
  ElementRef,
  ChangeDetectionStrategy,
} from '@angular/core';
import { ComponentFixture, TestBed, inject } from '@angular/core/testing';
import { OuiPanelModule } from './panel-module';
import { OuiPanelTrigger } from './panel-trigger';
import { OuiPanel } from './panel';
import { OuiIconTestingModule } from '../icon/public-api';

/** Advances fake timers by `ms`, then drains microtasks (replaces fakeAsync tick). */
async function tick(ms = 0) {
  vi.advanceTimersByTime(ms);
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

// eslint-disable-next-line @angular-eslint/component-selector
@Component({
  selector: 'oui-fake-icon',
  template: '<ng-content></ng-content>',
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiPanelModule, OuiIconTestingModule],
})
class FakeIcon {}

// eslint-disable-next-line @angular-eslint/component-selector
@Component({
  template: `
    <button [ouiPanelTriggerFor]="panel" #triggerEl>Toggle panel</button>
    <oui-panel #panel>
      <h6>Lorem ipsum, dolor sit amet consectetur</h6>
      <p>Lorem ipsum dolor sit, amet consectetur adipisiciiandae</p>
      <p>Lorem ipsum dolor sit amet</p>
    </oui-panel>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiPanelModule, OuiIconTestingModule],
})
class SimplePanel {
  @ViewChild(OuiPanelTrigger) trigger: OuiPanelTrigger;
  @ViewChild('triggerEl') triggerEl: ElementRef<HTMLElement>;
  @ViewChild(OuiPanel) panel: OuiPanel;
}

describe('OuiPanel', () => {
  let overlayContainer: OverlayContainer;
  let overlayContainerElement: HTMLElement;
  // @ts-ignore
  let focusMonitor: FocusMonitor;
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function createComponent<T>(
    component: Type<T>,
    providers: Provider[] = [],
    extraImports: any[] = []
  ): ComponentFixture<T> {
    TestBed.configureTestingModule({
      imports: [OuiPanelModule, OuiIconTestingModule, ...extraImports],
      providers,
    }).compileComponents();

    inject([OverlayContainer, FocusMonitor], (oc: OverlayContainer) => {
      overlayContainer = oc;
      overlayContainerElement = oc.getContainerElement();
    })();

    return TestBed.createComponent<T>(component);
  }

  afterEach(inject(
    [OverlayContainer],
    (currentOverlayContainer: OverlayContainer) => {
      // Since we're resetting the testing module in some of the tests,
      // we can potentially have multiple overlay containers.
      currentOverlayContainer.ngOnDestroy();
      overlayContainer.ngOnDestroy();
    }
  ));

  it('should open the panel as an idempotent operation', () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toBe('');
    expect(() => {
      fixture.componentInstance.trigger.openPanel();
      fixture.componentInstance.trigger.openPanel();
      fixture.detectChanges();

      expect(overlayContainerElement.querySelector('h6')).toBeTruthy();
      expect(overlayContainerElement.querySelector('p')).toBeTruthy();
      expect(overlayContainerElement.textContent).toContain('Lorem ipsum');
    }).not.toThrow();
  });

  it('should open the panel by mouse-enter on trigger', () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toBe('');
    expect(() => {
      const triggerEl = fixture.componentInstance.triggerEl;
      const event = new Event('mouseenter');
      triggerEl.nativeElement.dispatchEvent(event);
      fixture.detectChanges();

      expect(overlayContainerElement.querySelector('h6')).toBeTruthy();
      expect(overlayContainerElement.querySelector('p')).toBeTruthy();
      expect(overlayContainerElement.textContent).toContain('Lorem ipsum');
    }).not.toThrow();
  });

  it('should close the panel by mouse-leave on trigger after 200ms delay', async () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toBe('');
    // opening dialog
    const triggerEl = fixture.componentInstance.triggerEl;
    const mouseEnter = new Event('mouseenter');
    triggerEl.nativeElement.dispatchEvent(mouseEnter);
    fixture.detectChanges();
    // closing dialog
    const mouseLeave = new Event('mouseleave');
    triggerEl.nativeElement.dispatchEvent(mouseLeave);
    fixture.detectChanges();
    await tick(400);
    expect(overlayContainerElement.textContent).toBe('');
  });

  it('should not close the panel by mouse-leave on trigger before 200ms delay', async () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toBe('');
    // opening dialog
    const triggerEl = fixture.componentInstance.triggerEl;
    const mouseEnter = new Event('mouseenter');
    triggerEl.nativeElement.dispatchEvent(mouseEnter);
    fixture.detectChanges();
    // closing dialog
    const mouseLeave = new Event('mouseleave');
    triggerEl.nativeElement.dispatchEvent(mouseLeave);
    await tick(100);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toContain('Lorem');
  });

  it('should not close the panel by mouse-leave on trigger if mouse-enter event happens on trigger before 200ms', async () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toBe('');
    // mouse enters in trigger
    const triggerEl = fixture.componentInstance.triggerEl;
    let mouseEnter = new Event('mouseenter');
    triggerEl.nativeElement.dispatchEvent(mouseEnter);
    fixture.detectChanges();
    // mouse leave in trigger
    const mouseLeave = new Event('mouseleave');
    triggerEl.nativeElement.dispatchEvent(mouseLeave);
    fixture.detectChanges();
    await tick(100);
    // mouse enters again before 200ms
    mouseEnter = new Event('mouseenter');
    triggerEl.nativeElement.dispatchEvent(mouseEnter);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toContain('Lorem');
  });

  it('should not close the panel by mouse-leave on trigger if mouse-enter event happens on overlay panel before 200ms', async () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toBe('');
    // mouse enters in trigger
    const triggerEl = fixture.componentInstance.triggerEl;
    let mouseEnter = new Event('mouseenter');
    triggerEl.nativeElement.dispatchEvent(mouseEnter);
    fixture.detectChanges();
    // mouse leave in trigger
    const mouseLeave = new Event('mouseleave');
    triggerEl.nativeElement.dispatchEvent(mouseLeave);
    fixture.detectChanges();
    await tick(100);
    // mouse enters again before 200ms
    mouseEnter = new Event('mouseenter');
    overlayContainerElement.dispatchEvent(mouseEnter);
    fixture.detectChanges();
    expect(overlayContainerElement.textContent).toContain('Lorem');
  });

  it('should set the "dialog" role on the overlay panel', () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();
    fixture.componentInstance.trigger.openPanel();
    fixture.detectChanges();

    const overlayPanel = overlayContainerElement.querySelector('.oui-panel');

    expect(overlayPanel).toBeTruthy();

    const role = overlayPanel ? overlayPanel.getAttribute('role') : '';
    expect(role).toBe('dialog');
  });

  it('should mirror non-position host classes onto the overlay and remove them when toggled', async () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();

    const hostEl: HTMLElement =
      fixture.nativeElement.querySelector('oui-panel');
    expect(hostEl).toBeTruthy();

    // Add a custom class on the host and force the panel to copy classes
    hostEl.classList.add('my-custom-host-class');
    // MutationObserver may not run in the test environment, call the copy method directly.
    (fixture.componentInstance.panel as any)._copyHostClasses?.();
    fixture.detectChanges();

    fixture.componentInstance.trigger.openPanel();
    fixture.detectChanges();
    await tick(0);
    fixture.detectChanges();

    let overlayPanel = overlayContainerElement.querySelector(
      '.oui-panel'
    ) as HTMLElement;
    expect(overlayPanel).toBeTruthy();
    expect(overlayPanel.classList.contains('my-custom-host-class')).toBe(true);

    // Remove the host class and ensure overlay no longer has it
    hostEl.classList.remove('my-custom-host-class');
    (fixture.componentInstance.panel as any)._copyHostClasses?.();
    fixture.detectChanges();

    overlayPanel = overlayContainerElement.querySelector(
      '.oui-panel'
    ) as HTMLElement;
    expect(overlayPanel.classList.contains('my-custom-host-class')).toBe(false);
  });

  it('should not mirror position-related classes from the host; position classes come from setPositionClasses()', async () => {
    const fixture = createComponent(SimplePanel, [], [FakeIcon]);
    fixture.detectChanges();

    const hostEl: HTMLElement =
      fixture.nativeElement.querySelector('oui-panel');
    expect(hostEl).toBeTruthy();

    // Intentionally add a position-like class on the host (should be ignored).
    hostEl.classList.add('oui-panel-before');
    // Force the component to use a different position via input setter and apply position classes.
    fixture.componentInstance.panel.xPosition.set('after');
    fixture.componentInstance.panel.yPosition.set('below');
    (fixture.componentInstance.panel as any).setPositionClasses?.(
      'after',
      'below'
    );
    fixture.detectChanges();

    fixture.componentInstance.trigger.openPanel();
    fixture.detectChanges();
    await tick(0);
    fixture.detectChanges();

    const overlayPanel = overlayContainerElement.querySelector(
      '.oui-panel'
    ) as HTMLElement;
    expect(overlayPanel).toBeTruthy();
    // The overlay should reflect the programmatic position classes, not the host-supplied one.
    expect(overlayPanel.classList.contains('oui-panel-after')).toBe(true);
    expect(overlayPanel.classList.contains('oui-panel-before')).toBe(false);
  });
});
