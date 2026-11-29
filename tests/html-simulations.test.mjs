import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
const dir = mkdtempSync(path.join(tmpdir(), "ui-html-simulation-"));
async function load(file, name) {
  const result = buildSync({
    entryPoints: [file],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    banner: {
      js: 'import {createRequire} from "node:module";const require=createRequire(process.cwd()+"/package.json");',
    },
  });
  const p = path.join(dir, name + ".mjs");
  writeFileSync(p, result.outputFiles[0].text);
  return import(pathToFileURL(p));
}
const helper = await load("src/lib/html-simulation.ts", "helpers");
const sample = {
  id: "custom-test",
  name: "테스트 UI",
  description: "설명",
  html: helper.starterSimulation,
  duration: 6000,
  steps: [],
  revision: 0,
};
test("HTML 예제는 격리 문서 CSP와 정상 종료되는 자동 시연 스크립트를 제공한다", () => {
  const doc = helper.simulationDocument(sample, true);
  assert.ok(doc.includes("connect-src 'none'"));
  assert.ok(doc.includes("form-action 'none'"));
  assert.ok(!doc.includes("<\\/script>"));
  assert.equal(
    (doc.match(/<script>/g) || []).length,
    (doc.match(/<\/script>/g) || []).length,
  );
  assert.ok(doc.includes("DOMContentLoaded"));
  assert.ok(!helper.simulationDocument(sample).includes("const steps="));
  assert.throws(() =>
    helper.validateHtmlSimulation({
      ...sample,
      steps: [{ selector: "#save", action: "fetch" }],
    }),
  );
  assert.throws(() => helper.validateHtmlSimulation({ ...sample, html: "" }));
  assert.throws(() =>
    helper.validateHtmlSimulation({ ...sample, duration: 100 }),
  );
  assert.throws(() =>
    helper.validateHtmlSimulation({ ...sample, id: "../bad" }),
  );
});
test("시뮬레이션 등록·수정·삭제, 게시본 보존, 연결 보호와 백업 복원을 검증한다", async () => {
  process.env.UI_NOTES_DB_PATH = path.join(dir, "isolated.sqlite");
  const db = await load("src/lib/db.ts", "db");
  const initial = await db.listTerms();
  const created = await db.saveSimulation(sample);
  assert.equal(created.revision, 1);
  await assert.rejects(() => db.saveSimulation(sample), /다른 작업/);
  const before = initial.find((t) => t.id === "modal");
  const draft = (await db.listTerms(true)).find((t) => t.id === "modal");
  const linked = await db.saveContent(
    { ...draft, simulationId: created.id, customSimulation: created },
    "publish",
  );
  assert.equal(
    (await db.listTerms()).find((t) => t.id === "modal").customSimulation.html,
    created.html,
  );
  const revised = await db.saveSimulation({
    ...created,
    html: "<button>수정된 코드</button>",
  });
  assert.equal(
    (await db.listTerms(true)).find((t) => t.id === "modal").customSimulation
      .html,
    revised.html,
  );
  assert.equal(
    (await db.listTerms()).find((t) => t.id === "modal").customSimulation.html,
    created.html,
  );
  await assert.rejects(
    () => db.deleteSimulation(created.id, revised.revision),
    /연결된 용어/,
  );
  const unlinked = await db.saveContent(
    { ...linked, simulationId: undefined, customSimulation: undefined },
    "save",
  );
  await assert.rejects(
    () => db.deleteSimulation(created.id, revised.revision),
    /연결된 용어/,
  );
  await db.saveContent(unlinked, "publish");
  await db.deleteSimulation(created.id, revised.revision);
  assert.ok(
    (await db.listSimulations()).find((s) => s.id === created.id).deleted,
  );
  const restored = await db.saveSimulation({
    ...revised,
    revision: revised.revision + 1,
  });
  const backup = await db.exportBackup();
  assert.equal(
    backup.simulations.find((s) => s.id === created.id).html,
    restored.html,
  );
  const preview = await db.previewImport(backup, "replace");
  await db.saveSimulation({ ...restored, html: "<p>백업 이후 변경</p>" });
  const fresh = await db.previewImport(backup, "replace");
  await db.importBackup(backup, "replace", fresh.token);
  assert.equal(
    (await db.listSimulations()).find((s) => s.id === created.id).html,
    restored.html,
  );
  assert.deepEqual(
    (await db.listTerms()).find((t) => t.id === "modal").guide,
    before.guide,
  );
  assert.equal((await db.listTerms()).length, initial.length);
});
test.after(() => rmSync(dir, { recursive: true, force: true }));
