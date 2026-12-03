import test from 'node:test';
import assert from 'node:assert/strict';
import { buildSync } from 'esbuild';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const compiled = buildSync({ entryPoints: ['src/demos/select-controls.tsx'], bundle: true, platform: 'node', format: 'cjs', packages: 'external', write: false }).outputFiles[0].text;

// Model the centered scene: an in-flow popup temporarily shifts its siblings.
// The first measurement must use the same button position as later openings.
function fixture(viewport = 1024, left = 300) {
  const elements = [], listeners = new Map(), resizeCallbacks = [];
  const element = () => {
    const attrs = {}, events = new Map();
    const node = { style: {}, children: [], className: '', hidden: false,
      classList: { toggle() {} },
      setAttribute: (key, value) => { attrs[key] = String(value); },
      getAttribute: key => attrs[key] ?? null,
      removeAttribute: key => { delete attrs[key]; },
      addEventListener: (name, fn) => { events.set(name, fn); },
      removeEventListener() {},
      append(...children) { this.children.push(...children); },
      replaceChildren(...children) { this.children = children; },
      before() {}, remove() {}, focus() {}, scrollIntoView() {},
      getClientRects() { return [this.getBoundingClientRect()]; },
      getBoundingClientRect() {
        const inFlow = elements.some(e => e.className === 'demo-select-popup' && !e.hidden && e.style.position !== 'fixed' && !e.style.cssText?.includes('position:fixed'));
        return { left: left - (inFlow ? 46 : 0), right: left + 120, top: 200, bottom: 240, width: 120, height: 40 };
      },
      contains: other => node === other || node.children.includes(other),
      fire(name, fields = {}) { events.get(name)?.({ preventDefault() {}, stopPropagation() {}, ...fields }); },
      isConnected: true,
      get scrollHeight() { return 160; },
    };
    elements.push(node);
    return node;
  };
  const scene = element(), select = element();
  const options = [{ textContent: '기본순', text: '기본순' }, { textContent: '이름순', text: '이름순' }];
  Object.assign(select, { dataset: {}, options, selectedOptions: [options[0]], selectedIndex: 0, labels: [], closest: selector => selector === '.scene' ? scene : null });
  select.setAttribute('aria-label', '결과 정렬');
  const document = { createElement: element, createElementNS: element, body: scene,
    addEventListener: (key, fn) => listeners.set(key, fn), removeEventListener() {} };
  const module = { exports: {} };
  runInNewContext(compiled, { module, exports: module.exports, require, document, innerWidth: viewport, innerHeight: 720, window: { addEventListener() {}, removeEventListener() {} }, MutationObserver: class { observe() {} disconnect() {} }, ResizeObserver: class { constructor(callback) { resizeCallbacks.push(callback); } observe() {} disconnect() {} } });
  module.exports.enhanceDemoSelects({ querySelectorAll: () => [select] });
  return { relocate(next) { left = next; resizeCallbacks.forEach(callback => callback()); }, trigger: elements.find(e => e.className === 'demo-select-trigger'), popup: elements.find(e => e.className === 'demo-select-popup') };
}

for (const [width, left, expected] of [[1024, 300, 300], [360, 24, 24], [360, 280, 198]]) {
  test(`select first opening and reopening share the same anchor at ${width}px / ${left}px`, () => {
    const { trigger, popup } = fixture(width, left);
    assert.equal(popup.style.position, 'fixed', 'hidden list must already be out of flow');
    for (let cycle = 0; cycle < 3; cycle++) {
      trigger.fire('click');
      assert.equal(popup.hidden, false);
      assert.equal(trigger.getBoundingClientRect().left, left, 'opening must not move the field');
      assert.match(popup.style.cssText, new RegExp(`left:${expected}px`));
      trigger.fire('keydown', { key: 'Escape' });
      assert.equal(popup.hidden, true);
    }
  });
}

// A responsive scene may move after the window resize handler has run.
test('an open list follows the field after responsive layout settles', () => {
  const { trigger, popup, relocate } = fixture();
  trigger.fire('click');
  relocate(138);
  assert.match(popup.style.cssText, /left:138px/);
});
