import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const dir = mkdtempSync(path.join(tmpdir(), "ui-reference-"));
async function load(file, name) {
  const r = buildSync({
    entryPoints: [file],
    bundle: true,
    platform: "node",
    format: "esm",
    packages: "external",
    write: false,
    banner: {
      js: 'import{createRequire}from"node:module";const require=createRequire(process.cwd()+"/package.json");',
    },
  });
  const p = path.join(dir, name + ".mjs");
  writeFileSync(p, r.outputFiles[0].text);
  return import(pathToFileURL(p));
}
// Bundle dependencies so local temporary modules do not need node_modules resolution.
async function bundled(file, name) {
  const r = buildSync({
    entryPoints: [file],
    bundle: true,
    platform: "node",
    format: "cjs",
    packages: "external",
    write: false,
  });
  const p = path.join(dir, name + ".cjs");
  writeFileSync(
    p,
    "module.paths.unshift(" +
      JSON.stringify(path.join(process.cwd(), "node_modules")) +
      ");\n" +
      r.outputFiles[0].text,
  );
  return (await import(pathToFileURL(p))).default;
}
const ids = [
  "hero-section",
  "bento-grid",
  "feature-section",
  "cta-section",
  "footer",
  "testimonial",
  "logo-cloud",
  "stats-section",
];
test("레이아웃 예시 8개는 가상 입력·클릭·완료 동작 없이 같은 구조를 보여준다", async () => {
  const scenes = await bundled("src/demos/scenes.tsx", "scenes");
  const sources = JSON.parse(
    readFileSync("src/generated/sources.json", "utf8"),
  );
  for (const id of ids) {
    const Scene = scenes.sceneMap[id];
    const first = renderToStaticMarkup(createElement(Scene, { time: 0 }));
    const later = renderToStaticMarkup(createElement(Scene, { time: 7200 }));
    assert.equal(first, later, id);
    assert.ok(!/<button|<input|<form|role="tab"/.test(first), id);
    assert.ok(!sources[id].parts.html.some((p) => p.id === "script"), id);
  }
});
test("기본 원고만 교정하고 사용자 편집과 공개본의 다른 값은 보존한다", async () => {
  process.env.UI_NOTES_DB_PATH = path.join(dir, "test.sqlite");
  const repo = await bundled("src/lib/db.ts", "db");
  await repo.listTerms();
  await repo.addWaveTwoDrafts(true);
  const review = await repo.publishWaveTwoDrafts();
  await repo.publishWaveTwoDrafts({
    apply: true,
    reviewedDigest: review.digest,
  });
  const baseline = JSON.parse(
    readFileSync("src/lib/reference-guide-baseline.json", "utf8"),
  );
  let hero = (await repo.listTerms(true)).find((t) => t.id === "hero-section");
  hero = await repo.saveContent(
    { ...hero, guide: baseline["hero-section"] },
    "publish",
  );
  const before = (await repo.listTerms()).find((t) => t.id === hero.id);
  await repo.saveContent({
    ...hero,
    summary: "관리자가 작성한 새 요약",
    guide: { ...hero.guide, introduction: "관리자 설명은 보존합니다." },
  });
  const dry = await repo.refreshReferenceGuides();
  assert.ok(dry.changes.some((c) => c.id === hero.id && c.published));
  await assert.rejects(
    repo.refreshReferenceGuides({ apply: true, reviewedDigest: "stale" }),
    (e) => e.status === 409,
  );
  await repo.refreshReferenceGuides({
    apply: true,
    reviewedDigest: dry.digest,
  });
  const draft = (await repo.listTerms(true)).find((t) => t.id === hero.id),
    pub = (await repo.listTerms()).find((t) => t.id === hero.id);
  assert.equal(draft.summary, "관리자가 작성한 새 요약");
  assert.equal(draft.guide.introduction, "관리자 설명은 보존합니다.");
  assert.ok(!pub.guide.practice.includes("처리 중"));
  assert.deepEqual({ ...pub, guide: before.guide }, before);
  assert.equal((await repo.refreshReferenceGuides()).changes.length, 0);
  assert.equal((await repo.listTerms()).length, 125);
});
test.after(() => rmSync(dir, { recursive: true, force: true }));
