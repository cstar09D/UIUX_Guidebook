import { isReferenceDemo } from "../demos/presentation.mjs";
import blueprints from "./wave8-blueprints.json";
import { wave8Registry, wave8States } from "../demos/wave8-registry.mjs";
import type { Term, DemoId } from "./catalog";
import type { DetailedGuide, RoleGuide } from "./guide-content";
export const wave8Definitions = blueprints.map((item) => {
  const registered = wave8Registry.find((row) => row.id === item.id);
  if (!registered)
    throw new Error(`진입·빛·배경 묶음 시뮬레이션 등록 누락: ${item.id}`);
  return {
    ...item,
    english: registered.name,
    source: registered.source,
    component: registered.component,
  };
});
const point = (title: string, body: string) => ({ title, body });
export const wave8Seeds: Term[] = wave8Definitions.map((d, index) => ({
  id: d.id,
  demoId: d.id as DemoId,
  english: d.english,
  pronunciation: d.pronunciation,
  korean: d.korean,
  summary: d.summary,
  category: d.category,
  aliases: d.aliases,
  keywords: d.keywords,
  hidden: false,
  order: 158 + index,
  revision: 1,
}));
export const wave8Guides = Object.fromEntries(
  wave8Definitions.map((d) => {
    const reference = isReferenceDemo(d.id);
    const stateKeys = wave8States[d.id];
    if (
      d.states.length !== stateKeys.length ||
      stateKeys.some((key) => !d.states.some((row) => row[0] === key))
    )
      throw new Error(`진입·빛·배경 묶음 상태 원고 불일치: ${d.id}`);
    const stateNames = d.states.map((row) => row[1]).join(" · ");
    const role = (
      goal: string,
      tasks: ReturnType<typeof point>[],
      handoff: string,
      checks: string[],
    ): RoleGuide => ({ goal, tasks, handoff, checks });
    const guide: DetailedGuide = {
      introduction: d.summary,
      uses: [
        point("실무에서 추천하는 상황", d.use),
        point("사용 조건과 범위", d.rules),
      ],
      flow: [
        point(
          reference ? "화면에서 확인할 구성" : "직접 해 볼 동작",
          d.interaction,
        ),
        point("기기와 입력 방식", d.responsive),
        point(
          reference ? "연결 화면과의 역할 구분" : "결과와 복구",
          d.recovery,
        ),
      ],
      pitfalls: [
        point("동작과 데이터의 기준", d.model),
        point("놓치기 쉬운 표시·복구", d.recovery),
      ],
      alternatives: d.alternatives.map(([id, title, body]) => ({
        title,
        body,
        // Stats Section is a separate unpublished draft; keep its explanation without a broken public link.
        targetDemoId: id === "stats-section" ? undefined : (id as DemoId),
      })),
      practice: d.practice,
      examples: d.states.map(([id, label, explanation]) => ({
        id,
        label,
        title: label,
        condition: reference
          ? `${d.korean}에서 ${label}의 구성을 확인할 때`
          : `${d.korean}에서 ${label}를 비교하거나 해당 상황이 발생했을 때`,
        explanation,
        screen: { title: label, body: explanation },
      })),
      roles: {
        기획: role(
          `${d.english}의 사용 목적, 상태별 다음 행동과 보존할 값을 명시합니다.`,
          [
            point("사용 조건과 업무 규칙", d.use + " " + d.rules),
            point(
              "상태와 예외 정책",
              `${stateNames}를 분리해 각 상태의 진입·종료 조건을 기록하세요. ${d.recovery}`,
            ),
            point("구현에 전달할 값", d.model),
          ],
          `${d.english}의 상태표·화면 흐름과 선택 이유를 전달합니다. ${d.rules}`,
          ["사용 상황과 대안 UI의 선택 기준이 설명되는가", d.recovery],
        ),
        디자인: role(
          `${d.english}의 시각적 위계와 상태·기기별 표시를 일관되게 설계합니다.`,
          [
            point("시각 위계와 기준선", d.visual),
            point("화면 폭과 조작 범위", d.responsive),
            point(
              "상태와 피드백 설계",
              `${stateNames}의 화면을 같은 데이터로 비교하세요. ${d.recovery}`,
            ),
          ],
          `기본 화면만이 아니라 ${stateNames}의 변형과 기기 대체안을 함께 전달합니다. ${d.visual}`,
          [d.visual, d.responsive],
        ),
        프론트엔드: role(
          `${d.english}의 실제 조작, 시맨틱 구조와 cleanup을 함께 구현합니다.`,
          [
            point(
              reference ? "시맨틱 구조와 읽는 순서" : "입력·키보드·초점",
              d.interaction,
            ),
            point(
              "값과 상태 동기화",
              d.model +
                (reference
                  ? " section·제목·본문·시각 자료의 구조를 의미에 맞게 작성하고 표현만으로 버튼이나 링크의 동작을 오해하지 않게 하세요."
                  : " 저장된 안내 문구를 실행 코드로 평가하지 않고 등록된 상태 키만 실제 시뮬레이션에 전달합니다."),
            ),
            point(
              "반응형과 생명주기",
              d.responsive +
                (reference
                  ? " 불필요한 타이머나 가상의 처리 상태 없이 CSS로 화면 크기에 맞춰 재배치하세요."
                  : " 영역을 닫거나 초기화하면 이벤트·타이머·관찰자와 진행 중 효과를 정리해 이전 응답이 다시 화면을 바꾸지 못하게 하세요."),
            ),
          ],
          `${d.english}의 HTML·CSS·JavaScript 부분 코드와 React·TypeScript 예제를 제공합니다. ${d.interaction}`,
          [
            d.interaction,
            "목록·실제 체험·두 코드 형식에서 같은 값과 동작이 유지되는가",
          ],
        ),
        개발: role(
          `${d.english}의 데이터 기준과 실제 서비스 연동 경계를 명확히 관리합니다.`,
          [
            point("식별자와 값 모델", d.model),
            point(
              "확정 시점과 처리 정책",
              d.rules +
                " 예제의 메모리 동작과 실제 서비스의 저장·요청 경계를 분리해 정의합니다.",
            ),
            point("실패·취소·복구", d.recovery),
          ],
          `데이터 스키마와 상태별 입력·출력·보존 기준을 프론트엔드에 전달합니다. ${d.model}`,
          [d.model, d.recovery],
        ),
      },
    };
    return [d.id, guide];
  }),
) as Record<DemoId, DetailedGuide>;
