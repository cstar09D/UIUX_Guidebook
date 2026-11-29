import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
import { wave3Registry, wave3States } from "../src/demos/wave3-registry.mjs";
const dir = mkdtempSync(path.join(tmpdir(), "ui-wave3-"));
function compile(entry, name) {
  const out = buildSync({
    entryPoints: [entry],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    banner: {
      js: 'import {createRequire} from "node:module";const require=createRequire(process.cwd()+"/package.json");',
    },
  });
  const file = path.join(dir, name + ".mjs");
  writeFileSync(file, out.outputFiles[0].text);
  return import(pathToFileURL(file));
}
const runtime = await compile("src/demos/wave3-runtime.ts", "runtime");
test("후속 12개는 백로그와 상태 원고가 일치하고 대안은 등록된 UI로 연결된다", () => {
  const backlog = JSON.parse(
    readFileSync("docs/planning/ui-expansion-backlog-2026-11-28.json", "utf8"),
  );
  const raw = JSON.parse(readFileSync("src/lib/wave3-blueprints.json", "utf8"));
  const remaining = backlog.comparison
    .filter((r) => r.decision === "N" && r.wave === 3)
    .flatMap((r) => r.targetIds);
  assert.equal(wave3Registry.length, 12);
  assert.equal(new Set(wave3Registry.map((r) => r.id)).size, 12);
  for (const item of raw) {
    assert.ok(remaining.includes(item.id));
    assert.deepEqual(
      item.states.map((s) => s[0]).sort(),
      [...wave3States[item.id]].sort(),
    );
  }
});
test("달력 날짜는 윤년·비윤년·월말·연도 경계를 보존한다", () => {
  const days = (y, m) => runtime.calendarCells(y, m).filter((n) => n !== null);
  assert.equal(days(2024, 1).length, 29);
  assert.equal(days(2100, 1).length, 28);
  assert.equal(days(2000, 1).length, 29);
  assert.equal(runtime.calendarCells(2026, 10)[0], 1);
  assert.deepEqual(runtime.moveCalendarDate(2026, 11, 31, 1), {
    year: 2027,
    month: 0,
    day: 1,
  });
  assert.deepEqual(runtime.moveCalendarDate(2026, 0, 1, -1), {
    year: 2025,
    month: 11,
    day: 31,
  });
  assert.equal(new Set(days(2026, 10)).size, 30);
});
test("주소 검색은 입력 지역과 일치하는 결과만 반환하고 빈 검색은 전체를 내보내지 않는다", () => {
  const seoul = runtime.searchExampleAddresses(" 서울 ");
  assert.equal(seoul.length, 2);
  assert.ok(seoul.every((row) => row.city === "서울"));
  assert.equal(runtime.searchExampleAddresses("부산").length, 1);
  assert.equal(runtime.searchExampleAddresses("제주").length, 1);
  assert.equal(runtime.searchExampleAddresses("없는주소").length, 0);
  assert.equal(runtime.searchExampleAddresses("  ").length, 0);
  assert.equal(runtime.searchExampleAddresses("00003")[0].city, "부산");
});
test("차트·요약은 0건을 안전하게 계산하고 옵션 금액은 수량 범위를 검증한다", () => {
  assert.deepEqual(runtime.chartSummary([12, 18, 30]), {
    total: 60,
    max: 30,
    share: 20,
  });
  assert.deepEqual(runtime.chartSummary([0, 0, 0]), {
    total: 0,
    max: 1,
    share: 0,
  });
  assert.deepEqual(runtime.summarizeTasks([]), {
    total: 0,
    done: 0,
    remaining: 0,
    percent: 0,
  });
  assert.equal(
    runtime.summarizeTasks([{ done: true }, { done: false }, { done: false }])
      .percent,
    33,
  );
  assert.equal(runtime.demoCartPrice("gift", 2), 30000);
  assert.equal(runtime.demoCartPrice("basic", 1), 12000);
  for (const n of [0, 6, 1.5, NaN])
    assert.equal(runtime.demoCartPrice("basic", n), null);
  assert.equal(runtime.demoCartPrice("unknown", 1), null);
  assert.equal(runtime.validDemoEmail("team@example.com"), true);
  assert.equal(runtime.validDemoEmail("team@"), false);
});
test("후속 초안 12개는 기존 공개 125개·사용자 초안·이력·분류를 보존하고 한 번만 추가한다", async () => {
  const old = process.env.UI_NOTES_DB_PATH;
  process.env.UI_NOTES_DB_PATH = path.join(dir, "draft.sqlite");
  try {
    const repo = await compile("src/lib/db.ts", "repo");
    await repo.listTerms();
    await repo.addWaveTwoDrafts(true);
    const review = await repo.publishWaveTwoDrafts();
    await repo.publishWaveTwoDrafts({
      apply: true,
      reviewedDigest: review.digest,
    });
    const modal = (await repo.listTerms(true)).find((t) => t.id === "modal");
    await repo.saveContent({
      ...modal,
      summary: "기존 사용자 편집을 보존합니다.",
    });
    const before = await repo.exportBackup();
    assert.equal((await repo.listTerms()).length, 125);
    const dry = await repo.addWaveThreeDrafts();
    assert.equal(dry.added.length, 12);
    assert.deepEqual((await repo.exportBackup()).terms, before.terms);
    const result = await repo.addWaveThreeDrafts(true);
    assert.ok(result.checkpoint);
    assert.equal((await repo.listTerms()).length, 125);
    assert.equal((await repo.listTerms(true)).length, 137);
    const after = await repo.exportBackup();
    for (const row of before.terms)
      assert.deepEqual(
        after.terms.find((r) => r.document.id === row.document.id),
        row,
      );
    for (const row of before.history)
      assert.deepEqual(
        after.history.find((r) => r.id === row.id),
        row,
      );
    assert.deepEqual(after.taxonomy, before.taxonomy);
    for (const id of Object.keys(wave3States))
      assert.equal(
        (await repo.listTerms(true)).find((t) => t.id === id).status,
        "draft",
      );
    assert.equal((await repo.addWaveThreeDrafts(true)).added.length, 0);
    assert.deepEqual((await repo.exportBackup()).history, after.history);
    const publication = await repo.publishWaveThreeDrafts();
    assert.equal(publication.candidates.length, 12);
    await assert.rejects(repo.publishWaveThreeDrafts({apply:true,reviewedDigest:"stale"}), e=>e.status===409);
    const oldPublic = await repo.listTerms();
    const published = await repo.publishWaveThreeDrafts({apply:true,reviewedDigest:publication.digest});
    assert.equal(published.publicAfter,137);
    assert.ok(published.checkpoint);
    for(const term of oldPublic) assert.deepEqual((await repo.listTerms()).find(t=>t.id===term.id),term);
    assert.equal((await repo.publishWaveThreeDrafts()).candidates.length,0);
    assert.equal((await repo.listTerms(true)).find(t=>t.id==="modal").summary,"기존 사용자 편집을 보존합니다.");
    const db = new DatabaseSync(process.env.UI_NOTES_DB_PATH);
    const collision = (await repo.listTerms(true)).find(
      (t) => t.id === "contact-form",
    );
    db.prepare("UPDATE terms SET body=? WHERE id=?").run(
      JSON.stringify({ ...collision, demoId: "modal" }),
      "contact-form",
    );
    await assert.rejects(repo.addWaveThreeDrafts(), (e) => e.status === 409);
    db.close();
  } finally {
    if (old === undefined) delete process.env.UI_NOTES_DB_PATH;
    else process.env.UI_NOTES_DB_PATH = old;
  }
});
process.on("exit", () => rmSync(dir, { recursive: true, force: true }));
