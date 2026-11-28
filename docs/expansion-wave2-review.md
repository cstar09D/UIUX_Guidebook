# 2차 실무 UI 24개 구현 검수

**2026-11-29 공개 완료: 신규 24개를 배포·게시해 공개 125개입니다.** [게시 결과](wave2-publication-review.md). 아래는 공개 전 구현 검수 기록입니다.

2026-11-28. 1차 101개에 이어 등록 시뮬레이션 125개. Turso 공개 콘텐츠는 **101개**, 새 24개는 **초안**으로 저장했다. 공개 전 새 소스를 배포한 뒤 별도 게시 검토가 필요하다.

## 추가 범위

| 묶음 | UI |
| --- | --- |
| 탐색·페이지 구조 | Navbar / GNB, Hero Section, Bento Grid, List–Detail Layout, Table of Contents, Sticky Sidebar |
| 랜딩·콘텐츠 | Horizontal Scroll, Pricing Table, Feature Section, CTA Section, Image Gallery, Marquee |
| 입력·상태 | Input Mask, Color Picker, Autosave Indicator, Authentication Form, Code Block, Status Indicator |
| 작업·안내·전환 | Kanban Board, Product Tour, Back to Top, Optimistic UI, Scroll Progress, View Transition |

각 UI는 같은 React 장면·DOM 동작을 목록과 직접 체험에 사용한다. 상태 키·가이드·등록표를 대조하고 React·TypeScript 및 HTML·CSS·JavaScript 부분 코드와 독립 실행 예제를 생성한다. 새 `페이지 구성과 랜딩` 분류를 기존 분류 뒤에 추가했다.

## 구현 기준

- 입력 마스크는 숫자 원본과 표시값을 구분하고 편집 커서를 보존한다. 입력 필드는 UTF-8 글자·byte 수를 제공한다.
- 자동 저장은 450ms 입력 대기 후 600ms 모의 저장을 실행한다. 버전 검증으로 이전 응답을 배제하고 실패 시 원고를 보존한다.
- Kanban은 포인터를 따라오는 카드와 삽입 위치를 표시한다. 선택창·방향키 대안을 제공하며 저장 실패 시 원래 열·순서로 복구한다.
- 낙관적 UI는 즉시 반영·요청 중·확정·실패 복구를 구분한다. 실제 외부 요청은 보내지 않는다.
- 목차·사이드바·가로 목록·읽기 진행률은 실제 체험 영역의 스크롤·크기를 기준으로 동작한다.
- View Transition은 브라우저 API를 기능 탐지한다. 미지원·모션 감소에서도 같은 콘텐츠와 돌아가기 경로를 제공한다. [MDN API 문서](https://developer.mozilla.org/en-US/docs/Web/API/Document/startViewTransition)를 확인했다.
- 이미지 갤러리는 자체 SVG 이미지로 구성한다. 투어는 단계 이동·건너뛰기·초점 복귀를 제공한다.
- 가이드에는 실무 사용 조건, 대안 바로가기, 상태별 구체적 안내와 직무별 작업·전달 항목·검토 기준을 작성했다.

## 데이터 보존

Turso 추가 전 체크포인트 `catalog-1795873223796-0cde26b4-9809-4f20-bbf9-4c47ca72e4e6`을 생성했다. 기존 공개 목록 JSON이 작업 전후 동일함을 검증했다. 24개 추가는 명시적 스크립트로 실행하며 재실행해도 중복하지 않는다. 로컬 SQLite에는 콘텐츠를 저장하지 않았다. 격리된 테스트 DB로 기존 원고·게시본·이력·분류 보존과 멱등성을 검증했다.

## 검수

- 타입 검사 통과.
- 전체 자동 테스트 98개 통과: 125개 가이드·상태 계약, 250개 React 부분/전체 코드 타입 검사, HTML 문법·CSS 파싱, 원고 보존·중복 방지, 값 계산 경계 검사 포함.
- Next.js 프로덕션 빌드 통과.
- 브라우저 실행 검수: 24개 × React/HTML의 상태 선택 **200건**, 모바일 폭 **48건**을 확인했다. 두 형식의 상태 안내가 일치하고 가로 넘침이 없었다. 390px 실제 페이지에서도 가로 넘침이 없었다.
- 실제 조작: 두 형식 모두 자동 저장 실패 원고 보존·재시도, Kanban 포인터 추적·열 이동·실패 복구, 낙관적 반영 12→13→실패 시 12 복원, 투어 Esc 닫기·초점 복귀, 갤러리 선택 유지·확대 닫기를 확인했다. View Transition 목록/상세 왕복도 확인했다.
- 코드 블록은 해당 iframe에만 clipboard-write를 허용해 실제 복사와 성공 피드백 후 버튼 복귀를 확인했다. 읽기 권한은 부여하지 않는다. 권한 거부 시 코드 선택 대안은 유지한다. [MDN Clipboard 보안 조건](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard_API#security_considerations)도 확인했다.
- 체험의 상태 보고를 다시 명령으로 되돌려 보내지 않도록 공통 연결을 수정하고 회귀 테스트를 추가했다. 사용자 상태 선택과 새 프레임 복원은 유지한다. 기존 Badge 99+ 상태도 실제 화면으로 재확인했다.
- 요금제 선택자 오류와 대안 카드 안의 중첩 링크를 수정했다. 목록 전역 스타일에서 빠졌던 새 장면 CSS를 연결하고 카드 스크린샷으로 확인했다. 좁은 화면 상태의 미리보기 배치도 실제 체험과 맞췄다. 전환 애니메이션 중 탐색 버튼은 잠깐 비활성화해 중복 동작을 막고, 대체 모드 변경 시 진행 효과를 정리한다.
- 공개 API는 200/101개, 로그인 없는 관리자 API는 401을 확인했다. 새 항목의 안내 첫 문장 중복도 DB 서버의 초안에서 정리했으며 공개본은 그대로 유지했다.

[검수 집계](qa/wave2/summary.json), [상태·모바일 기록](qa/wave2/w2-checks-all.json), [직접 조작 기록](qa/wave2/w2-deep-final.json).

구현 검수 당시에는 로컬 소스·서버 DB 초안 상태였다. 이후 소스를 PUSH·배포한 다음 검토한 원고만 게시했다. 현재 결과는 [2차 공개 검수](wave2-publication-review.md)를 확인한다.
