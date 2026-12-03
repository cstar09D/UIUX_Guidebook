import type { ReactNode } from "react";

type LandingProps = {
  preview?: boolean;
  time?: number;
  reduced?: boolean;
  paused?: boolean;
};
function LandingFrame({
  id,
  children,
  preview = false,
}: LandingProps & { id: string; children: ReactNode }) {
  return (
    <div
      className={`scene landing-scene ${preview ? "is-preview" : ""}`}
      data-expansion={id}
    >
      <section className="landing-page">{children}</section>
    </div>
  );
}
export function TestimonialScene({ preview = false }: LandingProps) {
  const reviews = [
    {
      quote:
        "회의에서 결정한 내용과 다음 할 일을 함께 볼 수 있어 팀의 방향을 맞추기 편해졌어요.",
      name: "김서연",
      role: "프로덕트 디자이너 · FORMA",
      initial: "서",
    },
    {
      quote: "자료를 찾는 시간이 줄었어요. 프로젝트의 흐름이 한눈에 보여요.",
      name: "이도윤",
      role: "프로젝트 매니저 · LUMEN",
      initial: "도",
    },
    {
      quote:
        "새로 합류한 팀원도 지난 결정의 이유를 읽고 바로 다음 작업에 참여할 수 있었어요.",
      name: "박지우",
      role: "프런트엔드 개발자 · ORBIT",
      initial: "지",
    },
  ];
  return (
    <LandingFrame id="testimonial" preview={preview}>
      <header className="landing-heading">
        <span>TEAM STORIES</span>
        <h2>함께 일하는 팀의 이야기</h2>
        <p>작은 기록이 팀의 다음 행동으로 이어집니다.</p>
      </header>
      <div className="landing-testimonials">
        {reviews.map((review) => (
          <figure key={review.name}>
            <blockquote>
              <p>“{review.quote}”</p>
            </blockquote>
            <figcaption>
              <span className="landing-avatar" aria-hidden="true">
                {review.initial}
              </span>
              <div>
                <strong>{review.name}</strong>
                <span>{review.role}</span>
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="landing-disclaimer">
        구조 설명을 위한 예시 후기입니다. 인물과 조직은 가상입니다.
      </p>
    </LandingFrame>
  );
}
function LandingLogo({ index }: { index: number }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      {index % 3 === 0 ? (
        <>
          <path d="M4 25 16 4l12 21H4Z" fill="currentColor" />
          <path d="m11 25 5-9 5 9" fill="white" />
        </>
      ) : index % 3 === 1 ? (
        <>
          <circle
            cx="16"
            cy="16"
            r="12"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
          />
          <circle cx="16" cy="16" r="3" fill="currentColor" />
        </>
      ) : (
        <>
          <rect x="3" y="3" width="12" height="26" rx="6" fill="currentColor" />
          <rect
            x="17"
            y="3"
            width="12"
            height="26"
            rx="6"
            fill="currentColor"
            opacity=".55"
          />
        </>
      )}
    </svg>
  );
}
export function LogoCloudScene({ preview = false }: LandingProps) {
  const names = ["FORMA", "LUMEN", "OAK", "orbit", "ALTO", "NOVA"];
  return (
    <LandingFrame id="logo-cloud" preview={preview}>
      <header className="landing-heading">
        <span>BETTER TOGETHER</span>
        <h2>다양한 팀과 함께 만드는 변화</h2>
        <p>서로 다른 팀의 일을 하나의 흐름으로 연결합니다.</p>
      </header>
      <ul className="landing-logos" aria-label="가상 조직 로고 예시">
        {names.map((name, i) => (
          <li key={name}>
            <LandingLogo index={i} />
            <span>{name}</span>
          </li>
        ))}
      </ul>
      <p className="landing-disclaimer">
        로고 배치를 설명하는 자작 예시입니다. 실제 고객·제휴 관계를 의미하지
        않습니다.
      </p>
    </LandingFrame>
  );
}
export function StatsSectionScene({ preview = false }: LandingProps) {
  const stats = [
    {
      label: "월간 활성 사용자",
      value: "12,400",
      unit: "명",
      note: "한 달 동안 서비스를 이용한 사용자",
    },
    {
      label: "응답 만족도",
      value: "96",
      unit: "%",
      note: "설문 응답 중 긍정적으로 평가한 비율",
    },
    {
      label: "평균 처리 시간",
      value: "2.4",
      unit: "분",
      note: "요청 접수부터 완료까지 걸린 평균 시간",
    },
  ];
  return (
    <LandingFrame id="stats-section" preview={preview}>
      <header className="landing-heading">
        <span>OUR IMPACT</span>
        <h2>변화를 보여주는 세 가지 숫자</h2>
        <p>수치와 함께 단위, 의미, 기준 시점을 전합니다.</p>
      </header>
      <dl className="landing-stats">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt>{stat.label}</dt>
            <dd>
              <strong>{stat.value}</strong>
              <span className="landing-unit">{stat.unit}</span>
              <p>{stat.note}</p>
            </dd>
          </div>
        ))}
      </dl>
      <p className="landing-disclaimer">
        가상 서비스의 예시 데이터 · 기준 2026년 11월 · 실제 서비스 성과가
        아닙니다.
      </p>
    </LandingFrame>
  );
}
