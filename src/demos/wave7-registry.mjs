/** @type {Array<["kinetic-typography"|"text-scramble"|"word-rotate"|"text-reveal"|"shimmer",string,string,string,string,number,number,string[]]>} */
const specs = [
  [
    "kinetic-typography",
    "Kinetic Typography",
    "KineticTypography",
    "완성된 단어가 위치·회전·크기로 들어오는 제목",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/transform",
    6000,
    1100,
    ["ready", "playing", "settled", "paused"],
  ],
  [
    "text-scramble",
    "Text Scramble / Decode",
    "TextScramble",
    "같은 임시 문자 순서에서 원문으로 해독되는 제목",
    "https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame",
    5000,
    900,
    ["scrambling", "resolved", "paused", "ready"],
  ],
  [
    "word-rotate",
    "Word Rotate",
    "WordRotate",
    "고정 문장 안의 단어 하나만 교체하는 효과",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/overflow",
    6000,
    3500,
    ["record", "organize", "share", "paused"],
  ],
  [
    "text-reveal",
    "Text Reveal / Mask Reveal",
    "TextReveal",
    "원문은 유지하고 줄별 마스크를 여는 제목",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/overflow",
    5000,
    450,
    ["masked", "revealing", "revealed", "paused"],
  ],
  [
    "shimmer",
    "Shiny Text / Shimmer",
    "Shimmer",
    "읽을 수 있는 문구 위로 한 번 지나가는 빛",
    "https://developer.mozilla.org/en-US/docs/Web/CSS/background-clip",
    5000,
    1800,
    ["rest", "sweeping", "paused", "repeating"],
  ],
];
export const wave7Registry = specs.map(
  ([id, name, key, description, source, duration, poster]) => ({
    id,
    name,
    component: `W7${key}Scene`,
    file: "src/demos/wave7.tsx",
    description,
    source,
    duration,
    poster,
    steps: ["원문과 배치", "텍스트 모션", "정지·다시 재생", "모션 축소 비교"],
  }),
);
export const wave7States = Object.fromEntries(
  specs.map(([id, , , , , , , states]) => [id, states]),
);
