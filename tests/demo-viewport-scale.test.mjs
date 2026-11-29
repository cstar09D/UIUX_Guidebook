import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { buildSync } from 'esbuild';
const require = createRequire(import.meta.url);
const built = buildSync({ entryPoints: ['src/components/DemoViewport.tsx'], bundle: true, platform: 'node', format: 'cjs', packages: 'external', write: false });
function renderScale(height, props = {}, width = 848) {
  let state = 0;
  const react = { ...require('react'), useEffect() {}, useRef: () => ({ current: null }),
    useState: () => [state++ === 0 ? { width, height: 300 } : { viewport: 1024, x: 280, y: 50, width: 464, height }, () => {}] };
  const module = { exports: {} };
  runInNewContext(built.outputFiles[0].text, { module, exports: module.exports, require: name => name === 'react' ? react : require(name) });
  const tree = module.exports.default({ children: null, ...props });
  return tree.props.children.props.children.props.children.props['data-scale'];
}
test('PC live result height changes never change the control scale', () => {
  for (const height of [300, 420, 600, 720]) assert.equal(renderScale(height), 1);
  assert.equal(renderScale(600, {}, 232), 0.5, 'width still fits proportionally');
});
test('automatic observation and mobile retain height fitting', () => {
  assert.equal(renderScale(600, { fitHeight: true }), 0.5);
  assert.ok(renderScale(600, { mobile: true }) < 1);
});
