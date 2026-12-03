/** @type {Array<["blur-fade"|"gooey"|"meteors"|"border-beam"|"animated-beam"|"orbiting-elements"|"card-flip",string,string,string,number,number,string[]]>} */
const specs = [
  [
    "blur-fade",
    "Blur Fade / Blur-in",
    "BlurFade",
    "흐림과 투명도가 줄어들며 선명해지는 카드",
    5000,
    450,
    ["blurred", "entering", "clear", "paused"],
  ],
  [
    "gooey",
    "Gooey / Metaball",
    "Gooey",
    "두 원이 액체처럼 연결되고 분리되는 효과",
    6000,
    2400,
    ["separated", "merging", "joined", "separating", "paused"],
  ],
  [
    "meteors",
    "Meteors / Shooting Stars",
    "Meteors",
    "고정된 콘텐츠 뒤로 지나가는 별똥별",
    6000,
    2100,
    ["running", "paused", "sparse"],
  ],
  [
    "border-beam",
    "Border Beam",
    "BorderBeam",
    "카드 경계를 따라 흐르는 빛",
    6000,
    1800,
    ["running", "paused", "static"],
  ],
  [
    "animated-beam",
    "Animated Beam",
    "AnimatedBeam",
    "노드의 연결선을 따라 전해지는 빛",
    6000,
    2400,
    ["idle", "flowing", "arrived", "paused"],
  ],
  ["orbiting-elements", "Orbiting Circles", "Orbit", "두 궤도를 따라 움직이는 기능 아이콘", 8000, 1200, ["orbiting", "paused", "static"]],
  ["card-flip", "Card Flip", "Flip", "카드를 뒤집어 같은 항목의 상세 정보 확인", 6000, 800, ["front", "flipping", "back"]],
];
export const wave8Registry = specs.map(
  ([id, name, key, description, duration, poster]) => ({
    id,
    name,
    component: `W8${key}Scene`,
    file: "src/demos/wave8.tsx",
    description,
    source:
      id === "gooey"
        ? "https://developer.mozilla.org/en-US/docs/Web/SVG/Element/feColorMatrix"
        : "https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame",
    duration,
    poster,
    steps: ["화면과 경계", "효과 재생", "정지·직접 조작", "모션 축소 비교"],
  }),
);
export const wave8States = Object.fromEntries(
  specs.map(([id, , , , , , states]) => [id, states]),
);
