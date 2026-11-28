import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { wave2States, wave2Registry } from "../src/demos/wave2-registry.mjs";
const directory = mkdtempSync(path.join(tmpdir(), "ui-wave2-"));
function compile(entry, name) {
  const output = buildSync({
    entryPoints: [entry],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    banner: {
      js: 'import {createRequire} from "node:module";const require=createRequire(process.cwd()+"/package.json");',
    },
  });
  const file = path.join(directory, name + ".mjs");
  writeFileSync(file, output.outputFiles[0].text);
  return import(pathToFileURL(file));
}
const runtime = await compile("src/demos/wave2-runtime.ts", "runtime");
test("2차 24개는 기획 ID 및 실제 상태와 일치한다", () => {
  const backlog = JSON.parse(
    readFileSync("docs/planning/ui-expansion-backlog-2026-11-28.json", "utf8"),
  );
  assert.deepEqual(
    wave2Registry.map((r) => r.id).sort(),
    backlog.secondWave.newSceneIds.sort(),
  );
  assert.equal(new Set(wave2Registry.map((r) => r.id)).size, 24);
  const content = JSON.parse(
    readFileSync("src/lib/wave2-blueprints.json", "utf8"),
  );
  for (const item of content)
    assert.deepEqual(
      item.states.map((r) => r[0]).sort(),
      [...wave2States[item.id]].sort(),
      item.id,
    );
});
test("입력 마스크는 숫자 원본을 보존하고 구분자 뒤의 커서를 복구한다", () => {
  assert.equal(runtime.maskPhone("01012345678"), "010-1234-5678");
  assert.equal(runtime.maskPhone("010-12한34 56789"), "010-1234-5678");
  assert.equal(runtime.maskPhone("01012"), "010-12");
  assert.equal(runtime.maskedCaret("010-1234-5678", 4), 5);
  assert.equal(runtime.maskedCaret("010-1234-5678", 11), 13);
});
test("색상·읽기 진행률·드롭 위치는 경계와 잘못된 입력을 구분한다", () => {
  assert.equal(runtime.normalizeHex("#abc"), "#AABBCC");
  assert.equal(runtime.normalizeHex("12ZZ00"), null);
  assert.equal(runtime.colorContrast("#000000", "#FFFFFF"), 21);
  assert.equal(runtime.colorContrast("#FFFFFF", "#FFFFFF"), 1);
  assert.equal(runtime.readingProgress(0, 100, 200), 100);
  assert.equal(runtime.readingProgress(400, 1000, 200), 50);
  assert.equal(runtime.readingProgress(-20, 1000, 200), 0);
  assert.equal(runtime.readingProgress(1000, 1000, 200), 100);
  assert.equal(
    runtime.kanbanDropIndex(49, [
      { top: 0, height: 100 },
      { top: 100, height: 100 },
    ]),
    0,
  );
  assert.equal(
    runtime.kanbanDropIndex(50, [
      { top: 0, height: 100 },
      { top: 100, height: 100 },
    ]),
    1,
  );
  assert.equal(
    runtime.kanbanDropIndex(200, [
      { top: 0, height: 100 },
      { top: 100, height: 100 },
    ]),
    2,
  );
});
test("2차 초안 추가는 기존 101개 원고·게시·이력과 분류를 보존한다", async () => {
  const previous = process.env.UI_NOTES_DB_PATH;
  process.env.UI_NOTES_DB_PATH = path.join(directory, "wave2.sqlite");
  try {
    const repo = await compile("src/lib/db.ts", "repository");
    await repo.listTerms();
    const before = await repo.exportBackup();
    const preview = await repo.addWaveTwoDrafts();
    assert.equal(preview.added.length, 24);
    assert.deepEqual(
      { ...(await repo.exportBackup()), exportedAt: before.exportedAt },
      before,
    );
    const applied = await repo.addWaveTwoDrafts(true);
    assert.equal(applied.added.length, 24);
    assert.ok(applied.checkpoint);
    assert.equal((await repo.listTerms()).length, 101);
    assert.equal((await repo.listTerms(true)).length, 125);
    const after = await repo.exportBackup();
    for (const item of before.terms)
      assert.deepEqual(
        after.terms.find((t) => t.document.id === item.document.id),
        item,
      );
    for (const item of before.history)
      assert.deepEqual(
        after.history.find((t) => t.id === item.id),
        item,
      );
    assert.deepEqual(
      after.taxonomy.categories.slice(0, before.taxonomy.categories.length),
      before.taxonomy.categories,
    );
    assert.deepEqual(after.taxonomy.tags, before.taxonomy.tags);
    for (const id of Object.keys(wave2States))
      assert.equal(
        (await repo.listTerms(true)).find((t) => t.id === id).status,
        "draft",
      );
    assert.equal((await repo.addWaveTwoDrafts(true)).added.length, 0);
    assert.deepEqual(
      { ...(await repo.exportBackup()), exportedAt: after.exportedAt },
      after,
    );
  } finally {
    if (previous === undefined) delete process.env.UI_NOTES_DB_PATH;
    else process.env.UI_NOTES_DB_PATH = previous;
  }
});
test("미리보기의 내비게이션·목차는 대안 링크 안에 중첩 링크를 만들지 않는다", async () => {
  const { createRequire } = await import("node:module");
  const require = createRequire(import.meta.url);
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const { runInNewContext } = await import("node:vm");
  const module = { exports: {} };
  const code = buildSync({
    entryPoints: ["src/demos/wave2.tsx"],
    bundle: true,
    platform: "node",
    format: "cjs",
    packages: "external",
    write: false,
  }).outputFiles[0].text;
  runInNewContext(code, { module, exports: module.exports, require });
  for (const component of ["NavBarScene", "ContentsScene"]) {
    assert.doesNotMatch(
      renderToStaticMarkup(
        React.createElement(module.exports[component], { preview: true }),
      ),
      /<a[\s>]/,
    );
    assert.match(
      renderToStaticMarkup(React.createElement(module.exports[component])),
      /<a[\s>]/,
    );
  }
  const html = JSON.parse(readFileSync("src/generated/sources.json", "utf8"))[
    "pricing-table"
  ].parts.html[0].code;
  assert.match(html, /data-w2-plan(?:="(?:true)?")? data-value="business"/);
});
test("화면 전환 도중 기본 전환으로 바꿔도 마지막 돌아가기 의도를 보존한다", () => {
  const previous = Object.fromEntries(
    ["window", "document", "parent", "matchMedia"].map((key) => [
      key,
      globalThis[key],
    ]),
  );
  const node = () =>
    Object.assign(new EventTarget(), {
      checked: false,
      hidden: false,
      dataset: {},
      textContent: "",
    });
  const selectors = [
    "transition-list",
    "transition-detail",
    "transition-fallback",
    "transition-reduce",
    "transition-open",
    "transition-back",
    "status",
  ];
  const nodes = Object.fromEntries(
    selectors.map((key) => ["[data-w2-" + key + "]", node()]),
  );
  const callbacks = [];
  globalThis.window = new EventTarget();
  globalThis.parent = { postMessage() {} };
  globalThis.matchMedia = () => ({ matches: false });
  globalThis.document = {
    startViewTransition(callback) {
      callbacks.push(callback);
      return { finished: new Promise(() => {}), skipTransition() {} };
    },
  };
  const root = {
    dataset: { expansion: "view-transition" },
    querySelector: (selector) => nodes[selector],
  };
  let controller;
  try {
    controller = runtime.attachWaveTransition(root);
    nodes["[data-w2-transition-open]"].dispatchEvent(new Event("click"));
    callbacks[0]();
    assert.equal(nodes["[data-w2-transition-detail]"].hidden, false);
    nodes["[data-w2-transition-back]"].dispatchEvent(new Event("click"));
    nodes["[data-w2-transition-fallback]"].checked = true;
    nodes["[data-w2-transition-fallback]"].dispatchEvent(new Event("change"));
    callbacks[1]();
    assert.equal(nodes["[data-w2-transition-list]"].hidden, false);
    assert.equal(nodes["[data-w2-transition-detail]"].hidden, true);
    assert.equal(root.dataset.transition, "fallback");
  } finally {
    controller?.destroy();
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete globalThis[key];
      else globalThis[key] = value;
    }
  }
});
process.on("exit", () => rmSync(directory, { recursive: true, force: true }));
