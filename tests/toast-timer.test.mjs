import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { essentialScript } from '../src/demos/essentials-vanilla.mjs';

test('HTML toast pauses its remaining timer while keyboard focus is inside', () => {
  let now = 0, sequence = 0;
  const timers = new Map(), elements = new Map();
  const makeElement = () => ({
    hidden: false, textContent: '', children: [], listeners: {},
    addEventListener(type, callback) { this.listeners[type] = callback; },
    contains(target) { return target === this; },
    focus() {}, setAttribute() {}, replaceChildren() { this.children = []; },
    prepend(row) { this.children.unshift(row); },
  });
  const element = id => {
    if (!elements.has(id)) elements.set(id, makeElement());
    return elements.get(id);
  };
  element('#toast-notice').hidden = true;
  element('#notify-error').hidden = true;
  const advance = milliseconds => {
    now += milliseconds;
    for (const [id, timer] of [...timers]) {
      if (timer.at <= now) { timers.delete(id); timer.callback(); }
    }
  };
  runInNewContext(essentialScript.toast, {
    document: { hidden: false, querySelector: element, createElement: makeElement, addEventListener() {} },
    performance: { now: () => now },
    setTimeout(callback, delay) { const id = ++sequence; timers.set(id, { callback, at: now + delay }); return id; },
    clearTimeout(id) { timers.delete(id); },
  });
  element('#notify-save').onclick();
  advance(2000);
  const slot = element('#toast-slot');
  assert.equal(typeof slot.listeners.focusin, 'function');
  slot.listeners.focusin();
  advance(6000);
  assert.equal(element('#toast-notice').hidden, false);
  slot.listeners.focusout({ relatedTarget: null });
  advance(2999);
  assert.equal(element('#toast-notice').hidden, false);
  advance(1);
  assert.equal(element('#toast-notice').hidden, true);
  assert.equal(element('#notify-history').children.length, 1);
});
