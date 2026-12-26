# 비식별 입력 형식 및 결측·중복·응답척도 처리 기준

- **적용 대상:** 2027-01-07(목) 취합 예정 교수자(`faculty`) 및 학생(`student`) 실증 수요 설문 원자료 및 사전 작동 확인용 모의자료(`mock-fixture`)
- **핵심 원칙:** 실증 원자료는 비공개 승인 저장소에서만 처리하며, **공개 Git 저장소 및 합성 학생 Google Sheets에 절대 업로드하지 않는다.**

---

## 1. 비식별 입력 형식 (Input Contract)

### 1.1 1차 수집용 Wide CSV 규격 (설문 플랫폼 내보내기 → 비식별 변환본)

교육학 논문의 **동일 응답자 내 짝(Within-Respondent Pairing)**을 보장하기 위해, 설문 플랫폼에서 **1행 = 1응답자** 구조로 수집한 뒤 PII 열을 제거하고 아래 열 구조를 적용한다.

- **필수 메타 열 (5개):**
  - `respondent_id`: 비식별 연구키. 모의자료는 `SYN-F-001` / `SYN-S-001`, 실증 자료는 `RES-F-001` / `RES-S-001` 형식.
  - `role`: `faculty` 또는 `student` *(한 파일·한 실행에서 단일 역할만 허용; 혼합 시 실행 거부)*.
  - `data_mode`: `mock-fixture` *(모의 작동 확인)* 또는 `empirical` *(실제 수령 자료; `--allow-empirical` 플래그 필수)*.
  - `instrument_version`: `needs-1.0-proposal` *(또는 배포 확정 버전 예: `needs-1.1-final`)*.
  - `reference_period`: 예 `2026-2` *(배포 전 확정된 기준 학기)*.
  - `collection_wave`: 예 `2027-01-main` *(모의자료는 `mock-dryrun-20261226`)*.
- **적격성 필터 열 (2개):**
  - `consent`: `Y` / `N` (`Y`만 분석 포함)
  - `eligible`: `Y` / `N` / `RF` (`Y`만 분석 포함)
- **배경 열 (6~7개):** `B01`, `B02`, `B03`, `B04`, `B05`, `B06` *(복수 선택은 세미콜론 `;` 구분)*, *(선택 추가 시)* `B07_gender` (`female`/`male`/`nonbinary_other`/`RF`, 완전 선택 응답)
- **핵심 12쌍 열 (24개):** `R01_I`, `R01_C`, `R02_I`, `R02_C`, ..., `R12_I`, `R12_C`
  - 각 셀 허용값: 정수 `1`, `2`, `3`, `4`, `5` 또는 결측 코드 `DK`, `NE`, `RF`, 또는 빈칸 `""`
- **우선선택 및 개방형 열 (4개):** `P01` *(예: `R01;R02;R07` 또는 `DK` 또는 빈칸)*, `O01`, `O02`, `O03` *(자유서술 내 식별정보는 사전 마스킹 `[식별정보 제거]` 처리)*
- **금지(자동 거부) PII 열명:** `name`, `성명`, `이름`, `student_id`, `학번`, `employee_id`, `교직원번호`, `email`, `이메일`, `phone`, `전화번호`, `연락처`, `ip`, `ip_address`, `timestamp_raw` 중 하나라도 헤더에 포함되면 파이프라인이 즉시 오류로 중단한다.

### 1.2 표준 분석용 Long CSV 규격 (파이프라인 자동 생성)

Wide CSV를 정제·검증한 뒤 감사 추적용 Long CSV(`long-deidentified.csv`)를 자동 출력한다.

```text
respondent_id,role,data_mode,instrument_version,reference_period,collection_wave,item_id,importance,current,importance_missing_reason,current_missing_reason,pair_status
```

- `pair_status`: `complete_pair` | `missing_importance_only` | `missing_current_only` | `missing_both`
- **교육학 대응 분석 투입 조건:** `pair_status == "complete_pair"`인 행만 문항별 대응표본 t·Wilcoxon·Borich·LF 계산에 투입한다.

---

## 2. 결측·중복·응답척도·짝 처리 기준

### 2.1 응답척도 처리 기준
1. **유효 수치 범위:** `I`(필요수준) 및 `C`(현재 지원수준)는 **1, 2, 3, 4, 5 정수**만 허용한다. 소수(`3.5`), 범위 이탈(`0`, `6`), `NaN`, 알 수 없는 문자열은 즉시 거부(Fail-fast)한다.
2. **역코딩 없음 / 단일 총점화 금지:** 12쌍 모두 동일 방향(높을수록 필요성/지원수준 높음)이며, 서로 다른 기능 과업을 대표하므로 12문항 합계점수나 단일 잠재척도 점수로 합산하지 않는다.
3. **중립값 `3`과 결측 분리:** `3(보통이다)`은 유효 응답이며 `DK/NE`의 대체값으로 쓰지 않는다.
4. **역할 분리 원칙:** `faculty`와 `student`를 절대 합산(pooling)하지 않는다. 특히 `R10`(교수자 판단 기록 vs. 확인)과 `R12`(조회 권한 제한 vs. 내 정보 보호)는 집단 간 직접 평균 차이 비교를 금지한다.

### 2.2 결측(`DK`, `NE`, `RF`, 공란) 처리 기준
1. **비대치(No Imputation) 원칙:** `DK`(판단하기 어려움), `NE`(경험 없음), `RF`(응답하지 않음), 공란(`""`)은 절대 `0`, `3`, 평균, 최빈값 등으로 대치하지 않는다.
2. **문항별 쌍 단위 제외(Pairwise Complete-Case within Respondent):** 동일 응답자의 특정 문항에서 `I` 또는 `C` 중 **한쪽만 결측이어도 해당 문항의 대응 분석 쌍에서는 제외**한다(`excluded_missing_pairs`로 집계). 단, 같은 응답자의 다른 문항에 유효한 `(I, C)` 쌍이 있으면 그 문항에서는 유지한다.
3. **단측 수치 및 결측 사유 별도 보고:** 제외된 단측 응답의 `I`만 유효 건수, `C`만 유효 건수와 `DK`/`NE`/`RF`/`BLANK` 건수·비율을 Table B에 별도 보고한다(특히 학생 집단의 `NE` 비율은 현행 모듈/상담 미경험을 보여 주는 중요한 해석 단서임).
4. **높은 결측률 경계 플래그:** 문항별 유효 짝 비율이 70% 미만이거나 유효 짝수 $n_{\text{pair}} < 10$이면 `high_missing_or_low_n_flag = true`를 부여하고 해석 주의 대상으로 표기한다.

### 2.3 중복(Duplicate) 처리 기준
1. **동일 연구키 중복(`respondent_id` 중복):** Wide CSV에서 동일 `respondent_id`가 2회 이상 나타나면 **임의 평균이나 임의 병합을 금지**하고 기본적으로 **오류 거부(Fail-fast)**한다. (실제 취합 시 중복 제출이 확인되면 사전 정의된 규칙—예: 비식별 전처리 단계에서 완전 동일 재전송 1건 제거 및 감사 로그 기록—을 별도 승인 후 적용하고 `qc-report.json`에 제외 건수를 남긴다.)
2. **내용 완전 중복 의심 탐지:** 서로 다른 `respondent_id`라도 24개 핵심 응답(`R01_I..R12_C`)과 배경(`B01..B06`)이 100% 일치하면 `potential_identical_pattern_warning`으로 플래그를 띄워 연구자가 수동 검토하도록 한다(자동 삭제하지 않음).
3. **무응답(All-Missing) 및 무변량(Straight-lining) 점검:** 12쌍 모두 결측인 응답자는 `all_core_missing_excluded`로 별도 집계하고, 24개 수치 응답의 분산이 0인 경우(예: 모든 I/C에 3만 응답)는 자동 삭제하지 않고 `straight_lining_flag`로 민감도 검토 목록에 보고한다.

### 2.4 교육학 대응 분석 산식 및 추론·민감도 규칙
- **동일 응답자 내 차이:** $D_{ij} = I_{ij} - C_{ij}$ (응답자 $i$, 문항 $j$, 단 $I_{ij}, C_{ij} \in \{1..5\}$ 완전 짝만 포함)
- **대응표본 t-검정:** $t_j = \bar{D}_j / (s_{D_j}/\sqrt{n_j})$, $df = n_j - 1$, 양측 정확 $p$-값, **Holm–Bonferroni 다중검정 보정 $p_{\text{adj}}$** (12문항 기준), 95% 신뢰구간($\bar{D}_j \pm t_{0.975, n_j-1}\cdot s_{D_j}/\sqrt{n_j}$), 효과크기 **Cohen's $d_z = \bar{D}_j / s_{D_j}$**. ($s_{D_j}=0$이면 `paired_t=null`, `zero_difference_variance` 표기)
- **비모수 민감도 점검:** 리커트 5점 척도의 분포 편향을 보완하기 위해 동일 완전 짝에 대해 **Wilcoxon 부호순위 검정(Wilcoxon signed-rank test, 동점·0차이 보정 정규근사 양측 $p$)**을 함께 산출한다.
- **Borich 요구도(MWDS):** $\text{MWDS}_j = \bar{I}_j \times \bar{D}_j$ (동점은 동일 순위 부여)
- **Locus for Focus(LF):** 가로축 $x_j = \bar{I}_j$, 세로축 $y_j = \bar{D}_j$, 분할선은 해당 역할의 포함 문항 평균($\bar{X} = \frac{1}{m}\sum \bar{I}_j$, $\bar{Y} = \frac{1}{m}\sum \bar{D}_j$). 축 경계($|x_j-\bar{X}| < 10^{-10}$ 또는 $|y_j-\bar{Y}| < 10^{-10}$)는 `lf_boundary=true`로 표기하고 `HH` 교차 후보에서 제외한다.
- **우선순위 교차 후보:** `HH` 문항 수 $k$와 `Borich` 상위 $k$위(동점 포함) 교집합을 `candidate_overlap=true`로 표기한다.
