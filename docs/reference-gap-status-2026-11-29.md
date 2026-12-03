# 참고 사이트 미추가 항목 — 2026-11-29 현재

> 2026-12-02 최신 구현: 1~6단계 26개를 추가해 등록 163개·공개 137개·초안 26개. 일반 UI 잔여 10개·학습 83개·조건부 2개, 총 95개 미구현. [6단계 검수](wave8-light-motion-review.md). 아래는 조사 당시 기록입니다.

> 2026-11-30 후속 정리: [남은 36개 상세 구현 명세](planning/remaining-36-implementation-spec-2026-11-30.md)에 전체 순서·개별 화면/동작·PC/모바일·재사용·검증 기준을 정리했다. 구현/게시 완료 기록은 아니다.

[참고 사이트](https://ui-terms-cheatsheet.pages.dev/)의 최신 카드 277개, 공개 API 137개, Turso의 terms/published_terms 읽기 전용 조회를 대조했다. 참고 사이트의 항목명은 기존 조사와 동일하다. DB·게시 상태·구현 코드는 변경하지 않았다.

| 구분 | 현재 수 |
| --- | ---: |
| 등록 / 공개 | 137 / 137 |
| 미게시 초안 | 0 |
| 기존 계획의 독립 UI 목표 | 173 |
| 목표 중 아직 미구현 | 36 |
| 별도 후속 학습 콘텐츠 | 83 |
| 보류 | 2 |

기존 77개에 신규 UI 후보 96개를 추가하는 계획 중 신규 60개까지만 등록되어 있다. 남은 신규 36개는 게시만 기다리는 상태가 아니다. 아래 항목을 실제로 추가해야 한다.

## 아직 미구현인 신규 UI 36개

### 랜딩 섹션 — 3개

| 참고 항목 | 예정 ID |
| --- | --- |
| [Testimonial](https://ui-terms-cheatsheet.pages.dev/#testimonial) | `testimonial` |
| [Logo Cloud](https://ui-terms-cheatsheet.pages.dev/#logocloud) | `logo-cloud` |
| [Stats Section](https://ui-terms-cheatsheet.pages.dev/#stats) | `stats-section` |

### 컴포넌트 — 6개

| 참고 항목 | 예정 ID |
| --- | --- |
| [Chat Widget](https://ui-terms-cheatsheet.pages.dev/#chatwidget) | `chat-widget` |
| [Top App Bar](https://ui-terms-cheatsheet.pages.dev/#appbar) | `top-app-bar` |
| [Countdown Timer](https://ui-terms-cheatsheet.pages.dev/#countdown) | `countdown` |
| [Video Player](https://ui-terms-cheatsheet.pages.dev/#videoplayer) | `video-player` |
| [404 / Error Page](https://ui-terms-cheatsheet.pages.dev/#errorpage) | `error-page` |
| [Onboarding Screens](https://ui-terms-cheatsheet.pages.dev/#onboarding) | `onboarding` |

### 입력·폼 — 2개

| 참고 항목 | 예정 ID |
| --- | --- |
| [Rich Text Editor](https://ui-terms-cheatsheet.pages.dev/#richtext) | `rich-text-editor` |
| [Social Login Button](https://ui-terms-cheatsheet.pages.dev/#sociallogin) | `social-login` |

### 효과 — 5개

| 참고 항목 | 예정 ID |
| --- | --- |
| [Fade In / Out](https://ui-terms-cheatsheet.pages.dev/#fade) | `fade-transition` |
| [Typewriter Effect](https://ui-terms-cheatsheet.pages.dev/#typewriter) | `typewriter` |
| [Count-up / Number Ticker](https://ui-terms-cheatsheet.pages.dev/#countup) | `count-up` |
| [Lazy Loading](https://ui-terms-cheatsheet.pages.dev/#lazyload) | `lazy-loading` |
| [Smooth Scroll](https://ui-terms-cheatsheet.pages.dev/#smoothscroll) | `smooth-scroll` |

### 모션 — 20개

| 참고 항목 | 예정 ID |
| --- | --- |
| [Kinetic Typography](https://ui-terms-cheatsheet.pages.dev/#kinetic) | `kinetic-typography` |
| [Text Scramble / Decode](https://ui-terms-cheatsheet.pages.dev/#scramble) | `text-scramble` |
| [Word Rotate](https://ui-terms-cheatsheet.pages.dev/#wordrotate) | `word-rotate` |
| [Text Reveal / Mask Reveal](https://ui-terms-cheatsheet.pages.dev/#textreveal) | `text-reveal` |
| [Shiny Text / Shimmer](https://ui-terms-cheatsheet.pages.dev/#shinytext) | `shimmer` |
| [Blur Fade / Blur-in](https://ui-terms-cheatsheet.pages.dev/#blurfade) | `blur-fade` |
| [Gooey / Metaball](https://ui-terms-cheatsheet.pages.dev/#gooey) | `gooey` |
| [Meteors / Shooting Stars](https://ui-terms-cheatsheet.pages.dev/#meteors) | `meteors` |
| [Border Beam](https://ui-terms-cheatsheet.pages.dev/#borderbeam) | `border-beam` |
| [Animated Beam](https://ui-terms-cheatsheet.pages.dev/#beam) | `animated-beam` |
| [Orbiting Circles](https://ui-terms-cheatsheet.pages.dev/#orbit) | `orbiting-elements` |
| [Card Flip](https://ui-terms-cheatsheet.pages.dev/#flip) | `card-flip` |
| [Glitch Effect](https://ui-terms-cheatsheet.pages.dev/#glitch) | `glitch` |
| [Dispersion / Pixel Dissolve](https://ui-terms-cheatsheet.pages.dev/#dispersion) | `pixel-dissolve` |
| [Scrollytelling / Sticky Scroll](https://ui-terms-cheatsheet.pages.dev/#scrollytelling) | `scrollytelling` |
| [Dock Magnification](https://ui-terms-cheatsheet.pages.dev/#dock) | `dock-magnification` |
| [Line Drawing (SVG Path)](https://ui-terms-cheatsheet.pages.dev/#linedraw) | `svg-line-drawing` |
| [Squash & Stretch](https://ui-terms-cheatsheet.pages.dev/#squash) | `squash-stretch` |
| [Liquid Fill / Wave](https://ui-terms-cheatsheet.pages.dev/#liquidfill) | `liquid-fill` |
| [Lottie Animation](https://ui-terms-cheatsheet.pages.dev/#lottie) | `lottie-animation` |

## 구분해야 할 범위

- 기존 대응 50개와 통합·확장 대상 46개는 대상 ID가 등록되어 있다. 다만 ID 존재만으로 모든 참고 변형의 구현까지 완료됐다고 세지 않는다. 이 96개에 대한 세부 기능 대조는 별도다.
- 스타일·디자인 기초 등 83개는 기존 계획에서 후속 학습 콘텐츠로 분리했다. 따라서 위 신규 UI 36개를 추가해도 참고 사이트의 277개 항목을 모두 독립 카드로 제공하는 것은 아니다.
- 보류 항목은 App Store Badges와 Toss-like Clean UI다. 명칭·브랜드·학습 범위 재정의가 필요하다고 이전 계획에 기록되어 있다.

## 다음 추가 순서

1. 일반 UI 11개: 랜딩 섹션 3개, 컴포넌트 6개, 입력·폼 2개.
2. 효과·모션 25개: 사용자 조작이나 시간 변화가 의미 있는 항목만 동작 예제로 구성한다.
3. 기존 통합 대상의 실제 범위 확인 및 별칭 연결. 스타일·기초 83개는 후속 학습 범위로 유지한다.

후기·로고 묶음·통계 섹션처럼 구조를 보여주는 것이 목적인 항목은 정적인 화면 예시로 제공한다. 추가를 위해 불필요한 시뮬레이션을 만들지 않는다.

[전체 277개 대응표](qa/reference-gap-2026-11-29/comparison.json)
