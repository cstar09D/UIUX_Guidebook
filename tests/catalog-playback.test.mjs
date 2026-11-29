import test from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import { renderToStaticMarkup } from 'react-dom/server';
import { createElement } from 'react';
import { createPlayback } from '../src/lib/playback.mjs';
const require = createRequire(import.meta.url);

test('public and admin catalogues own independent animation clocks and pause state', async () => {
  const clocks = [];
  const built = await build({
    entryPoints: ['src/components/Catalog.tsx'], bundle: true, platform: 'node',
    format: 'cjs', packages: 'external', write: false,
    plugins: [{ name: 'observe-playback-ownership', setup(builder) {
      builder.onResolve({ filter: /playback\.mjs$/ }, () => ({ path: 'test:playback', external: true }));
    } }],
  });
  const module = { exports: {} };
  runInNewContext(built.outputFiles[0].text, {
    module, exports: module.exports,
    require: name => name === 'test:playback' ? { createPlayback(definitions) {
      const clock = createPlayback(definitions); clocks.push(clock); return clock;
    } } : require(name),
  });
  const Catalog = module.exports.default;
  assert.equal(clocks.length, 0, 'no module-global clock may outlive its catalogue');
  const props = { initialTerms: [], initialCategories: [] };
  renderToStaticMarkup(createElement(Catalog, props));
  renderToStaticMarkup(createElement(Catalog, { ...props, preview: true }));
  assert.equal(clocks.length, 2);
  const [publicClock, previewClock] = clocks;
  publicClock.setVisible('modal', true);
  previewClock.setVisible('modal', true);
  publicClock.setContext({ blocked: true, hidden: true });
  publicClock.setScheduler(() => {});
  previewClock.tick(200);
  assert.equal(previewClock.getSnapshot('modal').time, 200);
  assert.equal(previewClock.getSnapshot('modal').status, 'playing');
  assert.equal(publicClock.getSnapshot('modal').status, 'paused');
});
