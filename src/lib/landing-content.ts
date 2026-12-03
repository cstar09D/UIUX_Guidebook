import blueprints from "./landing-blueprints.json";
import { landingRegistry } from "../demos/landing-registry.mjs";
import type { Term, DemoId } from "./catalog";
import type { DetailedGuide, RoleGuide } from "./guide-content";
const point = (title: string, body: string) => ({ title, body });
export const landingSeeds: Term[] = blueprints.map((d, index) => {
  const entry = landingRegistry.find((row) => row.id === d.id);
  if (!entry) throw Error(`랜딩 예시 등록 누락: ${d.id}`);
  return {
    id: d.id,
    demoId: d.id as DemoId,
    english: entry.name,
    pronunciation: d.pronunciation,
    korean: d.korean,
    summary: d.summary,
    category: "페이지 구성과 랜딩",
    aliases: d.aliases,
    keywords: d.keywords,
    hidden: false,
    order: 137 + index,
    revision: 1,
  };
});
export const landingGuides = Object.fromEntries(
  blueprints.map((d) => {
    const role = (
      goal: string,
      tasks: ReturnType<typeof point>[],
      handoff: string,
      checks: string[],
    ): RoleGuide => ({ goal, tasks, handoff, checks });
    const guide: DetailedGuide = {
      introduction: d.summary,
      uses: [
        point("이럴 때 사용해요", d.use),
        point("예시의 정보 구성", d.structure),
      ],
      flow: [
        point("화면에서 확인할 구성", d.structure),
        point("PC와 모바일 배치", d.responsive),
        point("근거와 출처 확인", d.evidence),
      ],
      pitfalls: [
        point("정보와 데이터 기준", d.model),
        point("표시와 읽는 순서", d.visual),
      ],
      alternatives: d.alternatives.map(([id, title, body]) => ({
        title,
        body,
        targetDemoId: id as DemoId,
      })),
      practice: d.practice,
      examples: d.examples.map(([id, label, explanation]) => ({
        id,
        label,
        title: label,
        condition: `${d.korean}에서 ${label}의 구성과 정보를 살펴볼 때`,
        explanation,
        screen: { title: label, body: explanation },
      })),
      roles: {
        기획: role(
          `${d.korean}의 목적과 공개할 근거를 정합니다.`,
          [
            point("사용 목적과 대안", d.use),
            point("정보 범위와 출처", d.evidence),
            point("작성할 데이터", d.model),
          ],
          `실제 사용할 문구·출처·데이터와 확인 범위를 전달합니다. ${d.structure}`,
          [d.evidence, d.use],
        ),
        디자인: role(
          `${d.korean}의 정보 위계와 기기별 배치를 설계합니다.`,
          [
            point("정보 위계와 정렬", d.visual),
            point("좁은 화면의 읽는 순서", d.responsive),
            point("내용과 근거 표시", d.evidence),
          ],
          `같은 콘텐츠를 사용한 PC·모바일 시안과 긴 문구 사례를 전달합니다. ${d.visual}`,
          [d.visual, d.responsive],
        ),
        프론트엔드: role(
          `${d.korean}을 의미 있는 정적 마크업으로 구현합니다.`,
          [
            point("시맨틱 구조", d.structure),
            point("반응형과 긴 콘텐츠", d.responsive),
            point(
              "코드와 미리보기 일치",
              `${d.model} 불필요한 타이머·클릭·가짜 처리 상태를 추가하지 않습니다.`,
            ),
          ],
          "목록과 상세가 공유하는 Scene, React·HTML·CSS 예제와 기기별 검증 결과를 전달합니다.",
          [d.structure, d.responsive],
        ),
        개발: role(
          `${d.korean}의 데이터·출처·콘텐츠 관리 기준을 유지합니다.`,
          [
            point("콘텐츠 모델", d.model),
            point("검증과 사용 조건", d.evidence),
            point(
              "배포와 관리",
              `${d.structure} 정적 예시이므로 불필요한 저장·인증·요청 API를 만들지 않습니다.`,
            ),
          ],
          `관리 원고와 게시본의 데이터·출처·정렬을 보존합니다. ${d.model}`,
          [d.model, d.evidence],
        ),
      },
    };
    return [d.id, guide];
  }),
) as Record<DemoId, DetailedGuide>;
