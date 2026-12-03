// Explicit Turso-only draft addition. Does not publish content.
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
const apply = process.argv.includes("--apply");
if (process.argv.slice(2).some((arg) => arg !== "--apply"))
  throw new Error("검토: 인자 없음 / 초안 추가: --apply");
const directory = await mkdtemp(path.join(tmpdir(), "ui-interactions-"));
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
  const before = await repo.listTerms();
  const result = await repo.addInteractionDrafts(apply);
  const after = await repo.listTerms();
  if (JSON.stringify(before) !== JSON.stringify(after))
    throw new Error("공개 콘텐츠가 변경되었습니다.");
  console.log(
    JSON.stringify(
      {
        ...result,
        publicCount: after.length,
        totalCount: (await repo.listTerms(true)).length,
      },
      null,
      2,
    ),
  );
} finally {
  await rm(directory, { recursive: true, force: true });
}
