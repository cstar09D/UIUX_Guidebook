// Review first; --apply requires the exact review JSON and checks its digest atomically.
import { build } from "esbuild";
import { mkdtemp, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
if (
  !process.env.TURSO_DATABASE_URL?.startsWith("libsql://") ||
  !process.env.TURSO_AUTH_TOKEN
)
  throw new Error("Turso DB 서버 연결이 필요합니다.");
const args = process.argv.slice(2);
if (args.length && (args.length !== 2 || args[0] !== "--apply"))
  throw new Error("검토: 인자 없음 / 게시: --apply 검토JSON경로");
const directory = await mkdtemp(path.join(tmpdir(), "ui-release-"));
try {
  const output = await build({
    entryPoints: ["src/lib/db.ts"],
    bundle: true,
    platform: "node",
    format: "esm",
    write: false,
    banner: {
      js: 'import {createRequire} from "node:module";const require=createRequire(process.cwd()+"/package.json");',
    },
  });
  const file = path.join(directory, "repository.mjs");
  await writeFile(file, output.outputFiles[0].text, { mode: 0o600 });
  const repo = await import(pathToFileURL(file));
  const review = args.length
    ? JSON.parse(await readFile(args[1], "utf8"))
    : null;
  if (review && (typeof review.digest !== "string" || review.applied !== false))
    throw new Error("게시 전 검토 파일을 확인하세요.");
  console.log(
    JSON.stringify(
      await repo.publishWaveThreeDrafts({
        apply: !!review,
        reviewedDigest: review?.digest,
      }),
      null,
      2,
    ),
  );
} finally {
  await rm(directory, { recursive: true, force: true });
}
