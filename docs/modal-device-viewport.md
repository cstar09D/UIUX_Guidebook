# 상세 모달의 기기별 화면 기준

PC 예제는 브라우저와 관계없이 1024×720, 모바일 예제는 360×760의 내부 화면을 사용한다. PC/모바일 버튼으로만 기준 화면이 바뀐다. 공간이 부족할 때는 전체 화면을 같은 비율로 축소하므로 PC 예제가 좁은 열 때문에 모바일 배치로 바뀌지 않는다.

브라우저 폭 1600px 이상에서는 체험과 설명을 좌우로 배치한다. 그보다 좁으면 체험 다음에 설명을 배치한다. 체험 영역을 모달의 남은 높이에 강제로 맞추던 처리를 제거했다. 모달 제목과 닫기는 그대로 상단에 남는다.

React, HTML, 사용자 등록 HTML 시뮬레이션과 자동 시연에 같은 기기 기준을 적용한다. 자동 시연은 iframe으로 분리하여 브라우저의 미디어 쿼리가 직접 적용되지 않게 했다. 브라우저 크기를 바꿔도 iframe을 다시 만들지 않아 입력값과 선택 상태가 유지된다.

## 검증

- 브라우저 폭 1920·1440·1024·768·390px에서 PC iframe 폭 1024px 유지. 1920px에서는 좌우, 나머지는 상하 배치. 가로 넘침 없음.
- Split View의 입력 문구와 75% 분할 상태가 브라우저 크기 변경 후 유지됨.
- 모바일 선택 시 iframe 폭 360px, PC 복귀 시 1024px.
- Hero Section은 React·HTML 모두 PC 모드에서 헤더 내비게이션을 유지하고 모바일 선택 시에만 모바일 구성을 표시.
- 자동 시연에서 분할 비율 50→65→75%로 변화 확인.
- TypeScript 검사, 프로덕션 빌드, 기존 테스트 109개 통과.

콘텐츠 및 Turso 데이터 변경은 없다.

## 체험 표시 크기와 섹션 바로가기 보완

PC 캔버스 내부 기준(1024×720)은 그대로 유지하되 최대 표시 배율을 70%로 낮췄다. 표시 크기는 약 717×504px이며 더 좁은 화면에서만 추가 축소한다. 모바일은 읽기 편하도록 기존 최대 배율을 유지한다.

상하 배치에서는 제목 아래 고정 영역에 UI 시뮬레이션·사용 가이드·직무별 안내·코드 이동 버튼을 표시한다. 버튼은 관련 탭을 열고 모달 본문만 스크롤한다. 설명 영역으로 이동한 뒤에도 제목과 이동 버튼이 보인다. 좌우 배치에서는 중복 이동 버튼을 숨기고 기존 안내 탭을 사용한다.

1440px에서 717×504px 표시 및 내부 폭 1024px 유지, 네 이동 버튼의 동작과 탭 전환, 안내 상단과 본문 스크롤 상단 정렬을 확인했다. TypeScript 검사와 프로덕션 빌드를 통과했다.

## 모달 최대 폭 조정

모달 최대 폭을 1720px에서 1400px로 줄였다. 넓은 브라우저에서 좌측 체험 열을 1104px에서 784px로 줄이고 설명 열의 폭은 유지했다. PC 내부 화면은 계속 1024px이며, 표시 영역에 맞춰 같은 비율로 축소한다. 상하 배치 전환과 고정 이동 버튼은 그대로 유지한다.

## 좌우 배치의 독립 스크롤

좌우 배치에서는 모달 본문 전체가 스크롤되지 않도록 하고 오른쪽 설명 영역만 독립적으로 스크롤한다. 제목·닫기·왼쪽 시뮬레이션은 설명 스크롤에 영향받지 않는다. 화면 높이가 낮아 왼쪽 도구나 체험 화면이 넘치는 경우에는 왼쪽 안에서 별도로 접근할 수 있다. 상하 배치에서는 기존 본문 스크롤과 고정 바로가기를 유지한다.

## 시뮬레이션 가독성 조정

일괄 70% 축소 제한을 제거하고 사용 가능한 폭을 채우도록 변경했다. 좌우 배치의 체험 열을 880px로 조정해 실제 조작 UI를 확대하고, 모달 최대 폭 1400px와 PC 내부 기준 1024px는 유지한다. 상하 배치에서는 공간이 충분하면 100%까지 표시한다.

## 남은 높이에 맞춘 비율 조정

좌우 배치의 체험 영역을 세로 flex 구조로 변경했다. 제목·기기 선택·상태 선택·하단 안내가 차지하는 공간을 제외한 영역을 캔버스에 배정하고 ResizeObserver로 가로·세로를 함께 측정한다. 축소 배율은 가로 비율·세로 비율·1 중 가장 작은 값이다. PC/모바일의 내부 기준 크기는 바꾸지 않는다. 왼쪽 패널의 외부 스크롤은 제거했다.

Cursor Label을 1920×1080, 1920×800에서 확인했다. 좌측 clientHeight와 scrollHeight가 각각 707/707, 575/575로 같고 캔버스가 남은 높이에 들어왔다. 모바일 전환·자동 시연에도 스크롤이 없으며 상하 배치에서는 본문 스크롤과 바로가기가 유지된다.

## Native-size rendering

Card-based scenes report their actual UI and visible popup bounds. Empty canvas margins no longer force a small card to shrink. The iframe keeps its desktop/mobile device width, while the parent centers the measured UI. Full-page scenes retain their full viewport. The scale is capped at 1 and decreases only when the measured content exceeds available width or height. HTML and React use the same bounds reporter; messages must come from the mounted iframe. Explanatory state screens do not use stale card bounds.

Automatic observation no longer applies the previous 3x desktop or 0.95x mobile transform. It renders its native scene at 100% and only scales down to fit.

Browser verification: Radio Group at scale(1) when space permits, approximately 0.945 in the height-constrained side-by-side layout. Observation at scale(1), with no additional scene transform. Verified radio selection and Popover opening. At a 700px browser height the simulation shrinks and the left panel has equal clientHeight/scrollHeight (475px). Typecheck, build, and all 109 existing tests passed.

## Additional frame families and device verification

Added pattern-card, w2-card, w3-card and skeleton-demo to native UI bounds measurement. Navigation Drawer was previously falling back to full-canvas scaling; it now renders at scale(1) when it fits. Device toolbar displays the selected fixed viewport width. Slider verification: desktop viewport 1024px / card 440px; mobile viewport 360px / card 336px. The single-column structure intentionally stays the same while width changes. Typecheck and production build passed.

## Modal and launcher scenes

Modal/Bottom Sheet launcher scenes have a full-width demo-center background instead of a card. Measurement now uses the visible launcher children, not that background. When a native modal is open, its own bounds become the displayed UI bounds, preserving full-size controls and avoiding artificial union with an unrelated background position.

Verified the exact Modal Dialog example at browser widths 1440 and 1920, both at 1080px height: the canvas remains scale(1) in both layouts. Opening settings also stays at scale(1); closing returns to the launcher. The previous broad claim was incomplete because these launcher scenes had not been covered by card measurement.

## Mobile device presentation

Mobile mode now displays a phone shell around the fixed 360x760 iframe, including a speaker, rounded screen, and home indicator. Mobile mode preserves the full screen rather than cropping a single centered card; popup placement and page context remain visible. The entire phone scales uniformly only when it exceeds the available space. PC mode continues to use native content bounds. This is shared by live, observation, HTML, and admin preview renderers.

At mobile widths, Skeleton loading controls use two equal columns followed by a full-width reload button. Select wrappers can shrink with their cells, preventing the original minimum-width overlap. Shared scene styles also apply to HTML examples.

Mobile review evidence: [137 default layouts](qa/mobile-device-review/default-audit.json) and [review scope and classifications](qa/mobile-device-review/review.md). Every inspected iframe reports 360px. Existing 109 tests, typecheck and production build pass.

## Modal list/detail visual parity

Removed the hand-written miniature modal form. React list animation, detailed observation and live experience now reuse the same JSX form content and modal-window CSS: centered symbol/title, description, input, character/byte counter and two equal-width action buttons. Preview mode scales that composition once instead of using a separately designed miniature. Observation uses the native composition size.

The detailed example starts open, showing the UI named by the term immediately; closing and reopening remains interactive. HTML uses the same modal-window styles, initial open state and mock application background. Background geometry is shared (560x400 native surface) so the backdrop and surrounding application remain visible. Device fitting measures the context and modal together.

Browser checks compared list, observation, React live and HTML live: title alignment center, both action columns 166px, same input label/description/button labels. Verified the list uses the same form content. Existing 109 tests, typecheck and production build pass.

## Modal open/close state stability

Replaced the separate closed-state launcher page with an actual action button inside the same mock application used behind the open modal. Closing removes only the modal and backdrop; reopening uses that same button. The application surface remains mounted and in the same position. Saving updates its displayed workspace name. The list animation uses the same application surface, and no longer shows an artificial saved banner on every close.

Bounds measurement always anchors the Modal example to its application surface, independent of whether a dialog is open. It no longer switches between dialog bounds and launcher text bounds. Added a regression test for this invariant at both device widths. Updated the existing save/cancel test to exercise the application button and saved name.

Browser evidence: React/HTML x PC/mobile x open/closed/reopened = 12 states. Within each device, background rectangle, launcher rectangle, reserved frame size and scale remain identical. PC background: 560x400; mobile background: 328x400. No demo-center launcher page remains. [Measurements](qa/modal-state-stability/states.json). All 110 tests, typecheck and production build pass.


## Toast immediate feedback and review scope

The success notification was positioned at the iframe bottom, outside the card bounds used by the desktop crop. It existed in the DOM and history while being invisible in the example. A shared toast-example-surface now includes the card and a reserved notification area. React and HTML use the same structure; native bounds include the notification space. Stacked layouts also fit the full example within the modal body's available height, accounting for controls and caption.

The HTML example used unsupported onfocusin/onfocusout handler properties. These now use focusin/focusout event listeners so keyboard focus pauses the remaining dismissal timer. A deterministic regression test exercises the actual HTML script: success, two elapsed seconds, focus pause, focus release, and dismissal after the remaining three seconds. The component handler regression covers immediate success with history collapsed, manual dismissal retaining history, failure, and retry.

Browser checks in this round: React desktop immediate success, dismissal after five seconds, history after manual close, failure/retry; React mobile immediate success; HTML desktop/mobile immediate success. Related React flows checked: Snackbar archive/undo, Progress completion/failure, Loading Spinner empty/error results. The earlier 137-item audit covered default mobile layout, not every interaction or exceptional state. No claim of exhaustive behavioral review is made. Changes are local, with no publication or database writes.

After the HTML focus listener fix, browser verification also confirmed the notification remains visible with close-button focus for more than five seconds, then dismisses after focus leaves. [Toast evidence](qa/toast-feedback/checks.json) and [visible immediate result](qa/toast-feedback/immediate-success.png). All 112 tests pass.


## Catalogue playback ownership

Moved the catalogue playback store from module scope into each Catalog instance and pass it explicitly to its cards. A public catalogue and an administrator preview can no longer overwrite each other's scheduler or pause state during route transitions or refreshes. The instance remains stable across ordinary renders and its effects depend on that instance.

The reported public-list freeze did not reproduce on a newly opened page before the change. The shared lifetime was identified in source and removed as a potential cross-instance failure. A regression test renders the real Catalog twice, verifies no clock is allocated at module load, and confirms pausing/tearing down one clock cannot stop the other.

Public browser verification after the change: repeated Modal card open/closed animation samples across a full cycle, and another cycle after opening and closing its detail. Evidence: [samples](qa/catalog-animation/catalog-animation.json). Typecheck, production build, and all 113 tests pass. The exact stale-page trigger is not established; no database changes or push were performed.


## Compact controls and stable PC interaction scale

PC live examples now fit width only. A growing result no longer recalculates a height-based scale: the stage keeps its allocated height and scrolls vertically when the rendered content exceeds it. Automatic observation and phone previews continue to fit their full height. This supersedes the earlier no-scroll policy for PC direct interaction.

The modal header uses tighter spacing and the fixed section shortcuts use a compact underline treatment. Mode, device, reset and state selection share one wrapping toolbar. State selection is portalled into the toolbar while its state remains owned by SimulationExperience; administrator standalone previews retain the inline fallback. In stacked mode the redundant lower reference tab bar is hidden; fixed section shortcuts select the corresponding content and scroll to it. Wide two-column mode retains the reference tabs.

Browser measurements on Search Field, idle/loading/result/empty: scale 1, input font 16px, input height 48px, stage height 520px throughout. At 1920x720 the stage is 390px high; a result needs 422px, yielding a vertical scrollbar while remaining scale 1 with unchanged controls. Toolbar height is 54px. At 720px browser width the toolbar wraps without horizontal overflow (681px client/scroll width). Evidence: [measurements](qa/compact-modal/search-stable-scale.json) and [wide scroll layout](qa/compact-modal/compact-wide-scroll-settled.png).

Added scale regressions for growing PC results and retained phone/observation fitting. All 115 tests and typecheck pass.


## Input and layer transition audit

See [scope, findings and limitations](qa/state-transition-review/review.md) and [304 device/state measurements](qa/state-transition-review/transitions.json). Seven HTML focus event connections and three original UI bounds families were repaired. All 117 tests and production build pass.
