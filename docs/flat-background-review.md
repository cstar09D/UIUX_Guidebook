# 예제 바깥 중간 배경 제거 — 2026-11-30

큰 체험 배경과 흰 UI 사이의 사각형은 예제 루트의 그라데이션, iframe body/요소, `.stage-inner`의 배경색과 그림자가 겹친 것이었다. 카드형 예제의 공통 루트 배경과 iframe 표시 체인을 투명하게 만들었다. 흰 카드·입력 영역의 배경과 실제 시각 효과는 유지하고, 모바일 기기 프레임의 화면 배경도 유지했다.

실제 상세에서 Bottom Navigation, Radio Group, Charts의 루트 배경·background-image·body 배경·바깥 canvas 배경이 투명하고 canvas 그림자가 없는지 확인했다. 흰 카드의 배경은 모두 흰색으로 유지됐다. 계산값뿐 아니라 실제 스크린샷으로 중간 사각형이 사라진 것도 확인했다.

[검사 결과](qa/flat-background-2026-11-30/app-results.json) · [수정 화면](qa/flat-background-2026-11-30/bottom-navigation.png)

3단계 신규 UI에도 같은 배경 원칙을 적용했다. 사용자 작성 HTML 안의 명시적인 배경까지 강제로 덮어쓰지는 않는다. DB·게시 상태는 변경하지 않았다.
