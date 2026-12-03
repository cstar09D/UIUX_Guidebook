/** @type {Array<["chat-widget"|"top-app-bar"|"countdown"|"video-player",string,string,string,string,string[],number]>} */
const specs = [
  [
    "chat-widget",
    "Chat Widget",
    "ChatWidget",
    "페이지 구석에서 열고 이어 쓰는 상담창",
    "https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/",
    ["closed", "open", "sending", "unread", "failed"],
    6000,
  ],
  [
    "top-app-bar",
    "Top App Bar",
    "TopAppBar",
    "현재 화면의 제목과 뒤로 가기·보조 행동",
    "https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/",
    ["list", "detail", "overflow", "long-title"],
    6000,
  ],
  [
    "countdown",
    "Countdown Timer",
    "Countdown",
    "실제 남은 시간과 일시 정지·만료",
    "https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/timer_role",
    ["idle", "running", "paused", "expired"],
    12000,
  ],
  [
    "video-player",
    "Video Player",
    "VideoPlayer",
    "실제 영상 재생·탐색·자막과 오류 복구",
    "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/video",
    ["poster", "playing", "paused", "ended", "media-error"],
    6000,
  ],
];
export const wave4Registry = specs.map(
  ([id, name, key, description, source, , duration]) => ({
    id,
    name,
    component: `W4${key}Scene`,
    file: "src/demos/wave4.tsx",
    description,
    source,
    duration,
    poster: 1800,
    steps: ["기본 화면", "사용자 조작", "상태 변화", "복구와 다시 보기"],
  }),
);
export const wave4States = Object.fromEntries(
  specs.map(([id, , , , , states]) => [id, states]),
);
