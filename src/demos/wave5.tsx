import { useEffect, useRef, useId, type ReactNode } from "react";
import {
  attachWave5ErrorPage,
  attachWave5Onboarding,
  attachWave5RichTextEditor,
  attachWave5SocialLogin,
} from "./wave5-runtime";
import { DemoSelect } from "./select-controls";
import { googleSignInButton } from "./social-login-assets";
type W5Props = {
  preview?: boolean;
  time?: number;
  paused?: boolean;
  reduced?: boolean;
};
type W5Control = {
  set: (key: string, force?: boolean) => boolean;
  destroy: () => void;
};
function useW5(
  root: { current: HTMLDivElement | null },
  attach: (root: HTMLElement, preview?: boolean) => W5Control,
  preview: boolean,
  time: number,
  states: string[],
) {
  const control = useRef<W5Control | null>(null);
  useEffect(() => {
    if (!root.current) return;
    const c = attach(root.current, preview);
    control.current = c;
    return () => {
      c.destroy();
      control.current = null;
    };
  }, [root, attach, preview]);
  const state = states[Math.floor(time / 2000) % states.length];
  useEffect(() => {
    if (preview) control.current?.set(state);
  }, [preview, state]);
  useEffect(() => {
    const node = root.current,
      shell = node?.querySelector<HTMLElement>(".w5-shell");
    if (!node || !shell || !preview) return;
    const fit = () => {
      const s = Math.min(1, 288 / shell.offsetWidth, 176 / shell.offsetHeight);
      shell.style.setProperty("--w5-fit", String(s));
      shell.style.setProperty(
        "--w5-x",
        `${(node.clientWidth - shell.offsetWidth * s) / 2}px`,
      );
      shell.style.setProperty(
        "--w5-y",
        `${(node.clientHeight - shell.offsetHeight * s) / 2}px`,
      );
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(shell);
    ro.observe(node);
    return () => ro.disconnect();
  }, [root, preview]);
}
function W5Frame({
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
      className={`scene w5-scene ${preview ? "is-preview" : ""}`}
    >
      <div className="w5-shell">{children}</div>
    </div>
  );
}
export function W5ErrorPageScene({ preview = false, time = 0 }: W5Props) {
  const root = useRef<HTMLDivElement>(null);
  useW5(root, attachWave5ErrorPage, preview, time, [
    "not-found",
    "forbidden",
    "server-error",
    "recovered",
  ]);
  return (
    <W5Frame id="error-page" root={root} preview={preview}>
      <div className="w5-error-page">
        <header className="w5-app-header">
          <strong>TEAM NOTES</strong>
          <span>팀의 기록을 한곳에</span>
        </header>
        <div className="w5-error-body">
          <section data-w5-error-view>
            <span
              className="w5-error-code"
              data-w5-error-code
              aria-hidden="true"
            >
              404
            </span>
            <h2 data-w5-error-title tabIndex={-1}>
              페이지를 찾을 수 없어요
            </h2>
            <p data-w5-error-description>
              주소가 바뀌었거나 삭제된 페이지예요. 홈에서 필요한 노트를
              찾아보세요.
            </p>
            <div className="w5-actions">
              <button type="button" className="w5-primary" data-w5-error-home>
                예제 홈으로
              </button>
              <button
                type="button"
                className="w5-primary"
                data-w5-error-retry
                hidden
              >
                다시 시도
              </button>
            </div>
          </section>
          <section data-w5-error-dashboard hidden>
            <span className="w5-eyebrow">WORKSPACE</span>
            <h2 tabIndex={-1}>팀 노트 홈</h2>
            <p>찾고 있던 기록을 여기에서 이어가세요.</p>
            <ul className="w5-note-list">
              <li>이번 주 회의 기록</li>
              <li>새 기능 아이디어</li>
              <li>화면 검수 체크리스트</li>
            </ul>
          </section>
        </div>
        <footer className="w5-demo-controls">
          <span>예제 오류</span>
          <div role="group" aria-label="오류 유형">
            <button type="button" data-w5-error-preset="not-found">
              404
            </button>
            <button type="button" data-w5-error-preset="forbidden">
              403
            </button>
            <button type="button" data-w5-error-preset="server-error">
              500
            </button>
          </div>
          <p
            className="w5-status"
            data-w5-error-status
            role={preview ? undefined : "status"}
          >
            실제 사이트 연결에는 영향을 주지 않는 예제입니다.
          </p>
        </footer>
      </div>
    </W5Frame>
  );
}
export function W5OnboardingScene({ preview = false, time = 0 }: W5Props) {
  const root = useRef<HTMLDivElement>(null);
  useW5(root, attachWave5Onboarding, preview, time, [
    "step-1",
    "step-2",
    "step-3",
    "completed",
  ]);
  return (
    <W5Frame id="onboarding" root={root} preview={preview}>
      <div className="w5-onboarding">
        <header className="w5-app-header">
          <strong>TEAM NOTES</strong>
          <button type="button" data-w5-onboard-skip>
            건너뛰기
          </button>
        </header>
        <div className="w5-onboard-layout">
          <div className="w5-onboard-art" aria-hidden="true">
            <svg viewBox="0 0 280 230" role="presentation">
              <rect
                x="20"
                y="26"
                width="240"
                height="178"
                rx="18"
                fill="#fff"
              />
              <rect
                x="40"
                y="48"
                width="95"
                height="10"
                rx="5"
                fill="#b9cdfb"
              />
              <g data-w5-onboard-art="1">
                <rect
                  x="40"
                  y="80"
                  width="200"
                  height="98"
                  rx="10"
                  fill="#eff4ff"
                />
                <path
                  d="M58 105h140M58 125h160M58 145h105"
                  stroke="#89a7e7"
                  strokeWidth="7"
                  strokeLinecap="round"
                />
              </g>
              <g data-w5-onboard-art="2" style={{ display: "none" }}>
                <circle cx="90" cy="115" r="29" fill="#c2d5ff" />
                <circle cx="190" cy="115" r="29" fill="#d8e2ff" />
                <path
                  d="M120 115h40M150 104l11 11-11 11"
                  fill="none"
                  stroke="#4f7de0"
                  strokeWidth="5"
                />
              </g>
              <g data-w5-onboard-art="3" style={{ display: "none" }}>
                <rect
                  x="43"
                  y="80"
                  width="195"
                  height="95"
                  rx="10"
                  fill="#eff4ff"
                />
                <path
                  d="M60 108l8 8 15-18M60 143l8 8 15-18M103 110h105M103 145h75"
                  stroke="#4f7de0"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                />
              </g>
              <g data-w5-onboard-art="done" style={{ display: "none" }}>
                <circle cx="140" cy="125" r="47" fill="#e2f5ec" />
                <path
                  d="M113 125l18 18 36-39"
                  fill="none"
                  stroke="#248365"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
          <section className="w5-onboard-copy">
            <span className="w5-eyebrow" data-w5-onboard-count>
              시작 안내 · 1 / 3
            </span>
            <h2 data-w5-onboard-title tabIndex={-1}>
              아이디어를 한곳에 모으세요
            </h2>
            <p data-w5-onboard-description>
              흩어진 메모와 회의 기록을 노트로 정리하세요.
            </p>
            <ol className="w5-onboard-progress" aria-label="시작 안내 단계">
              <li aria-current="step">기록</li>
              <li>공유</li>
              <li>실행</li>
            </ol>
            <p
              className="w5-status"
              data-w5-onboard-status
              role={preview ? undefined : "status"}
            />
          </section>
        </div>
        <footer className="w5-actions w5-onboard-actions">
          <button type="button" data-w5-onboard-previous disabled>
            이전
          </button>
          <button type="button" className="w5-primary" data-w5-onboard-next>
            다음
          </button>
          <button
            type="button"
            className="w5-primary"
            data-w5-onboard-reset
            hidden
          >
            다시 보기
          </button>
        </footer>
      </div>
    </W5Frame>
  );
}
export function W5RichTextEditorScene({ preview = false, time = 0 }: W5Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW5(root, attachWave5RichTextEditor, preview, time, [
    "editing",
    "selection",
    "list",
    "linked",
  ]);
  return (
    <W5Frame id="rich-text-editor" root={root} preview={preview}>
      <article className="w5-editor-card">
        <header>
          <span className="w5-eyebrow">TEAM NOTES</span>
          <h2>회의 노트</h2>
          <p className="w5-editor-help" id={`${uid}-help`}>
            문장을 선택해 서식을 적용하세요. 변경 내용은 이 예제 안에만
            남습니다.
          </p>
        </header>
        <div className="w5-editor-toolbar" role="group" aria-label="문서 서식">
          <button
            type="button"
            data-w5-rich-command="bold"
            aria-label="굵게"
            aria-pressed="false"
          >
            <b>B</b>
          </button>
          <button
            type="button"
            data-w5-rich-command="italic"
            aria-label="기울임"
            aria-pressed="false"
          >
            <i>I</i>
          </button>
          <button
            type="button"
            data-w5-rich-command="list"
            aria-pressed="false"
          >
            글머리 목록
          </button>
          <button
            type="button"
            data-w5-rich-command="link"
            aria-expanded="false"
          >
            링크
          </button>
          <span className="w5-toolbar-spacer" />
          <span className="w5-history-controls">
            <button
              type="button"
              data-w5-rich-command="undo"
              disabled
              aria-label="실행 취소"
            >
              ↶
            </button>
            <button
              type="button"
              data-w5-rich-command="redo"
              disabled
              aria-label="다시 실행"
            >
              ↷
            </button>
          </span>
        </div>
        <form className="w5-link-form" data-w5-rich-link-form hidden>
          <label htmlFor={`${uid}-url`}>
            링크 주소
            <input
              id={`${uid}-url`}
              data-w5-rich-url
              type="url"
              placeholder="https://example.com/guide"
            />
          </label>
          <div className="w5-actions">
            <button type="submit" className="w5-primary">
              링크 적용
            </button>
            <button type="button" data-w5-rich-link-cancel>
              취소
            </button>
          </div>
          <p className="w5-error-text" data-w5-rich-link-error role="alert" />
        </form>
        <div
          className="w5-editable"
          data-w5-rich-editor
          contentEditable={!preview}
          suppressContentEditableWarning
          role="textbox"
          aria-label="회의 노트 본문"
          aria-multiline="true"
          aria-describedby={`${uid}-help`}
          tabIndex={preview ? -1 : 0}
        >
          <p>다음 출시를 함께 준비해요.</p>
          <p>아이디어를 모으고 담당자를 정하세요.</p>
        </div>
        <footer className="w5-editor-footer">
          <span data-w5-rich-count>0자</span>
          <button type="button" data-w5-rich-reset>
            예제 문서로 초기화
          </button>
        </footer>
        <p
          className="w5-status"
          data-w5-rich-status
          role={preview ? undefined : "status"}
        >
          선택한 문장에 굵게·기울임·링크를 적용할 수 있어요.
        </p>
        <details className="w5-editor-output">
          <summary>정리된 HTML 보기</summary>
          <pre data-w5-rich-output />
        </details>
      </article>
    </W5Frame>
  );
}
export function W5SocialLoginScene({ preview = false, time = 0 }: W5Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW5(root, attachWave5SocialLogin, preview, time, [
    "idle",
    "authorizing",
    "connected",
    "idle",
  ]);
  return (
    <W5Frame id="social-login" root={root} preview={preview}>
      <section className="w5-social">
        <span className="w5-eyebrow">TEAM NOTES</span>
        <h2>팀 노트에 로그인</h2>
        <p>사용 중인 계정으로 간편하게 시작하세요.</p>
        <div className="w5-social-action">
          <button
            type="button"
            className="w5-google"
            data-w5-social-start
            aria-label="Google로 로그인 체험"
          >
            <img
              src={googleSignInButton}
              width="180"
              height="40"
              alt="Sign in with Google"
              draggable={false}
            />
          </button>
        </div>
        <p
          className="w5-social-status"
          data-w5-social-status
          role={preview ? undefined : "status"}
        >
          로그인 버튼을 눌러 흐름을 체험하세요.
        </p>
        <button type="button" data-w5-social-cancel hidden>
          요청 취소
        </button>
        <button type="button" data-w5-social-reset hidden>
          다시 체험하기
        </button>
        <div className="w5-social-response" data-w5-social-response>
          <label htmlFor={`${uid}-result`}>
            예제 응답
            <DemoSelect
              id={`${uid}-result`}
              data-w5-social-result
              defaultValue="connected"
            >
              <option value="connected">성공</option>
              <option value="cancelled">사용자 취소</option>
              <option value="failed">연결 실패</option>
            </DemoSelect>
          </label>
        </div>
        <p className="w5-footnote">
          로컬 흐름 예제입니다. 실제 Google 계정에 연결하거나 로그인 정보를
          전송하지 않습니다.
        </p>
      </section>
    </W5Frame>
  );
}
