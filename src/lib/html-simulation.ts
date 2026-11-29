export type SimulationStep = {
  selector: string;
  action: "click" | "input";
  value?: string;
};
export type HtmlSimulation = {
  id: string;
  name: string;
  description: string;
  html: string;
  duration: number;
  steps: SimulationStep[];
  revision: number;
  deleted?: boolean;
};
export function validateHtmlSimulation(value: unknown): HtmlSimulation {
  if (!value || typeof value !== "object")
    throw Error("시뮬레이션 형식을 확인하세요.");
  const v = value as Record<string, unknown>;
  const str = (key: string, max: number, required = false) => {
    if (
      typeof v[key] !== "string" ||
      (v[key] as string).length > max ||
      (required && !(v[key] as string).trim())
    )
      throw Error(`${key} 입력을 확인하세요. 최대 ${max}자입니다.`);
    return v[key] as string;
  };
  if (v.deleted !== undefined && typeof v.deleted !== "boolean")
    throw Error("삭제 상태를 확인하세요.");
  const id = str("id", 100, true);
  if (!/^[a-zA-Z0-9_-]+$/.test(id))
    throw Error("시뮬레이션 ID 형식을 확인하세요.");
  if (!Number.isInteger(v.revision) || Number(v.revision) < 0)
    throw Error("시뮬레이션 버전을 확인하세요.");
  if (
    !Number.isInteger(v.duration) ||
    Number(v.duration) < 3000 ||
    Number(v.duration) > 30000
  )
    throw Error("시연 주기는 3~30초로 입력하세요.");
  if (!Array.isArray(v.steps) || v.steps.length > 20)
    throw Error("자동 시연 단계는 최대 20개입니다.");
  const steps = v.steps.map((s: SimulationStep) => {
    if (
      !s ||
      typeof s.selector !== "string" ||
      !s.selector.trim() ||
      s.selector.length > 200 ||
      !["click", "input"].includes(s.action) ||
      (s.value !== undefined &&
        (typeof s.value !== "string" || s.value.length > 1000))
    )
      throw Error("시연 단계의 selector, action, value를 확인하세요.");
    return {
      selector: s.selector,
      action: s.action,
      ...(s.value === undefined ? {} : { value: s.value }),
    };
  });
  return {
    id,
    name: str("name", 150, true),
    description: str("description", 1000),
    html: str("html", 300000, true),
    duration: Number(v.duration),
    steps,
    revision: Number(v.revision),
    ...(v.deleted ? { deleted: true } : {}),
  };
}
/** Opaque-origin sandbox plus restrictive document CSP; never inject administrator HTML into the host DOM. */
export function simulationDocument(
  sim: HtmlSimulation,
  preview = false,
): string {
  const csp =
    "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";
  const steps = JSON.stringify(sim.steps).replace(/</g, "\\u003c");
  const auto = preview
    ? `<script>(()=>{const steps=${steps};let index=0;const run=()=>{let step=steps.length?steps[index++%steps.length]:null,el;if(steps.length){try{el=document.querySelector(step.selector)}catch{return}}else{const list=[...document.querySelectorAll('input:not([type=hidden]):not([disabled]),textarea:not([disabled]),select:not([disabled]),button:not([disabled]),summary')].filter(n=>n.getClientRects().length);el=list[index++%Math.max(1,list.length)]}if(!el||document.hidden)return;if(step?.action==='input'||(!step&&el.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]),textarea,select'))){if(el.tagName==='SELECT')el.selectedIndex=Math.min(1,el.options.length-1);else{let val=step?.value??(el.type==='email'?'demo@example.com':el.type==='number'?'2':el.type==='date'?'2026-11-29':'예제 입력');const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:HTMLInputElement.prototype;Object.getOwnPropertyDescriptor(proto,'value')?.set?.call(el,val)}el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}else el.click()};addEventListener('DOMContentLoaded',()=>{setTimeout(run,600);setInterval(run,1400)})})();<\/script>`
    : "";
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="${csp}"><meta name="referrer" content="no-referrer"><style>body{margin:0;font-family:Arial,'Apple SD Gothic Neo',sans-serif}*{box-sizing:border-box}</style></head><body>${sim.html}${auto}</body></html>`;
}
export const starterSimulation = `<style>body{padding:24px;background:#f4f7fc;color:#263b55}.card{padding:24px;border:1px solid #dbe5f5;border-radius:16px;background:white}button{padding:10px 16px;border:0;border-radius:8px;background:#2c70ed;color:white;cursor:pointer}</style>\n<section class="card"><h2>저장 버튼</h2><p id="result">버튼을 눌러 보세요.</p><button id="save">저장하기</button></section>\n<script>document.querySelector('#save').addEventListener('click',()=>{document.querySelector('#result').textContent='저장했어요.'})<\/script>`;
