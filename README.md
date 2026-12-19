# 🌿 꾸익 섬 (ISLAND)

둘이 같이 사는 작은 3D 섬 게임. 꾸익씨(윤꾸익·박꾸익)가 주인공이고, 복슬이·곰돌이·토끼 같은 펫을 돌보며
낚시·꽃·소풍·텃밭을 하고, 뗏목을 타고 안개섬·얼음섬·화산섬·강섬으로 원정을 떠난다.

![본섬](docs/images/home-island.png)

Node.js 22 이상만 있으면 된다. 설치할 패키지가 없다 (Three.js는 `public/vendor`에 포함).

## 실행

```bash
npm run private   # 이 PC에서만 (http://127.0.0.1:38476/<비밀키>/)
```

```bash
npm start         # 같은 Wi‑Fi에서 둘이
```

- 동시 접속은 2명. 화면에 뜬 주소(비밀 키 포함)는 외부에 공유하지 않는다.
- 로컬 세이브는 `ISLAND_SAVE_DIR`(절대 경로)에 저장된다. 지정하지 않으면 저장하지 않는다.
- 외부판(Render + Supabase): [docs/DEPLOY.md](docs/DEPLOY.md)

## 검사

```bash
npm run check                 # 비밀 검사 + 전체 테스트 + TDD 규칙
```

```bash
npm run test:unit             # 층별: test:unit / test:integration / test:scene
```

```bash
node tools/screenshot.cjs     # 실제 렌더링을 docs/images에 캡처
```

## 폴더 구조

```
island.cjs                  서버 진입점 (HTTP, /sync 두 사람 동기화, /healthz, 정적 파일)
public/
  index.html                게임 화면: 본섬 3D 장면, 캐릭터, 입력, UI (Three.js)
  vendor/three.min.js       Three.js (MIT, LICENSE-three.txt)
src/
  client/                   브라우저 모듈 (voyage.js = 원정·항해·섬 장면, bag, profile, picnic, garden …)
  shared/                   서버와 화면이 같이 쓰는 지형 (home-terrain, mist-terrain)
  server/domain/            게임 규칙 순수 함수 (profile, farm, voyage, duel, gag)
  server/storage/           저장 (로컬 파일, Supabase 체크포인트)
  server/auth/              외부판 로그인 게이트
tests/
  unit/ integration/ scene/ 층별 자동 테스트 (fixtures/에 실제 서버·장면 실행기)
scripts/                    check.cjs (전체 검사), check-tdd.cjs
tools/                      screenshot.cjs, previews/ (독립 미리보기 페이지)
deploy/                     Supabase SQL, 환경 변수 이름
docs/                       문서 (아래)
render.yaml                 Render 블루프린트
.github/workflows/ci.yml    CI/CD
```

## 문서

| 문서 | 내용 |
| --- | --- |
| 🌱 [docs/START-HERE.md](docs/START-HERE.md) | **처음이면 여기부터** — 쉬운 말 안내서 |
| [AGENTS.md](AGENTS.md) | **작업 표준** — 브랜치 3개, TDD, 개발 원칙, 완료 기준 |
| [docs/STATUS.md](docs/STATUS.md) | 지금 상태와 마지막으로 멈춘 곳 |
| [docs/BACKLOG.md](docs/BACKLOG.md) | 우선순위 작업 카드 |
| [docs/IDEAS.md](docs/IDEAS.md) | 지금까지 나온 모든 아이디어 (분야별, 상태 표시) |
| [docs/CHARACTERS.md](docs/CHARACTERS.md) | 캐릭터·펫 기준 |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | 코드 지도, 동기화·저장 흐름 |
| [docs/RENDERING.md](docs/RENDERING.md) | 3D 렌더링 구조, 섬·물·지형·캐릭터, 성능 |
| [docs/DEPLOY.md](docs/DEPLOY.md) | CI/CD와 Render 배포 |
| [docs/MAINTENANCE.md](docs/MAINTENANCE.md) | 운영·롤백·장애 대응 |
| [docs/LEGACY.md](docs/LEGACY.md) | 옛 저장소에서 아직 안 가져온 작업 목록 |
