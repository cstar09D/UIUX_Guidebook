import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
const require = createRequire(import.meta.url);
test("체험 상태 피드백은 다시 명령하지 않고 사용자 선택·새 프레임 복원만 전달한다", () => {
  const React = require("react");
  const sent = [];
  const listeners = new Map();
  const frameWindow = { postMessage: (data) => sent.push(data) };
  const refs = [
    { current: { contentWindow: frameWindow } },
    { current: null },
    { current: false },
  ];
  const state = [null, "test-nonce"];
  const effectRecords = [];
  let stateIndex = 0,
    refIndex = 0,
    effectIndex = 0,
    pending = [];
  const hooks = {
    ...React,
    useState() {
      const index = stateIndex++;
      return [
        state[index],
        (value) => {
          if (index === 0) state[index] = value;
        },
      ];
    },
    useRef() {
      return refs[refIndex++];
    },
    useId() {
      return "test-panel";
    },
    useMemo(fn) {
      return fn();
    },
    useEffect(fn, deps = []) {
      const i = effectIndex++;
      const old = effectRecords[i];
      if (!old || deps.some((v, j) => v !== old.deps[j]))
        pending.push(() => {
          old?.cleanup?.();
          effectRecords[i] = { deps, cleanup: fn() };
        });
    },
  };
  const output = buildSync({
    entryPoints: ["src/components/SimulationExperience.tsx"],
    bundle: true,
    platform: "node",
    format: "cjs",
    packages: "external",
    write: false,
  }).outputFiles[0].text;
  const module = { exports: {} };
  runInNewContext(output, {
    module,
    exports: module.exports,
    require: (name) => (name === "react" ? hooks : require(name)),
    crypto: { randomUUID: () => "test-nonce" },
    window: {
      location: { origin: "http://localhost" },
      addEventListener: (name, fn) => listeners.set(name, fn),
      removeEventListener: (name) => listeners.delete(name),
    },
    document: {
      hidden: false,
      addEventListener() {},
      removeEventListener() {},
    },
  });
  const element = module.exports.default({
    id: "badge",
    examples: [
      { id: "overflow", label: "99개 초과" },
      { id: "zero", label: "없음" },
    ],
    format: "react",
    mobile: false,
    reset: 0,
  });
  function render() {
    stateIndex = 0;
    refIndex = 0;
    effectIndex = 0;
    pending = [];
    const tree = element.type(element.props);
    pending.forEach((fn) => fn());
    return tree;
  }
  function find(node, predicate) {
    if (!node || typeof node !== "object") return null;
    if (predicate(node)) return node;
    for (const child of React.Children.toArray(node.props?.children)) {
      const found = find(child, predicate);
      if (found) return found;
    }
    return null;
  }
  const tree = render();
  const receive = () => listeners.get("message");
  receive()({
    source: frameWindow,
    data: { nonce: "test-nonce", id: "badge", type: "demo:ready" },
  });
  receive()({
    source: frameWindow,
    data: {
      nonce: "test-nonce",
      id: "badge",
      type: "demo:state",
      state: "zero",
    },
  });
  render();
  assert.equal(state[0], "zero");
  assert.equal(sent.filter((data) => data.command === "scenario").length, 0);
  const selector = find(
    tree,
    (node) => node.props?.["aria-label"] === "시뮬레이션 상태",
  );
  selector.props.onChange({ target: { value: "overflow" } });
  render();
  assert.deepEqual(
    sent
      .filter((data) => data.command === "scenario")
      .map((data) => data.value),
    ["overflow"],
  );
  receive()({
    source: frameWindow,
    data: {
      nonce: "test-nonce",
      id: "badge",
      type: "demo:state",
      state: "overflow",
    },
  });
  render();
  assert.equal(sent.filter((data) => data.command === "scenario").length, 1);
});
