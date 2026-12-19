# 🏠 src/server — 규칙책과 금고 (서버에서만)

| 폴더 | 내용 |
| --- | --- |
| `domain/` | 게임 규칙: `profile`(프로필 자리), `farm`(텃밭), `voyage`(섬·물고기·확률), `duel`(결투), `gag`(연출 시각) |
| `storage/` | 세이브: `progress.cjs`(로컬 파일), `supabase-checkpoint.cjs`(인터넷판 창고) |
| `auth/` | 인터넷판 로그인 문지기 (`gate.cjs`) |

**규칙:** 규칙은 입력→출력만 있는 함수로 (테스트하기 쉽게). 세이브를 바꾸면 옛 세이브를 읽는 테스트를 먼저 쓴다.
