# 랜딩 첫 묶음 3개 구현·검증 — 2026-11-30

후기(Testimonial), 로고 묶음(Logo Cloud), 통계 섹션(Stats Section)을 추가했다. 140개 실행 데모/관리 원고, 공개 137개, 새 초안 3개다. 코드 push·운영 배포·새 초안 공개 게시는 이번 작업에 포함하지 않았다. 현재 로컬 개발 목록과 관리자 미리보기에서 새 항목을 볼 수 있다.

## 구현

- 후기: 같은 높이의 카드 3개에 길이가 다른 인용문·작성자·소속 표시. PC 3열, 모바일 1열. 실제 고객 사례로 오인되지 않게 가상 데이터 표시.
- 로고 묶음: 자작 도형/워드마크 6개를 동일한 시각적 높이로 배치. PC 6열, 모바일 2열. 실제 제휴·인증 주장 없음.
- 통계: 12,400명/96%/2.4분을 라벨·단위·설명·기준 시점과 함께 표시. PC 3열, 모바일 1열. 숫자 증가 동작을 억지로 넣지 않음.
- 정적 예시로 등록하여 목록의 자동 재생 시계·직접 체험/관찰 모드·가짜 저장/실패 선택을 제공하지 않는다. 목록·상세·HTML은 동일한 Scene/데이터를 공유한다.
- 검색 별칭/키워드·사용 가이드·직무별 안내·관련 UI 연결·React/HTML 코드·관리자 미리보기와 등록/게시 도구를 연결했다.
- `src/demos/landing-registry.mjs`, `landing.tsx`, `landing.css`, `landing-vanilla.mjs`와 `src/lib/landing-content.ts`, `landing-blueprints.json`으로 기존 묶음에 영향을 주지 않게 분리했다. 메타데이터 ID는 문자열 전체로 넓어지지 않게 세 ID의 합집합으로 유지한다.

## 확인 결과

| 경계 | 결과 |
| --- | --- |
| 전체 테스트 | 120개 통과. 기존 137개 원고/게시/사용자 초안 보존, 새 3개 대상 제한·등록 중복 방지·게시 검토 다이제스트 검사 포함 |
| 코드 | 타입 검사·운영 빌드·140개 데모 생성 통과, 내보낸 React 예제 자체 타입 검사 포함 |
| 브라우저 | 3개 × PC1024/모바일360 × React/HTML/목록 = 18건. 가로 넘침 없음, 텍스트/순서 동일, 기대 열 수 일치, 가짜 폼/버튼 없음, 실행 오류 없음 |
| API→데이터 | 일반 API 137개/관리 API 140개. 새 ID 3개는 초안 상태. 기존 공개 목록 변경 없음 |
| 실제 앱 | 관리자 미리보기에서 3개 상세 및 PC/모바일 전환 확인. 후기/통계 모바일 1열, 로고 2열. 콘솔 오류 없음 |
| 게시 검토 | 대상 3개·revision1만 후보. 기존 원고·게시본은 재게시하지 않음 |

## 게시 순서

[시뮬레이션 등록 지침](simulation-registration.md)에 따라 새 ID를 실행하는 운영 코드보다 콘텐츠를 먼저 게시하지 않는다. 운영 배포 후 `scripts/publish-landing-drafts.mjs`로 최신 검토 JSON을 다시 만들고 그 파일의 다이제스트로 해당 3개만 게시한다. 이후 공개 API 140개·새 경로 3개·운영 목록/상세를 확인한다. 보관한 검토 파일은 이후 편집이 있었다면 그대로 사용하지 않는다.

## 증거

- [브라우저 18건](qa/landing-first-batch-2026-11-30/browser-results.json)
- [실제 앱/API 확인](qa/landing-first-batch-2026-11-30/app-results.json)
- [등록 결과](qa/landing-first-batch-2026-11-30/registration.json)
- [게시 전 검토](qa/landing-first-batch-2026-11-30/publication-review.json)
- [후기 PC](qa/landing-first-batch-2026-11-30/testimonial-1024.png) / [후기 모바일](qa/landing-first-batch-2026-11-30/testimonial-360.png)
- [로고 PC](qa/landing-first-batch-2026-11-30/logo-cloud-1024.png) / [로고 모바일](qa/landing-first-batch-2026-11-30/logo-cloud-360.png)
- [통계 PC](qa/landing-first-batch-2026-11-30/stats-section-1024.png) / [통계 모바일](qa/landing-first-batch-2026-11-30/stats-section-360.png)

정적 콘텐츠의 배치·의미·기기별 표현을 검증한 기록이다. 실제 고객 후기·제휴 로고·운영 성과 데이터나 외부 서비스 연동을 검증한 것은 아니다.
