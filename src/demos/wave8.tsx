import { useEffect, useRef, type ReactNode } from "react";
import {
  attachWave8Orbit,
  attachWave8Flip,
  attachWave8BlurFade,
  attachWave8Gooey,
  attachWave8Meteors,
  attachWave8BorderBeam,
  attachWave8AnimatedBeam,
} from "./wave8-runtime";
type W8Props = {
  preview?: boolean;
  time?: number;
  reduced?: boolean;
  paused?: boolean;
};
type W8Control = { seek: (time: number) => void; destroy: () => void };
function useW8(
  root: { current: HTMLDivElement | null },
  attach: (root: HTMLElement, preview?: boolean) => W8Control,
  preview: boolean,
  time: number,
  reduced: boolean,
) {
  const control = useRef<W8Control | null>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    node.dataset.reduced = String(reduced);
    const c = attach(node, preview);
    control.current = c;
    return () => {
      c.destroy();
      control.current = null;
    };
  }, [root, attach, preview, reduced]);
  useEffect(() => {
    if (preview) control.current?.seek(time);
  }, [preview, time, reduced]);
  useEffect(() => {
    const node = root.current,
      shell = node?.querySelector<HTMLElement>(".w8-shell");
    if (!node || !shell || !preview) return;
    const fit = () => {
      const scale = Math.min(
        1,
        288 / shell.offsetWidth,
        178 / shell.offsetHeight,
      );
      shell.style.setProperty("--w8-fit", String(scale));
      shell.style.setProperty(
        "--w8-x",
        `${(node.clientWidth - shell.offsetWidth * scale) / 2}px`,
      );
      shell.style.setProperty(
        "--w8-y",
        `${(node.clientHeight - shell.offsetHeight * scale) / 2}px`,
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(node);
    observer.observe(shell);
    return () => observer.disconnect();
  }, [root, preview]);
}
function W8Frame({
  id,
  root,
  preview,
  title,
  help,
  children,
  controls,
  customControls = false,
}: {
  id: string;
  root: { current: HTMLDivElement | null };
  preview: boolean;
  title: string;
  help: string;
  children: ReactNode;
  controls?: ReactNode;
  customControls?: boolean;
}) {
  return (
    <div
      ref={root}
      data-expansion={id}
      className={`scene w8-scene ${preview ? "is-preview" : ""}`}
    >
      <section className="w8-shell">
        <span className="w8-eyebrow">
          MOTION LAB · {id.replaceAll("-", " ").toUpperCase()}
        </span>
        <h2>{title}</h2>
        <p className="w8-help">{help}</p>
        {children}
        <div className="w8-controls">
          {!customControls && <>
          <button type="button" className="w8-primary" data-w8-restart>
            {id === "animated-beam" ? "전송 시연" : "다시 재생"}
          </button>
          <button type="button" data-w8-pause>
            일시 정지
          </button>
          </>}
          {controls}
        </div>
        <p className="w8-status" role="status" data-w8-status>
          효과를 직접 비교해 보세요.
        </p>
      </section>
    </div>
  );
}
export function W8BlurFadeScene({
  preview = false,
  time = 0,
  reduced = false,
}: W8Props) {
  const root = useRef<HTMLDivElement>(null);
  useW8(root, attachWave8BlurFade, preview, time, reduced);
  return (
    <W8Frame
      id="blur-fade"
      root={root}
      preview={preview}
      title="흐림에서 선명함으로"
      help="사진 카드가 짧게 떠오르며 또렷해집니다. 정지하거나 다시 재생해 일반 페이드와 비교하세요."
    >
      <div className="w8-stage w8-blur-stage">
        <article className="w8-story" data-w8-blur>
          <img
            src="/demo-assets/basic-effects-0.svg"
            alt="초록빛 산과 밝은 해를 표현한 추상 풍경"
            width="400"
            height="120"
          />
          <div>
            <span className="w8-eyebrow">DESIGN JOURNAL</span>
            <h3>작은 발견, 새로운 시선</h3>
            <p>일상에서 발견한 색과 형태를 기록해요.</p>
          </div>
        </article>
      </div>
    </W8Frame>
  );
}
export function W8GooeyScene({
  preview = false,
  time = 0,
  reduced = false,
}: W8Props) {
  const root = useRef<HTMLDivElement>(null);
  useW8(root, attachWave8Gooey, preview, time, reduced);
  return (
    <W8Frame
      id="gooey"
      root={root}
      preview={preview}
      title="액체처럼 붙고 떨어지는 원"
      help="두 원의 거리에 따라 연결이 생깁니다. 합치기·분리로 같은 효과를 직접 재생하세요."
      controls={
        <>
          <button type="button" data-w8-range="1000:3000">
            합치기
          </button>
          <button type="button" data-w8-range="3500:6000">
            분리
          </button>
        </>
      }
    >
      <div className="w8-stage w8-goo-stage">
        <svg
          viewBox="0 0 480 260"
          role="img"
          aria-label="두 원이 가까워질 때 연결되는 메타볼 효과"
        >
          <defs>
            <filter
              data-w8-filter
              x="-50%"
              y="-70%"
              width="200%"
              height="240%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation="12"
                result="blur"
              />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              />
            </filter>
          </defs>
          <g data-w8-goo fill="#4278f4">
            <circle data-w8-circle cx="148" cy="130" r="45" />
            <circle data-w8-circle cx="332" cy="130" r="45" />
          </g>
        </svg>
      </div>
    </W8Frame>
  );
}
export function W8MeteorsScene({
  preview = false,
  time = 0,
  reduced = false,
}: W8Props) {
  const root = useRef<HTMLDivElement>(null);
  useW8(root, attachWave8Meteors, preview, time, reduced);
  return (
    <W8Frame
      id="meteors"
      root={root}
      preview={preview}
      title="콘텐츠 뒤로 지나가는 별똥별"
      help="제목과 링크는 고정되어 있습니다. 별똥별 수를 줄이거나 정지해 가독성을 비교하세요."
      controls={
        <label className="w8-option">
          <input type="checkbox" data-w8-sparse />
          별똥별 적게
        </label>
      }
    >
      <div className="w8-stage w8-night">
        <div className="w8-meteor-layer" aria-hidden="true">
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} data-w8-meteor />
          ))}
        </div>
        <div className="w8-night-content">
          <span className="w8-eyebrow">NIGHT JOURNAL</span>
          <h3>
            오늘의 발견을
            <br />
            별처럼 모으세요.
          </h3>
          <a href="#w8-night-note">기록 살펴보기 ↗</a>
          <p id="w8-night-note" className="w8-link-note">
            오늘의 기록 · 밤하늘의 색을 담았어요.
          </p>
        </div>
      </div>
    </W8Frame>
  );
}
export function W8BorderBeamScene({
  preview = false,
  time = 0,
  reduced = false,
}: W8Props) {
  const root = useRef<HTMLDivElement>(null);
  useW8(root, attachWave8BorderBeam, preview, time, reduced);
  return (
    <W8Frame
      id="border-beam"
      root={root}
      preview={preview}
      title="테두리에만 흐르는 빛"
      help="카드 내용은 고정하고 테두리로 시선을 이끕니다. 빛의 길이를 바꾸며 비교하세요."
      controls={
        <label className="w8-option">
          빛 길이
          <input
            aria-label="빛 길이"
            type="range"
            min="6"
            max="24"
            defaultValue="12"
            data-w8-length
          />
        </label>
      }
    >
      <div className="w8-stage w8-border-stage">
        <article className="w8-border-card" data-w8-border-card>
          <svg data-w8-border-svg aria-hidden="true">
            <rect
              x="2"
              y="2"
              rx="16"
              fill="none"
              stroke="#ccd9f1"
              strokeWidth="1"
            />
            <rect
              data-w8-border-light
              x="2"
              y="2"
              rx="16"
              fill="none"
              stroke="#5674f5"
              strokeWidth="3"
              pathLength="100"
              strokeLinecap="round"
            />
          </svg>
          <span className="w8-badge">추천 작업 공간</span>
          <h3>함께 정리하는 아이디어</h3>
          <p>팀의 발견과 영감을 한곳에 모아 보세요.</p>
          <a href="#w8-space-details">공간 살펴보기 ↗</a>
          <p id="w8-space-details" className="w8-link-note">
            노트 · 체크리스트 · 팀 공유
          </p>
        </article>
      </div>
    </W8Frame>
  );
}
export function W8AnimatedBeamScene({
  preview = false,
  time = 0,
  reduced = false,
}: W8Props) {
  const root = useRef<HTMLDivElement>(null);
  useW8(root, attachWave8AnimatedBeam, preview, time, reduced);
  return (
    <W8Frame
      id="animated-beam"
      root={root}
      preview={preview}
      title="연결선을 따라 전해지는 신호"
      help="원본에서 처리 단계를 거쳐 결과로 이어집니다. 전송 시연은 연결 관계를 보여 주는 모션입니다."
    >
      <div className="w8-stage w8-network" data-w8-network>
        <svg data-w8-network-svg aria-hidden="true">
          <path fill="none" stroke="#c6d5ee" strokeWidth="2" />
          <path
            data-w8-network-light
            fill="none"
            stroke="#356af0"
            strokeWidth="4"
            pathLength="100"
            strokeDasharray="12 88"
            strokeLinecap="round"
          />
        </svg>
        {[
          ["01", "원본", "아이디어 노트"],
          ["02", "처리", "태그 정리"],
          ["03", "결과", "공유 보드"],
        ].map(([n, label, detail], i) => (
          <div className="w8-node" data-w8-node key={n}>
            <span>{n}</span>
            <strong>{label}</strong>
            <small>{detail}</small>
            {i < 2 && (
              <b aria-hidden="true" className="w8-direction">
                →
              </b>
            )}
          </div>
        ))}
      </div>
    </W8Frame>
  );
}

export function W8OrbitScene({ preview = false, time = 0, reduced = false }: W8Props) {
  const root = useRef<HTMLDivElement>(null);
  useW8(root, attachWave8Orbit, preview, time, reduced);
  return (
    <W8Frame id="orbiting-elements" root={root} preview={preview}
      title="작업 공간을 중심으로"
      help="노트, 일정, 사진, 공유가 두 궤도를 돕니다. 일시 정지로 위치를 확인하세요.">
      <div className="w8-stage">
        <div className="w8-orbit" aria-hidden="true">
          <i className="w8-orbit-track" /><i className="w8-orbit-track" />
          <strong>작업 공간</strong>
          {["▤", "▦", "◩", "↗"].map((icon) => <span data-w8-satellite key={icon}>{icon}</span>)}
        </div>
      </div>
    </W8Frame>
  );
}

export function W8FlipScene({ preview = false, time = 0, reduced = false }: W8Props) {
  const root = useRef<HTMLDivElement>(null);
  useW8(root, attachWave8Flip, preview, time, reduced);
  return (
    <W8Frame id="card-flip" root={root} preview={preview}
      title="한 장의 카드, 두 가지 정보"
      help="카드를 뒤집어 행사 소개와 일시·장소를 번갈아 확인하세요."
      customControls controls={<button type="button" className="w8-primary" data-w8-flip>뒷면 보기</button>}>
      <div className="w8-stage w8-flip-stage">
        <div className="w8-flip-card" data-w8-flip-card>
          <section className="w8-flip-face">
            <small>디자인 워크숍</small><h3>작은 기록의 힘</h3><p>아이디어를 모아 한 장의 보드로 정리해요.</p>
          </section>
          <section className="w8-flip-face w8-flip-back" aria-hidden="true">
            <h3>행사 안내</h3><p>12월 12일 오후 2시</p><p>디자인 스튜디오 2층</p>
          </section>
        </div>
      </div>
    </W8Frame>
  );
}
