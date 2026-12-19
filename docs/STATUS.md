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

- 12/19 Gemini MAP-RENEWAL-01 패치 적용(옛 main 기준이라 목록 충돌은 최신 쪽을 남기고 `home-landmarks.js` 등록을 손으로 다시 넣음, 지도 항해 섬 간격은 5곳에 맞춤): 본섬 3D 랜드마크 4종(바람개비 풍차·절벽 등대·꽃 아치 고원·별빛 전망대)과 갈매기·나비·오리, 그림책 느낌 지도. 화면 `docs/images/map-home.png`.
- 12/19 WIND-01 바람: 나무 잎뭉치와 풀·꽃이 바람에 흔들리고(셰이더라 가벼움, 밑동은 그대로), 꽃잎·나뭇잎 70장이 내 주변에서 바람 쪽으로 날린다. 바람 세기는 시간에 따라 오르내린다(돌풍). 움직임 줄이기 설정이면 멈춘다. 집 안·항해 중엔 꽃잎 없음 (`client/scenery/wind.js`, 화면 `docs/images/wind.png`). 다음: Gemini MAP-RENEWAL-01 패치.
- 12/19 Gemini WORLD-RELIEF-01 패치 적용(다람쥐 섬과 겹친 곳 손으로 합침: 스크립트 목록, 몬스터 만들기 분기 둘 다 남김): 안개섬 달빛 신전, 원정 섬 3D 높낮이, 일반 몬스터 6종 3D·배회. 화면 `docs/images/mist-relief.png`. 다음: 바람 효과.
- 12/19 Gemini DRAGON-SQUIRREL-01 패치 적용(스크립트 목록 충돌만 손으로 합침): 용용이 모양 다듬기 + 새 항해 섬 **다람쥐 섬(5번)**: 참나무 집·가을 마을·도토리 대왕, 물고기 3종(도감 18종), 장비 6번째 도토리 방패. 그에 맞춰 가방 아이템 `acorn-shield`(wear5)와 지도 항해 섬 5곳을 더했다. 화면 `docs/images/squirrel-island.png`.
- 12/19 MAP-01 섬 지도: ☰ 메뉴 → 🗺️ 지도. "본섬 가까이"(두 집·광장·가게·부두·낚시 데크·사과밭·밭·서쪽 고원), "섬 전체"(서쪽 고원까지), "항해 지도"(부두에서 안개섬 1·아마존 강섬 2·얼음섬 3·용암섬 4로 가는 뱃길). 🔵 나, 🩷 여친(같은 섬일 때), 항해 섬에 있으면 "나 여기!". 땅 모양은 `HomeTerrain.walkable`로 그린다 (`client/map/island-map.js`, 화면 `docs/images/map-home.png`·`map-sea.png`).
- 12/19 PET-02 여친 펫 보이기 + 펫끼리 놀기: 내가 고른 펫 친구들(`pets`)을 sync로 보내면 서버가 `Pets.normalize`로 거르고 상대 화면 `peer.pets`로 준다. 상대 곰돌이·토끼·용용이가 상대를 따라다니고, 둘이 5.5 안에 있으면 모든 펫이 둘 사이 가운데를 빙글빙글 쫓으며 깡충 뛴다(`client/character/pet-play.js`, 시간으로 정해서 따로 안 보냄). 화면 `docs/images/pets-together.png`. 다음: 섬 지도.
- 12/19 UI-02a 가방 탭: 전체·도구·먹을 것·물고기·장비·가구·요리 7탭, 칸(5열, 폰 4열)과 n/40, 칸을 고르면 아래에 그 종류의 버튼(먹기·복슬이 주기·선물 / 장착·해제 / 집 안·앞마당에 놓기 / 들기), 맨 위에 "나·복슬이" 장착 요약, ←→로 탭 넘기기. 논리는 `client/bag/bag-view.js`(시험), 화면 `docs/images/bag-tabs.png`. 마당 벤치(`garden-bench`)가 이름의 - 때문에 안 놓이던 버그도 고침. 다음: 여친 펫 보이기·펫끼리 놀기 → 섬 지도.
- 12/19 Gemini ICE-MIST-01 패치 적용(충돌 없음): 얼음섬 빙하 궁전·오로라·극지 동물·서리 보스, 안개섬 꽃·다람쥐, 4개 섬 보스 아레나. 화면 `docs/images/ice-island.png`·`mist-island.png`.
- 12/19 BUILD-01 ② 앞마당 꾸미기: 마당 가구 4종(울타리·꽃 화분·마당 벤치·정원 등)을 섬 가게에서 사서, 두 집 앞마당(x −8~8, z −1.5~6)에 가방 → "앞에 놓기". 광장·남쪽 길·돗자리·벤치·문 앞은 비워 두고, 집 가구는 집 안에만, 마당 가구는 바깥에만. 옛 저장(마당 없음)도 그대로 읽는다 (`home.cjs` `yard`, 화면 `docs/images/yard-decor.png`). 다음: ③ 집 넓히기 또는 UI-02a 가방 탭.
- 12/19 Gemini AMAZON-01 패치 적용(테스트 목록 충돌만 손으로 합침): 아마존 강섬 거대 나무·흐르는 강·폭포·야생동물 6종·정글 수호수 보스. 화면 `docs/images/amazon-island.png` (`SHOT_SAIL=2`).
- 12/19 BUILD-01 ① 집 꾸미기: 가구 12종(의자·탁자·침대·러그·스탠드·화분·책장·옷장·액자·시계·조리대·수조)을 섬 가게에서 사서, 집 안에서 가방 → "앞에 놓기"(0.5칸 격자). 가구 가까이서 빈손 Space = 가방에 넣기, 도구 든 채 Space = 돌리기. 두 집 모두 둘이 같이 꾸미고 집마다 40개, 서버가 겹침·벽 밖·문/화장실 앞을 막는다 (`server/domain/home.cjs`, `client/home/furniture.js`, 화면 `docs/images/home-decor.png`). 가구 모양은 임시 상자 모양 → Gemini 몫. 다음: 바깥(마당) 꾸미기 또는 UI-02a 가방 탭.
- 12/19 Gemini LAVA-01 패치 적용(테스트 목록 충돌만 손으로 합침): 용암섬 큰 화산(용암 흐름·폭발·지진 흔들림), 드래곤 보스·드레이크, 3겹 너울 파도. 화면 `docs/images/lava-island.png` (`SHOT_SAIL=4`로 찍음).
- 12/19 SHOP-01 섬 가게: 부두 옆 줄무늬 가판대(18,-5)에서 Space → 🐚 섬 가게. 가방 물건을 `price`만큼 조개로 팔고, 오늘의 물건 3개(서울 날짜마다 바뀜)를 2배 값에 산다 (`server/domain/shop.cjs`, `client/shop/shop.js`, 화면 `docs/images/shop.png`·`shop-stall.png`). 다음: Gemini LAVA-01 패치.
- 12/19 Gemini PET-01 용용이 패치 적용(충돌 없음): 주둥이·뿔·날개 퍼덕임·꼬리 흔들기·아기용 표정. 화면 확인 `docs/images/pet-dragon.png`.
- 12/19 UI-02d 도감: 메뉴 → 📖 도감. 물고기 15·작물 5·요리 3·펫 4, 처음 찾은 날(서울 날짜) 저장, 모르는 건 ???+힌트 (`server/domain/dex.cjs`, `client/dex/dex.js`, `docs/images/dex.png`).
- 12/19 Gemini CHAR-04 패치 적용(충돌 없음): 꾸익씨 크기 0.84, 외곽선·머리 볼륨·512px 얼굴·옷깃. 화면 확인 완료.
- 12/19 UI-02c 옷장: 서버에 저장되는 내 옷장(최대 24벌, 처음 6벌), 나/내 복슬이 탭, 옷 카드 눌러 입기, ×로 빼기, "지금 옷을 옷장에 넣기" (`shared/closet.js`, `character/closet-view.js`, 화면 `docs/images/closet.png`).
- 12/19 Gemini 2차 패치 적용: MOVE-01 겹침 방지(`character/separation.js`), UI-02b 아래 버튼 정리 + ☰ 메뉴(`menu/menu.css`). 패치 3(수확물 쓰기)은 이미 만든 `pantry.cjs`와 겹쳐서 빼고, 아이디어인 **친구에게 선물**(`gift:<id>`)만 옮겼다.
- 12/19 FARM-02 ③ 수확물 쓰기: 가방에서 먹기·복슬이 주기(딸기 최애)·요리(집 안: 채소 수프=당근+토마토, 딸기잼=딸기 2, 호박파이=호박 1). 규칙 `src/server/domain/pantry.cjs`. 팔기는 SHOP-01에서.
- 12/19 PET-01: 펫 용용이 추가(초록 아기용) + 같이 다니는 펫 최대 3마리(복슬이 + 둘 고르기, `🧸 펫 친구들`). 용용이 모양 다듬기는 Gemini 몫.
- 12/19 ITEM-01 1단계: `src/shared/items.js`(아이템 목록·가방 규칙). 밭 수확물이 종류별로 `items`에 저장되고 가방에 "당근 2 · 토마토 1"로 보인다(옛 `crops` 합계는 당근으로 옮김). 다음: UI-02a 가방 화면(탭·칸) — 디자인은 Gemini.
- 12/19 ITEM-01 2단계: 복슬이 장비가 가방 "복슬이 장비" 칸에 보이고 눌러서 장착/해제(`wear<bit>`). 사과·물고기는 쌓기 한도 999. 저장 칸 이름(`snack`·`fish`·`voyage.gear`)은 세이브 호환 때문에 그대로 두고 `Items.view`가 가방 목록으로 묶는다.
- 12/19 맵 퀄리티 1차(Gemini 패치를 Claude가 적용·검사·배포): ART-02 톤매핑·시간대 조명·안개·그림자 따라가기(`scenery/atmosphere.js`), VIEW-02 확장 나무 흐리게, 풀 군집·모래색 통일, SOUND-01 발소리(`audio/island-audio.js`).
- LIFE-01 동작과 해안 개선. 옷장 → 움직임에서 기기 설정, 활발하게, 줄이기를 고를 수 있음. 친구 이동, 눈 깜빡임, 어획 축하, 파도·노 젓기, 항구와 서쪽 연결부 조정. 실기기 두 대 검수 남음.
- FARM-02 ①② 운영 c2f90a1 반영과 화면 검사 완료. 남쪽 (5, 34)에 공동 밭 16칸. 다음은 ③ 수확물 사용.
- 배포 전 운영 `80c1ba4`에서 MEMORY_401 확인. 서버가 재시작하면 임시 진행이 사라질 수 있음. 저장 복구는 별도 확인 필요.
- ⚠️ 운영 저장 키가 거절됨(`/healthz` save `MEMORY_401`). 입장은 되지만 **저장 안 됨**. Render 환경변수 `SUPABASE_SECRET_KEY`를 `SUPABASE_URL`과 같은 프로젝트의 올바른 키로 바꾸면 재시작 후 `ok`가 된다.
- 12/19 운영 `6077391` 확인 — 해변 파도(WAVE-01). 다음 후보: FARM-02 농사, BUILD-01 집짓기·꾸미기 (BACKLOG).
- 이전: `8bdbf3d` 확인 — 로그인 없이 캐릭터 선택(OPEN-01, /session open:true). 이전 `414f383`(가까운 시점 VIEW-01). 이전: `d6d8254`(Live check ✅) — https://island-v3ow.onrender.com . CI가 Render를 기다리던 교착을 풀었다(첫 배포 뒤 오늘 푸시가 하나도 안 나가고 있었음).

- Render 배포 성공. 이제 check 초록인 걸음마다 `main`에 병합 → 자동 배포(지속 배포).
- HOME-DETAIL ①풀·꽃·돌 배치 ②땅 질감(`src/client/scenery/ground-texture.js`) 완료. HOME-RELIEF(완만한 언덕 10개 + 돌계단) 완료.
- ART-02 ①바닷가(모래 띠·모래 비탈·물가 거품, `src/client/coast-beach.js`) 완료 → HOME-DETAIL의 ③해안 모래 띠·젖은 모래 ④파도·거품은 이걸로 처리됨(중복 작업 금지). 남은 것: 모래 색을 `ground-texture.js` 모래 질감에 맞추기.
- 다음: CHAR-02 줄무늬 잠옷 → 다른 섬들 굴곡 / ART-02 햇빛·그림자 → 집 앞 소품 묶음 → 해안 절벽 층 → 밤 장면.
- 12/25까지: 브랜치 둘(작업·main), 배포판 하나, 세이브 호환은 느슨하게(오너 결정).
- 레퍼런스: `docs/REFERENCES.md`(캡처 86장 + 캐릭터 시트 + 우리 게임 화면), 동작 타이밍 기본값은 `references/motion-study.md` 맨 아래.
