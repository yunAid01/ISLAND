# 🖼️ public — 무대 세트

브라우저가 맨 처음 받는 파일들. 서버(`island.cjs`)가 여기서 꺼내 보내 준다.

| 파일 | 내용 |
| --- | --- |
| `index.html` | 게임 화면 전체: 본섬 3D 장면, 캐릭터, 버튼, 두 사람 동기화 루프 |
| `vendor/three.min.js` | 3D 엔진 Three.js (외부 라이브러리, 고치지 않는다) |
| `vendor/LICENSE-three.txt` | Three.js 라이선스 |

**규칙:** 새 기능은 여기 `index.html`에 바로 쓰지 않고 `src/client/`에 부품으로 만든 뒤 불러온다.
새 브라우저 파일을 추가하면 `island.cjs`의 `assets` 목록에도 등록해야 서빙된다.
