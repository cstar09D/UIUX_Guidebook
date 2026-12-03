import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { runInNewContext } from "node:vm";
const module = { exports: {} };
runInNewContext(
  buildSync({
    entryPoints: ["src/demos/wave8-runtime.ts"],
    bundle: true,
    platform: "node",
    format: "cjs",
    write: false,
  }).outputFiles[0].text,
  { module, exports: module.exports },
);
const { gooeyDistance, meteorFrame } = module.exports;
test("메타볼은 분리·접근·연결·분리의 연속된 궤적을 같은 시간에 재현한다", () => {
  assert.equal(gooeyDistance(0), 92);
  assert.equal(gooeyDistance(3000), 24);
  assert.equal(gooeyDistance(6000), 92);
  for (let t = 0; t < 12000; t += 17) {
    assert.ok(gooeyDistance(t) >= 24 && gooeyDistance(t) <= 92);
    assert.equal(gooeyDistance(t), gooeyDistance(t + 6000));
    assert.ok(Math.abs(gooeyDistance(t + 1) - gooeyDistance(t)) < 0.1);
  }
  assert.ok(gooeyDistance(1800) < gooeyDistance(1400));
  assert.ok(gooeyDistance(4400) > gooeyDistance(4000));
});
test("별똥별은 고정 지연으로 오른쪽 위에서 왼쪽 아래로 이동하고 경계에서 사라진다", () => {
  for (let i = 0; i < 6; i++) {
    const a = meteorFrame(100, i),
      b = meteorFrame(101, i);
    assert.ok(b.x < a.x && b.y > a.y);
    assert.deepEqual(meteorFrame(300, i), meteorFrame(6300, i));
  }
  assert.equal(meteorFrame(0, 0).opacity, 0);
  assert.equal(meteorFrame(5900, 0).opacity, 0);
  assert.ok(meteorFrame(2000, 0).opacity > 0);
});
