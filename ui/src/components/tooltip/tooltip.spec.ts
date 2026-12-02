import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import {
  Component,
  DebugElement,
  ChangeDetectionStrategy,
} from '@angular/core';
import { By } from '@angular/platform-browser';
import { OuiTooltipModule } from './tooltip-module';
import { OuiTooltip } from './tooltip';
import { OverlayModule } from '@angular/cdk/overlay';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';

@Component({
  template: ` <button ouiTooltip>button</button> `,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [OuiTooltipModule],
})
class TestTooltipComponent {}

/** Advances fake timers by `ms`, then drains microtasks (replaces fakeAsync tick). */
async function tick(ms = 0) {
  vi.advanceTimersByTime(ms);
  for (let i = 0; i < 10; i++) {
    await Promise.resolve();
  }
}

describe('Directive: HoverFocus', () => {
  let fixture: ComponentFixture<TestTooltipComponent>;
  let buttonDebugElement: DebugElement;
  let tooltipDirective: OuiTooltip;
  const tooltipMessage = 'this is a tooltip';
  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [
        OuiTooltipModule,
        OverlayModule,
        NoopAnimationsModule,
        TestTooltipComponent,
      ],
    });
    await TestBed.compileComponents();
    fixture = TestBed.createComponent(TestTooltipComponent);
    buttonDebugElement = fixture.debugElement.query(By.css('button'));
    tooltipDirective = buttonDebugElement.injector.get<OuiTooltip>(OuiTooltip);
  });

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should display tooltip on element hover', async () => {
    assertTooltipInstance(tooltipDirective, false);
    tooltipDirective.message.set(tooltipMessage);
    tooltipDirective.show();
    await tick(0); // Tick for the show delay (default is 0)
    expect(tooltipDirective._isTooltipVisible()).toBe(true);
    tooltipDirective.hide();
    await tick(500);
    expect(tooltipDirective._isTooltipVisible()).toBeFalsy();
  });

  it('should display correct message', async () => {
    assertTooltipInstance(tooltipDirective, false);
    tooltipDirective.message.set(tooltipMessage);
    tooltipDirective.show();
    await tick(0); // Tick for the show delay (default is 0)
    expect(tooltipDirective._isTooltipVisible()).toBe(true);
    expect(tooltipDirective._tooltipInstance.message).toBe(tooltipMessage);
    tooltipDirective.hide();
    await tick(500);
    expect(tooltipDirective._isTooltipVisible()).toBeFalsy();
  });

  it('should not display tooltip when disabled', async () => {
    assertTooltipInstance(tooltipDirective, false);
    tooltipDirective.message.set(tooltipMessage);
    tooltipDirective.disabled.set(true);
    tooltipDirective.show();
    await tick(0); // Tick for the show delay (default is 0)
    expect(tooltipDirective._isTooltipVisible()).toBe(false);
  });

  it('should add proper tooltip class', async () => {
    assertTooltipInstance(tooltipDirective, false);
    tooltipDirective.message.set(tooltipMessage);
    (tooltipDirective.tooltipClass as any).set('class');
    tooltipDirective.show();
    await tick(0); // Tick for the show delay (default is 0)
    expect(tooltipDirective._isTooltipVisible()).toBe(true);
    expect(tooltipDirective._tooltipInstance.tooltipClass).toBe('class');
    tooltipDirective.hide();
    await tick(500);
    expect(tooltipDirective._isTooltipVisible()).toBeFalsy();
  });
});

/** Asserts whether a tooltip directive has a tooltip instance. */
function assertTooltipInstance(
  tooltip: OuiTooltip,
  shouldExist: boolean
): void {
  // Cast to a boolean so a failing assertion does not try to stringify the circular _tooltipInstance.
  expect(!!tooltip._tooltipInstance).toBe(shouldExist);
}
