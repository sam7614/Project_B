# 동명대 모듈 이수 근거 검색 비교

[논문계획서](protocol.md)의 지식그래프와 2×2 합성 예비실험이다. [결과 보고서](../../03-results/tu-kg-comparison.md)에 지표와 해석을 정리했다.

## 자료와 판정 범위

[동명대학교 공식 모듈 가이드북](https://www.tu.ac.kr/web/module-guidebook.html)의 HTML을 다시 내려받아 2026-10-25 수집본의 SHA-256 `05fc57f5fbb8a53dcc7a795facf76420fc8233ecb88cb38f439c30c93daf24fa`와 일치함을 확인했다. 실행 입력은 버전 고정 [카탈로그](../../data/tu-2026/curriculum.json)다. 그래프는 대학–학과–모듈–공개 학점 기준 및 로드맵 행–교과목 명칭–출처를 연결한다. 학과 안에서 정확히 일치하는 명칭에 연구용 교과목 ID를 부여했다. 공식 코드 및 동일과목 인정 여부는 확인되지 않았다.

공개 로드맵에 중 1개라는 표기가 있는 네 행을 선택 그룹으로 구성했다. 합성 이력에서 해당 과목이나 선택지 하나 이상을 완료하면 슬롯 학점을 한 번 합산한다. 계획 상태는 취득학점에 포함하지 않는다. 공개 학점 기준보다 취득학점이 낮으면 미충족이다. 부족이 확인되지 않고 필수 학사 정보가 없으면 확인 필요다. 개설, 선수, 대체, 중복 인정은 해당 질의에서 미확인 정보로 표시한다. 이 기준은 공개 학점과 합성 이력을 대조하는 실험용 판정 범위를 정의한다.

## 재실행

Node.js 24와 npm을 사용했다. 모델은 최초 실행 시 고정 리비전에서 내려받아 로컬 CPU에서 추론한다. 아래 PowerShell 명령은 저장소 루트에서 실행한다.

```powershell
$env:TU_KG_RUNTIME = Join-Path $env:TEMP 'tu-kg-runtime'
npm.cmd install --prefix $env:TU_KG_RUNTIME --no-audit --no-fund @huggingface/transformers@3.8.1
node research/experiments/tu-kg/run.mjs build
node research/experiments/tu-kg/run.mjs dev
node research/experiments/tu-kg/analyze.mjs dev
node research/experiments/tu-kg/run.mjs eval
node research/experiments/tu-kg/analyze.mjs eval
node research/experiments/tu-kg/join-reference.mjs
node research/experiments/tu-kg/report.mjs
```

개발용 질의에서 두 방식의 후보별 근거 완전 검색률 평균을 기준으로 공통 근거 레코드 상한을 선택했다. 임베딩과 생성 모델·리비전, 예산, 구현 해시는 [설정](artifacts/settings.json)에 기록한다. 두 방식에 같은 카탈로그, 후보 ID·명칭, 다중 관계 추적 대상, 확인할 정보 유형과 입력 예산을 제공한다. 벡터 조건은 다국어 임베딩 코사인 유사도로 검색한다. 그래프 조건은 모듈에서 로드맵 행, 교과목 명칭, 후보의 이력으로 탐색한다. 후보별 검색 목록을 번갈아 합치면서 중복을 제거한다. 각 검색 방식에서 규칙 적용 전후는 같은 최초 생성 결과를 공유한다.

## 산출물

| 파일 | 내용 |
| --- | --- |
| [공개 그래프](artifacts/graph.json) | 노드·관계·출처·근거 ID |
| [합성 그래프](artifacts/synthetic-graph.json) | 질의별 합성 이수 오버레이 |
| [시나리오](artifacts/scenarios.json)와 [정답 초안](artifacts/gold-draft.json) | 60묶음, 120질의, 후보별 판정·수치·근거 경로 |
| [개발 원장](artifacts/dev-results.json)과 [평가 원장](artifacts/eval-results.json) | 원시 응답, 검색 ID, 판정, 검증 조치와 단계별 처리시간 |
| [평가 집계](artifacts/eval-metrics.json) | 후보별 채점, 지표 분모·분자, 효과 차이와 신뢰구간 |

`P`는 충족, `F`는 미충족, `U`는 확인 필요, `ERROR`는 생성 오류나 형식 파싱 실패다. 후보별 판정·학점·미확인 정보가 정확하고 필요한 사실을 모두 인용했을 때 동시 정답으로 센다. 기준 조건에서 근거 경로는 응답이 인용한 표준 근거 ID로 복원한다. 질의 단위 동시 정답은 두 후보 모두 맞아야 한다. 적격 후보 보류·차단과 출력 오류는 별도 집계한다.

정답 초안의 학점과 경로를 카탈로그 및 합성 이력에 대조해 별도 코드로 전수 확인한다. 연구자가 독립 작성한 정답과 눈가림 검토자 평정은 남아 있다. 이번 결과의 해석 범위는 합성 기술 예비실험이다.
