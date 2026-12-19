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
- WORLD-SCULPT-02 패치 배포. MUSIC-01 섬별 브금(`src/client/audio/island-music.js`, Web Audio로 연주, 음원 파일 없음): 본섬 우쿨렐레·안개 몽글·아마존 마림바·얼음 종·용암 북·다람쥐 통통·항해. 메뉴에서 켜기/끄기·볼륨.
- Gemini home-landmarks-realism 패치 배포(돌·회반죽·나무 질감, 언덕에 박힘).
- COAST-01: 원정 섬 4곳이 동그란 원판 대신 섬마다 다른 해안선(`src/shared/coast.js`, 서버·화면 공용) + 둥근 모래 해변. 용암섬은 검은 절벽.
- MAP-02 랜덤 섬 지도: 원정 섬(아마존·얼음·용암·다람쥐)에 혼자 출항할 때마다 서버가 새 씨앗을 굴림 → 해안선과 풍경(나무·바위·꽃 등)이 매번 새로 배치. 친구가 이미 그 섬에 있으면 같은 씨앗. 안개섬은 손으로 만든 지형 유지.
- 다음: 그네·둘이 하는 미니게임, 집 짓기.
