# 2차 실무 UI 공개 검수

2026-11-29 (KST). [실제 서비스](https://uiux-guidebook.vercel.app/)의 공개 항목을 **101개 → 125개**로 확대했다.

## 소스와 배포

- GitHub: `main`, 소스 커밋 `75308ab306374c1fa916eab5c94d28eda2b062db`.
- Vercel 프로젝트: `uiux-guidebook` (`prj_5xwilSVK3SAum3idUaTlgCVC4fNQ`).
- 검수 배포: `dpl_FvENwL3jqS6MjMWPns64YVgk2Hmd`, production, READY. 공개 도메인에 연결된 커밋을 확인한 뒤 게시했다.
- 로컬 자동 테스트 **100개 통과**, 프로덕션 빌드 통과. 새로운 게시 검사는 현재 원고 반영, 검토 후 변경 거부, 기존 원고·게시·이력 보존, 중복 방지, 트랜잭션 전체 롤백을 포함한다.

## DB 게시와 보존

- 서버 DB의 2차 초안 24개, 모두 검토 시 revision 2. 게시 후 revision 3.
- 검토 해시: `f2729c51ab2c3fbe54b3d951688256203b34444cc84c2784724a1e039456a87d`.
- 게시 직전 체크포인트: `catalog-1795884855039-3ff76c91-3637-4b80-a31c-0b501daa5af1`.
- 새 소스의 운영 체험과 관리자 로그인 성공을 확인한 뒤 검토 해시가 같은 초안만 게시했다.
- 기존 공개 101개 JSON 전체가 게시 전후 동일하다. 사용자 편집 초안과 기존 게시본은 다시 게시하지 않는다.
- 공개 API 200/125개, 루트 200, 로그인 없는 관리자 API 401. 모든 대안 UI의 대상이 공개 목록에 존재한다.
- 재검토 시 추가 후보 0개, 이미 게시된 24개는 제외된다. 로컬 SQLite에 콘텐츠를 저장하지 않았다.

## 운영 화면 검수

- 24개 × React/HTML **48개 운영 체험**에서 실제 화면과 상태 안내를 확인했다.
- `페이지 구성과 랜딩` 필터의 4개 항목과 `Hero` 검색의 1개 결과를 확인했다. 목록 미리보기의 flex·간격 스타일도 실제 적용을 확인했다.
- Autosave의 대안 카드에서 Optimistic UI 상세로 바로 이동하는 것을 확인했다.
- 관리자 로그인 후 게시 전 서버 초안의 Kanban 체험을 정상적으로 열었다.
- 390px 모바일 페이지의 가로 넘침이 없고 콘솔 오류·경고가 없었다.

[운영 체험 기록](qa/wave2-publication/production-matrix.json), [검색·연결·스타일](qa/wave2-publication/production-ui.json).

[게시 검토](qa/wave2-publication/review.json), [게시 결과](qa/wave2-publication/result.json), [공개 데이터 검증](qa/wave2-publication/api-verification.json).

구현 시점의 상세 조작·모바일 검수는 [2차 구현 검수](expansion-wave2-review.md)에 기록되어 있다.
