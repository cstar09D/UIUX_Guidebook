import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
const dir = mkdtempSync(path.join(tmpdir(), "ui-wave5-release-"));
test("컴포넌트 4개는 기존 144개 원고·게시를 보존하고 검토한 새 항목만 한 번 게시한다", async () => {
  process.env.UI_NOTES_DB_PATH = path.join(dir, "isolated.sqlite");
  const result = buildSync({
    entryPoints: ["src/lib/db.ts"],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    banner: {
      js: 'import {createRequire} from "node:module";const require=createRequire(process.cwd()+"/package.json");',
    },
  });
  const file = path.join(dir, "repository.mjs");
  writeFileSync(file, result.outputFiles[0].text);
  const repo = await import(pathToFileURL(file));
  await repo.listTerms();
  for (const wave of ["WaveTwo", "WaveThree", "Landing", "WaveFour"]) {
    await repo[`add${wave}Drafts`](true);
    const review = await repo[`publish${wave}Drafts`]();
    await repo[`publish${wave}Drafts`]({
      apply: true,
      reviewedDigest: review.digest,
    });
  }
  const publishedBefore = await repo.listTerms();
  assert.equal(publishedBefore.length, 144);
  const term = (await repo.listTerms(true)).find((row) => row.id === "modal");
  await repo.saveContent({
    ...term,
    summary: "사용자가 보존할 독립 편집 원고입니다.",
  });
  const draftsBefore = await repo.listTerms(true);
  const dry = await repo.addWaveFiveDrafts();
  assert.deepEqual(dry.added, [
    "error-page",
    "onboarding",
    "rich-text-editor",
    "social-login",
  ]);
  assert.equal((await repo.listTerms(true)).length, 144);
  await repo.addWaveFiveDrafts(true);
  assert.deepEqual(await repo.listTerms(), publishedBefore);
  assert.deepEqual(
    (await repo.listTerms(true)).filter((row) =>
      draftsBefore.some((old) => old.id === row.id),
    ),
    draftsBefore,
  );
  assert.equal((await repo.addWaveFiveDrafts(true)).added.length, 0);
  const review = await repo.publishWaveFiveDrafts();
  assert.equal(review.candidates.length, 4);
  await assert.rejects(
    repo.publishWaveFiveDrafts({ apply: true, reviewedDigest: "stale" }),
  );
  await repo.publishWaveFiveDrafts({
    apply: true,
    reviewedDigest: review.digest,
  });
  const after = await repo.listTerms();
  assert.equal(after.length, 148);
  assert.deepEqual(
    after.filter((row) => publishedBefore.some((old) => old.id === row.id)),
    publishedBefore,
  );
  assert.equal((await repo.publishWaveFiveDrafts()).candidates.length, 0);
});
test.after(() => rmSync(dir, { recursive: true, force: true }));
