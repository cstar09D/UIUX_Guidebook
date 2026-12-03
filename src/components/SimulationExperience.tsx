"use client";
import {
  isReferenceDemo,
  referenceDemos,
  isAppViewportDemo,
} from "@/demos/presentation.mjs";
import DemoViewport from "./DemoViewport";
import { demoFrameFitScript } from "@/lib/demo-frame-fit";
import HtmlSimulationFrame from "./HtmlSimulationFrame";
import type { HtmlSimulation } from "@/lib/html-simulation";
import { DemoSelect } from "@/demos/select-controls";
import { useEffect, useMemo, useRef, useState } from "react";
import type { DemoId } from "@/lib/catalog";
import sources from "@/generated/sources.json";
import styles from "@/generated/styles.json";
import MotionPreview from "./MotionPreview";

/** One live UI; guide examples never replace the interactive frame. */
export default function SimulationExperience({
  id,
  format = "react",
  mobile = false,
  reset = 0,
  simulation,
}: {
  id: DemoId;
  format?: "react" | "html";
  mobile?: boolean;
  reset?: number;
  simulation?: HtmlSimulation;
}) {
  if (simulation)
    return (
      <DemoViewport mobile={mobile} preserveNativeInStacked>
        <HtmlSimulationFrame
          key={`${simulation.id}-${simulation.revision}-${reset}`}
          simulation={simulation}
        />
      </DemoViewport>
    );
  return (
    <Experience
      key={`${id}-${reset}`}
      id={id}
      format={format}
      mobile={mobile}
    />
  );
}
function Experience({
  id,
  format,
  mobile,
}: {
  id: DemoId;
  format: "react" | "html";
  mobile: boolean;
}) {
  const [nonce, setNonce] = useState<string | null>(null);
  useEffect(() => setNonce(crypto.randomUUID()), []);
  const frame = useRef<HTMLIFrameElement>(null),
    reference = isReferenceDemo(id);
  const srcDoc = useMemo(
    () =>
      !nonce
        ? ""
        : format === "html"
          ? sources[id].html.replace(
              "</head>",
              `<script>window.__DEMO__=${JSON.stringify({ id, reduced: false, nonce })};<\/script>${demoFrameFitScript}</head>`,
            )
          : `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:transparent}[hidden]{display:none!important}${styles.css}</style></head><body><div id="root"></div><script>window.__DEMO__=${JSON.stringify({ id, reduced: false, nonce })};<\/script><script src="${typeof window !== "undefined" ? window.location.origin : ""}/demo-bundle.js?v=${styles.revision}"><\/script>${demoFrameFitScript}</body></html>`,
    [id, format, nonce, styles.revision],
  );
  useEffect(() => {
    if (!nonce) return;
    const update = () =>
      frame.current?.contentWindow?.postMessage(
        { nonce, command: "pause", value: document.hidden },
        "*",
      );
    document.addEventListener("visibilitychange", update);
    update();
    return () => document.removeEventListener("visibilitychange", update);
  }, [nonce, format]);
  return (
    <div className="simulation-experience">
      <div className="simulation-viewport-slot">
        <DemoViewport
          mobile={mobile}
          viewportAttached={isAppViewportDemo(id)}
          preserveNativeInStacked
        >
          {nonce ? (
            <iframe
              ref={frame}
              key={format}
              title={`${id} ${format === "html" ? "HTML" : "React"} ${reference ? "화면 예시" : "직접 체험"}`}
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-forms"
              allow={id === "code-block" ? "clipboard-write *" : undefined}
            />
          ) : (
            <p className="simulation-loading" role="status">
              시뮬레이션을 준비하고 있어요.
            </p>
          )}
        </DemoViewport>
      </div>
      <div className="experience-caption">
        <span>
          {reference
            ? referenceDemos[id as keyof typeof referenceDemos]
            : "화면 안의 UI와 옵션을 직접 조작해 보세요."}
        </span>
        <span className="frame-format">
          {format === "react" ? "React · TS" : "HTML · JS"}
        </span>
      </div>
    </div>
  );
}

export function SimulationPreview({
  id,
  simulation,
}: {
  id: DemoId;
  simulation?: HtmlSimulation;
}) {
  const reference = isReferenceDemo(id) && !simulation;
  const [view, setView] = useState("live");
  const [mobile, setMobile] = useState(false);
  const [format, setFormat] = useState<"react" | "html">("react");
  const [reset, setReset] = useState(0);
  return (
    <div className="studio-simulation-preview">
      <div className="studio-simulation-toolbar">
        <div role="group" aria-label="시뮬레이션 미리보기 방식">
          <button
            type="button"
            aria-pressed={view === "motion"}
            onClick={() => setView("motion")}
          >
            {reference ? "화면 배치" : "목록 애니메이션"}
          </button>
          <button
            type="button"
            aria-pressed={view === "live"}
            onClick={() => setView("live")}
          >
            {reference ? "화면 예시" : "직접 체험"}
          </button>
        </div>
        {view === "live" && (
          <div role="group" aria-label="미리보기 기기와 코드">
            <button
              type="button"
              aria-pressed={!mobile}
              onClick={() => setMobile(false)}
            >
              PC
            </button>
            <button
              type="button"
              aria-pressed={mobile}
              onClick={() => setMobile(true)}
            >
              모바일
            </button>
            <label hidden={!!simulation}>
              <span className="sr-only">미리보기 코드 형식</span>
              <DemoSelect
                value={format}
                onChange={(event) =>
                  setFormat(event.target.value as "react" | "html")
                }
              >
                <option value="react">React · TS</option>
                <option value="html">HTML · JS</option>
              </DemoSelect>
            </label>
            {simulation && <span>HTML · CSS · JavaScript</span>}
            <button
              type="button"
              onClick={() => setReset((value) => value + 1)}
            >
              초기화
            </button>
          </div>
        )}
      </div>
      {view === "motion" ? (
        <div className="studio-motion-preview">
          <MotionPreview key={id} id={id} simulation={simulation} />
        </div>
      ) : (
        <SimulationExperience
          id={id}
          simulation={simulation}
          format={format}
          mobile={mobile}
          reset={reset}
        />
      )}
      <p className="studio-simulation-help">
        {reference
          ? "완성된 화면 예시의 구성과 읽는 순서를 살펴보고 PC·모바일에서 배치를 비교하세요. 이 항목은 가상의 처리 상태나 불필요한 조작을 제공하지 않습니다."
          : "체험 화면 안에서 버튼·입력·옵션을 직접 조작해 결과를 확인하세요. 애니메이션과 실제 동작의 구조는 시뮬레이션 관리에서 HTML 코드로 편집할 수 있습니다."}
      </p>
    </div>
  );
}
