import { useEffect, useRef, useId, type ReactNode } from "react";
import { DemoSelect } from "./select-controls";
import {
  attachWave6Fade,
  attachWave6Typewriter,
  attachWave6CountUp,
  attachWave6LazyLoading,
  attachWave6SmoothScroll,
} from "./wave6-runtime";
type W6Props = {
  preview?: boolean;
  time?: number;
  reduced?: boolean;
  paused?: boolean;
};
type W6Control = { seek: (time: number) => void; destroy: () => void };
function useW6(
  root: { current: HTMLDivElement | null },
  attach: (root: HTMLElement, preview?: boolean) => W6Control,
  preview: boolean,
  time: number,
  reduced: boolean,
) {
  const control = useRef<W6Control | null>(null);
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
      shell = node?.querySelector<HTMLElement>(".w6-shell");
    if (!node || !shell || !preview) return;
    const fit = () => {
      const scale = Math.min(
        1,
        288 / shell.offsetWidth,
        178 / shell.offsetHeight,
      );
      shell.style.setProperty("--w6-fit", String(scale));
      shell.style.setProperty(
        "--w6-x",
        `${(node.clientWidth - shell.offsetWidth * scale) / 2}px`,
      );
      shell.style.setProperty(
        "--w6-y",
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
function W6Frame({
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
      className={`scene w6-scene ${preview ? "is-preview" : ""}`}
    >
      <div className="w6-shell">{children}</div>
    </div>
  );
}
function W6Reduced() {
  return (
    <label className="w6-motion-option">
      <input type="checkbox" data-w6-reduced />
      모션 줄여서 비교
    </label>
  );
}
export function W6FadeScene({
  preview = false,
  time = 0,
  reduced = false,
}: W6Props) {
  const root = useRef<HTMLDivElement>(null);
  useW6(root, attachWave6Fade, preview, time, reduced);
  return (
    <W6Frame id="fade-transition" root={root} preview={preview}>
      <span className="w6-eyebrow">FADE IN / OUT</span>
      <h2>같은 자리에서 부드럽게 전환</h2>
      <div className="w6-fade-space">
        <article className="w6-notification" data-w6-fade-card>
          <span aria-hidden="true" className="w6-notice-icon">
            ✓
          </span>
          <div>
            <strong>이번 주 기록이 도착했어요</strong>
            <p>새로운 아이디어 3개를 함께 확인하세요.</p>
            <button type="button" data-w6-ack>
              알림 확인
            </button>
          </div>
        </article>
      </div>
      <div className="w6-controls">
        <button type="button" className="w6-primary" data-w6-toggle>
          알림 숨기기
        </button>
        <label className="w6-field">
          전환 시간
          <DemoSelect defaultValue="500">
            <option value="500">0.5초</option>
            <option value="1000">1초</option>
          </DemoSelect>
        </label>
      </div>
      <p className="w6-status" role="status" data-w6-status>
        알림이 표시되어 있어요.
      </p>
      <W6Reduced />
    </W6Frame>
  );
}
export function W6TypewriterScene({
  preview = false,
  time = 0,
  reduced = false,
}: W6Props) {
  const root = useRef<HTMLDivElement>(null),
    id = useId(),
    text = "작은 아이디어를 기록하세요.";
  useW6(root, attachWave6Typewriter, preview, time, reduced);
  return (
    <W6Frame id="typewriter" root={root} preview={preview}>
      <span className="w6-eyebrow">TYPEWRITER</span>
      <h2>문장을 한 글자씩</h2>
      <div className="w6-type-area" aria-hidden="true">
        <span className="w6-type-spacer" data-w6-spacer>
          {text}
        </span>
        <span className="w6-type-visible">
          <span data-w6-typed />
          <span className="w6-cursor" data-w6-cursor>
            ▏
          </span>
        </span>
      </div>
      <p className="w6-sr" data-w6-full>
        {text}
      </p>
      <div className="w6-text-field">
        <label htmlFor={id}>표시할 문장 · 최대 36글자 묶음</label>
        <div className="w6-input-row">
          <input id={id} data-w6-text defaultValue={text} />
          <button type="button" data-w6-apply>
            문장 적용
          </button>
        </div>
      </div>
      <div className="w6-controls">
        <button type="button" className="w6-primary" data-w6-restart>
          다시 재생
        </button>
        <button type="button" data-w6-pause>
          일시 정지
        </button>
      </div>
      <p className="w6-status" role="status" data-w6-status>
        문장을 표시하고 있어요.
      </p>
      <W6Reduced />
    </W6Frame>
  );
}
export function W6CountUpScene({
  preview = false,
  time = 0,
  reduced = false,
}: W6Props) {
  const root = useRef<HTMLDivElement>(null);
  useW6(root, attachWave6CountUp, preview, time, reduced);
  return (
    <W6Frame id="count-up" root={root} preview={preview}>
      <span className="w6-eyebrow">COUNT-UP</span>
      <h2>쌓여 가는 기록</h2>
      <div className="w6-metric">
        <p>누적 기록</p>
        <div className="w6-number-line" aria-hidden="true">
          <strong data-w6-number>0</strong>
          <span>건</span>
        </div>
        <p>
          목표 <strong>12,400건</strong> · 2초 동안 증가
        </p>
      </div>
      <p className="w6-sr">최종 목표는 누적 기록 12,400건입니다.</p>
      <div className="w6-controls">
        <button className="w6-primary" type="button" data-w6-start>
          시작
        </button>
        <button type="button" data-w6-pause disabled>
          일시 정지
        </button>
        <button type="button" data-w6-restart>
          다시 시작
        </button>
      </div>
      <p className="w6-status" role="status" data-w6-status>
        시작을 누르면 2초 동안 증가합니다.
      </p>
      <W6Reduced />
    </W6Frame>
  );
}
export function W6LazyLoadingScene({
  preview = false,
  time = 0,
  reduced = false,
}: W6Props) {
  const root = useRef<HTMLDivElement>(null);
  useW6(root, attachWave6LazyLoading, preview, time, reduced);
  return (
    <W6Frame id="lazy-loading" root={root} preview={preview}>
      <span className="w6-eyebrow">LAZY LOADING</span>
      <h2>보이는 이미지부터 불러오기</h2>
      <p className="w6-help">
        목록 안을 내려 보세요. 카드가 들어오면 이미지를 불러옵니다.
      </p>
      <div
        className="w6-image-list"
        data-w6-list
        tabIndex={0}
        aria-label="이미지 목록"
      >
        <div className="w6-image-grid">
          {["숲의 기록", "푸른 언덕", "오후의 풍경", "저녁의 산책"].map(
            (title, index) => (
              <article
                className="w6-image-card"
                key={title}
                data-w6-image-card
                data-load-state="before-entry"
              >
                <div className="w6-image-surface">
                  <img
                    width="480"
                    height="280"
                    alt={`${title} · 직접 그린 풍경 일러스트`}
                    hidden
                  />
                  <div
                    className="w6-image-placeholder"
                    data-w6-image-placeholder
                  >
                    화면에 들어오면 불러옵니다
                  </div>
                  <button type="button" data-w6-retry hidden>
                    다시 불러오기
                  </button>
                </div>
                <div className="w6-image-caption">
                  <strong>
                    {index + 1}. {title}
                  </strong>
                  <span>이미지 자리를 미리 확보했어요</span>
                </div>
              </article>
            ),
          )}
        </div>
      </div>
      <div className="w6-controls">
        <button type="button" data-w6-restart>
          처음부터 보기
        </button>
        <label className="w6-motion-option">
          <input type="checkbox" data-w6-fail />
          다음 이미지 실패 모의
        </label>
      </div>
      <p className="w6-status" role="status" data-w6-status>
        0/4개 이미지 로드됨
      </p>
    </W6Frame>
  );
}
export function W6SmoothScrollScene({
  preview = false,
  time = 0,
  reduced = false,
}: W6Props) {
  const root = useRef<HTMLDivElement>(null),
    id = useId();
  useW6(root, attachWave6SmoothScroll, preview, time, reduced);
  return (
    <W6Frame id="smooth-scroll" root={root} preview={preview}>
      <span className="w6-eyebrow">SMOOTH SCROLL</span>
      <h2>문서 안에서 이어 읽기</h2>
      <div className="w6-scroll-options">
        <label>
          <input
            type="radio"
            name={id}
            value="smooth"
            data-w6-scroll-mode
            defaultChecked
          />
          부드럽게
        </label>
        <label>
          <input type="radio" name={id} value="instant" data-w6-scroll-mode />
          즉시 이동
        </label>
      </div>
      <nav className="w6-section-nav" aria-label="예제 문서 섹션">
        {["아이디어", "정리하기", "공유하기"].map((name, i) => (
          <button
            type="button"
            data-w6-go={i}
            key={name}
            aria-current={i === 0 ? "location" : undefined}
          >
            {i + 1}. {name}
          </button>
        ))}
      </nav>
      <div
        className="w6-scroll-document"
        data-w6-scroll
        tabIndex={0}
        aria-label="예제 문서"
      >
        <section>
          <h3 tabIndex={-1} data-w6-section>
            아이디어를 모아요
          </h3>
          <p>
            작은 발견에서 기록을 시작하세요. 떠오른 생각과 참고한 장면을 한곳에
            모아 둡니다.
          </p>
          <div className="w6-document-art" aria-hidden="true">
            ✦
          </div>
        </section>
        <section>
          <h3 tabIndex={-1} data-w6-section>
            맥락에 맞게 정리해요
          </h3>
          <p>
            관련된 기록에 이름을 붙이고 묶어 보세요. 다음에 다시 읽을 때에도
            흐름을 찾을 수 있습니다.
          </p>
          <div className="w6-document-art" aria-hidden="true">
            ▤
          </div>
        </section>
        <section>
          <h3 tabIndex={-1} data-w6-section>
            팀과 함께 나눠요
          </h3>
          <p>
            필요한 설명을 덧붙여 생각을 공유하세요. 질문과 피드백을 모아 다음
            아이디어로 이어 갑니다.
          </p>
          <div className="w6-document-art" aria-hidden="true">
            ↗
          </div>
        </section>
      </div>
      <p className="w6-status" role="status" data-w6-status>
        1번 섹션 · 아이디어를 모아요
      </p>
      <W6Reduced />
    </W6Frame>
  );
}
