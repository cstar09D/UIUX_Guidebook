import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { buildSync } from "esbuild";
const require = createRequire(import.meta.url);
const built = buildSync({
  entryPoints: ["src/components/DemoViewport.tsx"],
  bundle: true,
  platform: "node",
  format: "cjs",
  packages: "external",
  write: false,
});
function renderViewport(
  height,
  props = {},
  width = 848,
  native = false,
  availableHeight = 300,
) {
  let state = 0;
  const react = {
    ...require("react"),
    useEffect() {},
    useRef: () => ({ current: null }),
    useState: () => [
      state++ === 0
        ? { width, height: availableHeight, native }
        : { viewport: 1024, x: 280, y: 50, width: 464, height },
      () => {},
    ],
  };
  const module = { exports: {} };
  runInNewContext(built.outputFiles[0].text, {
    module,
    exports: module.exports,
    require: (name) => (name === "react" ? react : require(name)),
  });
  const tree = module.exports.default({ children: null, ...props });
  return tree;
}
function renderScale(...args) {
  return renderViewport(...args).props.children.props.children.props.children
    .props["data-scale"];
}
test("PC live result height changes never change the control scale", () => {
  for (const height of [300, 420, 600, 720])
    assert.equal(renderScale(height), 1);
  assert.equal(
    renderScale(600, {}, 232),
    0.5,
    "width still fits proportionally",
  );
});
test("automatic observation and mobile retain height fitting", () => {
  assert.equal(renderScale(600, { fitHeight: true }), 0.5);
  assert.ok(renderScale(600, { mobile: true }) < 1);
});

test("stacked PC examples keep native scale even when the viewport or sheet is larger than the stage", () => {
  assert.equal(
    renderScale(
      720,
      { fitHeight: true, preserveNativeInStacked: true },
      232,
      true,
    ),
    1,
  );
  assert.equal(renderScale(720, { fitHeight: true }, 232, false), 300 / 720);
});

test("viewport-attached desktop apps use visible dimensions without crop or shrinking", () => {
  const tree = renderViewport(720, { viewportAttached: true }, 944, false, 558),
    frame = tree.props.children.props.children.props.children,
    canvas = frame.props.children;
  assert.equal(frame.props["data-scale"], 1);
  assert.equal(canvas.props.style.width, 944);
  assert.equal(canvas.props.style.height, 558);
  assert.equal(canvas.props.style.transform, "translate(0px, 0px)");
});
test("a narrow desktop preview keeps desktop layout while phone remains a 360px viewport", () => {
  const desktop = renderViewport(
    720,
    { viewportAttached: true },
    600,
    false,
    500,
  ).props.children.props.children.props.children;
  assert.equal(desktop.props.children.props.style.width, 768);
  assert.equal(desktop.props.style.width * desktop.props["data-scale"], 600);
  const phone = renderViewport(
    720,
    { viewportAttached: true, mobile: true },
    600,
    false,
    500,
  ).props.children.props.children.props.children;
  assert.equal(phone.props.children.props.style.width, 360);
  assert.equal(phone.props.children.props.style.height, 760);
  assert.ok(phone.props.style.height * phone.props["data-scale"] <= 500);
});
