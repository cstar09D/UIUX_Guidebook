import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { runInNewContext } from "node:vm";
const module = { exports: {} };
runInNewContext(
  buildSync({
    entryPoints: ["src/demos/wave7-runtime.ts"],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
  }).outputFiles[0].text,
  { module, exports: module.exports },
);
const r = module.exports;
test("문자 해독은 같은 시간·시드에서 재현되고 원문·공백·길이를 보존한다", () => {
  for (let t = 0; t < 1800; t += 65) {
    assert.equal(r.scrambleFrame(t), r.scrambleFrame(t));
    assert.equal(r.scrambleFrame(t).length, 13);
    assert.equal(r.scrambleFrame(t)[6], " ");
  }
  assert.equal(r.scrambleFrame(1800), "DESIGN SYSTEM");
  assert.equal(r.scrambleFrame(9000), "DESIGN SYSTEM");
  assert.notEqual(r.scrambleFrame(100), r.scrambleFrame(165));
});
test("교체 슬롯은 3개 단어를 6초 주기로 순회하고 전환 외 구간에서는 온전히 머문다", () => {
  for (let i = 0; i < 3; i++) {
    assert.deepEqual(JSON.parse(JSON.stringify(r.rotateFrame(i * 2000))), {
      from: i,
      to: (i + 1) % 3,
      progress: 0,
    });
    assert.equal(r.rotateFrame(i * 2000 + 1500).progress, 0);
    assert.ok(r.rotateFrame(i * 2000 + 1800).progress > 0);
  }
  assert.equal(r.rotateFrame(6000).from, 0);
});
test("단어 입장과 줄별 리빌의 진행률은 경계에서 안정적이고 최종 위치에 정착한다", () => {
  for (let i = 0; i < 4; i++) {
    assert.equal(r.kineticFrame(-1, i), 0);
    assert.equal(r.kineticFrame(2500, i), 1);
  }
  assert.equal(r.revealFrame(0, 0), 0);
  assert.equal(r.revealFrame(1200, 2), 1);
  assert.ok(r.revealFrame(400, 0) > r.revealFrame(400, 1));
});
