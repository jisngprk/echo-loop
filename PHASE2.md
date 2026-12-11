# OpenGame Game Jam #1 — Phase 2 진행 기록 (ECHO LOOP)

- **최종 갱신:** 2026-12-11 02:45 KST (v2.3, LOOP 3 완료)
- **마감:** 2026-12-19(토) 16:59 KST · **상금:** $100,000 (1등 $25,000) · 장르: Puzzle & casual
- **게임:** ECHO LOOP v2.3 — `game/index.html` 단일 파일, 35,536바이트, 외부 참조 0개
- **상태:** 게임 완성 + 제출 준비물 완료. **미제출** (Park 직접 단계 대기)
- **작업 방식 (Park 지시 2026-12-11):** 모든 개발·기획·문서·대회 작업은 Astra(GPT-6-Astra) xhigh.
  `~/.codex/config.toml` 확인 완료 (`model="gpt-6-astra"`, `model_reasoning_effort="xhigh"`, 변경 없음).
  Codex CLI로 넘기는 작업이 있으면 이 설정을 그대로 사용한다. **루프 3에서 Codex CLI 위임 시도했으나
  환경 결함으로 실패해 Muse가 직접 작업함 (아래 §2.6 참조).**

## 1. Phase 2 작업 요약 (v1.0 → v2.1)

| 작업 | 결과 |
|---|---|
| 실제 브라우저 플레이 테스트 (headless Chromium + Puppeteer) | 29/29 통과 — 메뉴, 키보드 플레이, L1 클리어(8수/par 12/★★★/+1,800점), R Echo 생성, U 되돌리기, Space 대기, 벽 충돌 차단, 음소거 토글, 방법 안내, 엔드리스 시작, 리사이즈 3종(1366×768 / 1024×640 / 1920×1080), localStorage 저장·재로드 유지, 콘솔 에러 0건, 로드 ~1–2초 |
| 12레벨 전수 실브라우저 플레이스루 | 14/14 통과 — 전 레벨 BFS 최적 키 입력으로 클리어, 전부 ★★★, 총 36/36★, 23,400점, JS 에러 0건. 가시 사망 테스트: L3 사망 → Echo 1체 생성·리스폰·코어 초기화 확인 |
| 버그 수정 (v1) | How to Play → Back 버튼 사망 버그 수정 (`fn:showMenu()` 즉시호출 → `fn:showMenu`) — 클릭 시 `b.fn is not a function`으로 메뉴 복귀 불가였던 결함 |
| v2.0 폴리싱 | 클릭-투-이동(임의 타일 BFS 경로탐색·가시 회피), 일시정지(P/Esc + 오버레이), HUD MOVES `n/par` + LOOP 표시, PLAY 버튼이 최고 해금 레벨로, 음소거 localStorage 저장, WebAudio 앰비언트 드론 토글(기본 OFF), 발소리 음높이 변화, Echo 생성 효과음 |
| 밸런스 (par 재조정) | BFS 최적수 기준 전수 재산정 → L3 18→16, L5 28→30, L6 26→22, L7 24→22, L8 30→23, L9 32→22, L11 38→27, L12 42→35 (L1 12, L2 19, L4 24, L10 36 유지). 최적수 8~31, par는 최적+4~8 여유 — 3★는 완벽 플레이 시 달성 가능 |
| EVALUATION LOOP (v2.1) | 아래 §2 참조 — 엔드리스 생성기 수정, 열쇠 실기능화, 사망 연출 입력 잠금 등 |

## 2. EVALUATION LOOP — 독립 평가(36/60) 반영

평가 보고서: `EVALUATION.md` (v1 스냅샷, 2026-12-11 01:50 KST) + `../EVALUATION-2026-12-11.md` (전체 5위/36점).
평가 시점 이후 v2.0에서 이미 해결된 지적: 실브라우저 테스트 전무(→29/29 + 14/14 수행),
Back 버튼 버그, 일시정지 없음, par 과다 여유. 아래는 v2.1에서 추가로 처리한 핵심 결함이다.

### 2.1 엔드리스 생성기 — 클리어율 15/30 → 100/100 (핵심 결함 수정)

- **평가 지적:** 실제 `genLevel()` 30개 시드 검사 결과 15개 클리어 불가(벽에 갇힘 3건, 가시 차단 12건).
  RESEARCH의 "always solvable" 주장은 거짓이었다. 무작위 벽·가시 배치에 연결성 검증이 없었다.
- **수정 (`game/index.html`):**
  - `genLevel` → `genLevelRaw`로 개명 (스스로 solvable을 보장하지 않음을 주석에 명시).
  - `solvable(map)` 추가 — 상태공간 BFS `(x, y, 코어 마스크)`로 "모든 코어 수집 후 가시를 밟지 않고
    출구 도달 가능"을 검증 (가시는 이동 불가 타일로 취급, 출구는 코어 전부 수집 후에만 통과).
  - `genLevelSafe(w, h)` 추가 — 생성→BFS 검증→불가면 재생성 루프, **재생성 상한 40회**,
    40회 전부 실패 시 **폴백: 보장 클리어 가능한 빈 방**(내부 벽·가시 없음, 코어 3개) 반환.
  - `loadLevel`의 엔드리스 분기가 `genLevelSafe`를 사용.
- **재검증 결과 (Node, 실제 게임 파일에서 함수 추출해 실행):**

| 검사 | 결과 |
|---|---|
| 구(raw) 생성기 베이스라인, 30개 독립 시드 | **15/30 클리어 가능** — 평가 결과와 정확히 일치 (실패 인덱스 0,1,2,5,6,8,12,14,16,17,18,21,22,25,27) |
| 수정 후, 100개 연속 섹터 (seed=1 세션, 실제 플레이 순서) | **100/100 클리어 가능** |
| 수정 후, 100개 독립 시드 (9–12 × 7–9 크기 혼합) | **100/100 클리어 가능** |
| 폴백 강제 발동 테스트 (검증을 항상 실패로 조작) | 폴백 맵 클리어 가능 확인 |
| 고정 12레벨 회귀 | **12/12 클리어 가능** |
| 실브라우저 엔드리스 섹터 1–3 (예측 맵으로 키 입력 재생) | 3/3 클리어 (12수, 12수, 14수 — par 20) |

- **전후 요약:** 엔드리스 클리어율 **15/30 (50%) → 100/100 (100%)**, 고정 레벨 12/12 유지.

### 2.2 열쇠 — 장식 → 실제 게임 요소로

- **평가 지적:** "keys open a bonus shortcut" 주석과 달리 문·게이트 로직이 없고 점수에도 미반영 — 순수 장식.
- **수정:** 열쇠는 이제 **가시 1회 방어막**이다. 획득 시 +100점, 가시를 밟으면 열쇠 1개가 소진되며
  사망하지 않고 타일 위에 생존 ("KEY absorbed the spike! N left" 토스트). 거짓 주석·방법 안내·메뉴
  문구를 전부 수정. (대안 "없애기"보다 게임 깊이(리스크 계산)에 기여하는 방향을 선택.)
- **검증 (실브라우저, L6 Locked Garden):** 열쇠 획득 → HUD 점수 100 확인 → 가시 위로 이동 → 사망 없이
  생존, Echo 0체 유지. 11개 v2.1 브라우저 테스트 중 일부로 통과.

### 2.3 평가가 지적한 기타 항목

| 지적 | 처리 |
|---|---|
| 사망 연출 650ms 동안 입력이 잠기지 않아 이동·출구 도달 가능 (레이스) | `dying` 플래그 추가 — 사망 연출 중 `tryMove`·키 입력 전부 무시. 브라우저 테스트로 확인 (연출 중 키 입력 후 moves 4 유지) |
| 사망 시 Echo 생성 조건 `path.length > 2` — 2수 이하 사망은 유령 없음 | `> 0`으로 변경 — 어떤 길이라도 죽으면 유령이 된다. R 재시작도 동일 |
| 사망 패널티 `score -50` 무의미 (레벨 중 score는 항상 0) | 열쇠 +100으로 레벨 중 score가 생겨 패널티가 실질화됨 |
| "학습·적응형 AI" 과장 — 실제는 정확한 경로 재생 | RESEARCH.md 정정 ("학습하지 않고 경로를 그대로 되풀이"), README에도 "Echoes are exact path replays, not a learning AI"로 명시 |
| `tests/`가 비어 있어 검증 주장 재현 불가 | `tests/`에 스크린샷 13장 + 결과 JSON 3개 저장 (`playtest-v1.json`, `playthrough-v2.json`, `playtest-v21.json`). 테스트 스크립트는 `/tmp/og-test/`에 보관 (재실행 가능) |
| 제출 준비도 2/60 | README·DEMO-SCRIPT·SUBMIT·LICENSE·공개 repo 준비 완료 (아래 §3) |

### 2.4 v2.1 브라우저 테스트 결과

- **11/11 통과** (`tests/playtest-v21.json`): 열쇠 경로 BFS 존재, 획득 +100, 도달 가능 가시 확인,
  열쇠 방어 생존, 사망 연출 입력 잠금, 엔드리스 섹터 1–3 예측 맵 클리어 가능 + 실브라우저 클리어.
- **회귀:** 기존 playtest 29/29, 12레벨 플레이스루 14/14를 v2.1 코드로 재실행 — 전부 통과, JS 에러 0건.
- **브라우저 테스트 누적:** 29 + 14 + 11 = **54개 체크 전부 통과.**

## 2.5 LOOP 2 — 개선 루프 2 (v2.2, 2026-12-11 02:20 KST)

**루프 1 평가:** 엔드리스 15/30→100/100, 열쇠 실기능화, 사망 연출 잠금, 제출 준비 완료로
완성도·제출 준비도 결함은 해소. **여전히 가장 약한 것 = 평가 기준 Depth 5 / Fun 5 / Visual 5**
(시스템이 에코 회피 하나뿐, 사람 플레이 기준 재미 미검증, 비주얼이 코드상 평범 + 이모지 아이콘).

**선택한 접근법 (루프 1의 생성기 수정·브라우저 테스트와 다른 각도 — 재미·연출):**
1. **새 메커닉 FREEZE (F)** — 모든 Echo를 2수 동안 얼림. 시도(루프)당 2회 충전, 사망·R 재시작 시
   충전, 사용 시 1수 소모, U 되돌리기로 환불(스냅샷에 동결 상태 포함). 에코가 없을 때 F는
   아무것도 소모하지 않고, 충전이 0이면 F는 무시된다. HUD에 `❄ FREEZE n` 표시, 방법 안내·README 반영.
   난이도 곡선은 유지: 동결은 이동 수를 줄이지 않고(1수 비용) 충전이 시도당 2회로 제한돼,
   기존 BFS 최적 해법은 동결 없이 그대로 통한다(par·별 기준 변경 없음).
2. **시각·사운드 연출 강화** — 이모지 아이콘(🗝👻🔒🏆)을 캔버스 드로잉으로 교체(열쇠·유령·자물쇠
   직접 그리기, 잠긴 레벨은 ✕), Echo 잔상(최근 4칸 페이드), 코어 펄스·출구 개방 시 펄스 링,
   메뉴 별자리 배경(드리프트+반짝임), 동결 시 얼음 파티클 + 3음 글리산도 효과음.

**테스트 중 발견해 수정한 실제 결함 (루프 2의 수확):**
- **Echo 스폰 지점 즉사 버그:** Echo는 시작 타일에 생성돼 3수 유예 동안 그 자리에 서 있는데,
  플레이어가 시작점으로 되돌아가면(되돌리기·백트래킹) 움직이지 않은 Echo에 닿아 즉사했다.
  v2.1에서도 존재하던 결함으로, FREEZE 테스트가 백트래킹 패턴을 밟으며 드러냄.
- **수정:** Echo는 탄생 후 3수 동안 "페이드인(무해)" 상태 — 충돌 판정을 `moves > born+3`일 때만
  적용(이동·대기·동결 해제 후 모두 동일). 렌더링도 페이드인 Echo는 반투명(0.45)으로 표시해
  무해함을 시각적으로 전달. 방법 안내·README에 "3수 페이드인 동안 무해" 명시.
- 이 수정 후에도 Echo 추격·처치는 그대로 동작한다(유예 종료 후 동일 경로로 잡음 — v2.2 테스트
  "동결 해제 후 Echo 재개 i=1" 및 기존 플레이스루 스파이크 사망 테스트로 확인).

**시도했으나 채택하지 않은 다른 접근법:**
- **새 레벨 메커닉으로 포털/워프 타일:** 라우팅 깊이는 커지나 12레벨 재설계+BFS 검증 전면
  수정이 필요해 루프 2 스코프 초과. 루프 3 후보로 보류 (아래 참조).
- **난이도 곡선(par) 재조정:** FREEZE가 쉬워지게 만들 수 있으나, 충전 2회·1수 비용 제한으로
  par 변경 없이 균형이 유지됨을 플레이스루로 확인해 par는 건드리지 않음.
- **BGM 멜로디 추가:** 앰비언트 드론이 이미 있고, 멜로디 루프는 심사위원 취향 리스크·파일
  크기 증가 대비 효과가 작아 보류. 대신 동결 효과음만 추가.

### 2.5.1 v2.2 브라우저 테스트 결과

- **FREEZE 전용 16/16 통과** (`tests/playtest-v22.js` → `tests/playtest-v22.json`, 스크린샷
  `14-freeze-frozen.png`, `15-endless-v22.png`, `16-menu-v22.png`):
  HUD 2회 표시, 에코 없을 때 F 무소모, 사망 후 Echo 1체·2시도·충전 리필, 유예 중 Echo 정지,
  F 사용(충전 2→1·타이머 2·1수 소모), 동결 2수 동안 Echo 정지 후 재개(i=1, (2,1)),
  두 번째 F(충전 0)·U 환불(충전 1·타이머 0·11수 복원), 충전 소진 시 F 무소모,
  R 재시작 시 충전 리필·Echo 2체, 엔드리스 섹터 1 클리어(12수), JS 에러 0건.
- **12레벨 전수 실브라우저 플레이스루 14/14 통과** (`tests/playthrough-v22.json`):
  전 레벨 BFS 최적 키 입력으로 클리어, 전부 ★★★, 총 36/36★, 메뉴 총점 23,800점,
  JS 에러 0건. (PHASE2 §1의 "23,400점"은 레벨 클리어 보상 합계이고, 메뉴 총점 23,800점은
  열쇠 +100×4 포함 — 같은 기준이 아니니 혼동 주의.)
- **엔드리스 생성기 재검증 (Node, `verify-endless.js`):** 구 생성기 15/30(베이스라인 재확인),
  안전 생성기 연속 100섹터 100/100, 독립 시드 100개 100/100, 폴백 클리어 가능, 고정 12레벨 12/12.
- **브라우저 테스트 누적:** 54 + 16 + 14 = **84개 체크 전부 통과.**

### 2.5.2 루프 3 방향 (아이디어 변경 없음 — FREEZE 방향 유지)

- **루프 3 후보 1순위: 포털/워프 타일 메커닉** — 짝을 이룬 워프 타일 2~3쌍을 L9·L11·L12와
  엔드리스 생성기에 도입. 라우팅 깊이·재미를 한 단계 더 올리는 방향. 단, BFS 검증(`solvable`·
  `findPath`)에 워프 전이를 반영해야 하고, 12레벨 전수 재검증이 필수라 루프 3의 주 작업이 된다.
- **후보 2: 난이도 곡선 실측 조정** — FREEZE 사용 시 par 달성률이 얼마나 쉬워지는지
  시뮬레이션(동결 사용 시 최적수 재산정)으로 확인하고, 필요 시 후반 레벨 par만 -1~-2 조정.
- **후보 3: 데모 영상 촬영** — 스크립트는 준비됨(`DEMO-SCRIPT.md`). Park 결정 필요.
- **제출 파이프라인이 여전히 최대 리스크** — 루프 3과 병행해 Park 계정·CLI 배포·제출을
  12-18까지 마치는 것이 우선이다.
- **작업 방식:** 루프 3부터 Park 지시에 따라 Astra(GPT-6-Astra) xhigh로 진행
  (`~/.codex/config.toml` 고정 설정 그대로 사용, 변경 금지).

## 2.6 LOOP 3 — 개선 루프 3 (v2.3, 2026-12-11 02:45 KST)

**루프 2 평가:** FREEZE 메커닉·캔버스 드로잉 아이콘·Echo 잔상/펄스/별자리·동결 효과음으로
재미·연출이 올랐고, Echo 페이드인 무해화 결함까지 잡혔다. **여전히 가장 약한 것 = 평가 기준
Depth 5 / Fun 5** (라우팅 선택지가 에코 회피 + 동결 2가지뿐, 후반 레벨이 직선적인 최단경로
퍼즐에 머무름). 비주얼은 루프 2에서 코드상 평범함을 벗어났으나, 시스템 깊이가 다음 병목.

**Codex CLI 위임 시도 및 실패 (환경 결함, 작업 방식 특기):**
- Park 지시대로 Astra xhigh(`~/.codex/config.toml` 그대로)로 Codex CLI 위임을 먼저 시도함.
  `codex --version`은 동작(0.164.0-alpha.9)하고 stdin 파이프로 `codex exec`도 응답(PONG)했으나,
  실제 작업에서는 `failed to spawn code-mode host /opt/hatch-image/bin/codex-code-mode-host:
  host executable was not found` 오류로 명령 도구가 2회 실패하고, 워크스페이스가 read-only
  샌드박스로 설정돼 파일을 읽지도 쓰지도 못했다. Codex 스스로 "Files changed: 0. Tests run: 0"으로
  보고하고 중단함 (로그: `/tmp/og-loop3-codex.log`, 세션 01a260fd-17f6-7543-981f-596214633c4f).
  다른 에이전트들의 동일 보고와 일치하는 환경 결함이다. **Muse가 직접 작업을 수행함.**
  같은 이유로 이 루프의 "Astra xhigh" 적용은 Codex 경유가 아니라 직접 작업으로 대체됐음을 명시한다.
  (`codex-code-mode-host` 설치·샌드박스 쓰기 권한은 환경 점검 필요 — Park/Muse 본체 측 확인 사항.)

**선택한 접근법 (루프 2의 FREEZE·연출과 다른 각도 — 라우팅 깊이):**
1. **새 메커닉 WARP GATE (⤳)** — 숫자 쌍(1·2·3, 숫자+색상 매칭) 게이트. 밟으면 같은 수·같은
   비용으로 쌍둥이 게이트로 즉시 순간이동(양방향). L9·L11·L12 + 엔드리스 전 섹터에 1쌍씩.
   - L9 "Two Keys": 출구 방을 벽으로 봉인하고 게이트가 유일한 출입구 (워프 필수형). 최적 17→22수,
     워프 없이는 클리어 불가(BFS `NONE`) — 게이트가 장식이 아니라 퍼즐의 열쇠.
   - L11 "Mirror City": 장거리 지름길 (1,6)↔(10,3). 최적 21→17수.
   - L12 "Last Broadcast": 중반 백트랙 단축 (1,5)↔(7,3). 최적 27→21수.
   - 엔드리스: `genLevelRaw`가 섹터마다 '1' 쌍 1개를 무작위 빈 타일에 배치. 워프 간선은
     양방향이라 도달 가능성을 줄일 수 없고, `solvable()`이 워프 전이를 포함해 검증하므로
     클리어율은 그대로 유지된다 (아래 검증 참조).
2. **BFS 전면 워프 대응** — `solvable(map)`·`findPath`(클릭-투-이동)가 워프 전이를 반영.
   `findPath`는 밟는 타일(워프 진입점) 기준으로 경로를 재구성해 오토워크가 게이트를 밟아
   순간이동하도록 했다. Echo는 경로에 **워프 후 위치**를 기록하므로 유령도 플레이어와
   똑같이 순간이동한다 (별도 로직 없이 `path` 기록 방식만으로 해결).
3. **par 재조정 (BFS 최적 기준, 기존 +4~+8 여유 패턴 유지)** — L9 22→27, L11 27→22,
   L12 35→27. L1~L8·L10은 변경 없음.

**시도했으나 채택하지 않은 다른 접근법:**
- **L12 워프 1안 (5,5)↔(8,5)**: 최적 27수 그대로, 워프 미사용 — 장식에 불과해 폐기.
  7개 배치 후보를 BFS로 비교한 뒤 (1,5)↔(7,3)(최적 21수, -6수)을 채택. (2,5)↔(8,3)은
  -10수(최적 17수)로 피날레가 너무 짧아져 제외. 비교 스크립트: `tests/try-l12-warps.js`
  (개발용 스크립트는 `~/workspace/.og-tmp/og-test/`에 보관).
- **L12 코어 봉인형 (L9와 같은 방식)**: (9,3) 코어를 벽으로 봉인하는 안도 검토했으나,
  피날레에 L9와 같은 트릭을 반복하는 것보다 지름길형이 라우팅 다양성에 낫다고 판단해 미채택.
- **BGM 멜로디 추가**: 루프 2에서 보류한 그대로 유지 (드론 있음, 취향 리스크·파일 크기 대비 효과 작음).

**테스트 중 발견해 수정한 실제 결함 (루프 3의 수확):**
- **테스트 루트 설계 오류 (게임 결함 아님):** Echo 워프 재생 테스트의 1차 루트가 행 5 열 4를
  벽으로 오인해 27수에서 멈추고 사망하지 않았다. 디버그 스크립트로 키 입력별 위치를 추적해
  원인(테스트 루트 오기)을 확인하고, 귀환 구간을 행 6 경유(D·L·L·L)로 수정해 30수 사망을
  재현했다. 게임 코드는 건드리지 않았다.

### 2.6.1 후보 2 — FREEZE par 시뮬레이션 결과 (par 변경 없음)

- **방법:** 1회 사망 복구 모델 (`tests/sim-freeze.js`, Node). 시도 1에서 가시에 죽는 최단
  루트(스파이크별) → 그 루트가 Echo가 되어 시도 2에서 추격 → FREEZE 허용/금지 각각 시도 2
  최소 승리 수 BFS. Echo 3수 유예·동결 2수·충전 2회·되돌리기 없음·2번째 사망은 실패로
  가지치기 등 게임 규칙을 그대로 모델링. (한계: 완벽 플레이 BFS 기준이라 FREEZE가
  서투른 플레이를 구제하는 효과는 측정 불가. 열쇠로 가시를 흡수한 뒤 죽는 루트는 미열거.)
- **결과 (1회 사망 후 총 수, par와 비교):**

| 레벨 | par | 최적 | 1회 사망 총수 (FREEZE 유/무) | 판정 |
|---|---|---|---|---|
| L3 | 16 | 11 | 15 / 15 | par 내 (동일) |
| L5 | 30 | 23 | 33 / 33 | par 초과 (동일) |
| L6 | 22 | 17 | 23 / 23 | par 초과 (동일) |
| L8 | 23 | 18 | 21 / 21 | par 내 (동일) |
| L9 | 27 | 22 | 28 / 28 | par 초과 1수 (동일) |
| L10 | 36 | 31 | 35 / 35 | par 내 (동일) |
| L11 | 22 | 17 | 23 / 23 | par 초과 (동일) |
| L12 | 27 | 21 | 25 / 25 | par 내 (동일) |

  (L1·L2·L4·L7은 가시가 없어 시도 1 사망 자체가 불가.)
- **결론: FREEZE는 최적 복구 총수를 어느 레벨에서도 바꾸지 않는다.** 동결은 1수를 쓰므로
  최적수를 줄일 수 없고, 최적 복구 루트는 Echo를 아예 피하는 루트라 동결이 필요 없다.
  FREEZE의 가치는 실수 구제이지 par 완화 수단이 아니다. **따라서 par 조정 없음.**
  참고: L9는 1회 사망 시 par를 1수 초과한다 (L5·L6·L11도 동일) — 사망이 별을 깎는 것이
  정상 설계이므로 조정하지 않음.

### 2.6.2 v2.3 테스트 결과

- **WARP 전용 16/16 통과** (`tests/playtest-v23.js` → `tests/playtest-v23.json`, 스크린샷
  `17-warp-l9.png`, `18-endless-v23.png`, `19-menu-v23.png`):
  L9 게이트 왕복 순간이동(7수·9수), 클릭-투-이동이 봉인 방으로 게이트 경유(이동 중
  순간이동 관측), Echo 워프 재생(30수 사망 → 재생 16수째 i=13, (8,1)로 순간이동),
  L11 클릭-투-이동 출구 9수(게이트 경유), 엔드리스 섹터 1 워프 쌍 1개 + 클리어(12수),
  FREEZE 회귀(무에코 F 무소모·사망 후 충전 리필·동결 동작), JS 에러 0건.
- **12레벨 전수 실브라우저 플레이스루 15/15 통과** (`tests/playthrough-v23.js` →
  `tests/playthrough-v23.json`): 전 레벨 BFS 최적 키 입력으로 클리어, 전부 ★★★,
  총 36/36★, 메뉴 총점 23,625점, JS 에러 0건. (v2.2의 23,800점과 차이 나는 이유는
  L9/L11/L12 par 변경 + 최적 루트의 열쇠 획득 수 변화 때문이다. L12 별 추출은
  최종 레벨 카드 제목의 ★ 때문에 1차 실행에서 오판돼 테스트를 수정하고 재실행해 15/15를
  확정했다 — 게임 결함이 아니라 테스트 추출 버그.)
- **엔드리스 생성기 재검증 (Node, `tests/verify-endless.js` — 게임 파일에서 함수 추출해 실행):**
  안전 생성기 연속 100섹터 100/100, 독립 시드 100개 100/100, 폴백 클리어 가능,
  고정 12레벨 12/12. (구(raw) 생성기 베이스라인은 15/30으로 재확인 — 단, 워프 배치로
  난수 스트림이 바뀌어 실패 인덱스가 v2.1과 다름. 안전 생성기 결과는 동일.)
  섹터 20개 표본 전수에 워프 쌍 1개씩 포함 확인.
- **12레벨 BFS (Node, `tests/solve-v23.js`):** 전 레벨 클리어 가능, 최적 8~31수,
  L9·L11·L12 최적 루트가 워프 사용, L9는 워프 없이 클리어 불가.
- **브라우저 테스트 누적:** 84 + 16 + 15 = **115개 체크 전부 통과.**
- **환경 메모:** `/tmp`가 100% 찼다 (377M `/tmp/rc-tscheck` — 타 에이전트 잔재로 추정,
  삭제하지 않음). 테스트 스크립트·브라우저 프로파일은 `~/workspace/.og-tmp/og-test/`로
  옮겨 실행했고, 의존성 없는 Node 검증 스크립트 3개는 `tests/`에 복사했다.
  Puppeteer 실행 시 `TMPDIR`을 홈 디스크로 지정했다.

### 2.6.3 루프 4 방향 (다음 루프 후보)

- **남은 가장 약한 것:** 사람 플레이 기준 재미·난이도 곡선 미검증 (BFS 최적은 기계 기준).
  실기 플레이 테스트(Park 또는 부모 에이전트)가 여전히 없음.
- **후보:** (a) 데모 영상 촬영 (스크립트 준비됨, Park 결정 필요), (b) 심사위원 관점
  독립 재평가 (v2.3 스냅샷), (c) 첫 1분 온보딩 강화 — L1에 워프 맛보기(선택) 등.
  단, **마감 12-19가 8일 앞으로 다가왔고 게임은 완결 상태이므로, 루프 4보다 제출
  파이프라인(Park 계정·CLI 배포·Published 확인)이 우선이다.**
- **작업 방식:** Codex CLI는 `codex-code-mode-host` 부재로 여전히 위임 불가 상태.
  환경이 복구되지 않으면 다음 루프도 직접 작업으로 진행하고, 복구되면 Astra xhigh로 위임한다.

## 3. 제출 준비물 (완료)

| 항목 | 파일 | 상태 |
|---|---|---|
| 심사위원용 README (영문: 실행법·조작·게임 설명·심사 기준 대응·테스트 근거·정직한 기술 노트) | `README.md` | ✅ 완료 |
| 데모 영상 스크립트 (2분 30초, 샷별 VO 대본 + 체크리스트) | `DEMO-SCRIPT.md` | ✅ 완료 (영상 촬영·편집은 Park 또는 별도 작업 — 아직 촬영 안 함) |
| OpenGame 제출 가이드 (계정+핸들, CLI 배포 승인 2회, 장르, 설명문 초안, Published 확인) | `SUBMIT.md` | ✅ 완료 |
| 라이선스 | `LICENSE` (MIT, © 2026 Jisung Park) | ✅ 완료 |
| .gitignore | `.gitignore` | ✅ 완료 |
| 공개 repo 준비 상태 | 아래 참조 | ✅ 푸시 준비 완료, **푸시 미실행** |

### 공개 repo 준비 상태

- **Repo명:** `echo-loop` (kebab-case)
- **Remote:** `https://github.com/jisngprk/echo-loop` — `git remote -v`로 확인 완료
  (`origin … (fetch)` / `origin … (push)`).
- **로컬 상태:** `git init -b main` 완료. 포함 파일: `game/index.html`, `README.md`,
  `DEMO-SCRIPT.md`, `SUBMIT.md`, `RESEARCH.md`, `EVALUATION.md`, `PHASE2.md`, `LICENSE`,
  `.gitignore`, `tests/`(스크린샷·결과 JSON).
- **비밀정보 점검 (푸시 전):** ✅ 클린 — 토큰·API 키·비밀번호·개인 키 패턴(`ghp_`·`github_pat_`·
  `sk-`·`AKIA`·`BEGIN PRIVATE KEY`) 전수 검색 결과 없음. 게임 파일은 네트워크 호출이 전혀 없어
  키가 들어갈 자리 자체가 없다. `SUBMIT.md`·`.gitignore`에 나오는 "token/secret"은 단어
  (PAT 발급 안내·ignore 패턴)이지 값이 아니다.
- **푸시 미실행 사유:** Park이 푸시 인증(토큰 등)을 아직 제공하지 않음. 푸시하려면 둘 중 하나:
  - (A) Park이 github.com/jisngprk에 빈 repo `echo-loop` 생성 + PAT(classic, `repo` 스코프) 제공 →
    에이전트가 Secure Vault 경유로 `git push -u origin main` 실행.
  - (B) Park이 본인 머신에서 `gh auth login` 후 직접 푸시.
- **초기 커밋:** 아직 만들지 않음 — 푸시 직전 Park 확인 후 `git add -A && git commit` 진행 예정.
  (커밋 없이도 init·remote·파일·검사는 모두 준비된 상태.)

## 4. Park 직접 단계 (미수행 — 에이전트 금지 영역)

| # | 단계 | 상태 | 비고 |
|---|---|---|---|
| 1 | OpenGame 계정 생성 + 핸들 획득 (opengame.io) | ⏳ 미수행 | 가장 먼저 필요, ~5분. 계정 이메일이 주최 측 연락처 |
| 2 | CLI 배포 승인 2회 (a) 로그인 승인 (b) 배포 승인 | ⏳ 미수행 | 에이전트가 배포 준비 후 Park 승인 시 실행 |
| 3 | 잼 제출 + **Published 확인** (장르 Puzzle & casual, 스폰서 트랙 없음) | ⏳ 미수행 | 비공개 프리뷰는 무효. 설명문 초안은 `SUBMIT.md` 참조 |
| 4 | 자동 리뷰 결과 확인 (실패 메일 시 에이전트에 전달) | ⏳ 미수행 | 배포 후 확인 가능 |
| 5 | 마감 전 최종 공개 확인 (12-18까지, 마감 12-19 16:59 KST) | ⏳ 미수행 | 12-19 당일은 수정 금지, 상태만 확인 |
| 6 | (선택) GitHub repo `echo-loop` 생성 + PAT 제공 → 푸시 | ⏳ 미수행 | 계정 jisngprk 확인됨, 인증 미제공 |
| 7 | (선택) 데모 영상 촬영 (스크립트 2:30 준비됨) | ⏳ 미수행 | Chroma 교차 제출(2027-01-07까지)에도 활용 가능 |
| 8 | (수상 시에만) 14일 이내 회신 + W-8BEN + 결제 정보 | — | 수상 발표 2026-12-30 |

## 5. 남은 리스크·다음 행동

1. **제출 파이프라인 미가동이 최대 리스크** — 게임은 v2.2까지 완성됐으나 계정·배포·제출이 전부 Park 대기 중.
   12-18까지 공개 완료가 목표. Park이 계정(1번)만 만들면 나머지는 에이전트가 준비한다.
2. 데모 영상은 스크립트만 준비됨 — 실제 촬영은 Park 결정 필요 (없어도 제출은 가능).
3. 스폰서 트랙 미참여 (현금상만 노림) — ElevenLabs/fal/Meshy 도구를 쓰지 않으므로 대상 아님.
4. 수상 확률 솔직 평가: 전체 1~3등은 낮음, 현실적 목표는 Puzzle & casual 장르 Top 3.
   평가 총점은 v1 36/60 → v2.1에서 제출 준비도·완성도 결함이 해소되어 체감 5 수준으로 개선,
   v2.2에서 FREEZE 메커닉·연출 추가로 깊이·재미·비주얼 약점을 일부 해소, **v2.3(LOOP 3)에서
   워프 게이트로 라우팅 깊이를 추가 (BFS 최적 3개 레벨이 워프 사용, 테스트 누적 115개 전부
   통과, 엔드리스 100/100 유지)**. 재평가는 미수행 — 독립 평가자에게 맡길 것.
   다음 루프 후보는 §2.6.3 참조. 단, 제출 파이프라인이 여전히 최우선이다.


## Wave 2 — Loop 1: reproduction before repair (2026-12-11)

The endless and key-mechanic defects described in EVALUATION do not reproduce in v2.3. A missing key HUD count and an outdated browser test solver did reproduce. No generator, map, scoring, or movement change was needed.

- **Endless:** `node tests/verify-endless.js` reports raw 15/30, safe 100/100 sequential, safe 100/100 independent, fixed levels 12/12. `node evidence/wave2-loop1/harness/reproduce-endless.js` tests 30 independent 9×7 seeds (`1000 + i * 7919`, the conditions encoded by the existing reproduction harness): **30/30 safe and 30/30 independent route-BFS**, **0/30 fallbacks**, maximum **5** raw attempts. It also forces the actual 40-failure fallback branch and verifies the returned map. All 30 maps are saved. Generator reproduction result: **no fix needed**.
- **12-level BFS:** `ECHO_EVIDENCE_DIR="$PWD/evidence/wave2-loop1" node tests/solve-v23.js` measures **8, 15, 11, 19, 23, 17, 17, 18, 22, 31, 17, 21 moves** for L1–L12. The **8–31** range holds for warp-aware routes that avoid spikes. RESEARCH's stale L5 par example changed from 28 to **30**; README now includes the measured routes and links to this evidence. No level/par changes were made.
- **Key playthrough:** L6 keyboard input `Right ×3, Down ×4, Left` picks up the key at (4,1), then enters the spike at (3,5). Before repair: +100 points, pickup sound invocation, both toast messages, one absorbed spike, no death, and no Echo all worked; the HUD had no key field. Added `KEYS` and its `updateHUD()` assignment. After repair, HUD inventory is **0 → 1 → 0**, score **0 → 100 → 100**, and all **8/8** focused checks pass. `key-before.json` / `key-after.json` and screenshots preserve both states.
- **Full browser rerun:** `python3 evidence/wave2-loop1/harness/run-suite.py` (resumed with `--resume` after a harness restoration syntax correction) finishes **115/115 executions**: general 29, legacy playthrough 14, v2.1 11, freeze 16, repeated legacy playthrough 14, warp 16, v2.3 playthrough 15. This reproduces the historical cumulative count, which includes the legacy 14-check playthrough twice; it is not 115 distinct tests. The generator and focused key checks are separate. Final v2.3 playthrough: **all ★★★, 36/36★, 23,625 points, zero JS/page errors**; stars and score are asserted.
- **Test repair:** recovered browser scripts from the prior temporary workspace into the evidence directory. The v2.1 harness first returned **9/10**, stopped before check 11, and accepted a stale sector-1 card as sector-2 success. Its solver ignored warps. Replaced legacy endless solvers with the v2.3 warp-aware solver and required the correct visible sector-clear card. The repaired v2.1 suite clears sectors 1, 2, and 3 and passes **11/11**. The Node solver/simulation output paths now accept `ECHO_EVIDENCE_DIR` instead of requiring the old temporary workspace. The freeze simulation completes with unchanged conclusions; **12/12** JavaScript syntax checks pass.

Evidence and exact commands: [evidence/wave2-loop1/README.md](evidence/wave2-loop1/README.md). Per-suite counts: `suite-summary.json`; stdout: `full-suite.log`, `verify-endless.log`, `solve-v23.log`, `endless-30.log`, `sim-freeze.log`; all individual browser assertions and screenshots are beside them. The interrupted run is retained in the log; the final suite summary contains only passing completed runs.

Scope: PHASE2 was appended to, not rewritten. PLAN-RERUN.md is unchanged. No commit, push, deploy, submission, account/handle action, payment, or Park step was performed. The local initial commit remains for Loop 2.


## Wave 2 — Loop 2: browser play and balance (2026-12-11)

Executed PLAN-RERUN §3 Loop 2. Chromium 158 ran on this VM: `harness/direct-play.js` opened the game, used keyboard events and the visible Next level button through L1–L12, then played 12 endless sectors. No map/position/win injection. Browser routes use BFS; this is not a human first-time fun study. All 437 movement inputs were accepted. Dispatch/readback median 93 ms, p95 224 ms, maximum 818 ms includes VM/automation overhead; zero-delay claims are not supported. No page errors or visible clipped boards/missing tiles were observed in the reviewed captures. A Park-browser fallback is not required because VM browser testing succeeded; human difficulty feedback remains useful.

- **Balance:** measured L1–L12 moves remain **8, 15, 11, 19, 23, 17, 17, 18, 22, 31, 17, 21**. Tightened excess allowance at **L5 30→28** and **L12 27→26**. Retained four tutorial buffer moves and five thereafter; these known-route optimal clears do not measure novice difficulty. **L9 27, L11 22** unchanged. Final all-three-star playthrough: **36/36★, 23,550 points** (75 less bonus than Loop 1). Maps and generator unchanged. Full per-level points including keys: `balance.json`.
- **FREEZE:** corrected the simulation's wait-on-warp behavior, shield-hit early return, and grace-period state deduplication. L12's best modeled one-death recovery is **26**, not the old 25. With/without FREEZE totals remain equal on every modeled level; no FREEZE-driven par adjustment. The model covers shortest routes to death spikes and one-death recovery, not all possible histories. Live FREEZE regression **16/16** passes (freeze/resume, charge cost/exhaustion, undo/refund, restart).
- **Endless:** sectors 1–12 cleared on attempt 1; map sizes grow **9×7→12×9**, moves **12,18,17,14,19,14,13,25,21,21,21,23**. First/last three average **15.67→21.67 moves**; interior wall density **13.33%→17.62%**, spike density **16.19%→14.29%**, combined **29.52%→31.90%**. Spike density and per-sector route difficulty are not monotonic. Larger late boards add visible obstacles but remain traversable; no evidence warrants generator tuning from this sample.
- **Screenshots:** compared all 20 existing captures, all stale at least because they omit KEYS. Re-shot **20/20** and replaced `tests/01-menu-1280.png` through `20-all-clear.png` under their existing names. Hashes, original contact sheet, current frames and comparison manifest are in Loop 2 evidence. Inspected fixed/endless boards, menus/help, warp and frozen Echo; HUD wrap remains readable at 1280×800.
- **Final tests:** **115/115 browser check executions**, including warp/Echo teleport **16/16**, FREEZE **16/16**, v2.3 playthrough **15/15**, no JS/page errors. As in Loop 1, 115 includes a duplicated 14-check legacy playthrough. The host interrupted two suite commands (exit 143); the first resume hit an orphaned Chromium profile lock. Stopped only the interrupted test browsers, resumed, and completed all suites; partial/failure logs retained. Node: **30/30 independent seeds**, **0 fallbacks**, max **5** attempts, forced 40-failure fallback independently solved; **100/100 sequential + 100/100 independent**, fixed **12/12**. Syntax checks passed.
- **Text:** HOW TO PLAY now says at or under par. README/SUBMIT/demo remove unsupported non-repetition, universal warp-pair, fixed ghost-distance, performance and stale size claims. Endless wording: **BFS-verified, regenerate up to 40 times, then open-room fallback**. Cliché scan of touched prose found no listed phrases. Historical Loop 1/versioned records remain labeled and intact.
- **Local initial commit:** this record and the completed evidence are included in one local root commit with message **ECHO LOOP v2.3 — Wave 2 재검토**. Remote remains `jisngprk/echo-loop`; no push. PLAN-RERUN.md hash unchanged; PHASE2 prior bytes preserved. No account, handle, payment, deployment or submission actions; Park steps untouched.

Evidence, exact commands, caveats and per-level table: [evidence/wave2-loop2/README.md](evidence/wave2-loop2/README.md).


## Wave 2 재검토 — Loop 3 (2026-12-11)

Executed PLAN-RERUN §3 Loop 3 and §4, with no mechanics, maps, pars or generator changes.

- **First five minutes:** found that a fresh L1 cannot cause death: it has neither spikes nor initial Echoes. Preserving mechanics, HOW TO PLAY now gives the existing R demonstration (Right ×2 → R → Right → Space ×3). Real Chromium mouse/keyboard input followed menu → help → L1 → first Echo → actual collision death → second Echo → detour clear → L2 in **22.221 seconds** of automated execution. This is not human reading time. `judge.json` asserts the recorded two-step route becomes the first Echo, the four waiting positions become the second Echo, collision resets the player, and a different route reaches L2. Nine real-game screenshots capture the sequence. The literal no-R fresh-L1 death sequence remains impossible; no synthetic death or injected state was used.
- **Originality/copy:** README, SUBMIT description, menu and help now begin “When you die, your path becomes the enemy.” Replaced feature-list/generic opening copy with replay/collision rules. Help explains the L1 demonstration; death feedback explains the three safe moves before replay. Removed the inaccurate “learned your route” wording, decorative help labels, freeze-toast icon and stale file-size/one-minute-learning claims. Endless copy consistently describes BFS verification, regeneration up to 40 times, then open-room fallback. Listed cliché/unsupported-guarantee scan: **0 matches** in README, SUBMIT, demo and game. Reviewed submission sentences for spoken cadence and game-specific meaning; **actual audio read-aloud was not performed**. Automated simulation and visible opening sentences do not establish measured human ten-second comprehension.
- **Media:** all new screenshots are actual Chromium game captures; refreshed the 20 existing `tests/` captures from the passing suite. No synthetic mockups/AI key art. Demo remains an updated recording script; no video has been recorded or claimed.
- **Final verification:** full browser suite **115/115 check executions**, including FREEZE **16/16**, warp **16/16**, v2.3 playthrough **15/15**. The 115 includes the same 14-check legacy playthrough twice. All 12 final levels cleared with **36/36★, 23,550 points**, zero JS/page errors. Moves remain **8,15,11,19,23,17,17,18,22,31,17,21**. Endless independent seeds **30/30**, **0 fallbacks**, max **5 attempts**; forced 40-failure fallback independently solved; additional sequential **100/100** and independent **100/100**, fixed maps **12/12**. No gameplay drift found. Game/harness syntax and diff whitespace checks passed. Initial sandbox Chromium launch failed on local socket permissions; authorized execution succeeded.
- **Scope:** PHASE2 prior content preserved byte-for-byte and this section appended. PLAN-RERUN unchanged. One additional local commit, message **ECHO LOOP v2.3 — Wave 2 재검토 Loop 3**. No push, account/handle action, deploy, submission, payment or other Park step.

Evidence, commands, limitations, full logs and screenshots: [evidence/wave2-loop3/README.md](evidence/wave2-loop3/README.md).
