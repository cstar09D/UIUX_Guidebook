import test from "node:test";
import assert from "node:assert/strict";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
const require = createRequire(import.meta.url);
const output = buildSync({
  stdin: {contents: `import Experience from './src/components/SimulationExperience';import styles from './src/generated/styles.json';export default Experience;export function setBuildVersion(value){styles.revision=value;}`,resolveDir:process.cwd()},
  bundle: true,
  platform: "node",
  format: "cjs",
  packages: "external",
  write: false,
}).outputFiles[0].text;
function fixture() {
  const React = require("react"),
    sent = [],
    listeners = new Map(),
    frameWindow = { postMessage: (data) => sent.push(data) };
  let memo;
  const hooks = {
    ...React,
    useState: () => ["test-nonce", () => {}],
    useRef: () => ({ current: { contentWindow: frameWindow } }),
    useEffect: (fn) => {
      fn();
    },
    useMemo: (fn,deps) => { if(!memo||deps.some((v,i)=>v!==memo.deps[i]))memo={deps:[...deps],value:fn()};return memo.value; },
  };
  const module = { exports: {} };
  const document = {
    hidden: false,
    addEventListener: (k, fn) => listeners.set(k, fn),
    removeEventListener: (k) => listeners.delete(k),
  };
  runInNewContext(output, {
    module,
    exports: module.exports,
    require: (name) => (name === "react" ? hooks : require(name)),
    crypto: { randomUUID: () => "test-nonce" },
    window: { location: { origin: "http://localhost" } },
    document,
  });
  return {
    Experience: module.exports.default,
    setBuildVersion: module.exports.setBuildVersion,
    React,
    sent,
    listeners,
    document,
  };
}
function find(node, predicate, React) {
  if (!node || typeof node !== "object") return [];
  return [
    ...(predicate(node) ? [node] : []),
    ...React.Children.toArray(node.props?.children).flatMap((child) =>
      find(child, predicate, React),
    ),
  ];
}
test("직접 체험은 두 코드 형식 모두 한 iframe을 유지하고 설명 화면으로 바뀌지 않는다", () => {
  const { Experience, React } = fixture();
  for (const format of ["react", "html"])
    for (const id of ["bottom-sheet", "accordion", "badge", "date-picker"]) {
      const element = Experience({ id, format, mobile: false });
      const tree = element.type(element.props);
      const frames = find(tree, (n) => n.type === "iframe", React);
      assert.equal(frames.length, 1);
      assert.ok(!frames[0].props.hidden);
      assert.equal(frames[0].props.sandbox, "allow-scripts allow-forms");
      assert.match(frames[0].props.srcDoc, /test-nonce/);
      assert.equal(
        find(
          tree,
          (n) =>
            n.props?.className === "simulation-state-panel" ||
            n.props?.["aria-label"] === "시뮬레이션 상태",
          React,
        ).length,
        0,
      );
    }
});
test("문서 숨김은 실제 체험의 pause에만 전달하고 상태 프리셋을 다시 보내지 않는다", () => {
  const f = fixture();
  const element = f.Experience({ id: "badge" });
  element.type(element.props);
  f.document.hidden = true;
  f.listeners.get("visibilitychange")();
  f.document.hidden = false;
  f.listeners.get("visibilitychange")();
  assert.deepEqual(
    f.sent.map((x) => ({ command: x.command, value: x.value })),
    [
      { command: "pause", value: false },
      { command: "pause", value: true },
      { command: "pause", value: false },
    ],
  );
});

test('an already open experience replaces stale srcDoc when the demo build changes', () => {
 const f=fixture(),element=f.Experience({id:'bottom-sheet'});
 const first=find(element.type(element.props),n=>n.type==='iframe',f.React)[0].props.srcDoc;
 f.setBuildVersion('next-demo-build');
 const next=find(element.type(element.props),n=>n.type==='iframe',f.React)[0].props.srcDoc;
 assert.notEqual(next,first);assert.match(next,/demo-bundle\.js\?v=next-demo-build/);
});
