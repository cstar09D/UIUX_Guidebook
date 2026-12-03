import { isReferenceDemo } from "./presentation.mjs";
import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { wave5Registry } from "./wave5-registry.mjs";
const require = createRequire(import.meta.url),
  module = { exports: {} };
const result = buildSync({
  entryPoints: ["src/demos/wave5.tsx"],
  bundle: true,
  platform: "node",
  format: "cjs",
  packages: "external",
  write: false,
});
runInNewContext(result.outputFiles[0].text, {
  module,
  exports: module.exports,
  require,
});
export const wave5Markup = Object.fromEntries(
  wave5Registry.map((d) => [
    d.id,
    renderToStaticMarkup(createElement(module.exports[d.component])),
  ]),
);
export const wave5Script = Object.fromEntries(
  wave5Registry.map((d) => {
    if (isReferenceDemo(d.id)) return [d.id, ""];
    const attach =
      "attachWave5" + d.component.replace(/^W5/, "").replace(/Scene$/, "");
    const script = buildSync({
      stdin: {
        contents: `import{${attach}}from'./wave5-runtime';${attach}(document.querySelector('[data-expansion="${d.id}"]'));`,
        resolveDir: process.cwd() + "/src/demos",
      },
      bundle: true,
      format: "iife",
      platform: "browser",
      target: "es2022",
      write: false,
    }).outputFiles[0].text;
    return [d.id, script];
  }),
);
