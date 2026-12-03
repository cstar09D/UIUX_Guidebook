/** @type {Array<["error-page"|"onboarding"|"rich-text-editor"|"social-login",string,string,string,string,string[]]>} */
const specs = [
  [
    "error-page",
    "404 / Error Page",
    "ErrorPage",
    "원인에 맞는 404·403·500 안내와 복구",
    "https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status",
    ["not-found", "forbidden", "server-error", "retrying", "recovered"],
  ],
  [
    "onboarding",
    "Onboarding Screens",
    "Onboarding",
    "첫 실행의 단계 소개·건너뛰기·완료",
    "https://www.w3.org/WAI/tutorials/forms/multi-page/",
    ["step-1", "step-2", "step-3", "completed", "skipped"],
  ],
  [
    "rich-text-editor",
    "Rich Text Editor",
    "RichTextEditor",
    "선택한 문장의 서식·목록·안전한 링크·실행 취소",
    "https://developer.mozilla.org/en-US/docs/Web/API/Selection",
    ["editing", "selection", "list", "linked", "empty"],
  ],
  [
    "social-login",
    "Social Login Button",
    "SocialLogin",
    "제공자 로그인 버튼과 성공·취소·실패 흐름",
    "https://developers.google.com/identity/branding-guidelines",
    ["idle", "authorizing", "connected", "cancelled", "failed"],
  ],
];
export const wave5Registry = specs.map(
  ([id, name, key, description, source]) => ({
    id,
    name,
    component: `W5${key}Scene`,
    file: "src/demos/wave5.tsx",
    description,
    source,
    duration: 8000,
    poster: 2200,
    steps: ["기본 화면", "사용자 조작", "결과 확인", "복구와 다시 보기"],
  }),
);
export const wave5States = Object.fromEntries(
  specs.map(([id, , , , , states]) => [id, states]),
);
