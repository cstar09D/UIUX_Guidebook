import test from 'node:test';
import assert from 'node:assert/strict';
import { runInNewContext } from 'node:vm';
import { advancedScript } from '../src/demos/advanced-vanilla.mjs';

function filtering() {
  let content, error;
  const element = () => ({
    value: '', checked: false, hidden: false, textContent: '', innerHTML: '', style: {}, attrs: {},
    classList: { toggle() {} }, setAttribute(k, v) { this.attrs[k] = String(v); },
    removeAttribute(k) { delete this.attrs[k]; }, addEventListener() {},
    contains() { return false; }, focus() {}, scrollIntoView() {},
    replaceWith(next) { content = next; },
  });
  const value = element(), options = Array.from({ length: 4 }, (_, i) => ({
    ...element(), id: `option-${i}`, querySelector: () => element(),
  }));
  const select = { ...element(), querySelector: () => value };
  const popup = { ...element(), querySelectorAll: () => options };
  const wrapper = { ...element(), querySelector: key => key === '.select-trigger' ? select : popup };
  const sort = { ...element(), value: 'original' }, failure = element(), check = element(), reset = element();
  const chips = { ...element(), before(node) { error = node; } }, status = element();
  content = element();
  const nodes = {
    '.advanced-filter-select': wrapper, '[type=checkbox]': check,
    '.advanced-filter-chips': chips, '.advanced-status': status,
    '[data-filter-sort]': sort, '[data-filter-fail]': failure, '[data-filter-reset]': reset,
  };
  const root = { ...element(), querySelector: key => key === '.advanced-simple-list' ? content : nodes[key] };
  runInNewContext(advancedScript.filtering, {
    document: { querySelector: () => root, createElement: element, addEventListener() {} },
    window: { addEventListener() {} },
  });
  const ids = () => [...content.innerHTML.matchAll(/data-row="([^"]+)"/g)].map(m => m[1]);
  return { sort, failure, check, reset, options, value, ids, errorHidden: () => error.hidden, error: () => error.textContent };
}

test('HTML filtering applies sorting and preserves its last order when a request fails', () => {
  const ui = filtering();
  assert.equal(typeof ui.sort.onchange, 'function');
  assert.equal(ui.errorHidden(), true);
  ui.sort.value = 'low'; ui.sort.onchange();
  assert.deepEqual(ui.ids(), ['plan', 'research', 'guide', 'tokens']);
  ui.failure.checked = true;
  ui.sort.value = 'high'; ui.sort.onchange();
  assert.equal(ui.sort.value, 'low');
  assert.deepEqual(ui.ids(), ['plan', 'research', 'guide', 'tokens']);
  assert.match(ui.error(), /기존 결과를 유지/);
  assert.equal(ui.errorHidden(), false);
  ui.failure.checked = false; ui.sort.value = 'high'; ui.sort.onchange();
  assert.deepEqual(ui.ids(), ['guide', 'tokens', 'research', 'plan']);
});

test('HTML filtering reset restores category, owner and sorting together', () => {
  const ui = filtering();
  ui.options[2].onclick();
  ui.check.checked = true; ui.check.onchange();
  ui.sort.value = 'high'; ui.sort.onchange();
  assert.deepEqual(ui.ids(), ['guide', 'tokens']);
  assert.equal(typeof ui.reset.onclick, 'function');
  ui.reset.onclick();
  assert.equal(ui.value.textContent, '전체 분류');
  assert.equal(ui.check.checked, false);
  assert.equal(ui.sort.value, 'original');
  assert.deepEqual(ui.ids(), ['guide', 'research', 'tokens', 'plan']);
  assert.equal(ui.error(), '');
  assert.equal(ui.errorHidden(), true);
});
