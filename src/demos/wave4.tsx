import { useEffect, useRef, useId, type ReactNode } from "react";
import {
  attachWave4ChatWidget,
  attachWave4TopAppBar,
  attachWave4Countdown,
  attachWave4VideoPlayer,
} from "./wave4-runtime";
import { demoVideo, demoVideoPoster, demoVideoCaptions } from "./video-assets";
type W4Props = {
  preview?: boolean;
  time?: number;
  reduced?: boolean;
  paused?: boolean;
};
type W4Control = {
  set: (key: string, force?: boolean) => boolean;
  destroy: () => void;
  previewAt?: (time: number) => void;
  setSuspended?: (paused: boolean) => void;
};
function useW4(
  root: { current: HTMLDivElement | null },
  attach: (root: HTMLElement, preview?: boolean) => W4Control,
  preview: boolean,
  time: number,
  states: string[],
  paused = false,
) {
  const controller = useRef<W4Control | null>(null);
  useEffect(() => {
    if (!root.current) return;
    const c = attach(root.current, preview);
    controller.current = c;
    return () => {
      c.destroy();
      controller.current = null;
    };
  }, [root, attach, preview]);
  const previewState = states[Math.floor(time / 1200) % states.length];
  useEffect(() => {
    if (!preview) return;
    const c = controller.current;
    if (c?.previewAt) c.previewAt(time);
    else c?.set(previewState);
  }, [preview, time, previewState]);
  useEffect(() => {
    controller.current?.setSuspended?.(paused);
  }, [paused]);
  useEffect(() => {
    const node = root.current,
      shell = node?.querySelector<HTMLElement>(".w4-shell");
    if (!node || !shell || !preview) return;
    const fit = () => {
      const scale = Math.min(
        1,
        288 / shell.offsetWidth,
        176 / shell.offsetHeight,
      );
      shell.style.setProperty("--w4-fit", String(scale));
      shell.style.setProperty(
        "--w4-x",
        `${(node.clientWidth - shell.offsetWidth * scale) / 2}px`,
      );
      shell.style.setProperty(
        "--w4-y",
        `${(node.clientHeight - shell.offsetHeight * scale) / 2}px`,
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(shell);
    observer.observe(node);
    return () => observer.disconnect();
  }, [preview, root]);
}
function W4Frame({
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
      className={`scene w4-scene ${preview ? "is-preview" : ""}`}
    >
      <div className="w4-shell">{children}</div>
    </div>
  );
}
export function W4ChatWidgetScene({
  preview = false,
  time = 0,
  paused = false,
}: W4Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW4(
    root,
    attachWave4ChatWidget,
    preview,
    time,
    ["closed", "open", "sending", "unread", "open"],
    paused,
  );
  return (
    <W4Frame id="chat-widget" root={root} preview={preview}>
      <div className="w4-widget-page">
        <header className="w4-site-header">
          <strong>NOTE / HELP</strong>
          <span>이용 안내</span>
        </header>
        <article className="w4-widget-article">
          <span className="w4-eyebrow">HELP CENTER</span>
          <h2>필요할 때, 바로 물어보세요</h2>
          <p>
            사용 방법을 읽다가 궁금한 점이 생기면 오른쪽 아래 상담 버튼을 열어
            보세요.
          </p>
          <div className="w4-help-topics">
            <div>
              <strong>노트 시작하기</strong>
              <p>새 노트를 만들고 내용을 정리해요.</p>
            </div>
            <div>
              <strong>팀과 함께하기</strong>
              <p>공유와 권한을 알아보세요.</p>
            </div>
          </div>
        </article>
        <button
          type="button"
          className="w4-chat-launch w4-primary"
          data-w4-chat-launch
          aria-expanded="false"
          aria-controls={`${uid}-chat`}
        >
          상담 열기
          <span data-w4-chat-badge hidden>
            1
          </span>
        </button>
        <section
          id={`${uid}-chat`}
          className="w4-chat-panel"
          data-w4-chat-panel
          aria-label="로컬 상담 예제"
          hidden
        >
          <header>
            <div>
              <strong>이용 안내 상담</strong>
              <small>실제 상담원이 아닌 로컬 예제</small>
            </div>
            <button
              type="button"
              data-w4-chat-minimize
              aria-label="상담창 최소화"
            >
              −
            </button>
          </header>
          <ol
            className="w4-chat-log"
            data-w4-chat-log
            role="log"
            aria-live={preview ? "off" : "polite"}
            aria-label="상담 대화"
            tabIndex={0}
          />
          <p
            className="w4-chat-feedback"
            data-w4-chat-feedback
            role={preview ? undefined : "status"}
          />
          <form data-w4-chat-form>
            <label htmlFor={`${uid}-message`}>메시지</label>
            <div className="w4-compose">
              <textarea
                id={`${uid}-message`}
                data-w4-chat-input
                rows={2}
                maxLength={200}
                placeholder="사용 방법을 물어보세요"
              />
              <button type="submit" className="w4-primary" data-w4-chat-send>
                전송
              </button>
            </div>
            <label className="w4-check">
              <input type="checkbox" data-w4-chat-fail />
              전송 실패 모의
            </label>
          </form>
        </section>
      </div>
    </W4Frame>
  );
}
export function W4TopAppBarScene({
  preview = false,
  time = 0,
  paused = false,
}: W4Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW4(
    root,
    attachWave4TopAppBar,
    preview,
    time,
    ["list", "detail", "overflow", "long-title"],
    paused,
  );
  return (
    <W4Frame id="top-app-bar" root={root} preview={preview}>
      <div className="w4-notes-app">
        <header className="w4-app-bar">
          <button
            type="button"
            data-w4-app-back
            aria-label="노트 목록으로 돌아가기"
            hidden
          >
            ←
          </button>
          <h2 data-w4-app-title tabIndex={-1}>
            내 노트
          </h2>
          <button type="button" data-w4-app-search>
            검색
          </button>
          <button
            type="button"
            data-w4-app-more
            aria-label="더보기"
            aria-expanded="false"
            aria-controls={`${uid}-menu`}
          >
            ⋯
          </button>
        </header>
        <div
          className="w4-app-menu"
          id={`${uid}-menu`}
          data-w4-app-menu
          role="menu"
          aria-label="노트 보조 행동"
          hidden
        >
          <button type="button" role="menuitem" data-w4-app-command="search">
            노트 검색
          </button>
          <button type="button" role="menuitem" data-w4-app-command="help">
            도움말 보기
          </button>
        </div>
        <section className="w4-app-search" data-w4-app-search-panel hidden>
          <label htmlFor={`${uid}-search`}>노트 검색</label>
          <input
            id={`${uid}-search`}
            type="search"
            data-w4-app-query
            placeholder="예: 디자인, 검토"
          />
          <button type="button" data-w4-app-search-close>
            검색 닫기
          </button>
        </section>
        <main className="w4-app-body">
          <section data-w4-app-list aria-label="노트 목록">
            <p className="w4-muted">최근 수정한 노트</p>
            <button type="button" data-w4-app-note="0">
              <strong>이번 주 디자인 기록</strong>
              <span>레이아웃과 입력 흐름을 정리했어요.</span>
            </button>
            <button type="button" data-w4-app-note="1">
              <strong>
                모바일에서도 읽기 편한 화면을 위한 접근성과 입력 오류 검토 노트
              </strong>
              <span>긴 제목과 상단 바의 배치를 확인하세요.</span>
            </button>
            <p data-w4-app-empty hidden>
              일치하는 노트가 없어요.
            </p>
          </section>
          <article data-w4-app-detail hidden>
            <span className="w4-eyebrow">DESIGN NOTE</span>
            <h3 data-w4-app-document-title />
            <p>
              읽기 쉬운 제목과 충분한 여백은 내용을 이해하는 데 도움을 줍니다.
              상단의 뒤로 가기를 누르면 예제 목록으로 돌아갑니다.
            </p>
            <p>
              이 예제의 탐색은 현재 화면 안에서만 동작하며 바깥 브라우저의
              페이지를 이동시키지 않습니다.
            </p>
          </article>
          <aside className="w4-help-callout" data-w4-app-help hidden>
            <strong>상단 앱 바 안내</strong>
            <p>
              현재 화면의 제목과 뒤로 가기, 문맥에 맞는 보조 행동을 한 줄에서
              제공합니다.
            </p>
            <button type="button" data-w4-app-help-close>
              도움말 닫기
            </button>
          </aside>
        </main>
      </div>
    </W4Frame>
  );
}
export function W4CountdownScene({
  preview = false,
  time = 0,
  paused = false,
}: W4Props) {
  const root = useRef<HTMLDivElement>(null);
  useW4(root, attachWave4Countdown, preview, time, ["idle"], paused);
  return (
    <W4Frame id="countdown" root={root} preview={preview}>
      <section className="w4-countdown">
        <span className="w4-eyebrow">COUNTDOWN TIMER</span>
        <h2>잠깐의 집중, 10초</h2>
        <p>시작하고, 멈췄다가 같은 시간에서 이어가 보세요.</p>
        <div
          className="w4-timer"
          role="timer"
          aria-live="off"
          aria-label="남은 시간"
        >
          <span data-w4-countdown-time>00:10</span>
        </div>
        <progress
          data-w4-countdown-progress
          max="10"
          value="10"
          aria-label="남은 시간 10초"
        />
        <p
          className="w4-countdown-status"
          data-w4-countdown-status
          role={preview ? undefined : "status"}
        >
          준비되면 시작하세요.
        </p>
        <div className="w4-actions">
          <button type="button" data-w4-countdown-start className="w4-primary">
            시작
          </button>
          <button type="button" data-w4-countdown-pause disabled>
            일시 정지
          </button>
          <button type="button" data-w4-countdown-reset>
            처음으로
          </button>
        </div>
        <p className="w4-footnote">
          탭을 떠나도 시작한 시간은 흐르며, 일시 정지는 남은 시간을 보존합니다.
        </p>
      </section>
    </W4Frame>
  );
}
export function W4VideoPlayerScene({
  preview = false,
  time = 0,
  paused = false,
}: W4Props) {
  const root = useRef<HTMLDivElement>(null);
  useW4(root, attachWave4VideoPlayer, preview, time, ["poster"], paused);
  return (
    <W4Frame id="video-player" root={root} preview={preview}>
      <section className="w4-player">
        <header>
          <span className="w4-eyebrow">VIDEO PLAYER</span>
          <h2>작은 과정이 더 나은 화면으로</h2>
          <p>직접 만든 6초 영상으로 재생·탐색·자막을 확인하세요.</p>
        </header>
        <div className="w4-video-surface">
          <video
            data-w4-video
            src={demoVideo}
            poster={demoVideoPoster}
            controls={!preview}
            playsInline
            muted
            preload="metadata"
            aria-label="계획·디자인·구현 과정의 자체 제작 무음 영상"
          >
            <track
              kind="captions"
              src={demoVideoCaptions}
              srcLang="ko"
              label="한국어 설명"
              default
            />
            영상 재생을 지원하는 브라우저에서 확인해 주세요.
          </video>
          <div className="w4-media-error" data-w4-video-error hidden>
            <strong>영상을 재생할 수 없어요.</strong>
            <p>다른 형식의 영상이나 연결 상태를 확인한 뒤 다시 시도하세요.</p>
            <button type="button" data-w4-video-retry>
              다시 불러오기
            </button>
          </div>
        </div>
        <p
          className="w4-video-status"
          data-w4-video-status
          role={preview ? undefined : "status"}
        >
          재생 버튼을 눌러 시작하세요.
        </p>
        <p className="w4-footnote">
          자체 제작 무음 영상 · 한국어 설명 자막 제공 · 실제 미디어의 재생
          시간을 사용합니다.
        </p>
      </section>
    </W4Frame>
  );
}
