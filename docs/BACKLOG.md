# 백로그 (위에서부터 한다)

카드 하나 = 작은 커밋 여러 개. 커밋 메시지에 카드 ID를 붙인다 (`feat(CHAR-01): …`).
상태: `할 일` → `진행 중` → `검수 대기`(preview 또는 스크린샷) → `완료`(main 반영).
새 아이디어는 `IDEAS.md`에, 할 차례가 된 것만 여기 카드로.

## 진행 중

### OPS-01 · Render 새 서비스 연결과 첫 운영 배포 — 서비스 연결됨, 두 계정 로그인 확인 대기
- 할 일: 오너가 Render에서 Blueprint로 서비스를 만들고 비밀 값을 넣는다 (`DEPLOY.md` "처음 한 번") → `main` 생성 승인 → 첫 배포 → `/healthz` 확인.
- 완료 조건: `https://<서비스>.onrender.com/healthz`가 `main` 커밋을 돌려주고, 두 계정 로그인 후 기존 세이브가 보인다.

## 할 일

### ART-02 · 레퍼런스 기반 본섬 그래픽 (`docs/references/`)
- [x] 바닷가: 모래 띠·모래 비탈·물가 거품, 바깥 잔디를 안쪽과 같게
- [ ] 햇빛 낮추고 그림자 길게, 따뜻한 오후색 (`look.md`)
- [ ] 집 앞 소품 묶음: 우물·통·상자·우편함·벤치 (`world.md`)
- [ ] 해안 쪽 흙 절벽 한 층 (`world.md`)
- [ ] 밤 장면: 남색 주변광, 창문·등만 노랑, 거품 하늘색

### CHAR-01 · 꾸익씨를 플레이어로, 곰돌이·토끼는 펫으로 (오너 1순위)
- 지금: 플레이어 아바타가 `look[4]`에 따라 곰돌이/사람/토끼. 기본값 때문에 둘 다 동물로 보인다 (`CHARACTERS.md`).
- 목표: 두 플레이어는 항상 꾸익씨(윤꾸익·박꾸익 얼굴). 곰돌이·토끼는 복슬이와 같은 펫(따라오기·먹이·쓰다듬기).
- 설계 메모 먼저: ① 옛 세이브 `look[4]` 해석 (곰돌이/토끼 → 데리고 다니는 펫) ② 펫 동기화를 복슬이 구조(`pet-motion.js`, `drawPet`) 재사용 ③ 지금의 "꾸익씨 동료" 역할 정리(오너 확인).
- 테스트: 장면 테스트 — 어떤 `look`이든 플레이어 메쉬에 곰돌이 귀·토끼 귀가 없다 / 곰돌이·토끼 펫이 존재하고 따라온다 / 옛 세이브 `00000`, `11112`를 읽으면 각각 곰돌이·토끼 펫. 통합 테스트 — 두 세션이 상대 펫 종류를 같게 본다.
- 나눠서: (1) 플레이어를 꾸익씨로 고정 (2) 펫 모델 곰돌이·토끼 (3) 펫 선택·저장 (4) 옷장(`wardrobe.js`) 연결.

### SAVE-02 · 롤백해도 새 세이브가 지워지지 않게 (옛 `fix/rollback-46`)
- 첫 운영 배포 전에 하면 좋다. 구버전 저장 경로가 모르는 필드를 보존하는지 테스트부터.

### OPS-02 · preview 모드 로그인 위임 주소를 환경 변수로
- `src/server/auth/gate.cjs`의 `authority`가 옛 운영 URL로 고정. `ISLAND_AUTH_ORIGIN` 환경 변수로 빼고 기본값 유지 (기존 테스트 통과).

### FISH-03 · 희귀·전설 입질 리듬 + 도감 힌트 (옛 `claude/feat-fish-rhythm`, `claude/feat-fish-book-hints`)

### ART-01 · 어종 15종 모양과 낚은 물고기 표시 (옛 `claude/feat-detailed-props` / `test/art43-seaside-polish` 중 하나)

### UX-01 · 크림색 대화창 (선장·주민 공용) (옛 `claude/feat-town-hall`, `claude/feat-boat-trip`의 대화창 부분, 옛#101)

### MOVE-01 · 사람·펫이 바다로 걷지 않고 서로 겹치지 않게 (옛#97, 옛#99) — CHAR-01 뒤 (펫이 늘어나므로)

### ICE-02 · 얼음 종 치기 (옛 `claude/feat-ice-bell-ring`)

### DUEL-02 · 새싹 창 찌르기 모션 + 승패 연출 (옛 `claude/feat-spear-thrust`, 옛#89, 옛#90)

### ISLAND-08 · 다람쥐 섬 (옛 `claude/feat-island-life`, `test/forest-walk-66`, `docs/islands/fog-and-squirrel.md`)

### REFACTOR-01 · `public/index.html`에서 캐릭터(`person`)와 펫 코드를 `src/client/character/`로 분리
- CHAR-01을 하면서 같이. 동작 변화 없음을 장면 테스트로 고정한 뒤 옮긴다.

## 완료

- **OPS-00** 옛 저장소 이전, 폴더 구조, 테스트 층 분리, CI, Render 블루프린트, `/healthz`, 문서 (2026-12-19)
