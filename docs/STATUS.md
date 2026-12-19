# 지금 상태

_마지막 갱신: 2026-12-19_

## 한 줄 요약

Render 운영 서비스(https://island-v3ow.onrender.com)가 `main`에 연결돼 자동 배포된다. 레퍼런스 기반 그래픽 작업(ART-02) 진행 중.

## 브랜치

| 브랜치 | 상태 |
| --- | --- |
| `claude/elegant-volta-2j80js` | 다른 세션의 HOME-DETAIL(땅 질감) 작업, `main` 미반영 |
| `claude/dreamy-ptolemy-frljix` | 레퍼런스 정리 + ART-02(바닷가·잔디) + live-check 기본 주소. CI 초록 |
| `main` | 운영. 푸시하면 CI `verify` → Render 배포 → `live-check` |
| `preview` | 아직 없음. 필요할 때만 |

## 운영

- Render 서비스 `island`: https://island-v3ow.onrender.com, `main` 자동 배포 (CI 통과 후)
- 옛 운영판 `kkuik-island.onrender.com`: 옛 저장소 기준 그대로 동작 중 (이 저장소와 무관)

## 테스트

- 138개, 43개 파일 (unit / integration / scene), 약 20초

## 마지막으로 멈춘 곳

- 2026-12-19: ART-02 1단계(바닷가 모래 띠·비탈·거품, 바깥 잔디 색·무늬) 완료. 다음 ART-02 단계: 햇빛·그림자 → 집 앞 소품 묶음 → 해안 절벽 층. 주의: `elegant-volta`의 HOME-DETAIL 땅 질감 작업과 잔디 텍스처가 겹치니 합칠 때 확인.

- 2026-12-19: 레퍼런스 정리 완료(`docs/REFERENCES.md`, 캡처 86장 + 캐릭터 시트 + 우리 게임 화면). 영상은 받지 않고 캡처로만 진행, 동작 타이밍 기본값은 `references/motion-study.md` 맨 아래.

- OPS-00 완료. 다음: 오너가 Render 설정 → `main` 생성 승인 → OPS-01, 그다음 CHAR-01 (꾸익씨 플레이어, 곰돌이·토끼 펫).
