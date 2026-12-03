"use client";
import { isAppViewportDemo } from "@/demos/presentation.mjs";
import { useEffect, useMemo, useState } from "react";
import type { DemoId } from "@/lib/catalog";
import { guides } from "@/lib/catalog";
import styles from "@/generated/styles.json";
import DemoViewport from "./DemoViewport";
import { demoFrameFitScript } from "@/lib/demo-frame-fit";
import HtmlSimulationFrame from "./HtmlSimulationFrame";
import type { HtmlSimulation } from "@/lib/html-simulation";
export default function DemoObservation({
  id,
  mobile,
  simulation,
}: {
  id: DemoId;
  mobile: boolean;
  simulation?: HtmlSimulation;
}) {
  const [nonce, setNonce] = useState<string | null>(null);
  useEffect(() => setNonce(crypto.randomUUID()), []);
  const srcDoc = useMemo(
    () =>
      !nonce
        ? ""
        : `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:transparent}[hidden]{display:none!important}${styles.css}.observed-frame{height:100vh;display:flex;align-items:center;justify-content:center;overflow:hidden}.observed-frame>.scene{width:320px;height:200px;min-height:200px;flex:none;transform:none;transform-origin:center}.observed-frame>.scene.w8-scene,.observed-frame>.scene.w7-scene,.observed-frame>.scene.w6-scene,.observed-frame>.scene.w5-scene,.observed-frame>.scene.w4-scene{width:100%;height:100vh;min-height:100vh}.observed-frame .w8-shell,.observed-frame .w7-shell,.observed-frame .w6-shell,.observed-frame .w5-shell,.observed-frame .w4-shell{position:relative!important;left:auto!important;top:auto!important;max-width:calc(100% - 24px)!important;transform:none!important}.observed-frame>.scene.scene-sheet,.observed-frame>.scene.scene-modal{width:100%;height:100vh;min-height:100vh}.observed-frame .w8-shell,.observed-frame .w7-shell,.observed-frame .w6-shell,.observed-frame .w5-shell{max-width:calc(100% - 32px)!important}.observed-frame .scene-modal .mock-app{max-width:calc(100% - 32px);transform:translate(-50%,-50%)!important}.observed-frame .scene-modal .modal-preview-window{transform:translate(-50%,-50%)!important}</style></head><body><div id="root"></div><script>window.__DEMO__=${JSON.stringify({ id, reduced: false, nonce, observe: true, duration: guides[id].duration })};</script><script src="${typeof window !== "undefined" ? window.location.origin : ""}/demo-bundle.js?v=${styles.revision}"></script>${demoFrameFitScript}</body></html>`,
    [nonce, id, styles.revision, guides[id].duration],
  );
  return (
    <>
      <DemoViewport
        mobile={mobile}
        fitHeight
        viewportAttached={isAppViewportDemo(id)}
      >
        {simulation ? (
          <div className="observation-custom-frame">
            <HtmlSimulationFrame simulation={simulation} preview />
          </div>
        ) : nonce ? (
          <iframe
            title={`${id} 자동 시연`}
            srcDoc={srcDoc}
            sandbox="allow-scripts"
            tabIndex={-1}
            inert
          />
        ) : (
          <p>시연을 준비하고 있어요.</p>
        )}
      </DemoViewport>
      <div className="observation-caption">
        목록과 같은 구성을 자동으로 반복합니다.
      </div>
    </>
  );
}
