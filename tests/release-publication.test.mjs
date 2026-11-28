import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import path from "node:path";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { DatabaseSync } from "node:sqlite";
const code = buildSync({
  entryPoints: ["src/lib/db.ts"],
  bundle: true,
  platform: "node",
  format: "esm",
  write: false,
  banner: {
    js: 'import {createRequire} from "node:module";const require=createRequire(process.cwd()+"/package.json");',
  },
}).outputFiles[0].text;
async function isolated(fn, wave = 1) {
  const dir = mkdtempSync(path.join(tmpdir(), "ui-publish-test-")),
    old = process.env.UI_NOTES_DB_PATH;
  process.env.UI_NOTES_DB_PATH = path.join(dir, "test.sqlite");
  try {
    const file = path.join(dir, "repo.mjs");
    writeFileSync(file, code);
    const r = await import(pathToFileURL(file));
    await r.listTerms();
    if (wave === 2) await r.addWaveTwoDrafts(true);
    const db = new DatabaseSync(process.env.UI_NOTES_DB_PATH);
    const ids = JSON.parse(
      readFileSync(
        "docs/planning/ui-expansion-backlog-2026-11-28.json",
        "utf8",
      ),
    )[wave === 2 ? "secondWave" : "firstWave"].newSceneIds;
    for (const id of ids)
      db.prepare("DELETE FROM published_terms WHERE id=?").run(id);
    await fn(r, db, ids);
    db.close();
  } finally {
    if (old === undefined) delete process.env.UI_NOTES_DB_PATH;
    else process.env.UI_NOTES_DB_PATH = old;
    rmSync(dir, { recursive: true, force: true });
  }
}
test("검토한 신규 초안 24개만 게시하고 기존 게시·사용자 원고·이력·체크포인트를 보존한다", () =>
  isolated(async (r, db, ids) => {
    const terms = await r.listTerms(true);
    await r.saveContent({
      ...terms.find((t) => t.id === "modal"),
      summary: "사용자가 수정한 기존 초안",
    });
    await r.saveContent({
      ...terms.find((t) => t.id === "badge"),
      summary: "사용자가 다듬은 새 UI 설명",
    });
    const before = await r.exportBackup(),
      review = await r.publishExpansionDrafts();
    assert.equal(review.candidates.length, 24);
    assert.equal(review.publicBefore, 77);
    assert.equal(review.applied, false);
    assert.deepEqual((await r.exportBackup()).terms, before.terms);
    const result = await r.publishExpansionDrafts({
      apply: true,
      reviewedDigest: review.digest,
    });
    assert.equal(result.publicAfter, 101);
    assert.equal(result.applied, true);
    assert.ok(result.checkpoint);
    const after = await r.exportBackup();
    for (const entry of before.terms) {
      const actual = after.terms.find(
        (t) => t.document.id === entry.document.id,
      );
      if (!ids.includes(entry.document.id)) {
        assert.deepEqual(actual, entry);
        continue;
      }
      assert.deepEqual(actual.document, {
        ...entry.document,
        revision: entry.document.revision + 1,
      });
      assert.deepEqual(actual.published.document, actual.document);
    }
    for (const entry of before.history)
      assert.deepEqual(
        after.history.find((t) => t.id === entry.id),
        entry,
      );
    const checkpoint = JSON.parse(
      await r.checkpointContents(result.checkpoint.id),
    );
    assert.deepEqual(checkpoint.terms, before.terms);
    const repeat = await r.publishExpansionDrafts({
      apply: true,
      reviewedDigest: review.digest,
    });
    assert.equal(repeat.applied, false);
    assert.deepEqual((await r.exportBackup()).history, after.history);
  }));
test("검토 후 수정된 원고와 비공개·불완전 초안은 게시하지 않는다", () =>
  isolated(async (r) => {
    const review = await r.publishExpansionDrafts();
    const badge = (await r.listTerms(true)).find((t) => t.id === "badge");
    await r.saveContent({ ...badge, summary: "검토 이후 수정" });
    await assert.rejects(
      r.publishExpansionDrafts({ apply: true, reviewedDigest: review.digest }),
      (e) => e.status === 409,
    );
    assert.equal((await r.listTerms()).length, 77);
    const next = (await r.listTerms(true)).find((t) => t.id === "badge");
    await r.changeTerm(next.id, next.revision, "hide");
    await assert.rejects(r.publishExpansionDrafts(), (e) => e.status === 409);
    const hidden = (await r.listTerms(true)).find((t) => t.id === "badge");
    await r.changeTerm(hidden.id, hidden.revision, "show");
    const shown = (await r.listTerms(true)).find((t) => t.id === "badge");
    await r.saveContent({
      ...shown,
      guide: { ...shown.guide, introduction: "" },
    });
    await assert.rejects(r.publishExpansionDrafts(), (e) => e.status === 422);
    assert.equal((await r.listTerms()).length, 77);
  }));
test("마지막 게시 중 DB 오류가 나도 앞선 게시·원고·이력이 함께 롤백된다", () =>
  isolated(async (r, db) => {
    const before = await r.exportBackup(),
      review = await r.publishExpansionDrafts();
    db.exec(
      "CREATE TRIGGER reject_last_release BEFORE INSERT ON published_terms WHEN NEW.id='parallax-scroll' BEGIN SELECT RAISE(ABORT,'release failure'); END",
    );
    await assert.rejects(
      r.publishExpansionDrafts({ apply: true, reviewedDigest: review.digest }),
      /release failure/,
    );
    const after = await r.exportBackup();
    assert.deepEqual(after.terms, before.terms);
    assert.deepEqual(after.history, before.history);
    assert.equal((await r.listTerms()).length, 77);
  }));

test("2차 24개는 검토한 현재 원고만 게시하고 기존 101개와 편집·이력을 보존한다", () =>
  isolated(async (r, db, ids) => {
    const terms = await r.listTerms(true);
    await r.saveContent({
      ...terms.find((t) => t.id === "modal"),
      summary: "보존할 기존 사용자 초안",
    });
    await r.saveContent({
      ...terms.find((t) => t.id === "hero-section"),
      summary: "새 UI의 현재 검토 원고",
    });
    const before = await r.exportBackup();
    const visible = await r.listTerms();
    const review = await r.publishWaveTwoDrafts();
    assert.equal(review.publicBefore, 101);
    assert.equal(review.candidates.length, 24);
    const term = (await r.listTerms(true)).find((t) => t.id === "hero-section");
    await r.saveContent({ ...term, summary: "검토 후 수정한 새 UI 원고" });
    await assert.rejects(
      r.publishWaveTwoDrafts({ apply: true, reviewedDigest: review.digest }),
      (e) => e.status === 409,
    );
    const fresh = await r.publishWaveTwoDrafts();
    const result = await r.publishWaveTwoDrafts({
      apply: true,
      reviewedDigest: fresh.digest,
    });
    assert.equal(result.publicAfter, 125);
    assert.ok(result.checkpoint);
    const after = await r.exportBackup();
    for (const old of visible)
      assert.deepEqual(
        (await r.listTerms()).find((t) => t.id === old.id),
        old,
      );
    for (const old of before.terms.filter((t) => !ids.includes(t.document.id)))
      assert.deepEqual(
        after.terms.find((t) => t.document.id === old.document.id),
        old,
      );
    for (const old of before.history)
      assert.deepEqual(
        after.history.find((t) => t.id === old.id),
        old,
      );
    assert.equal(
      (await r.listTerms()).find((t) => t.id === "hero-section").summary,
      "검토 후 수정한 새 UI 원고",
    );
    assert.equal(
      (
        await r.publishWaveTwoDrafts({
          apply: true,
          reviewedDigest: fresh.digest,
        })
      ).applied,
      false,
    );
    assert.deepEqual((await r.exportBackup()).history, after.history);
  }, 2));
test("2차 게시 마지막 단계 오류도 기존 101개와 새 초안 전체를 원자적으로 보존한다", () =>
  isolated(async (r, db) => {
    const before = await r.exportBackup();
    const review = await r.publishWaveTwoDrafts();
    db.exec(
      "CREATE TRIGGER reject_wave2 BEFORE INSERT ON published_terms WHEN NEW.id='view-transition' BEGIN SELECT RAISE(ABORT,'wave2 failure'); END",
    );
    await assert.rejects(
      r.publishWaveTwoDrafts({ apply: true, reviewedDigest: review.digest }),
      /wave2 failure/,
    );
    assert.deepEqual((await r.exportBackup()).terms, before.terms);
    assert.deepEqual((await r.exportBackup()).history, before.history);
    assert.equal((await r.listTerms()).length, 101);
  }, 2));
