# 지금 상태

_마지막 갱신: 2026-12-19_

## 한 줄 요약

옛 저장소의 가장 앞선 통합본을 ISLAND로 옮기고 구조·CI·문서를 정리했다. `main`을 만들었다 (CI 초록). Render 서비스는 오너 설정 대기.

## 브랜치

| 브랜치 | 상태 |
| --- | --- |
| `claude/elegant-volta-2j80js` | 모든 작업. CI 초록 |
| `main` | 2026-12-19 생성 (`a4c1c37`), CI 초록. GitHub 기본 브랜치를 `main`으로 바꾸는 건 오너가 Settings에서 |
| `preview` | 아직 없음. 필요할 때만 |

## 운영

- 새 Render 서비스: 없음 → `DEPLOY.md` "처음 한 번"
- 옛 운영판 `kkuik-island.onrender.com`: 옛 저장소 기준 그대로 동작 중 (이 저장소와 무관)

## 테스트

- 143개, 44개 파일 (unit / integration / scene), 약 20초

## 마지막으로 멈춘 곳

- Render 배포 성공. 이제 check 초록인 걸음마다 `main`에 병합 → 자동 배포(지속 배포).
- HOME-DETAIL ①풀·꽃·돌 배치 ②땅 질감(풀·모래·흙, `src/client/scenery/ground-texture.js`) 완료. 다음: ③확장 해안 모래 띠·젖은 모래 ④파도·거품, 그다음 테라스 윗면·경사로 질감.
