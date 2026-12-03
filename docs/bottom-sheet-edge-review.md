# Bottom Sheet 화면 경계 수정 — 2026-11-30

앞선 잘림 수정은 시트를 560×400 배경 카드에 맞춰 띄웠다. 좌우·하단에 여백이 생겨 바텀시트의 기본 형태와 맞지 않았다. 이 기록은 [이전 잘림 수정 기록](bottom-sheet-clipping-review.md)의 카드 경계 기준을 대체한다.

## 변경

- 바텀시트의 기준을 **시뮬레이션 viewport**로 변경했다. PC 1024×720, 모바일 360×760의 좌우·하단에 각각 0px로 연결한다. 배경 앱도 같은 viewport를 채운다. 내부 콘텐츠 padding과 safe-area만 유지하고 아래쪽 둥근 모서리/바깥 테두리를 제거했다.
- 메뉴·공유·이름 변경 전후에 viewport 크기는 유지한다. 화면 전체를 표시하는 데 공간이 부족하면 비율로 맞춰 하단 시트가 바깥 체험 영역 아래로 밀리지 않게 했다.
- 잘림 방지용 iframe 표시 박스의 `overflow:clip`은 유지한다. 초점 이동에 의한 숨은 스크롤을 다시 허용하지 않는다.
- 동작 살펴보기도 선택한 기기 전체 화면을 사용한다. 목록/관찰 메뉴에 동일한 설명 문구를 추가하고 관찰 화면의 메뉴 글자·행·아이콘 크기를 실제 체험에 맞췄다.
- 탐색 드로어도 기존 왼쪽/상하 12px 여백을 제거하고 0px로 연결했다. 미니 미리보기의 상하 여백/둥근 테두리도 정리했다.

## 검수

- React/HTML × PC1024/모바일360의 메뉴·공유·이름 변경 **12개 배치 상태**에서 바텀시트 left=0/right=viewport.width/bottom=viewport.height를 확인했다. 가로 넘침 없음, 복사 실패/재시도·이름 저장·보관/복원 동작도 확인했다.
- 실제 상세 모달에서 브라우저 1800/1400/1100 × PC/모바일 **6개 조합**을 검사했다. 메뉴·공유·이름 변경과 자동 관찰의 경계, 화면 전체 표시, 전환 전후 기기 크기 유지, 바깥 표시 박스 scrollTop/scrollLeft=0을 확인했다.
- 일반 목록의 열린 애니메이션에서 좌우·하단 연결과 카드 안 높이를 확인했다.
- 탐색 드로어의 React/HTML × PC/모바일 **4개 조합**에서 left/top=0, bottom=viewport.height를 확인했다. 이 검사는 드로어의 모든 형태·모든 상세 모드 전수 검사와 구분한다.
- 공통 높이 맞춤 변경에 대해 상담 위젯·앱 바·타이머·영상 플레이어 4개의 실제 상세/PC/모바일/관찰 전환 회귀 검사도 통과했다. [관찰 회귀 기록](qa/bottom-sheet-edges-2026-11-30/observation-regression.json).
- 타입 검사·144개 데모 생성·전체 자동 테스트 121개·운영 빌드 통과. 전체 144개 UI의 의미와 모든 동작을 전수 검증했다고 주장하지 않는다. [시각·동작 기준](simulation-visual-review.md)을 이후 제작/수정에도 적용한다.

[PC](qa/bottom-sheet-edges-2026-11-30/pc.png) · [모바일](qa/bottom-sheet-edges-2026-11-30/mobile.png) · [목록](qa/bottom-sheet-edges-2026-11-30/list.png)

[React/HTML 경계](qa/bottom-sheet-edges-2026-11-30/native-results.json) · [실제 상세/관찰](qa/bottom-sheet-edges-2026-11-30/app-results.json) · [관련 검토](qa/bottom-sheet-edges-2026-11-30/related-results.json) · [테스트](qa/bottom-sheet-edges-2026-11-30/tests.log) · [빌드](qa/bottom-sheet-edges-2026-11-30/build.log)

DB·원고·게시 상태는 변경하지 않았으며 push/운영 배포는 실행하지 않았다.
