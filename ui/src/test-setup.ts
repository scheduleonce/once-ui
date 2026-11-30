import { ComponentFixture } from '@angular/core/testing';

// zone.js wraps MutationObserver by copying prototype methods, which drops the
// instance methods (observe/disconnect) that happy-dom defines. The CDK overlay
// relies on them, so restore the unwrapped class that zone.js keeps for us.
const zoneMutationObserver = (globalThis as any)
  .__zone_symbol__MutationObserver;
if (zoneMutationObserver) {
  (globalThis as any).MutationObserver = zoneMutationObserver;
}

const originalDetectChanges = ComponentFixture.prototype.detectChanges;
ComponentFixture.prototype.detectChanges = function (checkNoChanges?: boolean) {
  return originalDetectChanges.call(this, checkNoChanges ?? false);
};
