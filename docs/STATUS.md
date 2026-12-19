# 지금 상태

_마지막 갱신: 2026-12-19_

## 한 줄 요약

Render 운영 서비스(https://island-v3ow.onrender.com)가 `main`에 연결돼 CI 초록이면 자동 배포된다(지속 배포). 레퍼런스 기반 그래픽(ART-02)·본섬 디테일(HOME-DETAIL)·CHAR-01 진행 중.

## 브랜치

| 브랜치 | 상태 |
| --- | --- |
| `claude/elegant-volta-2j80js` | HOME-DETAIL·CHAR-01 세션. 걸음마다 `main` 병합 |
| `claude/dreamy-ptolemy-frljix` | 레퍼런스 정리 + ART-02(바닷가·잔디) 세션. 걸음마다 `main` 병합 |
| `main` | 운영. 푸시 → CI `verify` → Render 배포 → `live-check`(운영 주소 기본값) |

## 운영

- Render 서비스 `island`: https://island-v3ow.onrender.com, `main` 자동 배포 (CI 통과 후)
- 옛 운영판 `kkuik-island.onrender.com`: 옛 저장소 기준 그대로 동작 중 (이 저장소와 무관)

## 테스트

- FARM-02 기준 56개 테스트 파일 통과. 남쪽 밭 화면도 확인함

## 마지막으로 멈춘 곳

- 12/19: 용용이 새 모양(Gemini 패치에서 실제 마스코트와 겹치는 가지뿔·외송곳니·볼 수염·줄무늬 배를 뺌) 배포. AGENTS/RENDERING에 "Three.js + Blender 규칙" 추가.
- 다음: Gemini WORLD-SCULPT-02 패치 적용 → 섬별 브금(Web Audio, 음원 파일 없음).
