import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
const compiled = buildSync({
  entryPoints: ["src/demos/wave5-runtime.ts"],
  bundle: true,
  platform: "node",
  format: "cjs",
  write: false,
}).outputFiles[0].text;
const module = { exports: {} };
runInNewContext(compiled, {
  URL,
  module,
  exports: module.exports,
  require: createRequire(import.meta.url),
});
const { richSafeUrl, richFormat, richHtml, richParagraph } = module.exports;
test("리치 텍스트 링크는 http/https만 허용하고 스크립트·데이터·자격 증명 주소를 거부한다", () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,test",
    "https://user:pass@example.com",
    "not a link",
  ])
    assert.equal(richSafeUrl(url), null);
  assert.equal(
    richSafeUrl("https://example.com/guide"),
    "https://example.com/guide",
  );
});
test("구간 서식은 여러 문단의 원문을 유지하고 같은 서식을 다시 적용하면 해제한다", () => {
  const original = [
      { kind: "p", runs: [{ text: "가나다" }] },
      { kind: "p", runs: [{ text: "라마바" }] },
    ],
    selected = { start: 1, end: 5 };
  const bold = richFormat(original, selected, "bold");
  assert.equal(
    richHtml(bold),
    "<p>가<strong>나다</strong></p><p><strong>라마</strong>바</p>",
  );
  assert.equal(
    richHtml(richFormat(bold, selected, "bold")),
    "<p>가나다</p><p>라마바</p>",
  );
  assert.equal(original[0].runs[0].bold, undefined);
});
test("정리된 출력은 텍스트와 링크를 이스케이프하고 임의 태그를 실행 코드로 만들지 않는다", () => {
  const html = richHtml([
    {
      kind: "p",
      runs: [
        {
          text: "<img src=x onerror=alert(1)>",
          bold: true,
          href: "javascript:alert(1)",
        },
      ],
    },
  ]);
  assert.equal(
    html,
    "<p><strong>&lt;img src=x onerror=alert(1)&gt;</strong></p>",
  );
});

test("전체 선택 또는 문단 사이 선택 후 Enter는 남은 문장을 두 문단으로 보존한다", () => {
  const doc = [
    { kind: "p", runs: [{ text: "abc" }] },
    { kind: "p", runs: [{ text: "def" }] },
  ];
  assert.equal(
    richHtml(
      richParagraph(doc, { start: 1, end: 5, startBlock: 0, endBlock: 1 }).doc,
    ),
    "<p>a</p><p>f</p>",
  );
  const empty = richParagraph(doc, {
    start: 0,
    end: 6,
    startBlock: 0,
    endBlock: 1,
  });
  assert.equal(richHtml(empty.doc), "<p></p><p></p>");
  assert.equal(empty.selection.startBlock, 1);
});
test("빈 목록 항목에서 Enter는 일반 문단으로 빠져나온다", () => {
  const next = richParagraph([{ kind: "li", runs: [] }], {
    start: 0,
    end: 0,
    startBlock: 0,
    endBlock: 0,
  });
  assert.equal(richHtml(next.doc), "<p></p>");
});
