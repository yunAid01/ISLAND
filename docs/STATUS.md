# 지금 상태

_마지막 갱신: 2026-12-19_

## 한 줄 요약

옛 저장소의 가장 앞선 통합본을 ISLAND로 옮기고 구조·CI·문서를 정리했다. 아직 `main`과 Render 서비스가 없다 (오너 승인·설정 대기).

## 브랜치

| 브랜치 | 상태 |
| --- | --- |
| `claude/elegant-volta-2j80js` | 모든 작업. CI 초록 |
| `main` | 아직 없음. 첫 생성은 오너 승인 후 |
| `preview` | 아직 없음. 필요할 때만 |

## 운영

- 새 Render 서비스: 없음 → `DEPLOY.md` "처음 한 번"
- 옛 운영판 `kkuik-island.onrender.com`: 옛 저장소 기준 그대로 동작 중 (이 저장소와 무관)

## 테스트

- 138개, 43개 파일 (unit / integration / scene), 약 20초

## 마지막으로 멈춘 곳

- 2026-12-19: 레퍼런스 정리 완료(`docs/REFERENCES.md`, 캡처 86장 + 캐릭터 시트 + 우리 게임 화면). 영상은 받지 않고 캡처로만 진행, 동작 타이밍 기본값은 `references/motion-study.md` 맨 아래.

- OPS-00 완료. 다음: 오너가 Render 설정 → `main` 생성 승인 → OPS-01, 그다음 CHAR-01 (꾸익씨 플레이어, 곰돌이·토끼 펫).
