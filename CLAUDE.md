# 꾸익 섬 · Claude

**`AGENTS.md`가 이 저장소의 유일한 작업 표준이다. 먼저 읽고 그대로 따른다.**

## 새 세션을 시작하면 (이 순서로)

1. `AGENTS.md` — 규칙 (브랜치 2개: 작업 + main 지속 배포, TDD, 작은 커밋 즉시 푸시)
2. `docs/STATUS.md` — 지금 어디까지 왔나, 마지막으로 멈춘 곳
3. `docs/BACKLOG.md` — 다음에 할 카드 (맨 위부터)
4. 필요할 때: `docs/ARCHITECTURE.md`(코드 지도) · `docs/RENDERING.md`(3D) · `docs/CHARACTERS.md` · `docs/IDEAS.md` · `docs/REFERENCES.md`(오너가 준 레퍼런스) · `docs/LEGACY.md`(옛 저장소에서 가져올 것) · `docs/DEPLOY.md` · `docs/MAINTENANCE.md`

## Claude 전용 메모

- 작업 브랜치는 `claude/elegant-volta-2j80js` 하나. check 초록인 걸음마다 `main`에 fast-forward 병합·푸시(지속 배포, 오너 승인). 작업 브랜치에만 쌓아두지 않는다.
- PR은 오너가 요청할 때만 연다.
- 옛 저장소 `yunAid01/kkuik-island`(비공개)는 읽기 전용 기록. 가져올 때 실명·위치·레퍼런스 이미지를 걸러낸다.
- 끊겨도 이어갈 수 있게: 의미 있는 한 걸음마다 커밋·푸시, 세션을 끝낼 때 `docs/STATUS.md`의 "마지막으로 멈춘 곳"을 고친다.
- 배포가 끝나면(`Live check` ✅) 운영 링크 https://island-v3ow.onrender.com 를 오너에게 바로 보낸다.
- 다른 Claude 세션도 `main`에 병합할 수 있다. 푸시가 거절되면 `main`을 병합하고 다시 check → 푸시(강제 푸시 금지).
