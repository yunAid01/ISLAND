# 코드 지도 (Architecture)

의존성 0개의 Node 서버 하나 + Three.js 브라우저 클라이언트. 빌드 단계가 없다: 파일을 고치면 그대로 서빙된다.

```
브라우저 (public/index.html + src/client/*.js + src/shared/*.js)
   │  POST /sync  (약 85ms마다, JSON: 내 위치·방·행동·채팅)
   ▼
island.cjs ── 로그인 게이트(src/server/auth/gate.cjs, 외부판만)
   │        ── 규칙(src/server/domain/*) : profile, farm, voyage, duel, gag
   │        ── 저장(src/server/storage/progress.cjs) ─┬─ 로컬 파일 (ISLAND_SAVE_DIR)
   │                                                 └─ Supabase 체크포인트 (외부판)
   └─ GET /healthz  (로그인 전, 실행 중 커밋만)
```

## 실행 모드 (island.cjs 상단에서 결정)

| 모드 | 켜는 법 | 접속 | 저장 |
| --- | --- | --- | --- |
| 비공개 | `npm run private` | 127.0.0.1:38476 + 무작위 키 경로, Host/Origin 검사 | `ISLAND_SAVE_DIR`가 있으면 파일 |
| Wi‑Fi | `npm start` | 사설 IP:38475 + 무작위 키 경로 | 같음 |
| 외부(hosted) | `PORT`, `RENDER`, `KKUIK_DEPLOYMENT`, `SUPABASE_*` 중 하나라도 있으면 | `/` + Supabase 로그인 쿠키, 두 계정만 | Supabase `kkuik_checkpoints` 한 행 (revision으로 낙관적 잠금) |
| 검수(preview) | `KKUIK_DEPLOYMENT=voyage-preview` | 운영 서비스의 로그인에 위임 | 임시 폴더 (재시작하면 초기화) |
| 테스트 | `TEST_ISLAND=1` | 임의 포트 | fixture |

설정이 빠진 외부판은 **닫힌 채로 실패**한다(503). `/healthz`만 응답한다.

## 동기화 (/sync)

- 클라이언트가 `{id, profile, x, z, room, look, suits, tool, action, say, nonce, after, flowerTag …}`를 보낸다.
- 서버는 메모리의 `users` 맵(15초 응답 없으면 퇴장)과 저장소를 함께 갱신하고, 상대 상태·채팅·공동 꽃·원정 상태를 돌려준다.
- 위치 검증: `HomeTerrain.positionBudget`, 서쪽 확장 지역 `HomeTerrain.west`, 방 0/1/2(야외/살구집/민트집).
- 연출 시각(장난·화장실·결투)은 **서버가 한 번 찍고** 두 화면이 같은 스탬프로 한 번씩 재생한다 (`gag.cjs`, `duel.cjs`).
- 꽃 목록은 `flowerTag`가 바뀔 때만 보낸다 (응답 크기 절감).

## 저장 (progress.cjs)

- 프로필별: 가방(fish, snack), 외형 `look`, 옷장 `suits`, 복슬이 상태, 원정 `voyage`(land, gear, book, tank …), 텃밭.
- 공동: 심은 꽃, 텃밭 칸.
- 검증 실패하거나 쓰기 결과가 애매하면 **새 동기화를 받지 않는다**. 새 프로세스만 권위 있는 행에서 복구한다. 빈 세이브로 덮어쓰지 않는다.

## 주요 파일

| 파일 | 줄 | 책임 |
| --- | --- | --- |
| `public/index.html` | ~1840 | 본섬 장면·캐릭터(`person`)·펫·입력·UI·동기화 루프. 가장 큰 파일, 기능을 `src/client`로 빼는 중 |
| `src/client/voyage.js` | ~1560 | 항해 수첩, 원정 섬 4곳 장면, 낚시 연출, 결투, 동료(꾸익씨), 선장 |
| `src/shared/home-terrain.js` | ~350 | 본섬 높이·경사로·테라스·서쪽 고원. 화면과 서버가 같은 함수 |
| `src/shared/mist-terrain.js` | ~50 | 안개섬 등고선과 걸을 수 있는 곳 |
| `src/server/domain/voyage.cjs` | ~160 | 섬 이름, 어종 15종, 확률(일반 72/희귀 24/전설 4), 전설 줄 당기기, 원정 몬스터 |
| `src/server/storage/*` | | 로컬·Supabase 저장 |
| `src/server/auth/gate.cjs` | | 외부판 로그인·세션 쿠키·프로필 바인딩 |

## 알려진 구조 부채 (BACKLOG의 정리 카드)

- `index.html`과 `voyage.js`가 너무 크다. 새 기능은 모듈로 만들고, 손대는 김에 관련 부분을 모듈로 빼낸다.
- 검수(preview) 모드의 로그인 위임 주소가 옛 운영 URL로 고정되어 있다 (`gate.cjs`의 `authority`). 새 Render 서비스 주소로 바꾸려면 환경 변수로 빼야 한다.
- 저장 테이블·환경 변수 이름의 `kkuik`/`KKUIK_` 접두어는 옛 세이브 호환 때문에 그대로 둔다.
