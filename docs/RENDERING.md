# 3D 렌더링 가이드

모든 모델은 **Three.js 기본 도형(구·원기둥·상자·튜브)으로 직접 만든 오리지널**이다. 외부 3D 에셋·텍스처 파일이 없다.
목표 느낌: 장난감 같은 미니어처 3D, 짧고 둥근 비율, 무광 재질, 부드러운 그림자 (`IDEAS.md`의 "비주얼 기준").

![시작 화면](images/start.png)

## 카메라 (VIEW-01)

- 기본 = **가까이**: 원근 카메라(fov 38)가 캐릭터 뒤(남쪽 고정, 화면이 돌지 않음) 30° 위, 거리 13에서 따라간다. `src/client/camera/follow-cam.js`.
- **전체 보기**(`🎥 시점` 버튼, 기기에 기억): 옛 직교 카메라. 집 안은 늘 전체 보기(벽에 안 가리게).
- 낚시·항해 확대 연출은 전체 보기 카메라의 zoom으로 계산하고, 가까이 시점은 그 배율만큼 거리를 줄인다. `확대` 버튼은 두 카메라 다 바꾼다.
- 결과 예: `docs/images/view-close.png`

## 렌더러 설정 (public/index.html 앞부분)

- 카메라: `OrthographicCamera` 비스듬히 내려보기. "확대" 버튼으로 가까이. 원정·항해는 voyage.js가 카메라를 조정.
- `WebGLRenderer({antialias:true})`, 픽셀 비율 최대 1.6, `PCFSoftShadowMap` 그림자.
- 빛: `HemisphereLight`(하늘·땅) + `DirectionalLight` 해(그림자). 밤에는 남색 주변광, 창문·가로등 호박색.
- 프로필 선택 화면은 별도 작은 무대(`stage`)에 자체 빛을 둔다.

## 공통 도형 헬퍼 (index.html)

| 함수 | 쓰임 |
| --- | --- |
| `mesh(geometry,color,x,y,z,parent)` | 모든 물체의 기본 |
| `ball / cyl / box` | 타원체·원기둥·상자 (크기와 부모 그룹 지정) |
| `shade` | 색 밝기 조절 |
| `canopy` / `fadeCanopies` / `leafCrown` | 나무 수관, 카메라와 플레이어 사이 나무 반투명 |
| `flower`, `grassTuft` | 꽃·풀 (심은 꽃은 `src/client/garden/flower-bed.js`의 인스턴싱 3개로) |
| `piece` + 배치(InstancedMesh) | 반복 풍경 소품을 종류별로 한 번에 그림 |
| `paintIsland` / `paint` | 본섬 땅 색 칠하기 |

같은 모양은 지오메트리를 공유하고, 많이 반복되는 것은 `InstancedMesh`로 그린다 (드로우콜 줄이기).

## 섬과 지형

| 섬 | 코드 | 특징 |
| --- | --- | --- |
| 꾸익 섬 (본섬) | `index.html` + `src/shared/home-terrain.js` + `src/client/home-districts.js` | 살구집·민트집, 광장, 항구·낚시터, 과수원. 약 5배 확장, 실제 경사로·테라스, 서쪽 고원 |
| 안개섬 | `voyage.js` + `src/shared/mist-terrain.js` | 넓은 해안, 강·호수, 숲, 폭포, 부엉이 관찰, 몽글 유령 |
| 아마존 강섬 | `voyage.js` | 정글 수로 (악어는 아이디어 단계) |
| 얼음섬 | `voyage.js` + `src/client/landmark/ice-bell.js` | 얼음 종탑 아치 |
| 용암섬 | `voyage.js` (`lavaCoast`) | 현무암 부두 → 호박색 길 → 분화구 전망대 |

- **보이는 땅 = 걸을 수 있는 땅.** 지형 함수 하나를 메쉬와 이동 판정(서버·두 화면)이 같이 쓴다. 이 원칙이 깨지면 `#44 연못 둑`, `#97 해안 경계` 같은 버그가 된다.
- 다섯 섬의 서쪽 고원(highlands)은 `home-terrain.js`의 `west` 영역과 `voyage.cjs`의 좌표 허용 범위가 함께 바뀌어야 한다.

## 바닥 질감·흩뿌리기 (src/client/scenery/)

- `Ground.paint(kind, ctx, size, {seed, palette})` — `grass`(색 얼룩+풀잎+클로버), `sand`(알갱이+조개), `soil`(가로 지층). 씨앗이 같으면 두 화면이 똑같다. 이음매 없이 반복되도록 얼룩은 9칸으로 감싼다(그라디언트는 캔버스 좌표라 `translate`로 옮긴다).
- 본섬: 잔디·확장 고원 윗면 = grass, 해변 = sand, 고원 옆면·옹벽 = soil. 질감에 색이 들어 있으니 재질 색은 흰색. 이름은 `ground-<kind>` (테스트가 확인).
- 압출 도형(ExtrudeGeometry)은 UV가 월드 단위라 repeat가 작다(.2 ≈ 5m 한 장), 원기둥 윗면은 0..1이라 크다(9).
- `Scatter.scatterPlan` — 최소 간격 유지하며 흩뿌리기. 풀·꽃·돌은 `garden-*` 인스턴스 묶음에 넣어 그리기 호출을 늘리지 않는다.
- 결과 예: `docs/images/home-ground.png`

## 언덕·계단 (HOME-RELIEF, src/shared/home-terrain.js)

- `hills`: 마을 밖 빈 풀밭의 완만한 언덕 10개. 높이 = smoothstep(가장 가파른 기울기 ≈ 1.5·h/r, 한 걸음 한도 .19보다 훨씬 완만) → 어느 쪽에서든 걸어 오른다. 서버도 같은 `heightAt`으로 검사한다.
- 화면: `home-ground-relief` = 언덕마다 격자 높이 메시, 고원과 같은 월드 UV(u=x, v=-z)라 풀 질감이 이어진다. 정점 색으로 아래는 진하게·꼭대기는 밝게 → 위에서 내려다봐도 굴곡이 보인다.
- 테라스 경사로: 납작한 판은 숨기고(탭 이동 레이캐스트용으로 남김) 돌계단(`<id>-stairs-<west|east>`)과 가장자리 돌을 그린다. 테라스 윗면에도 풀 질감.
- 언덕 위 나무는 `hillHeight`만큼 들어 올린다. 언덕을 옮기면 테스트가 해안·마을·경사로·바닥 패치와 겹치지 않는지 본다.
- 결과 예: `docs/images/home-hills.png`

## 해변 파도 (WAVE-01, src/client/coast-beach.js `swash`)

- 모래 비탈(apron) 위에 얹은 투명 물막: 물속(uv.x 0)에서 젖은 모래(uv.x 1)까지. 빨리 밀려 올라오고 천천히 빠지며, 해안을 따라 위상이 조금씩 달라 파도가 줄지어 들어온다. 끝에 레이스 거품, 빠진 자리엔 젖은 자국.
- `homeWater` 그룹에 넣어 `IslandWater.time`이 시계를 돌린다(움직임 줄이기 설정이면 멈춤). 결과 예: `docs/images/beach-swash.png`

## 물 (src/client/island-water.js)

- 깊은 색 → 얕은 색 → 해안 거품. 두 방향 너울이 **같은 높이 함수**로 물과 거품을 함께 움직인다 (서로 다른 수면 층이 겹쳐 깨지던 문제 해결).
- 낚시 연못·찌·낚싯줄은 보이는 수면 높이에 맞춘다 (`pond.y`).

## 캐릭터

| 대상 | 코드 | 비고 |
| --- | --- | --- |
| 플레이어 아바타 | `index.html`의 `person()` + `look` 5자리 | 지금 기본값이 곰돌이·토끼. **꾸익씨 아바타로 바꾸는 중** (`CHARACTERS.md`, BACKLOG `CHAR-01`) |
| 꾸익씨 동료 (윤꾸익·박꾸익) | `voyage.js` 동료 생성 | 머리 실루엣·네 표정, 쉬기 배회 모듈(`src/client/character/companion-roam.js`, 아직 연결 전) |
| 꾸익씨 옷장 | `src/client/character/wardrobe.js` | 기존 리그에 머리·옷을 입히는 어댑터. 미리보기 `tools/previews/wardrobe.html`. 아직 게임에 연결 전 |
| 복슬이 (펫) | `index.html` `drawPet`, `src/client/pet-motion.js` | 지연이 달라도 부드럽게 보간 |
| 주민·선장·몬스터 | `index.html` 주민, `voyage.js` | 와와쿤·뭉치군, 강아지 선장, 섬별 몬스터 |

## 사실감 먼저, 그다음 귀엽게 (12/19 오너 요청)

디자인·3D 작업은 **먼저 사실적으로** 잡고 그 위에 귀여운 스타일을 얹는다. 목표 느낌은 따뜻하고 아늑한 섬 생활 게임(동물의 숲 같은 분위기).

- **비율·구조:** 나무는 줄기→가지→잎, 집은 기초→벽→지붕처럼 실제 구조를 따른 뒤 둥글고 통통하게 다듬는다.
- **재질:** 나무결·흙·풀·돌·물이 서로 다르게 보이게 (색 + 거칠기 + 질감). 한 색 덩어리로 끝내지 않는다.
- **빛:** 해 방향 그림자, 부드러운 하늘빛, 시간대 색을 맞춘다.
- **지형:** 평평한 원판 대신 자연스러운 언덕·물길·바위 배치.
- **그래도 따라 하지 않는다:** 분위기만 참고하고, 특정 게임의 캐릭터·아트·UI·로고·정확한 모양은 옮기지 않는다(공개 저장소).

## Three.js + Blender 규칙 (12/19 오너 요청: "언제나 three.js와 blender 고려하기")

3D는 **언제나 Three.js 기준**으로 만들고, **나중에 Blender 모델(glTF `.glb`)로 바꿔 끼울 수 있게** 짠다.

- **축·단위를 Blender와 맞춘다.** 1 = 1m, 위가 +Y, 캐릭터 정면은 +Z. (Blender는 Z가 위지만 glTF로 내보낼 때 `+Y Up`이 기본이라 그대로 맞는다.)
- **부품마다 이름을 붙인다.** 예: `dragon-horn`, `dragon-wing`, `pet-tail`. 애니메이션·테스트는 이름으로 찾으니, Blender에서 같은 이름으로 오브젝트를 만들면 코드가 그대로 움직인다.
- **모양 만드는 곳과 움직이는 곳을 나눈다.** 만드는 함수(예: `dressPet`)는 그룹을 돌려주고, 흔들기·걷기는 그 그룹만 돌린다. 나중에 만드는 함수만 `.glb` 로더로 바꾸면 된다.
- **머티리얼은 단색 `MeshStandardMaterial` 위주.** Blender의 Principled BSDF → glTF → Three.js로 그대로 옮겨진다. 특수 셰이더(바람 `wind.js` 등)는 로드한 뒤 덧붙이는 방식으로.
- **폴리곤을 아낀다.** 웹·태블릿에서 돌아가야 하니 캐릭터 하나 약 5천 삼각형 이하, 텍스처 512px 이하가 목표.
- **모델 파일 자리:** `public/models/<이름>.glb` (아직 없음). 로더(`GLTFLoader`)는 첫 `.glb`를 넣을 때 `public/vendor/`에 추가하고, 파일이 없으면 지금처럼 코드로 만든 모양을 쓴다.
- **저작권:** Blender 모델도 같은 규칙 — 실제 캐릭터·마스코트를 그대로 옮기지 않는다(공개 저장소).

## 성능 메모

- 꽃 200개 = 드로우콜 3회 (인스턴싱). 남은 큰 비용: 나무·장식 꽃(약 700 드로우콜), 머티리얼 공유.
- 동기화마다 같은 값을 DOM에 다시 쓰지 않는다 (가방 수량).
- 그림자 맵·픽셀 비율이 태블릿에서 가장 큰 비용. 새 광원은 늘리지 않는 쪽으로.

## 렌더링을 바꿀 때의 순서

1. 장면 테스트(`tests/scene`)에 "무엇이 존재해야 하는지"를 먼저 쓴다 — 예: 물체 개수, 위치, 이동 가능 여부, 드로우콜 상한.
2. 모양을 만든다. 공용 헬퍼를 재사용한다.
3. `node tools/screenshot.cjs`로 캡처해서 본다. 필요하면 `docs/images`에 남긴다.
4. 색감만 바꾼 경우만 `[no-test]`.
