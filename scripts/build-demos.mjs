import { createHash } from "node:crypto";
import { isReferenceDemo } from "../src/demos/presentation.mjs";
import { build } from "esbuild";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import ts from "typescript";
import postcss from "postcss";
import { format } from "prettier";
import { simulationRegistry } from "../src/demos/registry.ts";
import { markup, script, vanillaDocument } from "../src/demos/vanilla.mjs";

let css =
  (await readFile("src/demos/scene.css", "utf8")) +
  "\n" +
  (await readFile("src/demos/select-controls.css", "utf8"));
const waveCss =
  (await readFile("src/demos/wave2.css", "utf8")) +
  "\n" +
  (await readFile("src/demos/wave3.css", "utf8")) +
  "\n" +
  (await readFile("src/demos/landing.css", "utf8")) +
  "\n" +
  (await readFile("src/demos/wave4.css", "utf8")) +
  "\n" +
  (await readFile("src/demos/wave5.css", "utf8")) + "\n" + (await readFile("src/demos/wave6.css", "utf8")) + "\n" + (await readFile("src/demos/wave7.css", "utf8")) + "\n" + (await readFile("src/demos/wave8.css", "utf8"));
const sceneModule = await readFile("src/demos/scenes.tsx", "utf8");
const modules = new Map();
for (const file of new Set(simulationRegistry.map((demo) => demo.file))) {
  const component = await readFile(file, "utf8");
  const tree = ts.createSourceFile(
    file,
    component,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  modules.set(file, { component, tree });
}
for (const file of [
  "src/demos/wave2-runtime.ts",
  "src/demos/wave3-runtime.ts",
  "src/demos/wave4-runtime.ts",
  "src/demos/wave5-runtime.ts",
  "src/demos/wave6-runtime.ts",
  "src/demos/wave7-runtime.ts",
  "src/demos/wave8-runtime.ts",
  "src/demos/social-login-assets.ts",
  "src/demos/conversation-core.ts",
  "src/demos/video-assets.ts",
  "src/demos/scenario-core.ts",
  "src/demos/motion-core.ts",
]) {
  const component = await readFile(file, "utf8");
  modules.set(file, {
    component,
    tree: ts.createSourceFile(
      file,
      component,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TS,
    ),
  });
}
const names = Object.fromEntries(
  simulationRegistry.map((demo) => [demo.id, demo.component]),
);
const tree = ts.createSourceFile(
  "scenes.tsx",
  sceneModule,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.TSX,
);
const sceneMapNode = tree.statements
  .filter(ts.isVariableStatement)
  .flatMap((node) => [...node.declarationList.declarations])
  .find((node) => node.name.getText(tree) === "sceneMap");
const sceneConnections = new Map(
  sceneMapNode.initializer.properties.map((node) => [
    node.name.getText(tree).replace(/^['"]|['"]$/g, ""),
    node.initializer.getText(tree),
  ]),
);
if (
  new Set(simulationRegistry.map((d) => d.id)).size !==
  simulationRegistry.length
)
  throw Error("시뮬레이션 id가 중복됩니다.");
for (const demo of simulationRegistry) {
  if (
    !markup[demo.id] ||
    (!script[demo.id] && !isReferenceDemo(demo.id)) ||
    sceneConnections.get(demo.id) !== demo.component
  )
    throw Error(`${demo.id}: React·HTML 구현과 sceneMap 등록을 확인하세요.`);
  if (
    !/^[a-z0-9-]+$/.test(demo.id) ||
    demo.duration <= 0 ||
    demo.steps.length !== 4 ||
    demo.poster < 0 ||
    demo.poster >= demo.duration
  )
    throw Error(`${demo.id}: 시연 메타데이터를 확인하세요.`);
}
const metricJS = await readFile("src/demos/input-metrics.mjs", "utf8");
const metricTree = ts.createSourceFile(
  "input-metrics.mjs",
  metricJS,
  ts.ScriptTarget.Latest,
  true,
  ts.ScriptKind.JS,
);
const metricFunctions = metricTree.statements
  .filter(
    (node) =>
      ts.isFunctionDeclaration(node) &&
      ["measureText", "formatTextMetrics", "limitText"].includes(
        node.name.text,
      ),
  )
  .map((node) =>
    node
      .getText(metricTree)
      .replace(
        "function measureText(value)",
        "function measureText(value: string)",
      )
      .replace(
        "function formatTextMetrics(value, limit)",
        "function formatTextMetrics(value: string, limit?: number)",
      )
      .replace(
        "function limitText(value, limit)",
        "function limitText(value: string, limit: number)",
      ),
  )
  .join("\n");
const metricComponent = (
  await readFile("src/demos/input-metrics.tsx", "utf8")
).replace(/^import[^;]+;\s*/, "");
const shareMetadata = (
  await readFile("src/demos/share-services.mjs", "utf8")
).replace("export const", "const");
const selectComponent = (
  await readFile("src/demos/select-controls.tsx", "utf8")
).replace(/export function/g, "function");
function componentSource(name, file) {
  const { tree } = modules.get(file);
  const declarations = new Map();
  for (const statement of tree.statements) {
    if (statement.name) declarations.set(statement.name.text, statement);
    if (ts.isVariableStatement(statement))
      for (const declaration of statement.declarationList.declarations)
        if (ts.isIdentifier(declaration.name))
          declarations.set(declaration.name.text, statement);
  }
  const needed = new Set();
  function include(symbol) {
    const node = declarations.get(symbol);
    if (!node || needed.has(node)) return;
    needed.add(node);
    const visit = (child) => {
      if (ts.isIdentifier(child)) include(child.text);
      ts.forEachChild(child, visit);
    };
    visit(node);
  }
  if (!declarations.has(name))
    throw Error(`${file}: ${name} 함수를 찾을 수 없습니다.`);
  include(name);
  let body = tree.statements
    .filter((node) => needed.has(node))
    .map((node) => node.getText(tree))
    .join("\n\n");
  if (
    [
      "src/demos/wave2.tsx",
      "src/demos/wave3.tsx",
      "src/demos/wave4.tsx",
      "src/demos/wave5.tsx",
      "src/demos/wave6.tsx",
      "src/demos/wave7.tsx",
      "src/demos/wave8.tsx",
    ].includes(file)
  ) {
    const runtime = modules.get(file.replace(".tsx", "-runtime.ts"));
    const symbols = [...body.matchAll(/\battachWave\w+\b/g)].map(
      (match) => match[0],
    );
    const unique = [...new Set(symbols)];
    // Extract only the current UI's runtime, keeping code examples standalone.
    const declarations = new Map();
    for (const node of runtime.tree.statements) {
      if (node.name) declarations.set(node.name.text, node);
      if (ts.isVariableStatement(node))
        for (const d of node.declarationList.declarations)
          if (ts.isIdentifier(d.name)) declarations.set(d.name.text, node);
    }
    const needed = new Set();
    function add(symbol) {
      const node = declarations.get(symbol);
      if (!node || needed.has(node)) return;
      needed.add(node);
      const visit = (child) => {
        if (ts.isIdentifier(child)) add(child.text);
        ts.forEachChild(child, visit);
      };
      visit(node);
    }
    unique.forEach(add);
    body =
      runtime.tree.statements
        .filter((node) => needed.has(node))
        .map((node) => node.getText(runtime.tree))
        .join("\n") +
      "\n" +
      body;
  }
  if (/\b(conversationNodes|ConversationMessage)\b/.test(body))
    body =
      modules.get("src/demos/conversation-core.ts").component + "\n" + body;
  if (/\b(demoVideo|demoVideoPoster|demoVideoCaptions)\b/.test(body))
    body = modules.get("src/demos/video-assets.ts").component + "\n" + body;
  if (body.includes("googleSignInButton"))
    body =
      modules.get("src/demos/social-login-assets.ts").component + "\n" + body;
  if (body.includes("createMotionClock") || body.includes("motionEase"))
    body = modules.get("src/demos/motion-core.ts").component + "\n" + body;
  if (body.includes("createScenarioController"))
    body = modules.get("src/demos/scenario-core.ts").component + "\n" + body;
  const imports = tree.statements
    .filter(
      (node) =>
        ts.isImportDeclaration(node) &&
        !node.moduleSpecifier.text.startsWith("./input-metrics") &&
        node.moduleSpecifier.text !== "./share-services.mjs" &&
        node.moduleSpecifier.text !== "./select-controls" &&
        node.moduleSpecifier.text !== "./scenario-core" &&
        node.moduleSpecifier.text !== "./wave2-runtime" &&
        node.moduleSpecifier.text !== "./wave3-runtime" &&
        node.moduleSpecifier.text !== "./wave4-runtime" &&
        node.moduleSpecifier.text !== "./wave5-runtime" &&
        node.moduleSpecifier.text !== "./wave6-runtime" &&
        node.moduleSpecifier.text !== "./wave7-runtime" &&
        node.moduleSpecifier.text !== "./wave8-runtime" &&
        node.moduleSpecifier.text !== "./social-login-assets" &&
        node.moduleSpecifier.text !== "./video-assets",
    )
    .map((node) => node.getText(tree))
    .join("\n");
  const metrics =
    /\b(InputMetrics|measureText|formatTextMetrics|limitText)\b/.test(body)
      ? metricFunctions + "\n" + metricComponent
      : "";
  return (
    imports +
    "\n" +
    metrics +
    "\n" +
    (body.includes("DemoSelect") ? selectComponent + "\n" : "") +
    (body.includes("shareServices") ? shareMetadata + "\n" : "") +
    body
  );
}
css += "\n" + waveCss;
function componentCss(source) {
  // Include shared rules and states used by this UI, excluding other UI classes.
  const words = new Set(source.match(/[A-Za-z_][\w-]*/g));
  const root = postcss.parse(css);
  root.walkRules((rule) => {
    if (rule.parent.type === "atrule" && /keyframes$/.test(rule.parent.name))
      return;
    const selectors = rule.selectors.filter((selector) =>
      [...selector.matchAll(/\.([A-Za-z_][\w-]*)/g)].every((match) =>
        words.has(match[1]),
      ),
    );
    if (selectors.length) rule.selectors = selectors;
    else rule.remove();
  });
  root.walkAtRules((rule) => {
    if (rule.nodes && !rule.nodes.length) rule.remove();
  });
  return "[hidden]{display:none!important}\n" + root.toString();
}
const pretty = (source, parser) =>
  format(source, { parser, singleQuote: true, printWidth: 72 });
await mkdir("public", { recursive: true });
await mkdir("src/generated", { recursive: true });
await build({
  entryPoints: ["src/demos/entry.tsx"],
  bundle: true,
  format: "iife",
  outfile: "public/demo-bundle.js",
  minify: true,
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});
const sources = {};
for (const [id, name] of Object.entries(names)) {
  const selected = componentSource(
    name,
    simulationRegistry.find((demo) => demo.id === id).file,
  );
  const selectedCss = await pretty(
    componentCss(selected + markup[id] + script[id]),
    "css",
  );
  const reactPart = await pretty(
    `'use client';\nimport './ui.css';\n${selected}\nexport default ${name};`,
    "typescript",
  );
  sources[id] = {
    html: await pretty(vanillaDocument(id, selectedCss), "html"),
    react: await pretty(
      `'use client';\n${selected}\nconst css = ${JSON.stringify(selectedCss)};\nexport default function App(){return <><style>{css}</style><${name}/></>;}`,
      "typescript",
    ),
    reducedHtml: vanillaDocument(id, selectedCss, true),
    parts: {
      react: [
        {
          id: "component",
          label: "컴포넌트",
          filename: `${name}.tsx`,
          code: reactPart,
        },
        { id: "style", label: "CSS", filename: "ui.css", code: selectedCss },
      ],
      html: [
        {
          id: "markup",
          label: "HTML",
          filename: "ui.html",
          code: await pretty(markup[id], "html"),
        },
        { id: "style", label: "CSS", filename: "ui.css", code: selectedCss },
        {
          id: "script",
          label: "JavaScript",
          filename: "ui.js",
          code: await pretty(script[id], "babel"),
        },
      ].filter((part) => part.code.trim()),
    },
  };
}
await writeFile("src/generated/sources.json", JSON.stringify(sources));
const revision = createHash("sha256").update(await readFile("public/demo-bundle.js")).update(css).update(await readFile("src/lib/demo-frame-fit.ts")).digest("hex").slice(0, 16);
await writeFile("src/generated/styles.json", JSON.stringify({ css, revision }));
console.log(
  `${simulationRegistry.length}개 데모 · UI별 코드 조각 · 전체 실행 예제 준비 완료`,
);
