import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { simulationRegistry } from "../src/demos/registry.ts";
import { isReferenceDemo } from "../src/demos/presentation.mjs";
const sources = JSON.parse(
  fs.readFileSync("src/generated/sources.json", "utf8"),
);
test("등록된 모든 UI는 상태 설명 화면 대신 같은 실제 HTML·React 예제를 제공한다", () => {
  for (const { id, component } of simulationRegistry) {
    const source = sources[id];
    assert.ok(source.html && source.react, id);
    assert.match(source.html, /class="scene/, id);
    assert.ok(source.react.includes(component), id);
    assert.doesNotMatch(
      source.html,
      /simulation-state-panel|기본 체험으로 돌아가기/,
      id,
    );
    if (!isReferenceDemo(id))
      assert.ok(
        source.parts.html.some((p) => p.id === "script" && p.code.trim()),
        id,
      );
  }
});
