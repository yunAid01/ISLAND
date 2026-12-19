# 꾸익 섬

둘이 같이 사는 작은 섬 게임. 복슬이 돌보기, 낚시, 꽃, 소풍, 뗏목 원정, 공동 텃밭까지.
Node.js 22 이상만 있으면 되고 설치할 패키지는 없습니다.

## 실행

| 하고 싶은 것 | Windows 더블클릭 | 터미널 |
| --- | --- | --- |
| 내 PC에서만 해 보기 | `Private.cmd` | `npm run private` |
| 같은 Wi‑Fi에서 둘이 하기 | `Start.cmd` | `npm start` |

- 동시 접속은 2명까지. 화면에 뜬 주소(비밀 키 포함)는 외부에 공유하지 않습니다.
- 진행 상황(각자의 가방·외형·복슬이, 같이 심은 꽃)은 `%LOCALAPPDATA%\KkuikIsland\Save`에 저장되어 서버를 다시 켜도 남습니다. 다른 곳에 두려면 `ISLAND_SAVE_DIR`에 절대 경로를 지정하세요. 터미널로 실행할 땐 이 변수를 지정해야 저장됩니다. 세이브는 Git에 올리지 않습니다.
- 외부 배포판(Render + Supabase)은 [docs/DEPLOY.md](docs/DEPLOY.md).

## 검사

```
npm run check   # 비밀 유출 검사 + 전체 테스트 + TDD 규칙 (PR 전에 이것만)
npm run test:one tests/farm.test.cjs   # 테스트 파일 하나만
```

VS Code에서는 **Terminal → Run Task → 꾸익 섬: 배포 전 검사 (npm run check)**로도 실행됩니다.
GitHub에서는 PR을 열면 같은 검사가 자동으로 돌아갑니다.

## 작업하는 법

**[AGENTS.md](AGENTS.md)가 유일한 표준입니다.** 사람이든 GPT든 Claude든 같은 순서로 일합니다.

1. 이슈를 **작업 카드** 템플릿으로 만든다
2. `main`에서 브랜치 → **실패하는 테스트부터** → 최소 코드 → 정리
3. `npm run check` (검사 + TDD 규칙) → 게임에서 직접 확인
4. `main`으로 PR (템플릿 자동) → 상대가 리뷰·병합

AI에게 맡길 때 붙여 넣을 문장은 AGENTS.md 8번에 있습니다.

## 파일 지도

| 위치 | 내용 |
| --- | --- |
| `index.html` | 게임 화면 (Three.js) |
| `island.cjs` | 서버 진입점 — 접속, 동기화, 파일 제공 |
| `src/client/` | 화면 기능별 코드 (가방, 프로필, 소풍, 원정, 복슬이 이동) |
| `src/server/domain/` | 게임 규칙 (프로필, 텃밭, 원정, 전투) — 테스트하기 쉬운 순수 함수 |
| `src/server/storage/` | 저장/복구 (로컬 파일, Supabase) |
| `src/server/auth/` | 외부판 로그인 확인 |
| `tests/` | 자동 테스트 (`npm test`가 전부 실행) |
| `docs/DEPLOY.md` | 외부 배포 방법 |
| `deploy/` | 배포용 환경 변수 이름, DB 테이블 SQL |

## 올리면 안 되는 것

실제 세이브, 게임 초대 주소(비밀 키 포함), API 키·비밀번호, 실명·연락처는 코드·커밋·스크린샷·PR에 넣지 않습니다. 비밀 값은 Render 환경 변수에만. `npm test`가 흔한 실수는 잡아 주지만 올리기 전에 한 번 더 확인하세요.

아이디어 로드맵: [이슈 #4](https://github.com/yunAid01/kkuik-island/issues/4)
