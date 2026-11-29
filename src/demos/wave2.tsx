import {
  useEffect,
  useRef,
  useId,
  type ReactNode,
  type CSSProperties,
} from "react";
import { DemoSelect } from "./select-controls";
import { InputMetrics } from "./input-metrics";
import {
  attachWaveKanban,
  attachWaveTour,
  attachWaveBackTop,
  attachWaveOptimistic,
  attachWaveScrollProgress,
  attachWaveTransition,
  attachWaveMask,
  attachWaveColor,
  attachWaveAutosave,
  attachWaveAuth,
  attachWaveCode,
  attachWaveStatus,
  attachWaveHorizontal,
  attachWavePricing,
  attachWaveFeature,
  attachWaveCta,
  attachWaveGallery,
  attachWaveMarquee,
  attachWaveNav,
  attachWaveHero,
  attachWaveBento,
  attachWaveListDetail,
  attachWaveContents,
  attachWaveStickySide,
} from "./wave2-runtime";
type WaveProps = {
  preview?: boolean;
  time?: number;
  reduced?: boolean;
  paused?: boolean;
};
function useWave(
  root: { current: HTMLElement | null },
  attach: (
    root: HTMLElement,
    preview?: boolean,
  ) => { set: (key: string, force?: boolean) => boolean; destroy: () => void },
  preview: boolean,
  time: number,
  states: string[],
) {
  const controller = useRef<ReturnType<typeof attach> | null>(null);
  useEffect(() => {
    if (!root.current) return;
    controller.current = attach(root.current, preview);
    return () => {
      controller.current?.destroy();
      controller.current = null;
    };
  }, [attach, preview, root]);
  const phase = states[Math.floor(time / 1200) % states.length];
  useEffect(() => {
    if (preview) controller.current?.set(phase, true);
  }, [preview, phase]);
}
function WaveFrame({
  root,
  id,
  title,
  preview,
  reduced,
  children,
}: {
  root: { current: HTMLDivElement | null };
  id: string;
  title: string;
  preview: boolean;
  reduced?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={root}
      data-expansion={id}
      className={`scene w2-scene scene-${id} ${preview ? "is-preview" : ""} ${reduced ? "is-reduced" : ""}`}
    >
      <div className="w2-card">
        <h2>{title}</h2>
        {children}
        <p
          className="w2-status"
          data-w2-status
          role={preview ? undefined : "status"}
        />
      </div>
    </div>
  );
}
function WaveGlyph({
  kind,
}: {
  kind: "menu" | "down" | "left" | "right" | "up" | "check" | "close";
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        d={
          {
            menu: "M4 6h16M4 12h16M4 18h16",
            down: "m6 9 6 6 6-6",
            left: "m15 5-7 7 7 7",
            right: "m9 5 7 7-7 7",
            up: "m5 14 7-7 7 7",
            check: "m5 12 4 4L19 6",
            close: "m6 6 12 12M18 6 6 18",
          }[kind]
        }
      />
    </svg>
  );
}
export function NavBarScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveNav, preview, time, [
    "home",
    "products",
    "menu",
    "compact",
  ]);
  const Link = preview ? "span" : "a";
  return (
    <WaveFrame
      root={root}
      id="navigation-bar"
      title="팀 노트 둘러보기"
      preview={preview}
      reduced={reduced}
    >
      <nav className="w2-navbar" aria-label="예제 서비스 주 탐색">
        <strong>NOTE</strong>
        <button
          type="button"
          data-w2-menu
          aria-expanded="false"
          aria-controls={`${uid}-nav`}
          aria-label="탐색 메뉴 펼치기"
        >
          <WaveGlyph kind="menu" />
        </button>
        <div className="w2-navlinks" id={`${uid}-nav`}>
          {[
            ["home", "홈"],
            ["products", "제품"],
            ["resources", "자료"],
          ].map(([id, label]) => (
            <Link key={id} data-w2-nav={id} href={`#${uid}-${id}`}>
              {label}
            </Link>
          ))}
        </div>
      </nav>
      <section className="w2-nav-content">
        <span className="w2-eyebrow">WORK TOGETHER</span>
        <h3 data-w2-page>팀의 작업을 한곳에서</h3>
        <p>메뉴를 바꾸면 현재 위치와 내용이 함께 바뀌어요.</p>
      </section>
    </WaveFrame>
  );
}
export function HeroScene({ preview = false, reduced = false }: WaveProps) {
  return (
    <div
      data-expansion="hero-section"
      className={`scene w2-scene scene-hero-section canonical-hero-scene ${preview ? "is-preview" : ""} ${reduced ? "is-reduced" : ""}`}
    >
      <div className="reference-site-shell">
        <header className="reference-site-header">
          <strong>
            morrow<span> travel</span>
          </strong>
          <nav aria-label="페이지 헤더 배치 예시">
            <span>여행지</span>
            <span>숙소</span>
            <span>여행 이야기</span>
          </nav>
          <span className="reference-site-menu" aria-hidden="true">
            ☰
          </span>
        </header>
        <section className="canonical-hero" aria-label="히어로 섹션">
          <svg
            className="canonical-hero-landscape"
            viewBox="0 0 800 460"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="hero-sky" x2="0" y2="1">
                <stop stopColor="#b4cfd2" />
                <stop offset="1" stopColor="#e6dfc7" />
              </linearGradient>
              <linearGradient id="hero-water" x2="0" y2="1">
                <stop stopColor="#487f87" />
                <stop offset="1" stopColor="#234e58" />
              </linearGradient>
            </defs>
            <path fill="url(#hero-sky)" d="M0 0h800v460H0z" />
            <circle cx="645" cy="95" r="43" fill="#fff2cf" opacity=".8" />
            <path
              fill="#73969b"
              d="m0 256 90-55 55 14 92-92 61 45 72-39 70 80 74-15 80 62 102-87 104 80v211H0z"
            />
            <path
              fill="#476f73"
              d="m0 252 77-35 55 43 90-42 60 72 66-40 87 53 91-22 72 42 99-84 103 20v201H0z"
            />
            <path
              fill="url(#hero-water)"
              d="M0 294q220-28 470 25t330-1v142H0z"
            />
            <path fill="#c7c6a6" d="M800 259q-101 56-99 94t-121 107h220z" />
            <path
              d="M795 294q-80 44-78 64t-109 102"
              fill="none"
              stroke="#efead3"
              strokeWidth="5"
              opacity=".6"
            />
            <path
              d="M80 355h170m53 28h196m-379 35h226"
              stroke="#b4ceca"
              strokeWidth="2"
              opacity=".22"
            />
          </svg>
          <div className="canonical-hero-shade" />
          <div className="canonical-hero-content">
            <span>FIND YOUR NEXT ESCAPE</span>
            <h2>
              일상에서 잠시,
              <br />더 멀리 떠나보세요.
            </h2>
            <p>낯선 풍경과 새로운 순간을 만나는 여행.</p>
            <span className="canonical-hero-cta">
              여행 둘러보기 <span aria-hidden="true">→</span>
            </span>
          </div>
        </section>
        <section
          className="canonical-after-hero"
          aria-label="히어로 다음 본문 예시"
        >
          <div>
            <strong>이번 주 추천 여행</strong>
            <span>나에게 맞는 여행을 찾아보세요.</span>
          </div>
          <div className="canonical-destination-row" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </section>
      </div>
    </div>
  );
}
export function BentoScene({ preview = false, reduced = false }: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <WaveFrame
      root={root}
      id="bento-grid"
      title="크기로 만드는 정보의 위계"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-bento reference-bento">
        <section className="w2-bento-item w2-bento-0">
          <span>가장 중요한 정보</span>
          <strong>이번 주 프로젝트</strong>
          <p>완료한 일과 남은 일을 한눈에 파악하세요.</p>
          <div className="reference-product-progress">
            <i />
          </div>
          <small>전체 16개 중 12개 완료</small>
        </section>
        <section className="w2-bento-item w2-bento-1">
          <span>요약 지표</span>
          <strong>75%</strong>
          <p>작업 완료율</p>
        </section>
        <section className="w2-bento-item w2-bento-2">
          <span>참여자</span>
          <strong>5명</strong>
          <p>함께 작업하는 팀원</p>
        </section>
        <section className="w2-bento-item w2-bento-3">
          <span>보조 정보</span>
          <strong>다음 검토 · 금요일 오후 2시</strong>
        </section>
      </div>
      <div className="reference-labels">
        <p>
          <strong>큰 카드</strong>핵심 내용을 넓게 배치합니다.
        </p>
        <p>
          <strong>작은 카드</strong>보조 지표를 짧게 전달합니다.
        </p>
        <p>
          <strong>같은 격자</strong>간격·모서리·읽는 순서를 통일합니다.
        </p>
      </div>
    </WaveFrame>
  );
}
export function ListDetailScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveListDetail, preview, time, [
    "initial",
    "selected",
    "empty",
    "compact",
  ]);
  return (
    <WaveFrame
      root={root}
      id="list-detail"
      title="노트 찾아 읽기"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-master-detail">
        <aside aria-label="노트 목록">
          <div data-w2-master>
            {["첫 화면 설계", "정보 구조", "입력과 검증"].map((name) => (
              <button type="button" key={name} data-w2-note>
                {name}
                <WaveGlyph kind="right" />
              </button>
            ))}
          </div>
          <p data-w2-list-empty hidden>
            노트가 없어요.
          </p>
          <button type="button" data-w2-list-restore className="w2-extra">
            예제 복원
          </button>
        </aside>
        <section className="w2-reading">
          <button type="button" className="w2-list-back" data-w2-list-back>
            <WaveGlyph kind="left" />
            목록으로
          </button>
          <h3 data-w2-note-title tabIndex={-1}>
            노트를 선택하세요
          </h3>
          <p data-w2-note-body>목록에서 노트를 선택해 보세요.</p>
        </section>
      </div>
    </WaveFrame>
  );
}
export function ContentsScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveContents, preview, time, [
    "first",
    "middle",
    "last",
    "compact",
  ]);
  const Link = preview ? "span" : "a";
  return (
    <WaveFrame
      root={root}
      id="table-of-contents"
      title="UI 설계 시작 가이드"
      preview={preview}
      reduced={reduced}
    >
      <nav className="w2-toc" aria-label="예제 문서 목차">
        {["시작하기", "준비하기", "실행하기", "돌아보기"].map((name, i) => (
          <Link key={name} data-w2-toc href={`#${uid}-${i}`}>
            {i + 1}. {name}
          </Link>
        ))}
      </nav>
      <div
        className="w2-document"
        data-w2-scroll
        tabIndex={0}
        aria-label="목차와 연결된 본문"
      >
        {[
          [
            "시작하기",
            "이 문서에서 해결할 문제와 사용자의 첫 행동을 정합니다.",
          ],
          [
            "준비하기",
            "예제 데이터와 빈 결과, 실패했을 때 남겨야 하는 입력값을 준비합니다.",
          ],
          [
            "실행하기",
            "작은 화면과 키보드에서도 선택과 이동이 가능한지 확인합니다.",
          ],
          [
            "돌아보기",
            "의도한 결과와 실제 동작을 비교하고 복구 경로를 기록합니다.",
          ],
        ].map(([title, body], i) => (
          <section key={title} data-w2-chapter id={`${uid}-${i}`} tabIndex={-1}>
            <h3>
              {i + 1}. {title}
            </h3>
            <p>{body}</p>
            <div className="w2-copy-lines" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
          </section>
        ))}
      </div>
    </WaveFrame>
  );
}
export function StickySideScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveStickySide, preview, time, [
    "top",
    "middle",
    "end",
    "static",
  ]);
  return (
    <WaveFrame
      root={root}
      id="sticky-sidebar"
      title="과정 설명과 신청 요약"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-actions w2-extra">
        <button type="button" data-w2-side-middle>
          중간으로
        </button>
        <button type="button" data-w2-side-end>
          영역 끝으로
        </button>
        <label className="w2-check">
          <input type="checkbox" data-w2-side-mode />
          일반 배치 비교
        </label>
      </div>
      <div
        className="w2-document w2-sticky-viewport"
        data-w2-scroll
        tabIndex={0}
        aria-label="과정 설명 스크롤"
      >
        <div className="w2-sticky-layout">
          <div>
            {["과정 소개", "배우는 내용", "실습 준비", "진행 방식"].map(
              (title, i) => (
                <section key={title}>
                  <h3>{title}</h3>
                  <p>
                    {
                      [
                        "문제를 정의하고 사용자가 시작할 행동을 화면으로 설계해요.",
                        "목록·입력·오류·복구를 하나의 흐름으로 연결해요.",
                        "직접 조작할 수 있는 예제와 점검표를 준비해요.",
                        "화면을 비교하고 사용자의 다음 행동이 명확한지 살펴봐요.",
                      ][i]
                    }
                  </p>
                </section>
              ),
            )}
          </div>
          <aside className="w2-sticky-summary">
            <strong>UI 설계 기초</strong>
            <p>4주 과정 · 49,000원</p>
            <button type="button" data-w2-enroll className="w2-primary">
              과정 선택
            </button>
          </aside>
        </div>
      </div>
    </WaveFrame>
  );
}

export function HorizontalScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveHorizontal, preview, time, [
    "first",
    "middle",
    "last",
    "compact",
  ]);
  return (
    <WaveFrame
      root={root}
      id="horizontal-scroll"
      title="이번 주 추천 노트"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-scroll-heading">
        <span>전체 5개</span>
        <div className="w2-actions">
          <button type="button" data-w2-prev aria-label="이전 추천">
            <WaveGlyph kind="left" />
          </button>
          <button type="button" data-w2-next aria-label="다음 추천">
            <WaveGlyph kind="right" />
          </button>
        </div>
      </div>
      <div
        className="w2-horizontal"
        data-w2-horizontal
        tabIndex={0}
        aria-label="가로 추천 목록"
      >
        {[
          "첫 화면의 설득",
          "읽기 좋은 목록",
          "실수 없는 입력",
          "상태와 피드백",
          "복구 가능한 작업",
        ].map((name, i) => (
          <article key={name} className={`w2-scroll-card w2-tone-${i % 3}`}>
            <span aria-hidden="true">0{i + 1}</span>
            <h3>{name}</h3>
            <p>UI 패턴을 실제 흐름으로 비교해 보세요.</p>
          </article>
        ))}
      </div>
    </WaveFrame>
  );
}
export function PricingScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWavePricing, preview, time, [
    "monthly",
    "yearly",
    "selected",
    "unavailable",
  ]);
  return (
    <WaveFrame
      root={root}
      id="pricing-table"
      title="팀에 맞는 플랜"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-actions" role="group" aria-label="결제 주기">
        <button type="button" data-w2-billing data-value="monthly">
          월 결제
        </button>
        <button type="button" data-w2-billing data-value="yearly">
          연 결제 · 20% 절약
        </button>
      </div>
      <div className="w2-prices" role="group" aria-label="플랜 선택">
        {[
          ["free", "개인", "1명 · 저장 1GB"],
          ["team", "팀", "5명 · 저장 10GB"],
          ["business", "비즈니스", "20명 · 저장 100GB"],
        ].map(([id, name, features]) => (
          <section key={id}>
            <h3>{name}</h3>
            <strong data-w2-price>0원</strong>
            <span>/월</span>
            <p>{features}</p>
            <button type="button" data-w2-plan data-value={id}>
              {name} 선택
            </button>
          </section>
        ))}
      </div>
      <p data-w2-plan-warning hidden>
        비즈니스 플랜은 신규 가입을 잠시 중단했어요.
      </p>
      <p data-w2-billing-note className="w2-note" />
      <button
        type="button"
        data-w2-plan-confirm
        className="w2-primary w2-extra"
      >
        선택한 조건 확인
      </button>
    </WaveFrame>
  );
}
export function FeatureScene({ preview = false, reduced = false }: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <WaveFrame
      root={root}
      id="feature-section"
      title="특징과 근거를 함께 설명하기"
      preview={preview}
      reduced={reduced}
    >
      <section className="w2-feature reference-feature">
        <div
          className="reference-feature-visual"
          aria-label="회의 기록 제품 화면 예시"
        >
          <span className="w2-eyebrow">회의 노트</span>
          <strong>기록에서 다음 행동까지</strong>
          <div className="reference-note-line" />
          <div className="reference-note-line" />
          <div className="reference-task">
            <i className="is-done" />
            결정한 내용 정리
          </div>
          <div className="reference-task">
            <i />
            담당자·마감일 연결
          </div>
        </div>
        <div>
          <span className="w2-eyebrow">기록이 실행으로 이어지도록</span>
          <h3>
            회의가 끝나도
            <br />할 일이 남도록.
          </h3>
          <p>
            논의한 내용과 결정 사항을 같은 노트에 정리하고, 담당자와 마감일을
            연결하세요.
          </p>
          <ul>
            <li>회의 내용과 결정 사항을 함께 보관</li>
            <li>담당자·마감일을 기록 옆에 표시</li>
            <li>다음 회의에서 진행 상황 확인</li>
          </ul>
        </div>
      </section>
      <div className="reference-labels">
        <p>
          <strong>제품 화면</strong>설명하는 기능을 구체적으로 보여줍니다.
        </p>
        <p>
          <strong>사용자 이점</strong>기능 이름보다 해결하는 문제를 전달합니다.
        </p>
        <p>
          <strong>근거</strong>주장을 뒷받침하는 세부 내용을 제시합니다.
        </p>
      </div>
    </WaveFrame>
  );
}
export function CtaScene({ preview = false, reduced = false }: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <WaveFrame
      root={root}
      id="cta-section"
      title="다음 행동을 명확하게 제안하기"
      preview={preview}
      reduced={reduced}
    >
      <section className="w2-cta reference-cta">
        <span className="w2-eyebrow">팀의 다음 프로젝트를 준비하세요</span>
        <h3>
          흩어진 기록을 모으고,
          <br />
          함께 일을 시작하세요.
        </h3>
        <p>
          작은 프로젝트부터 팀 노트로 정리해 보세요.
          <br />
          지금 바로 무료로 시작할 수 있습니다.
        </p>
        <div className="reference-actions" aria-label="행동 버튼 배치 예시">
          <span className="reference-primary">
            무료로 시작하기 <span aria-hidden="true">→</span>
          </span>
          <span className="reference-secondary">도입 문의</span>
        </div>
        <small>
          주 행동은 하나로 강조하고, 다른 선택은 보조 행동으로 구분합니다.
        </small>
      </section>
      <div className="reference-labels">
        <p>
          <strong>제안</strong>무엇을 시작하는지 구체적으로 전달합니다.
        </p>
        <p>
          <strong>주 행동</strong>읽은 내용을 실행으로 연결합니다.
        </p>
        <p>
          <strong>보조 행동</strong>바로 시작하기 어려운 사용자의 대안을 둡니다.
        </p>
      </div>
    </WaveFrame>
  );
}
export function GalleryScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveGallery, preview, time, [
    "first",
    "selected",
    "expanded",
    "error",
  ]);
  return (
    <WaveFrame
      root={root}
      id="image-gallery"
      title="노트 표지 둘러보기"
      preview={preview}
      reduced={reduced}
    >
      <figure className="w2-gallery">
        <img data-w2-gallery-main alt="푸른 산 풍경" />
        <div data-w2-gallery-error className="w2-image-error" hidden>
          <strong>이미지를 표시할 수 없어요</strong>
          <button type="button" data-w2-gallery-retry>
            다시 표시
          </button>
        </div>
        <figcaption data-w2-gallery-caption>1 / 3</figcaption>
      </figure>
      <div className="w2-gallery-tools">
        <div
          className="w2-thumbnails"
          role="group"
          aria-label="표지 이미지 선택"
        >
          {["푸른 산", "모래 언덕", "초록 숲"].map((name, i) => (
            <button
              type="button"
              key={name}
              data-w2-gallery-thumb
              aria-label={`${name} 이미지 보기`}
            >
              <span
                className={`w2-thumb-art w2-tone-${i}`}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
        <button type="button" data-w2-gallery-expand>
          확대 보기
        </button>
      </div>
      <dialog
        className="w2-gallery-dialog"
        data-w2-gallery-dialog
        aria-labelledby={`${uid}-title`}
      >
        <div>
          <h3 id={`${uid}-title`}>선택한 표지 크게 보기</h3>
          <button
            type="button"
            data-w2-gallery-close
            aria-label="확대 이미지 닫기"
            autoFocus
          >
            <WaveGlyph kind="close" />
          </button>
        </div>
        <img data-w2-gallery-large alt="선택한 풍경" />
      </dialog>
    </WaveFrame>
  );
}
export function MarqueeScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveMarquee, preview, time, [
    "moving",
    "paused",
    "reverse",
    "static",
  ]);
  const offset =
    time < 1200
      ? (-time / 1200) * 15
      : time < 2400
        ? -15
        : time < 3600
          ? -40 + ((time - 2400) / 1200) * 20
          : 0;
  return (
    <WaveFrame
      root={root}
      id="marquee"
      title="함께 만드는 팀들"
      preview={preview}
      reduced={reduced}
    >
      <div
        className="w2-marquee-area"
        data-w2-marquee-area
        style={{ "--w2-loop": `${offset}%` } as CSSProperties}
      >
        <div className="w2-marquee-track">
          <ul>
            {["NORTH", "STUDIO", "FORM", "NOTE", "LAYER", "FRAME"].map(
              (name) => (
                <li key={name}>{name}</li>
              ),
            )}
          </ul>
          <ul aria-hidden="true" inert>
            {["NORTH", "STUDIO", "FORM", "NOTE", "LAYER", "FRAME"].map(
              (name) => (
                <li key={name}>{name}</li>
              ),
            )}
          </ul>
        </div>
      </div>
      <div className="w2-actions">
        <button type="button" data-w2-marquee-toggle aria-pressed="false">
          흐름 멈추기
        </button>
        <label className="w2-check w2-extra">
          <input type="checkbox" data-w2-marquee-reverse />
          반대 방향
        </label>
        <label className="w2-check w2-extra">
          <input type="checkbox" data-w2-marquee-static />
          정적 목록
        </label>
      </div>
      <p className="w2-note w2-extra">
        마우스가 영역 위에 있으면 자동으로 멈춰요. OS의 모션 감소 설정에서는
        정적 목록으로 표시합니다.
      </p>
    </WaveFrame>
  );
}

export function MaskScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveMask, preview, time, [
    "empty",
    "partial",
    "complete",
    "invalid",
  ]);
  return (
    <WaveFrame
      root={root}
      id="input-mask"
      title="휴대전화 번호 입력"
      preview={preview}
      reduced={reduced}
    >
      <label className="w2-field" htmlFor={`${uid}-phone`}>
        휴대전화 번호
        <input
          id={`${uid}-phone`}
          data-w2-phone
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="예: 01012345678"
          aria-describedby={`${uid}-metrics ${uid}-error`}
        />
      </label>
      <p className="w2-metrics" id={`${uid}-metrics`} data-w2-mask-metrics />
      <p className="w2-error" id={`${uid}-error`} data-w2-mask-error />
      <div className="w2-detail">
        <span>서버에 보낼 숫자</span>
        <strong data-w2-mask-raw>아직 입력하지 않음</strong>
      </div>
      <button type="button" className="w2-primary" data-w2-mask-save>
        번호 형식 확인
      </button>
    </WaveFrame>
  );
}
export function ColorScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveColor, preview, time, [
    "default",
    "custom",
    "invalid",
    "contrast",
  ]);
  return (
    <WaveFrame
      root={root}
      id="color-picker"
      title="노트 강조색 정하기"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-color-preview" data-w2-color-preview>
        <strong>이번 주 디자인 노트</strong>
        <span>색상과 글자 대비를 함께 확인해요.</span>
      </div>
      <div className="w2-controls">
        <label className="w2-field">
          색상 도구
          <input type="color" data-w2-native-color defaultValue="#3279f5" />
        </label>
        <label className="w2-field" htmlFor={`${uid}-hex`}>
          HEX 값
          <input
            id={`${uid}-hex`}
            data-w2-hex
            type="text"
            spellCheck={false}
            autoComplete="off"
            defaultValue="#3279F5"
            aria-describedby={`${uid}-error`}
          />
        </label>
        <button type="button" data-w2-color-apply>
          적용
        </button>
      </div>
      <p className="w2-metrics" data-w2-color-metrics />
      <p className="w2-error" id={`${uid}-error`} data-w2-color-error />
      <div className="w2-swatches" role="group" aria-label="빠른 색 선택">
        {["#3279F5", "#F27860", "#397D65"].map((color) => (
          <button
            type="button"
            key={color}
            data-w2-swatch={color}
            aria-label={`${color} 선택`}
            style={{ backgroundColor: color }}
          />
        ))}
      </div>
      <label className="w2-check w2-extra">
        <input type="checkbox" data-w2-white />흰 글자 고정으로 대비 비교
      </label>
      <p className="w2-note" data-w2-color-ratio />
    </WaveFrame>
  );
}
export function AutosaveScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveAutosave, preview, time, [
    "saved",
    "dirty",
    "saving",
    "error",
  ]);
  return (
    <WaveFrame
      root={root}
      id="autosave"
      title="회의 노트 자동 저장"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-autosave-heading">
        <label htmlFor={`${uid}-note`}>변경 내용</label>
        <span className="w2-save-state" data-w2-autosave-label>
          저장됨
        </span>
      </div>
      <textarea
        id={`${uid}-note`}
        data-w2-autosave
        rows={4}
        aria-describedby={`${uid}-metrics`}
        defaultValue="회의에서 결정한 내용을 적어 보세요."
      />
      <p
        className="w2-metrics"
        data-w2-autosave-metrics
        id={`${uid}-metrics`}
      />
      <div className="w2-actions w2-extra">
        <label className="w2-check">
          <input type="checkbox" data-w2-autosave-fail />
          저장 실패 모의
        </label>
        <button type="button" data-w2-autosave-retry hidden>
          다시 저장
        </button>
      </div>
    </WaveFrame>
  );
}
export function AuthScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveAuth, preview, time, [
    "login",
    "signup",
    "invalid",
    "success",
  ]);
  return (
    <WaveFrame
      root={root}
      id="auth-form"
      title="팀 노트 체험 계정"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-actions" role="group" aria-label="계정 예제 유형">
        <button type="button" data-w2-auth-mode data-value="login">
          로그인
        </button>
        <button type="button" data-w2-auth-mode data-value="signup">
          가입
        </button>
      </div>
      <form className="w2-auth-form" data-w2-auth-form noValidate>
        <label className="w2-field" htmlFor={`${uid}-email`}>
          이메일
          <input
            id={`${uid}-email`}
            data-w2-auth-email
            type="email"
            autoComplete="username"
            placeholder="예: team@example.com"
          />
        </label>
        <p className="w2-metrics" data-w2-auth-email-metrics />
        <label className="w2-field" htmlFor={`${uid}-password`}>
          비밀번호
          <input
            id={`${uid}-password`}
            data-w2-auth-password
            type="password"
            autoComplete="current-password"
            placeholder="예제: notes1234"
          />
        </label>
        <p className="w2-metrics" data-w2-auth-password-metrics />
        <div data-w2-auth-confirm-wrap hidden>
          <label className="w2-field" htmlFor={`${uid}-confirm`}>
            비밀번호 확인
            <input
              id={`${uid}-confirm`}
              data-w2-auth-confirm
              type="password"
              autoComplete="new-password"
            />
          </label>
          <p className="w2-metrics" data-w2-auth-confirm-metrics />
        </div>
        <label className="w2-check w2-extra">
          <input type="checkbox" data-w2-auth-show />
          비밀번호 보기
        </label>
        <label data-w2-auth-consent-wrap className="w2-check" hidden>
          <input type="checkbox" data-w2-auth-terms />
          이용약관 동의 (필수)
        </label>
        <p className="w2-error" data-w2-auth-message role="alert" />
        <button type="submit" className="w2-primary" data-w2-auth-submit>
          체험 로그인
        </button>
      </form>
      <label className="w2-check w2-extra">
        <input type="checkbox" data-w2-auth-fail />
        요청 실패 모의
      </label>
    </WaveFrame>
  );
}
export function CodeBlockScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveCode, preview, time, [
    "html",
    "css",
    "copied",
    "error",
  ]);
  return (
    <WaveFrame
      root={root}
      id="code-block"
      title="코드를 읽고 복사하기"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-code-tabs" role="tablist" aria-label="코드 언어">
        {[
          ["html", "HTML"],
          ["css", "CSS"],
          ["javascript", "JavaScript"],
        ].map(([id, label]) => (
          <button
            type="button"
            key={id}
            role="tab"
            data-w2-language
            data-value={id}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="w2-code-header">
        <span data-w2-code-name>ui.html</span>
        <button type="button" data-w2-copy>
          코드 복사
        </button>
      </div>
      <pre
        className="w2-code"
        tabIndex={0}
        aria-label="선택한 코드"
        data-w2-code
      />
      <div className="w2-actions w2-extra">
        <label className="w2-check">
          <input type="checkbox" data-w2-copy-fail />
          복사 실패 모의
        </label>
        <button type="button" data-w2-code-manual hidden>
          코드 전체 선택
        </button>
      </div>
    </WaveFrame>
  );
}
export function StatusScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveStatus, preview, time, [
    "online",
    "busy",
    "offline",
    "unknown",
  ]);
  return (
    <WaveFrame
      root={root}
      id="status-indicator"
      title="팀 노트 서비스 상태"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-service">
        <span className="w2-service-dot" aria-hidden="true" />
        <strong data-w2-service-label>정상 운영</strong>
        <small>상태 표시 예제 · 실시간 서버 정보가 아닙니다.</small>
      </div>
      <div className="w2-actions" role="group" aria-label="상태 비교">
        {[
          ["online", "정상"],
          ["busy", "점검"],
          ["offline", "중단"],
          ["unknown", "확인 불가"],
        ].map(([id, label]) => (
          <button type="button" key={id} data-w2-service-state data-value={id}>
            {label}
          </button>
        ))}
      </div>
      <div className="w2-actions w2-extra">
        <button type="button" data-w2-service-refresh>
          상태 다시 확인
        </button>
        <label className="w2-check">
          <input type="checkbox" data-w2-service-fail />
          조회 실패 모의
        </label>
      </div>
    </WaveFrame>
  );
}

export function KanbanScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveKanban, preview, time, [
    "initial",
    "moving",
    "moved",
    "error",
  ]);
  return (
    <WaveFrame
      root={root}
      id="kanban-board"
      title="팀의 작업 보드"
      preview={preview}
      reduced={reduced}
    >
      <label className="w2-field w2-mobile-only">
        표시할 열
        <DemoSelect data-w2-kanban-view defaultValue="todo">
          <option value="todo">할 일</option>
          <option value="doing">진행 중</option>
          <option value="done">완료</option>
        </DemoSelect>
      </label>
      <div className="w2-kanban">
        {[
          ["todo", "할 일"],
          ["doing", "진행 중"],
          ["done", "완료"],
        ].map(([id, title]) => (
          <section key={id} className="w2-kanban-col" data-w2-column={id}>
            <h3>
              {title} <span data-w2-column-count>0</span>
            </h3>
            <ul data-w2-drop={id}>
              {[
                ["a", "자료 조사", "todo"],
                ["b", "화면 설계", "todo"],
                ["c", "프로토타입", "doing"],
              ]
                .filter((t) => t[2] === id)
                .map(([key, name]) => (
                  <li key={key} data-w2-task={key} data-title={name}>
                    <div>
                      <button
                        type="button"
                        data-w2-task-drag
                        aria-label={`${name} 끌어 이동 · 방향키로 열 이동`}
                      >
                        <svg
                          viewBox="0 0 16 20"
                          width="12"
                          height="16"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <circle cx="4" cy="4" r="1.5" />
                          <circle cx="12" cy="4" r="1.5" />
                          <circle cx="4" cy="10" r="1.5" />
                          <circle cx="12" cy="10" r="1.5" />
                          <circle cx="4" cy="16" r="1.5" />
                          <circle cx="12" cy="16" r="1.5" />
                        </svg>
                      </button>
                      <strong>{name}</strong>
                    </div>
                    <label className="w2-task-move-label w2-extra">
                      다른 열로
                      <DemoSelect
                        data-w2-task-move
                        defaultValue={id}
                        aria-label={`${name} 이동할 열`}
                      >
                        <option value="todo">할 일</option>
                        <option value="doing">진행 중</option>
                        <option value="done">완료</option>
                      </DemoSelect>
                    </label>
                  </li>
                ))}
            </ul>
            <p className="w2-column-empty" data-w2-column-empty>
              여기로 카드를 놓으세요.
            </p>
          </section>
        ))}
      </div>
      <div className="w2-actions w2-extra">
        <button type="button" data-w2-kanban-reset>
          보드 초기화
        </button>
        <label className="w2-check">
          <input type="checkbox" data-w2-kanban-fail />
          이동 실패 모의
        </label>
      </div>
    </WaveFrame>
  );
}
export function TourScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useWave(root, attachWaveTour, preview, time, [
    "closed",
    "first",
    "next",
    "complete",
  ]);
  return (
    <WaveFrame
      root={root}
      id="product-tour"
      title="처음 만나는 팀 노트"
      preview={preview}
      reduced={reduced}
    >
      <button type="button" className="w2-primary w2-extra" data-w2-tour-start>
        사용 안내 시작
      </button>
      <div className="w2-tour-workspace" data-w2-tour-workspace>
        <nav aria-label="체험 작업 도구">
          <button type="button" data-w2-tour-target>
            + 새 노트
          </button>
          <button type="button" data-w2-tour-target>
            보기 변경
          </button>
          <button type="button" data-w2-tour-target>
            도움말
          </button>
        </nav>
        <article>
          <h3>이번 주 할 일</h3>
          <p data-w2-tour-document>자료를 모으고 다음 행동을 정리해요.</p>
          <div className="w2-copy-lines" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        </article>
      </div>
      <div className="w2-tour-mask" data-w2-tour-mask hidden />
      <section
        className="w2-tour-box"
        data-w2-tour-box
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${uid}-title`}
        aria-describedby={`${uid}-body`}
        hidden
      >
        <span data-w2-tour-count>1 / 3</span>
        <h3 id={`${uid}-title`} data-w2-tour-title />
        <p id={`${uid}-body`} data-w2-tour-body />
        <div className="w2-actions">
          <button type="button" data-w2-tour-prev>
            이전
          </button>
          <button type="button" data-w2-tour-next className="w2-primary">
            다음
          </button>
          <button type="button" data-w2-tour-skip>
            건너뛰기
          </button>
        </div>
      </section>
    </WaveFrame>
  );
}
export function BackTopScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveBackTop, preview, time, [
    "top",
    "visible",
    "bottom",
    "returned",
  ]);
  return (
    <WaveFrame
      root={root}
      id="back-to-top"
      title="긴 문서에서 돌아오기"
      preview={preview}
      reduced={reduced}
    >
      <button type="button" className="w2-extra" data-w2-top-middle>
        본문 중간으로
      </button>
      <div className="w2-scroll-shell">
        <div
          className="w2-document"
          data-w2-scroll
          tabIndex={0}
          aria-label="긴 예제 문서"
        >
          <div data-w2-document-top tabIndex={-1}>
            <h3>UI 설계 노트의 시작</h3>
          </div>
          {["목적과 흐름", "콘텐츠와 입력", "실패와 복구", "점검과 전달"].map(
            (title) => (
              <section key={title}>
                <h3>{title}</h3>
                <p>
                  사용자가 다음 행동을 알 수 있게 내용을 나누고, 중요한 안내는
                  바로 필요한 위치에서 보여줍니다.
                </p>
                <div className="w2-copy-lines" aria-hidden="true">
                  <i />
                  <i />
                </div>
              </section>
            ),
          )}
        </div>
        <button
          type="button"
          className="w2-back-top"
          data-w2-top-button
          aria-label="예제 문서 맨 위로"
          hidden
        >
          <WaveGlyph kind="up" />
          <span>맨 위로</span>
        </button>
      </div>
    </WaveFrame>
  );
}
export function OptimisticScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveOptimistic, preview, time, [
    "idle",
    "pending",
    "success",
    "rollback",
  ]);
  return (
    <WaveFrame
      root={root}
      id="optimistic-ui"
      title="바로 반영하고 응답 확인하기"
      preview={preview}
      reduced={reduced}
    >
      <article className="w2-opt-note">
        <span className="w2-eyebrow">UI PATTERNS</span>
        <h3>복구 가능한 작업 설계</h3>
        <p>관심 노트로 저장하면 응답 전 먼저 선택을 반영해요.</p>
        <button
          type="button"
          className="w2-like"
          data-w2-like
          aria-pressed="false"
        >
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M12 20 4 12C-2 5 7-1 12 6c5-7 14-1 8 6z" />
          </svg>
          <span data-w2-like-label>관심 노트로 저장</span>
          <strong data-w2-like-count>12</strong>
        </button>
      </article>
      <div className="w2-actions w2-extra">
        <label className="w2-check">
          <input type="checkbox" data-w2-opt-fail />
          저장 실패 모의
        </label>
        <button type="button" data-w2-opt-retry hidden>
          다시 저장
        </button>
        <button type="button" data-w2-opt-cancel hidden>
          요청 취소
        </button>
      </div>
    </WaveFrame>
  );
}
export function ScrollProgressScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveScrollProgress, preview, time, [
    "start",
    "middle",
    "end",
    "resized",
  ]);
  return (
    <WaveFrame
      root={root}
      id="scroll-progress"
      title="문서 읽은 위치 확인"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-progress-heading">
        <span>읽은 위치</span>
        <strong data-w2-progress-value>0%</strong>
      </div>
      <div
        className="w2-reading-progress"
        data-w2-progress-bar
        role="progressbar"
        aria-label="예제 문서 읽은 위치"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      >
        <i data-w2-progress-fill />
      </div>
      <div
        className="w2-document"
        data-w2-scroll
        tabIndex={0}
        aria-label="진행률을 계산할 본문"
      >
        <div data-w2-progress-body>
          {[
            "정보를 나누는 기준",
            "읽는 순서와 제목",
            "본문이 바뀌었을 때",
            "안내를 마치는 방법",
          ].map((title) => (
            <section key={title}>
              <h3>{title}</h3>
              <p>
                문서를 읽고 현재 위치를 확인해 보세요. 콘텐츠 높이가 달라져도
                전체 영역을 기준으로 진행률을 계산합니다.
              </p>
              <div className="w2-copy-lines" aria-hidden="true">
                <i />
                <i />
              </div>
            </section>
          ))}
        </div>
      </div>
      <div className="w2-actions w2-extra">
        <button type="button" data-w2-progress-mid>
          중간으로
        </button>
        <button type="button" data-w2-progress-add>
          본문 추가하기
        </button>
      </div>
    </WaveFrame>
  );
}
export function TransitionScene({
  preview = false,
  time = 0,
  reduced = false,
}: WaveProps) {
  const root = useRef<HTMLDivElement>(null);
  useWave(root, attachWaveTransition, preview, time, [
    "list",
    "detail",
    "fallback",
    "reduced",
  ]);
  return (
    <WaveFrame
      root={root}
      id="view-transition"
      title="목록에서 상세로 이어 보기"
      preview={preview}
      reduced={reduced}
    >
      <div className="w2-transition-list" data-w2-transition-list>
        <button type="button" data-w2-transition-open>
          <span className="w2-transition-pic" aria-hidden="true" />
          <strong>모양에서 동작으로</strong>
          <span>
            노트 자세히 보기 <WaveGlyph kind="right" />
          </span>
        </button>
      </div>
      <article
        className="w2-transition-detail"
        data-w2-transition-detail
        hidden
      >
        <span className="w2-transition-pic" aria-hidden="true" />
        <h3>모양에서 동작으로</h3>
        <p>
          같은 이미지와 제목이 어디로 이어졌는지 전환을 통해 이해해요. 효과가
          없어도 읽기와 돌아가기 동작은 같습니다.
        </p>
        <button type="button" data-w2-transition-back>
          <WaveGlyph kind="left" />
          목록으로
        </button>
      </article>
      <div className="w2-actions w2-extra">
        <label className="w2-check">
          <input type="checkbox" data-w2-transition-fallback />
          기본 전환 비교
        </label>
        <label className="w2-check">
          <input type="checkbox" data-w2-transition-reduce />
          모션 감소 예시
        </label>
      </div>
    </WaveFrame>
  );
}
