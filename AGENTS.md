# 꾸익 섬 작업 표준 (ISLAND)

이 저장소는 **Claude가 혼자 개발·배포·유지보수**한다. 사람(오너)은 아이디어를 주고 검수한다. **지속 배포 승인(12/19)**: 한 걸음이 `npm run check` 초록이면 Claude가 바로 `main`에 병합·푸시해서 배포한다(작업 브랜치에만 쌓아두지 않는다).
규칙 문서는 이 파일 하나다. 다른 문서는 이 파일을 설명하거나 상황을 기록할 뿐이다.

## 한 장 요약

```
docs/BACKLOG.md 맨 위 카드 → 관련 코드·테스트 읽기 → (큰 작업이면 설계 메모)
→ ① 실패하는 테스트 → ② 통과시키는 최소 코드 → ③ 정리
→ npm run check → 화면이면 tools/screenshot.cjs로 눈으로 확인
→ 작은 커밋 + 즉시 푸시 (작업 브랜치) → CI 초록 → (큰 변화만 preview 검수) → main → Render 자동 배포 → /healthz 확인
→ docs/BACKLOG.md · docs/STATUS.md 갱신
```

## 1. 브랜치는 3개만

| 브랜치 | 역할 | 누가 쓰나 |
| --- | --- | --- |
| `main` | 운영. Render가 CI 초록일 때만 자동 배포한다 | check 초록인 걸음마다 Claude가 병합·푸시 (지속 배포, 오너 승인 12/19). 강제 푸시 금지 |
| `claude/elegant-volta-2j80js` | Claude의 단 하나의 작업 브랜치 | Claude가 작은 커밋을 계속 푸시 |
| `preview` | 검수판(필요할 때만). 오너가 미리 보고 싶은 큰 화면 변경 | Claude가 작업 브랜치를 그대로 올림 |

- 기능마다 브랜치를 만들지 않는다. 기능 구분은 **커밋 메시지 접두어 + BACKLOG 카드 ID**로 한다 (예: `feat(PET-02): 곰돌이를 펫으로`).
- 작업 브랜치는 `main`보다 앞서기만 한다. `main`이 앞서면 작업 브랜치에 병합해서 따라간다(강제 푸시 금지).
- 옛 저장소 `kkuik-island`의 브랜치 ~100개는 **읽기 전용 기록**이다. 가져올 것은 `docs/LEGACY.md` 표를 따라 이 브랜치로 옮긴다.

## 2. 커밋은 작게, 자주, 바로 푸시

- 테스트가 초록인 의미 있는 한 걸음마다 커밋하고 **바로 `git push`** 한다. 세션이 끊겨도 잃는 일이 없게.
- 빨강 테스트만 있는 커밋은 메시지에 `(red)`를 붙여도 된다. 다음 커밋에서 초록으로 만든다.
- 메시지: `<종류>(<카드ID>): <무엇을 왜>` — 종류는 `feat` `fix` `perf` `refactor` `test` `docs` `ci` `chore`.

## 3. TDD (필수)

**동작이 바뀌는 코드 변경은 그 동작을 증명하는 테스트와 같은 커밋 묶음에 들어간다.** CI의 `scripts/check-tdd.cjs`가 PR에서 검사한다.

1. **빨강** — 원하는 동작을 테스트로 먼저 쓰고 `node --test tests/<층>/<파일>`로 실패를 확인한다(실패 이유까지).
2. **초록** — 통과시키는 가장 작은 코드.
3. **정리** — 초록을 유지하며 이름·중복 정리.
4. 버그는 **재현 테스트**가 1번.

| 바꾸는 것 | 코드 위치 | 테스트 층 |
| --- | --- | --- |
| 게임 규칙 (낚시 확률, 텃밭, 원정, 결투) | `src/server/domain/*.cjs` 순수 함수 | `tests/unit` |
| 지형·물·이동 경계 (두 화면이 같은 값을 써야 하는 것) | `src/shared/*.js` | `tests/unit` |
| 화면 로직 모듈 (가방, 펫 이동, 터치, 동료) | `src/client/<기능>/` | `tests/unit` |
| 저장·복구, 로그인, 두 사람 동기화, HTTP | `island.cjs`, `src/server/storage`, `src/server/auth` | `tests/integration` (`fixtures/staging.cjs`로 실제 서버 실행) |
| 3D 장면 구성 (`public/index.html` + `src/client/voyage.js`) | 장면 코드 | `tests/scene` (`fixtures/scene.cjs`로 실제 Three.js 객체 생성) |

- 새 규칙을 `public/index.html`이나 `island.cjs`에 바로 쓰지 말고 **`src/`에 모듈로 만들어 테스트한 뒤** 진입점에서 부른다. 큰 두 파일은 줄여 나가는 대상이다.
- 테스트 이름은 동작을 문장으로: `'쉬는 꾸익씨는 사라지지 않고 근처를 걷는다'`.
- 가짜 데이터만. 실제 계정·세이브·키 금지.
- 색감·모양처럼 자동 검사가 의미 없는 변경만 커밋 메시지에 `[no-test] 이유`를 쓰고 `tools/screenshot.cjs` 캡처로 확인한다.

## 4. 개발 원칙

- **먼저 읽는다.** 이미 있는 함수(`ball`, `mesh`, `canopy`, `person`, `HomeTerrain`, `IslandWater` …)를 재사용한다. 지도는 `docs/ARCHITECTURE.md`, `docs/RENDERING.md`.
- **진짜 문제를 한 문장으로.** 모호하면 코드 대신 오너에게 질문한다.
- **가장 단순한 해결.** 지금 필요 없는 설정·추상화 금지(YAGNI). 증상이 아니라 원인을 고친다.
- **두 사람 게임이다.** 경계 상황을 테스트로: 동시에 행동, 한 명 나갔다 들어옴, 서버 재시작, 느린 네트워크, 잘못된 입력. 연출은 두 화면에 **한 번씩만**.
- **세이브는 절대 잃지 않는다.** 저장 형식을 바꾸면 옛 세이브를 읽는 테스트와 롤백(구버전이 새 세이브를 덮어쓰지 않음) 테스트를 같이 쓴다.
- **오리지널.** 다른 게임의 이름·캐릭터·모델·음악·UI를 복제하지 않는다. 레퍼런스는 "느낌"만, 모든 모델은 기본 도형으로 직접 만든다.
- **범위를 지킨다.** 지나가다 본 문제는 `docs/BACKLOG.md`에 카드로 남긴다.

## 5. 완료 기준 (Definition of Done)

- [ ] `npm run check` 통과 (비밀 검사 + 문법 + 전체 테스트)
- [ ] 화면 변경이면 `node tools/screenshot.cjs`로 캡처해서 직접 확인
- [ ] 두 사람 기능이면 integration 테스트로 두 세션을 돌림
- [ ] 저장 형식 변경이면 옛 세이브·롤백 테스트
- [ ] `docs/BACKLOG.md` 카드 상태, `docs/STATUS.md` 갱신
- [ ] 확인 못 한 것(실기기, 실제 2인 플레이 등)을 숨기지 않고 보고

## 6. 배포

`docs/DEPLOY.md`가 절차다. 요약: `main` 푸시 → GitHub CI `verify` 초록 → Render가 그 커밋을 배포(`autoDeployTrigger: checksPass`) → CI `live-check`가 `/healthz`의 커밋이 같은지 확인.
- 배포는 서버를 재시작한다. 둘이 플레이 중일 수 있으면 오너에게 먼저 묻는다.
- 롤백은 코드만. **DB(세이브)는 건드리지 않는다.**

## 7. 공개 저장소 규칙

이 저장소는 **공개**다. 다음은 코드·커밋·문서·스크린샷·이슈에 절대 넣지 않는다:
실제 세이브, 초대 주소(비밀 키 포함), API 키·비밀번호, **실명·연락처·사는 곳**, 다른 게임 화면을 캡처한 레퍼런스 이미지.
비밀은 Render 환경 변수에만. `npm run check`가 흔한 실수를 잡지만 커밋 전에 한 번 더 본다.

## 8. 폴더 구조는 규칙이다

초보자도 읽을 수 있게 유지한다. 쉬운 안내서는 `docs/START-HERE.md`.

- 새 파일은 정해진 서랍에만: 화면 부품 `src/client/<기능>/`, 공용 지형 `src/shared/`, 규칙 `src/server/domain/`, 저장 `src/server/storage/`,
  테스트 `tests/<unit|integration|scene>/<기능>.test.cjs`, 개발 도구 `tools/`, 문서 `docs/`, 스크린샷 `docs/images/`.
- 맨 바깥(루트)에 새 파일·폴더를 만들지 않는다. 꼭 필요하면 이 표와 `tests/unit/repo-structure.test.cjs`를 같이 고친다.
- 주요 폴더마다 `README.md`가 있다. 파일을 더하거나 옮기면 그 폴더 README 표도 같은 커밋에서 고친다.
- 문서는 쉬운 말 먼저, 기술 용어는 뒤에. 표·이모지 제목으로 한눈에 보이게.
- `tests/unit/repo-structure.test.cjs`가 위 규칙을 매번 검사한다.

## 9. 보고 형식 (작업이 끝날 때)

```
카드: <ID 제목>
바꾼 것: <한두 줄>
테스트: 먼저 실패한 테스트 / npm run check 결과
확인한 것: <스크린샷, 두 세션 등>
확인 못 한 것: <실기기, 실제 배포 등>
다음: <BACKLOG 다음 카드>
```
