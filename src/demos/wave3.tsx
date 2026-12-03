import { useEffect, useRef, useId, type ReactNode } from "react";
import { DemoSelect } from "./select-controls";
import {
  attachWave3Dashboard,
  attachWave3Charts,
  attachWave3Calendar,
  attachWave3Timeline,
  attachWave3Comments,
  attachWave3Address,
  attachWave3Footer,
  attachWave3Contact,
  attachWave3Newsletter,
  attachWave3Chat,
  attachWave3Consent,
  attachWave3BottomBar,
} from "./wave3-runtime";
type W3Props = {
  preview?: boolean;
  time?: number;
  reduced?: boolean;
  paused?: boolean;
};
function useW3(
  root: { current: HTMLDivElement | null },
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
    const current = attach(root.current, preview);
    controller.current = current;
    return () => {
      current.destroy();
      controller.current = null;
    };
  }, [root, attach, preview]);
  const state = states[Math.floor(time / 1200) % states.length];
  useEffect(() => {
    if (preview) {
      controller.current?.set(state, true);
      const frame = requestAnimationFrame(() => {
        const node = root.current,
          card = node?.querySelector<HTMLElement>(".w3-card");
        if (!node || !card) return;
        const scale = Math.min(1, 180 / card.offsetHeight);
        card.style.setProperty("--w3-fit", String(scale));
        card.style.setProperty(
          "--w3-x",
          (node.clientWidth - 16 - card.offsetWidth * scale) / 2 + "px",
        );
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [state, preview]);
}
function W3Frame({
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
      className={`scene w3-scene ${preview ? "is-preview" : ""} ${reduced ? "is-reduced" : ""}`}
      data-expansion={id}
    >
      <div className="w3-card">
        <h2>{title}</h2>
        {children}
        <p
          className="w3-status"
          data-w3-status
          role={preview ? undefined : "status"}
        />
      </div>
    </div>
  );
}
function W3Arrow({
  direction = "right",
}: {
  direction?: "left" | "right" | "up";
}) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path
        d={
          direction === "left"
            ? "m15 6-6 6 6 6"
            : direction === "up"
              ? "m6 15 6-6 6 6"
              : "m9 6 6 6-6 6"
        }
      />
    </svg>
  );
}
export function W3DashboardScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null);
  useW3(root, attachWave3Dashboard, preview, time, [
    "overview",
    "filtered",
    "empty",
    "error",
  ]);
  return (
    <W3Frame
      root={root}
      id="dashboard-layout"
      title="팀 작업 대시보드"
      preview={preview}
      reduced={reduced}
    >
      <div className="w3-dashboard">
        <nav aria-label="대시보드 화면" className="w3-dash-nav">
          {[
            ["overview", "개요"],
            ["tasks", "작업"],
            ["progress", "진행률"],
          ].map(([id, label]) => (
            <button type="button" key={id} data-w3-dash-tab data-value={id}>
              {label}
            </button>
          ))}
        </nav>
        <div className="w3-dash-main">
          <label className="w3-field">
            담당 범위
            <DemoSelect data-w3-owner defaultValue="all">
              <option value="all">팀 전체</option>
              <option value="mine">내 담당</option>
            </DemoSelect>
          </label>
          <div data-w3-dash-error className="w3-error-box" hidden>
            <strong>현황 조회 실패</strong>
            <p>필터를 유지한 채 다시 조회하세요.</p>
            <button type="button" data-w3-dash-retry>
              다시 조회
            </button>
          </div>
          <div data-w3-dash-content>
            <div className="w3-kpis" data-w3-dash-panel="overview">
              <section>
                <small>전체</small>
                <strong data-w3-total>4</strong>
              </section>
              <section>
                <small>완료</small>
                <strong data-w3-done>2</strong>
              </section>
              <section>
                <small>진행</small>
                <strong data-w3-remain>2</strong>
              </section>
            </div>
            <div data-w3-dash-panel="tasks" hidden>
              <h3>현재 작업</h3>
            </div>
            <ul className="w3-rows" data-w3-tasks />
            <p data-w3-dash-empty-note hidden>
              일치하는 작업이 없어요.
            </p>
            <div
              className="w3-progress-card"
              data-w3-dash-panel="progress"
              hidden
            >
              <strong data-w3-percent>50%</strong>
              <div className="w3-meter">
                <i data-w3-meter />
              </div>
              <p>완료 작업 ÷ 전체 작업</p>
            </div>
          </div>
        </div>
      </div>
      <div className="w3-actions w3-extra">
        <label className="w3-check">
          <input type="checkbox" data-w3-dash-empty />빈 결과 모의
        </label>
        <label className="w3-check">
          <input type="checkbox" data-w3-dash-fail />
          조회 실패 모의
        </label>
      </div>
    </W3Frame>
  );
}
export function W3ChartsScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null),
    tooltipId = useId();
  useW3(root, attachWave3Charts, preview, time, [
    "bar",
    "line",
    "donut",
    "empty",
  ]);
  return (
    <W3Frame
      root={root}
      id="charts"
      title="작업 완료 현황"
      preview={preview}
      reduced={reduced}
    >
      <div className="w3-actions w3-chart-controls">
        <label className="w3-field">
          집계 기간
          <DemoSelect data-w3-chart-period defaultValue="week">
            <option value="week">이번 주</option>
            <option value="previous">지난 주</option>
          </DemoSelect>
        </label>
        <div
          className="w3-actions w3-chart-modes"
          role="group"
          aria-label="차트 모양"
        >
          {[
            ["bar", "막대"],
            ["line", "선"],
            ["donut", "도넛"],
          ].map(([id, name]) => (
            <button type="button" key={id} data-w3-chart-mode data-value={id}>
              {name}
            </button>
          ))}
        </div>
      </div>
      <div data-w3-chart-error className="w3-error-box" hidden>
        집계 조회 실패{" "}
        <button type="button" data-w3-chart-retry>
          다시 조회
        </button>
      </div>
      <div data-w3-chart-content>
        <strong className="w3-big-number" data-w3-chart-total>
          60건
        </strong>
        <div className="w3-chart-plot" data-w3-chart-plot>
          <div className="w3-bars" data-w3-chart-panel="bar">
            {["월", "화", "수"].map((name) => (
              <button type="button" data-w3-bar data-w3-chart-point key={name}>
                <strong>0</strong>
                <i />
                <span>{name}</span>
              </button>
            ))}
          </div>
          <div className="w3-line" data-w3-chart-panel="line" hidden>
            <svg
              viewBox="0 0 250 145"
              role="group"
              aria-label="월·화·수 완료 건수 선 그래프"
            >
              <path d="M20 15V125H235" fill="none" stroke="#ccd8ec" />
              <polyline
                data-w3-line
                fill="none"
                stroke="#3478ee"
                strokeWidth="4"
                points="25,85 125,65 225,25"
              />
              {["월", "화", "수"].map((name, i) => (
                <circle
                  key={name}
                  data-w3-line-point
                  data-w3-chart-point
                  data-index={i}
                  cx={25 + i * 100}
                  cy="85"
                  r="6"
                  tabIndex={0}
                  role="button"
                  aria-label={`${name} 완료 건수`}
                  fill="#3478ee"
                  stroke="white"
                  strokeWidth="2"
                />
              ))}
            </svg>
            <p>월 · 화 · 수 (건)</p>
          </div>
          <div className="w3-donut" data-w3-chart-panel="donut" hidden>
            <button
              type="button"
              className="w3-donut-hit"
              data-w3-chart-point
              data-w3-donut-point
              aria-label="전체 중 월요일 완료 비중 보기"
            />
            <svg
              viewBox="0 0 120 120"
              role="img"
              aria-label="전체 중 월요일 완료 비중"
            >
              <circle
                cx="60"
                cy="60"
                r="43"
                fill="none"
                stroke="#e6efff"
                strokeWidth="16"
              />
              <circle
                data-w3-donut
                cx="60"
                cy="60"
                r="43"
                pathLength="100"
                fill="none"
                stroke="#3478ee"
                strokeWidth="16"
                transform="rotate(-90 60 60)"
              />
            </svg>
            <strong data-w3-share>20%</strong>
            <span>전체 중 월요일</span>
          </div>
          <div
            id={tooltipId}
            className="w3-chart-tooltip"
            data-w3-chart-tooltip
            role="tooltip"
            hidden
          />
        </div>
        <p data-w3-chart-empty-note hidden>
          집계 결과 0건 · 비율 없음
        </p>
        <p className="w3-note" data-w3-chart-caption />
        <details className="w3-extra">
          <summary>수치를 표로 보기</summary>
          <table className="w3-data-table">
            <caption>선택 기간의 완료 작업 수 (건)</caption>
            <thead>
              <tr>
                <th scope="col">분야</th>
                <th scope="col">완료</th>
              </tr>
            </thead>
            <tbody data-w3-chart-rows />
          </table>
        </details>
      </div>
      <div className="w3-actions w3-extra">
        <label className="w3-check">
          <input type="checkbox" data-w3-chart-zero />
          0건 모의
        </label>
        <label className="w3-check">
          <input type="checkbox" data-w3-chart-fail />
          조회 실패 모의
        </label>
      </div>
    </W3Frame>
  );
}
export function W3CalendarScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW3(root, attachWave3Calendar, preview, time, [
    "month",
    "selected",
    "empty",
    "error",
  ]);
  return (
    <W3Frame
      root={root}
      id="calendar-view"
      title="팀 일정 달력"
      preview={preview}
      reduced={reduced}
    >
      <div className="w3-calendar-heading">
        <button type="button" data-w3-month-prev aria-label="이전 달">
          <W3Arrow direction="left" />
        </button>
        <h3 data-w3-month id={`${uid}-month`}>
          2026년 11월
        </h3>
        <button type="button" data-w3-month-next aria-label="다음 달">
          <W3Arrow />
        </button>
        <button type="button" data-w3-month-reset>
          예제 달
        </button>
      </div>
      <div data-w3-calendar-error className="w3-error-box" hidden>
        일정 조회 실패{" "}
        <button type="button" data-w3-calendar-retry>
          다시 조회
        </button>
      </div>
      <div data-w3-calendar-content>
        <table
          className="w3-calendar"
          role="grid"
          aria-labelledby={`${uid}-month`}
        >
          <thead>
            <tr role="row">
              {["일", "월", "화", "수", "목", "금", "토"].map((day) => (
                <th key={day} scope="col" role="columnheader">
                  {day}
                </th>
              ))}
            </tr>
          </thead>
          <tbody data-w3-calendar-body />
        </table>
        <section className="w3-calendar-agenda">
          <h3 data-w3-selected-day>날짜를 선택하세요</h3>
          <ul className="w3-rows" data-w3-events />
          <div className="w3-extra">
            <label className="w3-field">
              새 일정
              <input
                data-w3-event-name
                placeholder="예: 팀 리뷰"
                maxLength={40}
              />
            </label>
            <p className="w3-metrics" data-w3-event-metrics />
            <button type="button" data-w3-event-add>
              일정 추가
            </button>
          </div>
        </section>
      </div>
      <div className="w3-actions w3-extra">
        <label className="w3-check">
          <input type="checkbox" data-w3-calendar-empty />빈 일정 모의
        </label>
        <label className="w3-check">
          <input type="checkbox" data-w3-calendar-fail />
          조회 실패 모의
        </label>
      </div>
      <p className="w3-note w3-extra">
        방향키로 날짜 이동 · Enter로 선택 · PageUp/Down으로 월 이동
      </p>
    </W3Frame>
  );
}
export function W3TimelineScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null);
  useW3(root, attachWave3Timeline, preview, time, [
    "chronological",
    "reverse",
    "detail",
    "failed",
  ]);
  return (
    <W3Frame
      root={root}
      id="timeline"
      title="프로젝트 진행 기록"
      preview={preview}
      reduced={reduced}
    >
      <div className="w3-actions" role="group" aria-label="기록 정렬">
        <button type="button" data-w3-timeline-order data-value="chronological">
          시간순
        </button>
        <button type="button" data-w3-timeline-order data-value="reverse">
          최신순
        </button>
      </div>
      <ol className="w3-timeline" data-w3-timeline-list />
    </W3Frame>
  );
}
export function W3CommentsScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW3(root, attachWave3Comments, preview, time, [
    "reading",
    "replying",
    "pending",
    "sent",
  ]);
  return (
    <W3Frame
      root={root}
      id="comment-thread"
      title="함께 검토하는 의견"
      preview={preview}
      reduced={reduced}
    >
      <ol className="w3-comments" data-w3-comment-list />
      <div className="w3-comment-editor">
        <label className="w3-field" htmlFor={`${uid}-comment`}>
          <span data-w3-comment-label>새 의견</span>
          <textarea
            id={`${uid}-comment`}
            data-w3-comment-input
            rows={3}
            maxLength={200}
            aria-describedby={`${uid}-target`}
          />
        </label>
        <p className="w3-note" id={`${uid}-target`} data-w3-comment-target />
        <p className="w3-metrics" data-w3-comment-metrics />
        <div className="w3-actions">
          <button type="button" className="w3-primary" data-w3-comment-send>
            의견 전송
          </button>
          <button type="button" data-w3-comment-cancel hidden>
            답글 취소
          </button>
          <button type="button" data-w3-comment-undo hidden>
            삭제 취소
          </button>
        </div>
      </div>
      <label className="w3-check w3-extra">
        <input type="checkbox" data-w3-comment-fail />
        전송 실패 모의
      </label>
    </W3Frame>
  );
}
export function W3AddressScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null);
  useW3(root, attachWave3Address, preview, time, [
    "ready",
    "results",
    "empty",
    "selected",
  ]);
  return (
    <W3Frame
      root={root}
      id="address-search"
      title="배송 주소 찾기"
      preview={preview}
      reduced={reduced}
    >
      <p className="w3-note">
        체험용 가상 주소입니다. 실제 배송에 사용하지 마세요.
      </p>
      <form data-w3-address-form className="w3-search-form">
        <label className="w3-field">
          주소 검색
          <input
            data-w3-address-query
            type="search"
            maxLength={60}
            placeholder="예: 서울, 부산, 제주, 가이드로"
          />
        </label>
        <button type="submit" className="w3-primary">
          검색
        </button>
      </form>
      <p className="w3-metrics" data-w3-address-query-metrics />
      <div data-w3-address-error className="w3-error-box" hidden>
        주소 조회 실패{" "}
        <button type="button" data-w3-address-retry>
          다시 검색
        </button>
      </div>
      <ul className="w3-address-results" data-w3-address-results />
      <section className="w3-detail" data-w3-address-selection hidden>
        <strong data-w3-address-chosen />
        <label className="w3-field">
          상세 주소
          <input
            data-w3-address-detail
            maxLength={80}
            placeholder="예: 예시 101호"
          />
        </label>
        <p className="w3-metrics" data-w3-address-detail-metrics />
        <div className="w3-actions">
          <button type="button" className="w3-primary" data-w3-address-apply>
            예제에 적용
          </button>
          <button type="button" data-w3-address-change>
            주소 다시 찾기
          </button>
        </div>
      </section>
      <label className="w3-check w3-extra">
        <input type="checkbox" data-w3-address-fail />
        조회 실패 모의
      </label>
    </W3Frame>
  );
}
export function W3FooterScene({ preview = false, reduced = false }: W3Props) {
  const root = useRef<HTMLDivElement>(null);
  return (
    <W3Frame
      root={root}
      id="footer"
      title="페이지 끝의 보조 정보"
      preview={preview}
      reduced={reduced}
    >
      <div className="reference-footer-page">
        <div className="reference-footer-content">
          <span>페이지 본문</span>
          <i />
          <i />
        </div>
        <footer className="w3-footer">
          <strong>TEAM NOTES</strong>
          <p>팀의 기록을 다음 행동으로 연결합니다.</p>
          <nav aria-label="푸터 정보 배치 예시">
            <section>
              <h4>서비스</h4>
              <span>제품 소개</span>
              <span>요금 안내</span>
              <span>업데이트</span>
            </section>
            <section>
              <h4>지원</h4>
              <span>사용 가이드</span>
              <span>문의하기</span>
              <span>자주 묻는 질문</span>
            </section>
            <section>
              <h4>정책</h4>
              <span>이용약관</span>
              <span>개인정보 처리방침</span>
            </section>
          </nav>
          <div className="reference-footer-legal">
            <small>문의 · hello@example.com</small>
            <small>© 2026 TEAM NOTES</small>
          </div>
        </footer>
      </div>
      <p className="w3-extra">
        주요 콘텐츠 아래에 보조 탐색·지원·정책·연락처를 묶어 배치한 예시입니다.
        링크 이동을 모의하지 않습니다.
      </p>
    </W3Frame>
  );
}
export function W3ContactScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW3(root, attachWave3Contact, preview, time, [
    "ready",
    "invalid",
    "pending",
    "success",
  ]);
  return (
    <W3Frame
      root={root}
      id="contact-form"
      title="검토 문의 남기기"
      preview={preview}
      reduced={reduced}
    >
      <form data-w3-contact-form noValidate>
        <label className="w3-field">
          이름
          <input
            data-w3-contact-name
            maxLength={30}
            autoComplete="off"
            placeholder="예: 디자인 팀"
            aria-describedby={`${uid}-name-error`}
          />
        </label>
        <p className="w3-metrics" data-w3-contact-name-metrics />
        <p
          className="w3-error"
          data-w3-contact-error="name"
          id={`${uid}-name-error`}
        />
        <label className="w3-field">
          이메일
          <input
            data-w3-contact-email
            type="email"
            maxLength={100}
            autoComplete="off"
            placeholder="예: team@example.com"
            aria-describedby={`${uid}-email-error`}
          />
        </label>
        <p className="w3-metrics" data-w3-contact-email-metrics />
        <p
          className="w3-error"
          data-w3-contact-error="email"
          id={`${uid}-email-error`}
        />
        <label className="w3-field">
          문의 내용
          <textarea
            data-w3-contact-body
            maxLength={200}
            rows={3}
            placeholder="예: 오류 복구 흐름 검토를 요청합니다."
            aria-describedby={`${uid}-body-error`}
          />
        </label>
        <p className="w3-metrics" data-w3-contact-body-metrics />
        <p
          className="w3-error"
          data-w3-contact-error="body"
          id={`${uid}-body-error`}
        />
        <label className="w3-check">
          <input
            type="checkbox"
            data-w3-contact-consent
            aria-describedby={`${uid}-consent-error`}
          />
          예제 문의 처리 동의
        </label>
        <p
          className="w3-error"
          data-w3-contact-error="consent"
          id={`${uid}-consent-error`}
        />
        <button type="submit" className="w3-primary" data-w3-contact-submit>
          예제 문의 보내기
        </button>
      </form>
      <section className="w3-success" data-w3-contact-success hidden>
        <h3>예제 문의를 접수했어요</h3>
        <p data-w3-contact-summary />
        <button type="button" data-w3-contact-edit>
          내용 수정
        </button>
        <button type="button" data-w3-contact-reset>
          새 문의
        </button>
      </section>
      <label className="w3-check w3-extra">
        <input type="checkbox" data-w3-contact-fail />
        전송 실패 모의
      </label>
    </W3Frame>
  );
}
export function W3NewsletterScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null),
    uid = useId();
  useW3(root, attachWave3Newsletter, preview, time, [
    "ready",
    "invalid",
    "pending",
    "subscribed",
  ]);
  return (
    <W3Frame
      root={root}
      id="newsletter-form"
      title="다음 UI 소식 받기"
      preview={preview}
      reduced={reduced}
    >
      <div className="w3-news-art" aria-hidden="true">
        <span>UI</span>
        <i />
        <i />
        <i />
      </div>
      <p>새 예제와 검토 소식을 이메일로 받아보는 등록 흐름입니다.</p>
      <form data-w3-news-form noValidate>
        <label className="w3-field">
          이메일
          <input
            type="email"
            data-w3-news-email
            maxLength={100}
            placeholder="예: team@example.com"
            aria-describedby={`${uid}-error`}
          />
        </label>
        <p className="w3-metrics" data-w3-news-metrics />
        <label className="w3-check">
          <input
            type="checkbox"
            data-w3-news-consent
            aria-describedby={`${uid}-error`}
          />
          예제 소식 수신 동의
        </label>
        <p className="w3-error" data-w3-news-error id={`${uid}-error`} />
        <button type="submit" className="w3-primary" data-w3-news-submit>
          예제 소식 받기
        </button>
      </form>
      <button type="button" data-w3-news-unsubscribe hidden>
        예제 등록 취소
      </button>
      <p className="w3-note" data-w3-news-count>
        이 체험의 등록 이메일 0개
      </p>
      <p className="w3-note w3-extra">
        실제 이메일은 수집·발송하지 않습니다. 같은 이메일을 다시 제출해 중복
        상태도 확인해 보세요.
      </p>
    </W3Frame>
  );
}
export function W3ChatScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null);
  useW3(root, attachWave3Chat, preview, time, [
    "conversation",
    "typing",
    "failed",
    "replied",
  ]);
  return (
    <W3Frame
      root={root}
      id="chat-thread"
      title="UI 가이드와 예제 대화"
      preview={preview}
      reduced={reduced}
    >
      <ol
        className="w3-chat-log"
        role="log"
        aria-label="예제 대화 기록"
        aria-live="off"
        data-w3-chat-log
        tabIndex={0}
      />
      <p className="w3-typing" data-w3-chat-typing hidden>
        <i />
        <i />
        <i />
        예제 답변 작성 중
      </p>
      <button type="button" data-w3-chat-new hidden>
        새 메시지 보기
      </button>
      <label className="w3-field">
        메시지
        <textarea
          data-w3-chat-input
          maxLength={200}
          rows={2}
          placeholder="예: 오류를 어떻게 안내하나요?"
        />
      </label>
      <p className="w3-metrics" data-w3-chat-metrics />
      <div className="w3-actions">
        <button type="button" className="w3-primary" data-w3-chat-send>
          전송
        </button>
        <label className="w3-check w3-extra">
          <input type="checkbox" data-w3-chat-fail />
          전송 실패 모의
        </label>
      </div>
      <p className="w3-note w3-extra">
        Enter 전송 · Shift+Enter 줄바꿈 · 응답은 실제 상담원이 아닌 로컬
        예제입니다.
      </p>
    </W3Frame>
  );
}
export function W3ConsentScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null);
  useW3(root, attachWave3Consent, preview, time, [
    "prompt",
    "settings",
    "accepted",
    "essential",
  ]);
  return (
    <W3Frame
      root={root}
      id="consent-banner"
      title="사이트의 쿠키 동의 배너"
      preview={preview}
      reduced={reduced}
    >
      <div className="w3-consent-page">
        <header className="w3-consent-site-header">
          <strong>DESIGN NOTES</strong>
          <span>디자인 읽을거리</span>
        </header>
        <article className="w3-consent-article">
          <span className="w3-eyebrow">INTERFACE JOURNAL</span>
          <h3>작은 차이가 만드는 편안한 화면</h3>
          <p>
            읽기 쉬운 제목, 충분한 여백, 명확한 버튼. 좋은 인터페이스는 작은
            선택에서 시작됩니다.
          </p>
          <div className="w3-consent-cover" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <h4>사용자가 다음 행동을 알 수 있도록</h4>
          <p>
            필요한 정보를 먼저 보여주고, 사용자가 선택한 흐름을 이어갈 수 있게
            해주세요.
          </p>
        </article>
        <footer className="w3-consent-site-footer">
          <small>© DESIGN NOTES</small>
          <button type="button" data-w3-consent-reopen aria-expanded="true">
            쿠키 설정
          </button>
        </footer>
        <section
          className="w3-consent-banner"
          data-w3-consent-banner
          aria-label="쿠키 사용 안내"
        >
          <h3 tabIndex={-1} data-w3-consent-heading>
            쿠키 사용을 선택해 주세요
          </h3>
          <p>
            사이트 이용에 필요한 쿠키 외에 이용 분석과 맞춤 광고 쿠키를 허용할지
            선택할 수 있어요. 거부해도 이 페이지를 계속 이용할 수 있습니다.
          </p>
          <button type="button" data-w3-consent-details aria-expanded="false">
            선택 항목 설정
          </button>
          <div data-w3-consent-options hidden>
            <p className="w3-note" data-w3-consent-summary />
            <label className="w3-check">
              <input type="checkbox" checked disabled readOnly />
              필수 · 사이트 기본 기능
            </label>
            <label className="w3-check">
              <input type="checkbox" data-w3-consent-analytics />
              선택 · 이용 분석
            </label>
            <label className="w3-check">
              <input type="checkbox" data-w3-consent-ads />
              선택 · 맞춤 광고
            </label>
            <button type="button" data-w3-consent-save>
              선택 저장
            </button>
          </div>
          <div className="w3-actions">
            <button type="button" data-w3-consent-reject>
              선택 모두 거부
            </button>
            <button type="button" data-w3-consent-all>
              선택 모두 허용
            </button>
          </div>
        </section>
      </div>
      <p className="w3-note w3-extra">
        동작을 설명하는 예제입니다. 실제 쿠키나 추적 도구는 사용하지 않습니다.
      </p>
    </W3Frame>
  );
}
export function W3BottomBarScene({
  preview = false,
  time = 0,
  reduced = false,
}: W3Props) {
  const root = useRef<HTMLDivElement>(null);
  useW3(root, attachWave3BottomBar, preview, time, [
    "ready",
    "configured",
    "pending",
    "added",
  ]);
  return (
    <W3Frame
      root={root}
      id="sticky-bottom-bar"
      title="스크롤해도 이어지는 담기"
      preview={preview}
      reduced={reduced}
    >
      <p className="w3-note">
        예제 장바구니 <strong data-w3-shop-cart>0</strong>개 · 실제 주문 없음
      </p>
      <div
        className="w3-shopping"
        tabIndex={0}
        aria-label="상품 설명 스크롤 영역"
      >
        <div className="w3-shop-body">
          <div className="w3-product-art" aria-hidden="true">
            <span>
              UI
              <br />
              NOTE
            </span>
          </div>
          <h3>디자인 노트</h3>
          <p>
            같은 옵션과 수량으로 합계를 확인하고, 설명을 읽은 위치에서 바로 담을
            수 있어요.
          </p>
          <div className="w3-actions">
            <label className="w3-field">
              옵션
              <DemoSelect data-w3-shop-option defaultValue="basic">
                <option value="basic">기본 · 12,000원</option>
                <option value="gift">선물 포장 · 15,000원</option>
              </DemoSelect>
            </label>
            <label className="w3-field">
              수량
              <input
                data-w3-shop-qty
                type="number"
                min={1}
                max={5}
                step={1}
                defaultValue="1"
              />
            </label>
          </div>
          <p>
            수량은 1~5개입니다. 아래로 스크롤해 상세 설명과 고정된 실행 영역을
            비교하세요.
          </p>
          <div className="w3-copy-lines" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p>미색 내지 · 120쪽 · 예제 상품입니다.</p>
        </div>
        <div className="w3-bottom-bar">
          <strong data-w3-shop-total>12,000원</strong>
          <button type="button" className="w3-primary" data-w3-shop-add>
            예제에 담기
          </button>
        </div>
      </div>
      <label className="w3-check w3-extra">
        <input type="checkbox" data-w3-shop-fail />
        담기 실패 모의
      </label>
    </W3Frame>
  );
}
