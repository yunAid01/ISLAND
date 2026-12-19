# 🧩 src/client — 화면 부품

| 파일·폴더 | 게임에서 |
| --- | --- |
| `voyage.js` | 항해 수첩, 원정 섬 4곳, 낚시 연출, 결투, 꾸익씨 동료, 선장 (가장 큼) |
| `island-water.js` | 바다 물결·너울·해안 거품 |
| `home-districts.js` | 본섬 구역(마을·항구·과수원…) |
| `pet-motion.js` | 펫이 끊기지 않고 부드럽게 걷기 |
| `audio/` | 에셋 없는 Web Audio 발소리·효과음(`island-audio.js`), 섬별 브금(`island-music.js`) |
| `bag/` | 탭 있는 내 가방 (`bag.js` 화면, `bag-view.js` 탭·칸·버튼 규칙) |
| `camera/` | 따라가는 가까운 시점(`follow-cam.js`, 30° 위·뒤) — `🎥 시점` 버튼으로 전체 보기와 바꿈 |
| `character/` | 꾸익씨 옷장(`wardrobe.js`), 쉬는 동료 산책(`companion-roam.js`), 캐릭터·펫 겹침 방지(`separation.js`), 둘이 가까우면 펫끼리 놀기(`pet-play.js`) |
| `dex/` | 꾸익 도감 화면(`dex.js`) |
| `farm/` | 해바라기, 밭 작물 모양(`crop-models.js`) |
| `home/` | 집 안 가구 모양과 배치(`furniture.js`, BUILD-01) |
| `garden/` | 심은 꽃밭 (한 번에 그리기) |
| `gag/` | 화장실 코믹 연출 시간표 |
| `landmark/` | 얼음섬 얼음 종탑, 용암섬 화산(`lava-volcano.js`), 아마존 강섬 거대 나무·동물(`amazon-rainforest.js`), 얼음섬·안개섬 꾸밈(`ice-and-mist.js`), 다람쥐 섬(`squirrel-island.js`), 원정 섬 높낮이·몬스터(`world-relief.js`), 본섬 풍차·등대·생물(`home-landmarks.js`) |
| `map/` | 섬 지도(`island-map.js`, MAP-01) |
| `menu/` | 하단 4버튼에 맞춘 크림색 2열 주머니 메뉴 스타일(`menu.css`) |
| `picnic/` | 돗자리 앉기 |
| `profile/` | 프로필 선택 화면, 로그인 화면, 커플 스티커 |
| `shop/` | 섬 가게 창(`shop.js`, SHOP-01) |
| `scenery/` | 섬 꾸미기 재료: 겹치지 않게 흩뿌리기(`scatter.js`), 바닥 질감 풀·모래·흙(`ground-texture.js`), 조명·그림자·안개(`atmosphere.js`), 바람·날리는 꽃잎(`wind.js`), 랜덤 섬 풍경 조각(`island-scenery.js`) — 모든 섬이 같이 쓴다 |
| `touch/` | 태블릿 끌어서 걷기 |

**규칙:** 기능 하나 = 폴더 하나 (`<기능>/<기능>.js`). 테스트는 `tests/unit/<기능>.test.cjs`.
