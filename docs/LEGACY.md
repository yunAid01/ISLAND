# 옛 저장소에서 가져올 것 (Legacy)

옛 저장소 `yunAid01/kkuik-island`(비공개)는 **읽기 전용 기록**이다. 이 저장소의 시작점은 옛 저장소의
`test/terrain-fivefold-117` (`c0e45d1`, 가장 앞선 통합본)에 충돌 없이 합쳐지는 `feat/kkuik-wardrobe-preview`, `fix/companion-rest-roam`을 더한 것이다 (2026-12-19).

아래 브랜치들의 **고유 커밋**은 아직 이 저장소에 없다. 대부분 `index.html`·`voyage.js`에서 충돌하므로 그대로 합치지 않고,
BACKLOG 카드가 되었을 때 **테스트부터 다시 써서 옮긴다** (옛 커밋은 참고 구현).

## 가져오는 법

```bash
git clone https://github.com/yunAid01/kkuik-island ../kkuik-island
```

```bash
git -C ../kkuik-island show origin/<브랜치> --stat
```

경로 차이: 옛 `index.html` → `public/index.html`, 옛 `three.min.js` → `public/vendor/three.min.js`, 옛 `tests/x.test.cjs` → `tests/<unit|integration|scene>/x.test.cjs`.
옮길 때 **실명·사는 곳·레퍼런스 이미지**를 걸러낸다 (이 저장소는 공개).

## 가져올 후보 (우선순위 순)

| 브랜치 | 고유 커밋 | 내용 | 판단 |
| --- | --- | --- | --- |
| `fix/rollback-46` | 3 | 구버전이 새 세이브의 확장 기록을 지우지 않게 | **가져온다** (세이브 안전) |
| `claude/feat-fish-rhythm` | 1 | 희귀·전설 가짜 입질 리듬, 전설 줄 당기기 | 가져온다 |
| `claude/feat-fish-book-hints` | 4 | 도감 미발견 물고기 힌트 | 가져온다 |
| `claude/perf-sync-payload` | 1 | 꽃밭이 바뀔 때만 꽃 목록 전송 | 이미 `flowerTag`로 들어와 있는지 확인 후 닫기 |
| `claude/perf-flower-instancing` | 2 | 꽃 200개 → 드로우콜 3회 | `flower-bed.js`로 들어와 있음, 차이만 확인 |
| `claude/perf-shared-geometry` | 1 | 반복 풍경 지오메트리 공유 | 가져온다 |
| `claude/fix-tree-fade` | 1 | 카메라 앞 나무 반투명 | `tree-fade` 테스트 존재, 차이만 확인 |
| `claude/feat-ice-bell-ring` | 3 | 얼음 종 치기 (흔들림·빛·소리) | 가져온다 |
| `claude/feat-spear-thrust` | 1 | 새싹 창 찌르기 모션 | 가져온다 |
| `claude/feat-detailed-props` | 6 | 낚시찌·사과·어종 15종 모양·멸치 간식 | 가져온다 (`test/art43-seaside-polish`와 겹침, 하나만) |
| `test/art43-seaside-polish` | 9 | 어종 15종 모델, 상대에게 낚은 종 공유, 선장 시선, 무기 무게 이동, 비 배칭 | 위와 함께 판단 |
| `claude/feat-boat-trip` | 5 | 공용 대화창, 선장 모터보트 컷신, 연못 물고기 그림자 | 대화창만 먼저 |
| `claude/feat-town-hall` | 1 | 크림색 말풍선 대화 상자 | 위와 같이 |
| `claude/feat-bag-pocket` | 1 | 가방 둥근 주머니 칸 | 가져온다 |
| `claude/fix-boksul-home-gear` | 1 | 본섬에서는 복슬이가 망치를 내려놓음 | 가져온다 |
| `claude/feat-island-life` | 20 | 다섯 번째 섬 다람쥐 섬, 안개섬 소품, 본섬 잔디·해변·연못·소품 디테일, 실제 시간·날씨 | 큰 작업. 섬 하나씩 나눠서. 날씨 위치는 환경 변수로 |
| `claude/feat-real-weather` | 1 | 실제 시간·날씨로 하늘 | 위 브랜치와 같음 |
| `test/forest-walk-66` | 7 | 다람쥐 숲섬 미리보기, 걷기 발 교대 | 다람쥐 섬과 함께 |
| `claude/feat-tablet-touch` | 1 | 태블릿 끌어 걷기 | 이미 `touch/drag.js`로 들어옴, 닫기 |
| `feat/invite-signup-47` | 5 | 검수판 1회 초대 회원가입(SQLite) | 보류 (무료 플랜에 지속 디스크 없음) |
| `ci/release-gates`, `ci/voyage-preview`, `preview/voyage` | 2/2/1 | 옛 CI 절차 | 닫기 (새 CI로 대체) |
| `claude/docs-resume-guide` | 4 | 끊겨도 이어서 작업하는 규칙 | 닫기 (`CLAUDE.md`, `STATUS.md`로 대체) |
| `docs/design-reference-gallery` | 1 | 다른 게임 영상 캡처 71장 | **가져오지 않는다** (공개 저장소에 올릴 수 없음) |
| 그 밖의 `feat/*`, `fix/*` 한 커밋짜리 | 1 | 같은 내용이 `test/*` 통합 사슬에 다른 커밋으로 이미 들어옴 | 닫기 |

## 옛 저장소 기록 요약

- 커밋 124개(main), 브랜치 약 100개, 이슈·PR 143개. 아이디어는 전부 `IDEAS.md`로 옮겼다 (`옛#번호`).
- 옛 운영판: `kkuik-island.onrender.com` (옛 저장소 연결, 수동 배포). 새 저장소는 새 Render 서비스로 배포한다 (`DEPLOY.md`).
