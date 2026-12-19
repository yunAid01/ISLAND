# CI/CD와 Render 배포

```
작업 브랜치 푸시 ──► GitHub CI `verify` (npm run check)
                         │ 초록
오너 승인 ──► main 푸시 ──► CI `verify` 초록 ──► Render가 그 커밋을 배포 (autoDeployTrigger: checksPass)
                                              └─► (몇 분 뒤) `Live check` 워크플로를 수동 실행: /healthz commit == main?
```

- CI가 빨강이면 Render는 배포하지 않는다.
- Render 무료 플랜: 15분 접속이 없으면 잠들고 첫 접속이 30초쯤 걸린다. 유료 전환은 오너 승인 없이 하지 않는다.
- 세이브는 Supabase에 있다. Render 재시작·재배포로 세이브가 사라지지 않는다.

## 처음 한 번 (오너가 할 일)

1. **Supabase**: 전용 프로젝트에서 SQL 편집기로 `deploy/supabase/001_checkpoint.sql` 실행. 새 가입은 끄고 두 계정만 만든다.
   (옛 프로젝트를 그대로 쓰면 지금까지의 세이브가 이어진다.)
2. **Render**: Dashboard → **New → Blueprint** → `yunAid01/ISLAND` 선택. `render.yaml`대로 `island` 웹 서비스가 생긴다.
   물어보는 비밀 값을 Render 화면에만 입력:

   | 이름 | 내용 |
   | --- | --- |
   | `SUPABASE_URL` | `https://<프로젝트>.supabase.co` |
   | `SUPABASE_PUBLISHABLE_KEY` | 로그인 확인용 공개 키 |
   | `SUPABASE_SECRET_KEY` | 서버 전용 키. 브라우저·Git·채팅에 절대 넣지 않기 |
   | `ALLOWED_PROFILE_YUN_USER_ID` / `ALLOWED_PROFILE_PARK_USER_ID` | 두 사람의 Supabase 사용자 ID |

3. Render 서비스 Settings에서 **Auto-Deploy = After CI checks pass**인지 확인 (블루프린트가 설정함).
4. 운영 주소: **https://island-v3ow.onrender.com** (2026-12-19 연결됨). CI `live-check`는 이 주소를 기본값으로 쓴다.
   서비스를 새로 만들면 GitHub → Settings → Secrets and variables → Actions → **Variables**에 `RENDER_URL`을 넣어 덮어쓴다(끝에 `/` 없이).
5. 옛 서비스 `kkuik-island.onrender.com`은 새 서비스 확인 뒤 Suspend (지우지 말고).

## 배포할 때 (Claude가 하는 일)

1. 작업 브랜치에서 `npm run check` 초록, CI 초록 확인.
2. 둘이 플레이 중이 아닌지 오너에게 확인 (배포는 서버 재시작).
3. `main`에 작업 브랜치를 병합해 푸시 (지속 배포 승인 12/19 — 걸음마다).
4. 3~5분 뒤 Actions의 `Live check`(live-check.yml)를 실행해 ✅인지 본다 → `STATUS.md`에 배포 커밋 기록.
   - ⚠️ CI(ci.yml)에 Render를 기다리는 job을 넣지 않는다. Render `checksPass`는 커밋의 모든 체크를 기다리므로 서로 기다리다 배포가 멈춘다(12/19에 실제로 멈췄다).

## 로그인 없이 시작 (OPEN-01, 오너 결정 12/19)

- 운영 주소에 들어가면 바로 캐릭터 선택(윤꾸익·박꾸익). 로그인 없음. 저장은 그대로 Supabase.
- 주소를 아는 사람은 누구나 들어올 수 있다 → 주소는 둘만 공유. 다시 잠그려면 Render 환경 변수에 `ISLAND_LOGIN=on`을 넣고 재시작.
- 검수판(preview)과 Supabase 설정이 빠진 서버는 예전처럼 닫혀 있다(fail closed).

## 검수판은 두지 않는다

브랜치는 작업 브랜치 하나와 `main` 하나뿐이다(오너 결정 12/19). 검수는 운영에서 하고, 잘못되면 롤백한다.

## 롤백

`MAINTENANCE.md` → "배포가 잘못됐을 때".
