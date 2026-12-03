/** Static landing sections; no invented live task or animation states. */
/** @type {Array<{id:"testimonial"|"logo-cloud"|"stats-section",name:string,component:string,description:string}>} */
const definitions = [
  {
    id: "testimonial",
    name: "Testimonial",
    component: "TestimonialScene",
    description: "후기와 작성자로 경험의 근거를 보여주는 영역",
  },
  {
    id: "logo-cloud",
    name: "Logo Cloud",
    component: "LogoCloudScene",
    description: "여러 조직 로고를 균형 있게 정렬하는 영역",
  },
  {
    id: "stats-section",
    name: "Stats Section",
    component: "StatsSectionScene",
    description: "수치·단위·설명·기준 시점을 묶어 보여주는 영역",
  },
];
export const landingRegistry = definitions.map((item) => ({
  ...item,
  file: "src/demos/landing.tsx",
  duration: 4000,
  poster: 1800,
  steps: ["기본 구성", "정보의 위계", "모바일 배치", "근거와 출처"],
  source: "https://www.w3.org/WAI/tutorials/page-structure/content/",
}));
