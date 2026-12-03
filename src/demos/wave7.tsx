import { useEffect, useRef, type ReactNode } from "react";
import {
  attachWave7KineticTypography,
  attachWave7TextScramble,
  attachWave7WordRotate,
  attachWave7TextReveal,
  attachWave7Shimmer,
} from "./wave7-runtime";
type W7Props = {
  preview?: boolean;
  time?: number;
  reduced?: boolean;
  paused?: boolean;
};
type W7Control = { seek: (time: number) => void; destroy: () => void };
function useW7(
  root: { current: HTMLDivElement | null },
  attach: (root: HTMLElement, preview?: boolean) => W7Control,
  preview: boolean,
  time: number,
  reduced: boolean,
) {
  const control = useRef<W7Control | null>(null);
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
  }, [preview, time]);
  useEffect(() => {
    const node = root.current,
      shell = node?.querySelector<HTMLElement>(".w7-shell");
    if (!node || !shell || !preview) return;
    const fit = () => {
      const scale = Math.min(
        1,
        288 / shell.offsetWidth,
        178 / shell.offsetHeight,
      );
      shell.style.setProperty("--w7-fit", String(scale));
      shell.style.setProperty(
        "--w7-x",
        `${(node.clientWidth - shell.offsetWidth * scale) / 2}px`,
      );
      shell.style.setProperty(
        "--w7-y",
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
function W7Frame({
  id,
  root,
  preview,
  children,
}: {
  id: string;
  root: { current: HTMLDivElement | null };
  preview: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={root}
      data-expansion={id}
      className={`scene w7-scene ${preview ? "is-preview" : ""}`}
    >
      <div className="w7-shell">{children}</div>
    </div>
  );
}
function W7Controls({
  rotate = false,
  shimmer = false,
}: {
  rotate?: boolean;
  shimmer?: boolean;
}) {
  return (
    <>
      <div className="w7-controls">
        <button type="button" className="w7-primary" data-w7-restart>
          {shimmer ? "강조 재생" : "다시 재생"}
        </button>
        <button type="button" data-w7-pause>
          일시 정지
        </button>
        {rotate && (
          <button type="button" data-w7-next>
            다음 단어
          </button>
        )}
      </div>
      {(rotate || shimmer) && (
        <label className="w7-option">
          <input type="checkbox" data-w7-repeat defaultChecked={rotate} />
          반복 재생
        </label>
      )}
      <p className="w7-status" role="status" data-w7-status>
        효과를 비교해 보세요.
      </p>
    </>
  );
}
export function W7KineticTypographyScene({
  preview = false,
  time = 0,
  reduced = false,
}: W7Props) {
  const root = useRef<HTMLDivElement>(null);
  useW7(root, attachWave7KineticTypography, preview, time, reduced);
  return (
    <W7Frame id="kinetic-typography" root={root} preview={preview}>
      <span className="w7-eyebrow">KINETIC TYPOGRAPHY</span>
      <h2>단어의 움직임으로 전하는 제목</h2>
      <p className="w7-help">
        완성된 단어가 제자리로 들어옵니다. 글자를 하나씩 입력하는 효과와
        비교하세요.
      </p>
      <div className="w7-stage w7-kinetic" data-w7-stage>
        <div className="w7-title" aria-hidden="true">
          <div className="w7-layoutline">
            <span data-w7-word>작게</span> <span data-w7-word>시작하고</span>
          </div>
          <div className="w7-layoutline w7-mobile-stack">
            <span data-w7-word>크게</span> <span data-w7-word>연결하세요</span>
          </div>
        </div>
        <p className="w7-sr">작게 시작하고 크게 연결하세요</p>
      </div>
      <W7Controls />
    </W7Frame>
  );
}
export function W7TextScrambleScene({
  preview = false,
  time = 0,
  reduced = false,
}: W7Props) {
  const root = useRef<HTMLDivElement>(null);
  useW7(root, attachWave7TextScramble, preview, time, reduced);
  return (
    <W7Frame id="text-scramble" root={root} preview={preview}>
      <span className="w7-eyebrow">TEXT SCRAMBLE</span>
      <h2>임시 문자에서 원문으로</h2>
      <p className="w7-help">
        같은 임시 문자 순서에서 DESIGN SYSTEM으로 해독합니다. 다시 재생해
        비교하세요.
      </p>
      <div className="w7-stage">
        <div className="w7-scramble" data-w7-scramble aria-hidden="true">
          DESIGN SYSTEM
        </div>
        <p className="w7-sr">DESIGN SYSTEM</p>
      </div>
      <W7Controls />
    </W7Frame>
  );
}
export function W7WordRotateScene({
  preview = false,
  time = 0,
  reduced = false,
}: W7Props) {
  const root = useRef<HTMLDivElement>(null);
  useW7(root, attachWave7WordRotate, preview, time, reduced);
  return (
    <W7Frame id="word-rotate" root={root} preview={preview}>
      <span className="w7-eyebrow">WORD ROTATE</span>
      <h2>한 단어만 바뀌는 문장</h2>
      <p className="w7-help">
        문장의 나머지 부분은 고정됩니다. 정지하면 읽을 수 있는 온전한 단어를
        보여 줍니다.
      </p>
      <div className="w7-stage">
        <div className="w7-rotate" aria-hidden="true">
          <span>아이디어를</span>
          <span className="w7-slot">
            {["기록", "정리", "공유"].map((word) => (
              <span data-w7-rotating key={word}>
                {word}
              </span>
            ))}
          </span>
          <span>하세요.</span>
        </div>
        <p className="w7-sr" data-w7-readable>
          아이디어를 기록하세요.
        </p>
      </div>
      <W7Controls rotate />
    </W7Frame>
  );
}
export function W7TextRevealScene({
  preview = false,
  time = 0,
  reduced = false,
}: W7Props) {
  const root = useRef<HTMLDivElement>(null);
  useW7(root, attachWave7TextReveal, preview, time, reduced);
  return (
    <W7Frame id="text-reveal" root={root} preview={preview}>
      <span className="w7-eyebrow">TEXT REVEAL</span>
      <h2>마스크 아래에서 드러나는 제목</h2>
      <p className="w7-help">
        원문을 지우지 않고 줄별로 드러냅니다. 재생 후에는 글자를 선택할 수
        있습니다.
      </p>
      <div className="w7-stage" data-w7-stage>
        <div className="w7-title w7-reveal" aria-hidden="true">
          <div className="w7-reveal-mask">
            <span data-w7-reveal-line>작은 발견을 모아</span>
          </div>
          <div className="w7-reveal-pair">
            <div className="w7-reveal-mask">
              <span data-w7-reveal-line>새로운 연결을</span>
            </div>
            <div className="w7-reveal-mask">
              <span data-w7-reveal-line>만드세요.</span>
            </div>
          </div>
        </div>
        <p className="w7-sr">작은 발견을 모아 새로운 연결을 만드세요.</p>
      </div>
      <W7Controls />
    </W7Frame>
  );
}
export function W7ShimmerScene({
  preview = false,
  time = 0,
  reduced = false,
}: W7Props) {
  const root = useRef<HTMLDivElement>(null);
  useW7(root, attachWave7Shimmer, preview, time, reduced);
  return (
    <W7Frame id="shimmer" root={root} preview={preview}>
      <span className="w7-eyebrow">SHIMMER</span>
      <h2>읽을 수 있는 문구에 빛을 더하기</h2>
      <p className="w7-help">
        기본 글자는 항상 보입니다. 강조 재생으로 빛을 한 번 더하고 반복 여부를
        선택하세요.
      </p>
      <div className="w7-stage">
        <div className="w7-shimmer">
          <div>
            작은 아이디어,
            <br />더 나은 내일
          </div>
          <div className="w7-shine" data-w7-shine aria-hidden="true">
            작은 아이디어,
            <br />더 나은 내일
          </div>
        </div>
      </div>
      <W7Controls shimmer />
    </W7Frame>
  );
}
