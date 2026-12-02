/** Utility to dispatch any event on a Node. */
export function dispatchEvent(node: Node | Window, event: Event): Event {
  // Browsers expose the event being dispatched as the global `window.event`, which some
  // components read. Mirror that here because not every DOM test environment implements it.
  const globalScope = globalThis as any;
  const previousEvent = globalScope.event;
  Object.defineProperty(globalScope, 'event', {
    value: event,
    configurable: true,
    writable: true,
  });
  try {
    node.dispatchEvent(event);
  } finally {
    Object.defineProperty(globalScope, 'event', {
      value: previousEvent,
      configurable: true,
      writable: true,
    });
  }
  return event;
}

/** Creates a fake event object with any desired event type. */
export function createFakeEvent(
  type: string,
  canBubble = false,
  cancelable = true
) {
  const event = document.createEvent('Event');
  event.initEvent(type, canBubble, cancelable);
  return event;
}

/** Shorthand to dispatch a fake event on a specified node. */
export function dispatchFakeEvent(
  node: Node | Window,
  type: string,
  canBubble?: boolean
): Event {
  return dispatchEvent(node, createFakeEvent(type, canBubble));
}

/** Shorthand to dispatch a keyboard event with a specified key code. */
export function dispatchKeyboardEvent(
  node: Node,
  type: string,
  keyCode: number,
  target?: Element
): KeyboardEvent {
  return dispatchEvent(
    node,
    createKeyboardEvent(type, keyCode, target)
  ) as KeyboardEvent;
}

export function patchElementFocus(element: HTMLElement) {
  element.focus = () => dispatchFakeEvent(element, 'focus');
  element.blur = () => dispatchFakeEvent(element, 'blur');
}

/** Shorthand to dispatch a mouse event on the specified coordinates. */
export function dispatchMouseEvent(
  node: Node,
  type: string,
  x = 0,
  y = 0,
  event = createMouseEvent(type, x, y)
): MouseEvent {
  return dispatchEvent(node, event) as MouseEvent;
}

export function createMouseEvent(type: string, x = 0, y = 0, button = 0) {
  // `initMouseEvent` is not implemented by every DOM test environment (e.g. happy-dom).
  const event = new MouseEvent(type, {
    bubbles: true,
    cancelable: false,
    view: window,
    // A non-zero `detail` keeps the event from looking like a screen reader click.
    detail: 1,
    screenX: x,
    screenY: y,
    clientX: x,
    clientY: y,
    ctrlKey: false,
    altKey: false,
    shiftKey: false,
    metaKey: false,
    button,
    relatedTarget: null,
  });

  // `initMouseEvent` doesn't allow us to pass the `buttons` and
  // defaults it to 0 which looks like a fake event.
  Object.defineProperty(event, 'buttons', { get: () => 1 });

  return event;
}

/** Dispatches a keydown event from an element. */
export function createKeyboardEvent(
  type: string,
  keyCode: number,
  target?: Element,
  key?: string
) {
  // `initKeyboardEvent` is not implemented by every DOM test environment (e.g. happy-dom).
  const event = new KeyboardEvent(type, {
    bubbles: true,
    cancelable: true,
    view: window,
  }) as any;
  const originalPreventDefault = event.preventDefault;

  // Webkit Browsers don't set the keyCode when calling the init export function.
  // See related bug https://bugs.webkit.org/show_bug.cgi?id=16735
  Object.defineProperties(event, {
    keyCode: { get: () => keyCode },
    key: { get: () => key },
    target: { get: () => target },
  });

  // IE won't set `defaultPrevented` on synthetic events so we need to do it manually.
  event.preventDefault = function (...args: any) {
    Object.defineProperty(event, 'defaultPrevented', { get: () => true });
    return originalPreventDefault.apply(this, args);
  };

  return event as Event;
}
/**
 * Gets a RegExp used to detect an angular wrapped error message.
 */
export function wrappedErrorMessage(e: Error) {
  const escapedMessage = e.message.replace(/[|\\{}()[\]^$+*?.]/g, '\\$&');
  return new RegExp(escapedMessage);
}
