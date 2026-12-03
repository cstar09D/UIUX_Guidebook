# 3단계 오류·첫 실행·입력 4개 구현·검수 — 2026-11-30

오류 페이지, 온보딩, 리치 텍스트 편집기, 소셜 로그인 버튼을 기존 목록·상세·검색·가이드·직무별 안내·React/HTML 코드·관리자 미리보기에 연결했다. 등록 148개/공개 137개/새 초안 11개이며 새 4개는 Turso 초안으로 등록했다. push·운영 배포·공개 게시 실행은 하지 않았다.

## 구현

| UI | 구현한 실제 동작과 표시 |
| --- | --- |
| Error Page | 404·403·500에 맞는 원인과 행동을 제공한다. 404/403은 예제 홈으로 이동하고 500은 요청 대기 후 내부 노트 홈으로 복구한다. 바깥 상세·URL을 이동시키지 않는다. |
| Onboarding | 기록·공유·실행 소개 3단계의 자작 그림/문구, 이전/다음/건너뛰기/시작하기, 완료와 건너뛰기 결과 구분, 다시 보기. PC 두 열/모바일 한 열이며 단계 변경 시 제목으로 초점을 옮긴다. |
| Rich Text Editor | 실제 contentEditable 본문에서 선택한 문장의 굵게·기울임·목록·http/https 링크, 자체 undo/redo, 문단 추가, 빈 목록에서 빠져나오기, 한글 조합 이벤트, 일반 텍스트 붙여넣기, HTML 출력 보기. 제한된 문서 모델을 사용하고 execCommand/임의 HTML 실행에 의존하지 않는다. |
| Social Login | 공식 배포 Google 버튼 원본 이미지와 로컬 응답 예제. 대기/성공/사용자 취소/실패/재시도/다시 체험. 중복 요청 방지와 요청 취소 후 타이머 정리. 실제 OAuth·계정 선택·토큰·세션은 변경하지 않는다. |

Google 버튼은 공식 사전 승인 배포 zip의 PNG @4x를 180×40 비율로 표시했다. 임의 로고를 만들지 않았고 [자산 출처](../public/demo-assets/google-signin-README.md)와 [공식 가이드](https://developers.google.com/identity/branding-guidelines)를 기록했다. 이번 예제 제공자는 Google 한 개다.

모든 새 UI는 목록·직접 체험·관찰·HTML이 같은 Scene/런타임/데이터를 사용한다. 새로운 UI를 위해 관리/게시 구조를 별도로 만들지 않았다. 기존 원고·게시본·사용자 초안·분류를 보존하는 대상 제한 등록/게시 도구와 검토 다이제스트를 연결했다.

## 검수 중 보완

- 모바일 편집기의 실행 취소/다시 실행을 한 그룹으로 묶어 서로 다른 줄에 떨어지지 않게 했다.
- 전체 선택 후 Enter와 여러 문단을 가로지르는 선택을 문서 모델에서 처리한다. 선택된 문단을 삭제한 후 사라진 DOM 노드를 다시 참조하지 않는다. 빈 목록 항목의 Enter는 일반 문단으로 돌아온다.
- 서식 툴바의 pointer/키보드 조작과 링크 입력에서 본문 선택 영역을 보존한다. 한글 조합 중에는 렌더링과 서식 명령을 미루고 조합 결과를 한 편집 이력으로 기록한다.
- 스크립트/data/자격 증명 포함 URL을 링크로 허용하지 않는다. 붙여넣기는 일반 텍스트로 처리하고 출력은 태그/속성 문자를 이스케이프한다. 이모지 글자 수는 코드 포인트로 센다.
- 온보딩 그림은 단계에 맞는 하나만 표시하고 완료/건너뛰기 뒤에는 불필요한 진행 버튼을 숨긴다.
- 로그인 결과 설정은 요청 중 비활성화하고 연결 완료 뒤에는 숨긴다. 취소된 요청이 늦은 성공으로 바뀌지 않는다.
- 모바일 관찰 화면과 직접 체험의 카드 폭을 동일하게 맞췄다. PC는 바깥 브라우저 폭이 줄어도 iframe 1024px을 유지한다.
- 사용자가 지적한 중간 사각형 배경을 예제 루트·iframe body·iframe 요소·바깥 표시 박스에서 제거했다. 흰 카드/실제 입력 영역과 배경 표현이 목적 자체인 효과는 유지한다. [배경 검수](flat-background-review.md).

## 확인 결과

| 경계 | 결과와 범위 |
| --- | --- |
| 기본 동작 | 4개 × React/HTML × PC1024/모바일360 = 16건. 오류별 복구·온보딩 순서/결과·서식/링크/편집 이력·인증 예제 취소/실패/성공 확인 |
| 상태별 배치 | 20개 등록 상태 × 두 형식 × 두 기기 = 80건. 카드 높이 유지, 가로 넘침, 버튼 경계, 설명/상태 줄간격, 그림 중첩 없음 |
| 편집기 추가 | 네 형식/기기 조합의 최신 서식·붙여넣기·조합 이벤트 흐름 재검사, 네 조합의 Cmd 단축키·전체 선택 Enter·문단 캐럿·목록 탈출·이모지·툴바 정렬 확인 |
| 실제 앱/API | 공개 137/관리 148. 새 4개는 초안. PC 배율 1과 원본 폭 유지, 좁은 브라우저에서 같은 PC UI, 모바일/관찰 카드 폭 동일 확인 |
| 실제 목록 | 신규 4개의 자동 재생, 중앙 정렬, 카드 안 배치, 상세 닫기 후 재생 재개 확인 |
| 코드/등록 | 타입 검사·148개 데모 생성·운영 빌드 통과. 전체 테스트 133개: 기존 내용 보존·등록 중복 방지·게시 대상 제한·검토 다이제스트·편집 모델 회귀 포함 |

브라우저 검사는 로컬 Chrome에서 수행했다. 조합 입력은 composition 이벤트 흐름으로 확인했으며 실제 모바일 Safari/물리 한글 IME와 서버 인증 통합을 검사했다고 주장하지 않는다. 새 4개에 대한 검수 범위를 전체 148개 UI의 모든 동작 전수 검사와 구분한다.

## 기록

[동작 16건](qa/wave5-components-2026-11-30/flow-results.json) · [상태 배치 80건](qa/wave5-components-2026-11-30/layout-results.json) · [편집기 추가 입력](qa/wave5-components-2026-11-30/editor-keyboard-results.json) · [최종 편집 흐름](qa/wave5-components-2026-11-30/editor-final-results.json)

[앱/API](qa/wave5-components-2026-11-30/app-results.json) · [목록 재생](qa/wave5-components-2026-11-30/catalog-results.json) · [등록](qa/wave5-components-2026-11-30/registration.json) · [게시 전 검토](qa/wave5-components-2026-11-30/publication-review.json)

[오류 PC](qa/wave5-components-2026-11-30/error-page-pc.png) / [모바일](qa/wave5-components-2026-11-30/error-page-mobile.png) · [온보딩 PC](qa/wave5-components-2026-11-30/onboarding-pc.png) / [모바일](qa/wave5-components-2026-11-30/onboarding-mobile.png)

[편집기 PC](qa/wave5-components-2026-11-30/rich-text-editor-pc.png) / [모바일](qa/wave5-components-2026-11-30/rich-text-editor-mobile.png) · [로그인 PC](qa/wave5-components-2026-11-30/social-login-pc.png) / [모바일](qa/wave5-components-2026-11-30/social-login-mobile.png)

운영 코드 배포 후 `scripts/publish-wave5-drafts.mjs`로 최신 검토를 다시 생성하고 해당 4개만 게시한다. 이전 7개 초안은 해당 묶음의 게시 도구로 분리해 보존했다.
