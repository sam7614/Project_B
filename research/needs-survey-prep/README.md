# 실증 수요 설문 사전 준비 패키지 (2027-01-07 취합 대비)

- **작성일:** 2026-12-26 (실제 응답자 = **0명**, 설문 미배포, 원고 미수정)
- **목적:** 다음 주 실증 수요 설문 진행 및 **2027-01-07(목) 데이터 취합** 즉시 재현 가능한 비식별 정제·대응 분석·공학 요구 연결을 수행할 수 있도록 대응표, 입력 규격, 처리 기준, 빈 분석표 틀, Node.js 실행 파이프라인과 모의자료 검증을 사전 완료한다.
- **범위 경계:** 설문 배포와 논문 원고 수정은 별도 승인 사항이므로 수행하지 않았으며, 본 패키지의 모의자료 실행 결과는 **작동 확인용(`data_mode=mock-fixture`, `real_participants=0`)**일 뿐 실증 요구도나 기능 우선순위 확정 결과가 아니다.

---

## 1. 설문 배포 전 반드시 해결해야 할 사항 (Pre-Deployment Blockers)

| 우선순위 | 점검 항목 | 현재 상태 및 문제점 | 배포 전 필수 조치 |
| --- | --- | --- | --- |
| **B1 (필수)** | **기관 승인(IRB/면제)·동의·운영 안내 확정** | `survey-faculty-v1.md` / `survey-student-v1.md`의 기관명·연락처·보관기간·폐기·접근권한·IP/계정 미수집 설정·IRB 심의/면제 증빙이 미확정 | 운영 안내문 확정, 온라인 폼의 이메일/IP 자동수집 해제, 비공개 저장소 경로 확정(공개 Git·합성 Google Sheets 업로드 금지) |
| **B2 (필수)** | **기준 기간("이번 학기") 시점 모호성 해소** | 배포 시점(2026년 12월 말~2027년 1월 초)이 **겨울방학 기간**이어서 "응답일 기준 이번 학기"가 2026-2학기인지 계절학기인지 혼선 우려 | 안내문 및 문항의 기준 기간을 **"직전 정규 학기(2026학년도 2학기)"**로 명시(배포 전 문구 확정 필요) |
| **B3 (필수)** | **KACE 젠더혁신 정책(투고규정 제4조) 보고 문항 부재** | 현재 `F-B01–B06`, `S-B01–B06`에 참여자의 성/젠더 문항이 없어, 향후 KACE 등재지 투고 시 제4조(성·젠더 구분 보고) 충족 불가 우려 | 배경 문항에 **선택 응답(응답하지 않음 포함)** 형태의 자기보고 성별/젠더 문항(`B07`) 추가 여부 결정 |
| **B4 (필수)** | **동일 응답자 내 I/C 짝(Within-Respondent Pairing) 및 비수치 결측(`DK/NE/RF`) 폼 구현** | 교육학 대응 분석은 **동일 응답자의 같은 문항 I/C 짝**이 필수이며, `DK/NE/RF`를 5점 척도와 분리하지 않으면 중립 `3`으로 오염됨 | 단일 제출 폼(1행=1응답자)으로 I와 C를 함께 수집하고, 모든 I/C 문항에 `1~5` 외 `DK`/`NE`/`RF` 선택지(또는 비필수 응답+사유)를 강제 구현 |
| **B5 (권고)** | **학생의 AI 제안 보류·기존 계획 유지 문항 범위 확인** | `R01–R12`에는 "학생의 제안 보류·기존 계획 유지"를 직접 묻는 I/C 쌍이 없고 `S-O03`(개방형)에만 간접 포함됨 | ① `needs-1.0` 12쌍을 유지하고 `O03` 질적 자료로 보완할지, ② `R13` 신설 또는 `R05/R10` 안내 보강(`needs-1.1`)할지 배포 전 확정 |
| **B6 (권고)** | **단과대학 보기(`B02`) 및 예비 이해도·소요시간 점검** | `F-B02`/`S-B02` 보기가 4개 단과대학+기타로 고정되어 있고, 예비 이해도 점검(소요시간·I/C 구분 이해)이 미실시 | 실제 모집 대학 전체 단과대학 표기 일치 여부 확인 및 배포 직전 2~3명 파일럿 점검 권장 |

---

## 2. 준비 산출물 목록

| 파일 | 내용 |
| --- | --- |
| [item-rq-mapping.md](item-rq-mapping.md) | 교육학 논문용 `문항(R01–R12, B/O/P)–연구질문(RQ1–RQ4)–설계원리(P1–P4)–과업(T01–T08)` 대응표 및 공학 논문용 `요구후보(REQ-M01–M08)·우선순위 연결(성능 검증 분리)` 대응표 |
| [data-schema-and-cleaning-rules.md](data-schema-and-cleaning-rules.md) | 비식별 Wide/Long CSV 입력 규격, PII 차단 규칙, 결측(`DK/NE/RF`/공란)·중복·응답척도·동일 응답자 내 짝 처리 기준 |
| [analysis-table-templates.md](analysis-table-templates.md) | 2027-01-07 실증 데이터 수령 후 채울 빈 보고 표 6종(Table A–F: 표본·결측·교수자/학생 대응분석·P01/개방형·공학 요구 우선순위 결정표) |
| [mock-faculty-wide.csv](mock-faculty-wide.csv), [mock-student-wide.csv](mock-student-wide.csv) | 작동 검증용 모의 설문 원자료(`SYN-F-`, `SYN-S-`, `data_mode=mock-fixture`; 정상·`DK/NE/RF`·단측 결측·비동의·비대상 사례 포함) |
| [../../scripts/needs-survey-pipeline.mjs](../../scripts/needs-survey-pipeline.mjs) | Node.js v24 무의존성 비식별 정제·대응표본 t(정확 $p$·Holm 보정·95% CI·$d_z$)·Wilcoxon 민감도·Borich MWDS·LF·공학 요구 브리지 실행기 |
| [../../scripts/test-needs-survey-pipeline.mjs](../../scripts/test-needs-survey-pipeline.mjs) | 자동 단위·통합 검증 테스트(공개 Borich 예제, 단측 결측, 중복 거부, PII 열 거부, 역할 혼합 거부, 척도 이탈 거부, 모의자료 E2E) |

---

## 3. 2027-01-07(목) 취합 당일 실행 절차 (SOP)

1. **원본 분리 보관 (비공개 로컬/승인 저장소):** 설문 플랫폼 원본 내보내기 파일은 **절대 공개 Git이나 합성 Google Sheets에 올리지 않는다.**
2. **비식별 전처리:** 이메일·IP·타임스탬프·자유서술 내 실명/학번을 제거하고, 1행=1응답자 원칙으로 비식별 연구키(`RES-F-001`, `RES-S-001`)를 부여한 뒤 `data-schema-and-cleaning-rules.md`의 Wide CSV 형식으로 저장한다.
3. **역할별 분리 실행 (교수자 `faculty` / 학생 `student` 절대 혼합 금지):**
   ```powershell
   node scripts/needs-survey-pipeline.mjs <private-path>/faculty-20270107.csv --role faculty --allow-empirical --out <private-out>/faculty
   node scripts/needs-survey-pipeline.mjs <private-path>/student-20270107.csv --role student --allow-empirical --out <private-out>/student
   ```
4. **산출물 검토:**
   - `qc-report.json`: 총 행수, 비동의/비대상 제외 수, 중복 거부 여부, 문항별 `DK/NE/RF/BLANK` 분포, 유효 완전 짝수($n_{\text{pair}}$) 확인
   - `long-deidentified.csv`: 표준 롱 포맷(감사·재현용)
   - `education-paired-summary.json` / `.csv`: 교육학 논문용(Table B–E 입력, `R10`/`R12` 집단 간 직접 비교 금지 경고 포함)
   - `engineering-priority-bridge.json` / `.csv`: 공학 논문용(`REQ-M01–M08`·`T01–T08` 연결 우선순위 후보; `not_system_performance_verification` 표식 포함)
5. **원고 반영 (별도 승인 후):** 검토 완료된 집계표만 `analysis-table-templates.md`의 Table A–F에 옮겨 사용자 승인 후 논문 2(교육학) 및 논문 1(공학/후속 우선순위 절)에 반영한다.
