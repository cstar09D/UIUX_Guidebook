/** @type {Array<["fade-transition"|"typewriter"|"count-up"|"lazy-loading"|"smooth-scroll",string,string,string,string,number,number,string[]]>} */
const specs = [
  [
    "fade-transition",
    "Fade In / Out",
    "Fade",
    "같은 자리에서 나타나고 사라지는 카드",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/opacity",
    4000,
    1000,
    ["visible", "fading-out", "hidden", "fading-in"],
  ],
  [
    "typewriter",
    "Typewriter Effect",
    "Typewriter",
    "문장을 글자 묶음 단위로 표시하는 효과",
    "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Segmenter",
    6000,
    2200,
    ["typing", "complete", "deleting", "idle"],
  ],
  [
    "count-up",
    "Count-up / Number Ticker",
    "CountUp",
    "고정 목표까지 증가하는 수치와 일시 정지",
    "https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame",
    5000,
    1800,
    ["idle", "counting", "paused", "complete"],
  ],
  [
    "lazy-loading",
    "Lazy Loading",
    "LazyLoading",
    "보이는 이미지부터 실제로 로드하는 목록",
    "https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API",
    8000,
    4500,
    ["before-entry", "loading", "loaded", "failed"],
  ],
  [
    "smooth-scroll",
    "Smooth Scroll",
    "SmoothScroll",
    "문서 내부에서 섹션으로 부드럽게 이동",
    "https://developer.mozilla.org/en-US/docs/Web/API/Element/scrollTo",
    8000,
    4200,
    ["top", "moving", "section-2", "section-3"],
  ],
];
export const wave6Registry = specs.map(
  ([id, name, key, description, source, duration, poster]) => ({
    id,
    name,
    component: `W6${key}Scene`,
    file: "src/demos/wave6.tsx",
    description,
    source,
    duration,
    poster,
    steps: ["기본 화면", "실제 조작", "효과 비교", "정지와 복구"],
  }),
);
export const wave6States = Object.fromEntries(
  specs.map(([id, , , , , , , states]) => [id, states]),
);
