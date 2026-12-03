import { buildSync } from "esbuild";
import { createRequire } from "node:module";
import { runInNewContext } from "node:vm";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { landingRegistry } from "./landing-registry.mjs";
const require = createRequire(import.meta.url),
  module = { exports: {} };
const result = buildSync({
  entryPoints: ["src/demos/landing.tsx"],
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
export const landingMarkup = Object.fromEntries(
  landingRegistry.map((d) => [
    d.id,
    renderToStaticMarkup(createElement(module.exports[d.component])),
  ]),
);
export const landingScript = Object.fromEntries(
  landingRegistry.map((d) => [d.id, ""]),
);
