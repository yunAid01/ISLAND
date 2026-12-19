# 레퍼런스 모음

오너가 주는 레퍼런스(링크·이미지·글·메모)를 Claude가 받아 분류해 두는 곳.
**레퍼런스는 "느낌"만 가져온다** — 다른 게임의 이름·캐릭터·모델·UI·음원은 복제하지 않는다 (`AGENTS.md` 4절).

## 방향

- **목표: 둘이 매일 들어와 노는 아늑한 섬 생활 게임.** 텃밭·낚시·채집·꾸미기·바닷가 산책 같은 놀이 방식은 섬 생활 게임 장르에서 마음껏 배운다.
- 생김새는 우리 것: 캐릭터(꾸익씨·펫), 모델, UI 그림, 이름, 음악은 직접 만든다. 특정 게임처럼 보이게 따라 만들지 않는다.

## 받는 법

1. 오너는 정리 없이 그냥 던진다 (대화에 붙여넣기, 링크, 이미지, 한 줄 메모).
2. Claude가 아래 분류 중 하나로 옮기고, 항목마다 **무엇이 좋은지 한 줄**을 적는다.
3. 바로 작업으로 이어질 만하면 `BACKLOG.md` 카드에 이 문서 항목을 링크한다. 아이디어 수준이면 `IDEAS.md`.

## 걸러내는 것 (이 저장소는 공개)

- 실명·사는 곳·사진 속 개인 정보 → 지운다.
- 다른 게임·작품의 스크린샷/이미지 파일 → 저장소에 올리지 않는다. 대신 출처 이름과 **어떤 느낌인지 글로** 남긴다.
- 직접 그린 스케치·직접 찍은 사진(개인 정보 없음)만 `docs/references/<분류>/`에 파일로 둔다.

## 분류

| 파일 | 담는 것 |
| --- | --- |
| [`references/characters.md`](references/characters.md) | 꾸익씨·펫·동료의 생김새, 비율, 표정, 동작 |
| [`references/world.md`](references/world.md) | 섬·지형·물·식물·건물, 원정지 분위기 |
| [`references/look.md`](references/look.md) | 색감·조명·하늘·날씨·카메라 구도 |
| [`references/ui.md`](references/ui.md) | 화면 구성, 버튼, 가방, 터치 조작, 글꼴 |
| [`references/motion.md`](references/motion.md) | 애니메이션·연출·이펙트·전환 |
| [`references/sound.md`](references/sound.md) | 소리·음악의 분위기 (음원 파일은 두지 않음) |
| [`references/systems.md`](references/systems.md) | 게임 규칙·놀이 방식 (낚시, 텃밭, 원정, 결투, 2인 협동) |
| [`references/motion-study.md`](references/motion-study.md) | 농사·나무·대화·낚시·집 안·소품·가방·도구 고리 동작을 단계별로 |
| [`references/our-game.md`](references/our-game.md) | 우리 게임을 직접 찍은 화면 (비교용, 날짜별) |

분류가 애매하면 가장 가까운 곳에 넣고 다른 파일에서 한 줄로 가리킨다.

## 항목 형식

```
### <짧은 제목>  (받은 날짜)
- 출처: <작품/링크/오너 메모>
- 좋은 점: <한 줄>
- 우리 섬에 쓴다면: <한 줄, 기본 도형으로 어떻게>
- 연결: <BACKLOG 카드 ID 또는 IDEAS 항목, 없으면 비움>
```

## 옛 저장소에서 가져온 것

- 옛 `kkuik-island`의 `docs/design-reference-gallery` 브랜치: 플레이 캡처 70장 + 오너가 그린 꾸익씨 캐릭터 시트 1장.
- 캡처 70장은 다른 게임 화면이라 여기에 복사하지 않고 번호(001–070)로 글만 정리했다. 원본은 옛 저장소 그 브랜치의 `docs/design-references/`에 있다(비공개).
- 출처 영상: [새벽에 하는 섬 꾸미기](https://www.youtube.com/watch?v=LSntRj8UTSs), [여름아 안녕](https://www.youtube.com/watch?v=oQzEOST6P5o).
- 캐릭터 시트는 오너 그림이라 [`references/characters/kkuik-sheet.webp`](references/characters/kkuik-sheet.webp)에 그대로 두었다.

## 받은 링크 (영상은 Claude가 직접 볼 수 없음 — 오너가 시간·장면을 알려주거나 캡처를 주면 분류)

- https://youtu.be/LSntRj8UTSs (2026-12-19) — 옛 저장소 캡처 001–070의 출처 영상 중 하나. 이미 정리됨
  - [새벽에 하는 섬 꾸미기 · 2:01:18부터](https://www.youtube.com/watch?v=LSntRj8UTSs&t=7278s) — 섬 꾸미기 작업 시 참고할 지정 구간 (2026-12-20)
