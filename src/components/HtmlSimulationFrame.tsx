"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { simulationDocument, type HtmlSimulation } from "@/lib/html-simulation";
export default function HtmlSimulationFrame({
  simulation,
  preview = false,
}: {
  simulation: HtmlSimulation;
  preview?: boolean;
}) {
  const [cycle, setCycle] = useState(0);
  const host = useRef<HTMLDivElement>(null);
  const doc = useMemo(
    () => simulationDocument(simulation, preview),
    [simulation, preview],
  );
  useEffect(() => {
    if (!preview) return;
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    if (host.current) observer.observe(host.current);
    const timer = setInterval(() => {
      if (visible && !document.hidden) setCycle((v) => v + 1);
    }, simulation.duration);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [preview, simulation.duration]);
  return (
    <div
      ref={host}
      className={preview ? "html-simulation-preview" : "html-simulation-live"}
    >
      <iframe
        key={cycle}
        loading={preview ? "lazy" : "eager"}
        title={`${simulation.name} ${preview ? "자동 시연" : "직접 체험"}`}
        srcDoc={doc}
        sandbox="allow-scripts"
        referrerPolicy="no-referrer"
        tabIndex={preview ? -1 : 0}
      />
    </div>
  );
}
