# reference/ — 검증된 프로토타입 (빌드 대상 아님, 참고용)

- **DealerSurvival.jsx** — NLHE 서바이벌 슬라이스. 플레이테스트로 재미 1차 검증됨.
  → P0 서바이벌 루프의 **로직·연출·체감 기준**. 여기서 가져와 포팅하되 코어/UI 분리는 지킬 것.
- **ScenarioAuthor.jsx** — AI 보조 시나리오 저작 툴. 콘텐츠(Decision/이벤트) **데이터 포맷의 기준**.

둘 다 단일 파일 DOM React라 그대로 src 에 넣지 말고, 로직은 src/engine 코어로, UI는 src/components 로 분리해 옮긴다.
