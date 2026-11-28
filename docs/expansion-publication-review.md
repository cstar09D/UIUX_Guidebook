# 1차 신규 UI 24개 공개 검수

공개일: 2026-11-28 (한국 시간). 대상 서비스: [UI Notes](https://uiux-guidebook.vercel.app/).

## 공개 범위

- Turso의 기존 초안 24개를 게시했다. 공개 목록은 **77 → 101개**다. 새 콘텐츠를 로컬 SQLite에 저장하거나 시드 원고로 덮어쓰지 않았다.
- Vercel 운영 프로젝트 `uiux-guidebook`의 배포 `dpl_STXCCLdtRbkgs6znSUTCrWjRyRva`는 READY이며 Git 커밋은 `7ca048a3599d0537e0f682523b5cdabdfe73b9d8`이다. 공개 도메인이 이 배포를 가리키는 것을 Vercel API에서 확인했다.
- 기존 77개 게시 원문과 순서, 별도로 수정된 기존 초안은 게시 대상에서 제외했다. 이번 공개는 기존 UI 안내 보강 초안을 함께 게시하지 않는다.
- 2차 신규 24개, 후속 신규 동작 48개, 스타일·기초 학습 83개는 계속 후속 범위다. 이들을 이번 24개 공개와 혼동하지 않는다.

## 검토·게시 절차

1. 영문·발음·한국어 이름, 요약, 사용 상황, 주의점, 4개 직무 안내, 지원 환경, 실제 시뮬레이션 상태 키를 검증한다.
2. 대안의 targetDemoId가 기존 공개 목록 또는 함께 게시하는 항목에 연결되는지 확인한다.
3. 검토한 원고와 분류의 SHA-256을 저장하고, 적용 시 같은 DB 트랜잭션에서 다시 검사한다. 내용이 바뀌면 적용을 중단한다.
4. DB 서버에 복구 지점을 저장한 뒤 24개를 게시한다. 중간 오류 시 원고·게시·이력을 모두 롤백한다. 이미 게시된 항목은 재실행해도 다시 게시하지 않는다.
5. 게시 후 기존 77개 공개 응답이 그대로인지, 공개 수가 정확히 24개 늘었는지 확인한다.

복구 지점: `catalog-1795870251776-510ab6e3-5744-42bf-aa9b-bfd91d2a16cc` (Turso에 저장). 검토·실행 결과에는 비밀 설정을 포함하지 않는다.

## 검증

- 자동 테스트 **91개 통과**, 타입 검사 통과. 신규 3개 테스트는 원고/게시/이력 보존, 검토 후 수정·숨김·불완전 원고 거부, 마지막 게시 실패 시 전체 롤백을 검사한다.
- 운영 `/api/terms`를 게시 전후 비교해 기존 77개 JSON 원문이 모두 동일함을 확인했다. 운영 관리자 API의 비인증 요청은 401, 신규 용어 주소는 200이다.
- 운영 화면에서 101개 표시와 신규 24개 상세 모달의 React/HTML 총 48개 실행 루트 및 부분 코드 로딩을 확인했다. 전 입력·실패 조합의 재검증을 뜻하지 않으며, 세부 상호작용은 A1~A4 및 통합 검수 기록을 함께 따른다.

- 운영 검수 중 Time Picker·Rating의 요약에 남아 있던 어색한 조사를 구체적인 동작 문장으로 보정했다. 기존 자동 작성 문구와 정확히 일치하고 별도 미게시 변경이 없는 두 항목만 DB 서버에서 수정·게시했다. [문구 보정 결과](qa/expansion-publication/copy-corrections.json).

## 자료

- [게시 전 검토](qa/expansion-publication/review.json)
- [게시 결과](qa/expansion-publication/result.json)
- [운영 API 보존 확인](qa/expansion-publication/publication-verification.json)
- [운영 48개 경로 검수](qa/expansion-publication/production-matrix.json)
- [1차 통합 검수](expansion-integration-review.md)

유지관리 실행: `node --env-file=.env.local scripts/publish-expansion-drafts.mjs`는 검토만 한다. 게시에는 `--apply 검토JSON경로`가 필요하다. DB 인증 정보는 출력하지 않는다.
