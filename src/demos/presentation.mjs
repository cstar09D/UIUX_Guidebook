/** Layout/content examples show their structure without invented task states. */
export const referenceDemos = {
  testimonial: "후기·작성자·소속이 함께 구성되는 방식을 살펴보세요.",
  "logo-cloud":
    "크기가 다른 로고를 같은 시각적 높이와 간격으로 정렬한 구조를 살펴보세요.",
  "stats-section": "수치·단위·설명·기준 시점을 함께 읽어 보세요.",
  "hero-section":
    "헤더 아래의 큰 비주얼·대표 문구·행동 영역과 이어지는 본문을 살펴보세요.",
  "bento-grid":
    "카드의 크기 차이가 정보의 중요도와 읽는 순서를 어떻게 표현하는지 살펴보세요.",
  "feature-section":
    "기능 설명과 실제 화면·근거가 한 묶음으로 배치되는 구조를 살펴보세요.",
  "cta-section": "다음 행동을 제안하는 제목·설명·버튼의 위계를 살펴보세요.",
  footer: "페이지 끝에서 보조 탐색·정책·연락처를 정리하는 구조를 살펴보세요.",
};
/** @param {string} id */
export function isReferenceDemo(id) {
  return Object.hasOwn(referenceDemos, id);
}

/** App chrome anchored to the selected device viewport, independent of content height. */
export const appViewportDemos = [
  "bottom-sheet",
  "navigation-drawer",
  "bottom-navigation",
];
export function isAppViewportDemo(id) {
  return appViewportDemos.includes(id);
}
