# 자기설계 모듈형 교육과정을 위한 인간–AI 협업 어드바이징 모형 설계 및 교수자용 이수정보 프로토타입 개발

# Designing a Human–AI Collaborative Advising Model and Developing a Faculty-Facing Course-Progress Prototype for Self-Designed Modular Curricula

> **[심사용 블라인드 처리]**  
> 국문 저자명: (심사 시 삭제) · 영문 저자명: (Omitted for Blind Review)

---

## 요약

자기설계 모듈형 교육과정은 학생의 선택권을 넓히지만 이수 규정 확인과 경로 조정의 인지적 부담 및 교수자의 상담 준비 부담을 높인다. 본 연구는 이수 정보·목표·상담·성찰을 연결하는 인간–AI 협업 어드바이징 모형(4대 설계 원리, 8개 요구 후보 REQ-M01–M08, 8개 과업 T01–T08)을 설계하고, 교수자용 읽기 전용 이수정보 프로토타입을 구현·시험하였다. 협업 절차와 사건 분리는 설계 결과이며, 공식 2026 모듈 가이드북(4대학·24학과·234모듈·907항목)과 합성 학생 1,000명(이수 3,789건) 연계 및 T07 오류·복구 검증은 기술 시험 결과이다. T04–T06·T08은 미구현 보류 범위이며 실제 참여자 평가는 실시하지 않았다(참여자 0명).

**주제어:** 자기설계 모듈형 교육과정, 인간–AI 협업, 학사 어드바이징, 학습분석 대시보드, 프로토타입 개발

---

## ABSTRACT

Self-designed modular curricula expand student agency but increase cognitive load in requirement verification and faculty advising workloads. This study designs a human–AI collaborative advising model (four design principles, eight requirement candidates REQ-M01–M08, and eight faculty tasks T01–T08) and develops a faculty-facing read-only course-progress prototype. The collaborative advising workflow is presented as a design outcome, whereas integrating an official 2026 modular catalog (4 colleges, 24 departments, 234 modules, 907 items) with 1,000 fixed-seed synthetic students (3,789 enrollments) and an isolated T07 fault-recovery test (HTTP 502 preservation, HTTP 200 recovery) constitute technical verification results. Persistence, AI review logging, and RBAC (T04–T06, T08) remain unimplemented and deferred, and no empirical evaluation with human participants was conducted (zero participants).

**Keywords:** Self-Designed Modular Curriculum, Human–AI Collaboration, Academic Advising, Learning Analytics Dashboard, Prototype Development

---

## 1. 서론

고등교육이 전공 경계를 넘어 학생의 진로와 역량에 맞춘 유연한 학사 구조로 전환되면서 마이크로디그리와 자기설계 모듈형 교육과정이 확산되고 있다. 자기설계 모듈형 교육과정은 학생이 대학이 제공하는 모듈과 교과목을 학업 목표에 비추어 조합하고, 이수 경험에 따라 경로를 조정하는 운영 방식을 뜻한다. 그러나 선택권의 확대가 곧 설계 역량의 확보를 의미하지는 않는다. 선행연구가 지적하듯 소규모 모듈형 교육과정은 단순한 과목 묶음이 아니라 역량 기반 설계, 정합성·누적성 및 질 관리 기준을 요구하므로 [1], 학생은 모듈의 목표·구성 교과·이수 조건과 자신의 이력을 함께 검토해야 하는 높은 인지적 부담을 겪는다.

대학이 공식 모듈 가이드북을 통해 교과목과 학점 정보를 공개하더라도 [2], 개설 과목을 조회하는 것과 자신의 목표에 적합한 경로를 선택·조정하는 것은 다른 과업이다. 공개 가이드북의 학점 정보만으로는 중복 인정, 대체 이수, 선수 조건, 졸업 요건을 일괄 확정하기 어렵기 때문에, 어드바이징 도구는 산출된 수치와 함께 적용 규정 범위 및 판단의 한계를 드러내야 한다.

교수자의 어드바이징 업무 역시 짧은 상담 시간 안에 학생의 이수 현황과 이전 목표, 검토 대안, 변경 사유 및 후속 과제를 연결해야 하는 구조적 부담을 안고 있다. 대학 교수자 지원 대시보드 연구가 활동이론 관점에서 밝히듯 화면에 지표를 제시하는 것만으로는 교원의 역할 분담과 업무 규칙의 긴장이 해소되지 않으며 [3], 생성형 인공지능(AI)과의 협력에 대해서도 기대와 함께 부정확한 제안이나 판단 책임의 모호성에 대한 우려가 공존한다 [4].

따라서 지능형 어드바이징의 핵심 과제는 AI 추천 기능의 단순 추가가 아니라, 공식 교육과정 자료·이수 기록·교수자 검토·학생의 목표 및 성찰을 근거가 추적되는 인간–AI 협업 구조로 조직하는 데 있다. 본 연구의 목적은 첫째, 문헌 및 대학 사례 분석을 통해 자기설계 모듈형 교육과정용 인간–AI 협업 어드바이징 모형(4대 설계 원리, 요구 후보, 과업 체계, 4계층 아키텍처)을 설계하고, 둘째, 실제 대학의 2026학년도 공식 모듈 가이드북과 고정 시드 합성 학생 데이터를 연계한 교수자용 읽기 전용 이수정보 프로토타입을 구현하며, 셋째, 데이터 계약 검증과 격리된 T07 오류·복구 시험을 통해 기술적 신뢰성과 증거 경계를 제시하는 데 있다. 본 연구는 실제 참여자 평가가 없는(참여자 0명) 설계·기술 검증 단계에 초점을 두며, T04–T06·T08 구현과 실증 평가는 후속 과제로 구분한다.

---

## 2. 이론적 배경 및 관련 연구

### 2.1 모듈형 교육과정과 자기조절학습 기반 어드바이징

마이크로디그리와 모듈형 교육과정 연구들은 소규모 교육과정이 학습자 선택의 유연성을 높이려면 역량과 교과 간 정합성, 모듈 간 누적성, 체계적인 질 관리 모형이 뒷받침되어야 한다고 강조한다 [1, 5]. 자기설계 맥락에서 어드바이징은 단순한 이수 학점 확인을 넘어 목표 설정–현황 점검–대안 비교–성찰–재계획으로 이어지는 자기조절학습(Self-Regulated Learning, SRL) 순환을 지원하는 교육적 과정으로 재정의되어야 한다.

생성형 AI 활용 학습과 자기조절학습에 관한 체계적 문헌고찰은 AI가 제공하는 정보나 피드백이 학습자의 인지적·메타인지적 조절 활동과 명시적으로 연결될 때 교육적 가치가 확보됨을 시사한다 [6]. 대학 교수·학습 지원용 AI 에이전트 프레임워크 연구 역시 정보 제공 기능과 학습 맥락 파악, 상호작용 설계를 통합 구성요소로 다룰 것을 제안한다 [7]. 본 연구는 성찰을 의무적 사후 보고서가 아니라 학생이 선택 이유와 조건 변화, 다음 행동을 복기하는 자발적 활동으로 정의하며, 성찰 미작성을 동기 저하 지표로 환산하지 않고 ‘현재안 유지’, ‘보류’, ‘변경 취소’도 정당한 자기결정으로 보존한다.

### 2.2 인간 중심 학습분석 대시보드와 유사 어드바이징 시스템

학습분석 대시보드(Learning Analytics Dashboard, LAD)는 이수 지표와 활동 맥락을 시각화하지만, 시각화 자체가 학업성취나 상담의 질 향상을 보장하지는 않는다. 최근 체계적 문헌고찰은 LAD 효과 연구에서 평가 방법과 맥락에 따른 편차를 지적하며 기술 구현과 교육적 효과를 엄격히 구분할 것을 권고한다 [8]. 이에 따라 대시보드를 실제 사용 중 교사의 해석과 실천에 따라 조정되는 인간 중심 설계(Human-Centred Design) 대상 [9]으로 보고, 교사가 시간 제약 속에서도 의사결정 고리에 참여하는 Human-in-the-loop 공동설계 요구가 강조되고 있다 [10].

국내·외 대학이 공개한 대표적 어드바이징 사례를 비교하면 각 시스템의 초점과 본 연구의 설계 공백이 드러난다(Table 1). 중앙대학교 CAU e-Advisor는 학사자료와 AI를 활용해 학업계획, 전공과목 추천, 학습분석 및 지도학생 관리를 연계하며 [11], 한양대학교 라이프디자인센터는 사전 설문, 맞춤형 상담, 만족도 조사와 사후 관리 절차를 안내한다 [12]. 해외에서는 Carnegie Mellon University의 Stellic이 학업계획 수정·타 프로그램 검토와 지도교수의 공식 예외 처리 권한을 구분하고 있으며 [13], The Open University의 OU Analyse는 기계학습 기반 과제 실패 위험 예측 정보를 교원과 학생지원팀에 제공한다 [14].

<div class="table-caption">Table 1. Comparison of Existing Advising/LAD Systems and the Proposed System.</div>

| System | Core Function | Human Role & Boundary | Design Implication / Gap |
| --- | --- | --- | --- |
| CAU e-Advisor [11] | Academic planning, AI course recommendation, learning analytics | Advisor monitoring and student planning support | Provenance of AI advice vs. advisor edit trace not explicitly disclosed |
| HYU Life Design Center [12] | Pre-survey, tailored counseling, satisfaction & follow-up | Structured human counseling workflow | Counseling workflow separated from AI-assisted modular curriculum logic |
| CMU Stellic [13] | Degree/plan audit, what-if program checks, advisor exceptions | Clear separation of plan draft, official audit, and advisor authority | Emphasizes authority boundaries, but lacks reflection-linked AI collaboration |
| OU Analyse [14] | ML-based at-risk prediction dashboard for course failure | Faculty and support staff review risk alerts for intervention | Focuses on risk detection rather than self-designed modular path co-design |
| Proposed System | Modular catalog audit, synthetic/live sync, collaborative advising flow | Separate events: AI proposal, faculty review, student final choice | Connects official rules, data provenance, fault-safe sync, and reflection |

Table 1과 같이 기존 사례들은 추천·계획, 상담 절차, 공식 권한 분리, 위험 예측 등 각 영역의 강점을 지니나, 학생의 모듈 조합·목표 변화, 공식 규정 범위, AI 제안 근거, 교수자 수정·유보 판단, 학생의 최종 선택과 성찰을 하나의 추적 가능한 사건 구조로 통합한 설계는 공개 문서에서 충분히 정립되지 않았다.

### 2.3 설계·개발 연구 방법과 교육용 합성 데이터 기반 검증

교육공학 및 학습분석 분야에서는 사례·요구분석, 설계 원리 도출, 래피드 프로토타이핑, 기술 검증, 전문가 검토 및 형성평가로 이어지는 설계·개발 연구 절차가 널리 활용된다 [15-18]. AI 코스웨어 교사 대시보드 [15], 인지진단 기반 ‘MathCoDi’ 대시보드 [16], 대학 성과지표 래피드 프로토타입 [17], 다중 LAD 공동설계 연구 [18]는 모두 요구와 화면·데이터 구조 간 추적 가능성을 강조한다.

한편 실제 학사 정보시스템(SIS) API 연동과 기관 심의 전 단계에서는 실제 학생 개인정보를 노출하지 않고 데이터 계약, 계산 정확성, 예외 처리를 검증하는 교육용 합성 데이터 접근이 유용하다. 최근 연구들은 프라이버시 보존 합성 학습자 데이터셋 [19]과 재현 가능한 학습분석을 위한 합성 데이터의 효용·한계 [20]를 논의한다. 본 연구 역시 합성 데이터를 파이프라인 및 과업 사전 검증에 활용하되, 공식 교육과정 사실과 가상 이수 기록을 시스템 내·외부에서 명확히 분리한다.

---

## 3. 인간–AI 협업 어드바이징 모형 설계

### 3.1 핵심 설계 원리(P1–P4)

문헌과 Table 1의 사례 분석을 종합하여 4대 설계 원리(P1–P4)를 도출하였다.

1. **[P1] 근거·출처 투명성(Provenance & Scope Transparency):** 이수율, 평점(GPA), 잔여 학점은 참조 교육과정 연도, 적용 범위(단일 선택 모듈 vs. 전체 졸업 판정), 데이터 기준 시각 및 합성/실제 표식과 함께 제시하며, 공개 가이드북만으로 확정 불가한 중복·대체·졸업 판정은 ‘판단 유보’ 대상으로 명시한다.
2. **[P2] 인간 주도 통제권과 사건 분리(Human-in-the-Loop Event Separation):** 학점·이수 계산은 결정론적 규칙 엔진이 담당하고, AI는 허용된 자료 요약·대안 비교·상담 질문 제안으로 한정한다. 특히 AI 제안 → 교수자 검토(채택·수정·기각·보류) → 학생 최종 확정·보류·유지 선택을 서로 덮어쓰지 않는 독립 사건으로 분리한다.
3. **[P3] 자발적 성찰과 비처벌적 기록(Voluntary & Non-Punitive Reflection):** 학생의 목표 변경 이력과 성찰은 상담 맥락 복기에 연결하되 기본 비공개와 공유 범위 선택을 지향하며, 미입력이나 ‘현재안 유지·보류·취소’를 불이익 지표로 환산하지 않는다.
4. **[P4] 오류 내성 동기화와 교체 가능한 데이터 계약(Fault-Tolerant & Swappable Contract):** 외부 데이터 오류나 통신 장애 시 신규 스냅샷 전체를 원자적으로 거부하고 마지막 정상 상태를 유지하며, UI와 데이터 취득 계층을 공통 계약으로 분리해 향후 학교 SIS API로 교체 가능하게 한다.

### 3.2 4계층 시스템 아키텍처

설계 원리를 반영한 전체 아키텍처는 Fig. 1과 같이 4개 계층으로 구성된다. 실선 음영 블록은 현재 프로토타입에 구현·검증된 범위이며, 점선 블록은 명세가 정의되었으나 영속 저장·인증 확보 후 단계적으로 구현할 보류 범위이다.

![Figure 1](figures/figure1-architecture.svg)
<div class="figure-caption">Figure 1. Overall Architecture of the Human–AI Collaborative Advising System.</div>

- **Layer 1 (공식 카탈로그 및 교체 가능 데이터 소스):** 공개 모듈 가이드북에서 추출한 불변 카탈로그와 외부 편집 가능 학생·이수 원자료(현재 Google Sheets 읽기 전용 CSV, 향후 기관 SIS API 및 영속 DB)를 분리한다.
- **Layer 2 (데이터 어댑터·검증 및 결정론적 계산 엔진):** `GET /api/students` 엔드포인트가 학생·이수 CSV의 스키마, 외래키, 상태–평점 정합성, 합성 표식을 검증한 뒤 공식 모듈 요구학점 기준으로 이수율과 평점을 재계산하며, 오류 시 스냅샷 전체를 거부한다.
- **Layer 3 (인간–AI 협업 사건 및 근거 추적 계층):** 현재 구현된 규칙 기반 상담 브리핑을 출발점으로, 향후 AI 제안(근거·규칙 버전·불확실성), 교수자 검토, 학생 확정·보류 및 성찰 로그를 독립 사건으로 기록한다.
- **Layer 4 (역할 분리 인터페이스 및 접근 통제 계층):** 현재 교수자용 웹·모바일 대시보드(현황, 검색·필터, 학생 상세, 모듈 카탈로그)를 구현하였으며, 향후 학생 자기설계 화면과 역할 기반 접근 통제(RBAC)를 결합한다.

### 3.3 근거–원리–요구 후보(REQ-M01–M08)–과업(T01–T08) 추적 연결

실제 요구조사(교수자·학생 각 12쌍 문항 R01–R12)와 전문가 델파이·FGI에 앞서 질문·코딩 체계와 예외 시나리오 누락을 점검하기 위해, 가상 전문가 프로필 9인(72개 모의 응답)을 작성하여 8개 설계 요구 후보(REQ-M01–M08)와 8개 교수자 과업(T01–T08), 16개 정상·예외 시험 계획을 도출하였다. Table 2는 문헌·대학 사례의 직접 관찰 내용과 이를 토대로 연구자가 제안한 설계 결정(특히 REQ-M03·M04의 학생 AI 제안 보류 및 기존 계획 유지 해석 포함), 설계 원리(P1–P4), 관련 과업 및 시나리오 문서 점검 대 제품 기능 시험 상태를 구분하여 연결한다.

<div class="table-caption">Table 2. Traceability Matrix Linking Literature/Case Evidence, Design Principles (P1–P4), Requirement Candidates (REQ-M01–M08), Tasks (T01–T08), and Verification Status.</div>

| Principle & Req. | Observed Evidence from Literature/Cases | Researcher-Proposed Design Decision | Tasks | Implementation & Verification Status |
| --- | --- | --- | --- | --- |
| P1 / REQ-M01 | Micro-degrees require coherence/QA [1, 5]; guidebook lacks graduation rules [2]; Stellic separates drafts from official audits [13] | Show selected-module progress with official source/version; defer unconfirmed substitution or graduation verdicts | T01–T03 | **Product:** Catalog/UI built (single module); **Doc:** Plan checked; **Eval:** `not_run` (N=0) |
| P2 / REQ-M02 | Instructor dashboards face role/rule tensions [3]; HYU links pre-survey, counseling, and follow-up [12] | Persist faculty feedback, follow-up actions, and timestamps across sessions with duplicate-write prevention | T05 | **Product:** UI form only; persistent write unimplemented (`not_run`); **Doc:** Plan checked |
| P3 / REQ-M03 | SRL reviews link AI to regulation [6, 7]; Stellic allows plan edits [13], but voluntary reflection & hold states are unstated | *(Researcher extension)* Log goal edits & optional reflections; treat keep-existing-plan/hold/cancel as valid without penalty | T04 | **Product:** Model only; persistence unimplemented (`not_run`); **Doc:** Plan checked |
| P2 / REQ-M04 | Teachers cite AI error/responsibility risks [4] & human-in-the-loop need [10]; CAU/OU omit edit-trace separation [11, 14] | *(Researcher extension)* Attach provenance/uncertainty to AI advice; separate AI proposal, faculty review, and student hold/keep-plan | T06 | **Product:** Rule briefing only; AI & review log unimplemented (`not_run`); **Doc:** Plan checked |
| P4 / REQ-M05 | Stellic specifies refresh boundaries [13]; synthetic datasets support reproducible pipeline/error testing [19, 20] | Enforce CSV/API schema-FK-grade contract, atomic full-snapshot rejection on errors, and clean recovery | T03, T07 | **Product test passed:** Unit/sync + isolated T07 (2/16 cases: 502/200); **Doc:** Checked |
| P4 / REQ-M06 | Role boundaries shape faculty tools [3]; Stellic separates advisor authority [13]; analytics require privacy controls [19] | Enforce server-side RBAC for advisor scope and block direct API exposure of advising notes | T08 | **Product:** Auth/RBAC unimplemented in demo (`not_run`); **Doc:** Plan checked |
| P1, P4 / REQ-M07 | Human-centred & rapid-prototype LAD studies stress overview-to-detail flow & stability [9, 15–18] | Keep student selection, ID-referenced modal sync, focus, and mobile responsiveness during refresh | T01, T05, T07 | **Product:** Responsive UI (1440/390px) & ID-ref sync built; **Eval:** `not_run` (N=0) |
| P1 / REQ-M08 | LAD review separates build from impact [8]; synthetic data studies distinguish fixtures from real cohorts [19, 20] | Tag synthetic fixtures separately from real logs; reject tampering that marks `not_run` as empirical pass | T01–T08 | **Doc test passed:** Automated plan validator (8/8); **Product exec:** 0; **Real N:** 0 |

16개 시험 계획은 자동 검증기와 8개 단위 테스트를 통해 요구–과업 매핑 및 합성 자료 변조 거부 규칙을 통과하였으며, 제품 소스에서 상담 저장 핸들러 미연결을 확인해 T04–T06·T08의 제품 검증 통과 판정을 보류하였다.

---

## 4. 프로토타입 개발 및 기술적 검증

### 4.1 2026 공식 모듈 교육과정 구조화와 합성 학생 매칭

실제 대학 교육과정의 복잡성을 반영하기 위해 동명대학교 2026학년도 공식 모듈 가이드북 [2]에서 지정 4개 단과대학의 교육과정 사실을 추출·구조화하였다(원문 HTML SHA-256 해시 고정). 보건복지교육대학(8학과·82모듈), 뷰티예술대학(4학과·34모듈), 건축·디자인대학(4학과·41모듈), ICT융합대학(8학과·77모듈) 등 총 4개 단과대학, 24개 학과, 234개 모듈, 907개 교과목 로드맵 항목을 정규화하였으며, 234개 전 모듈에서 로드맵 학점 합계와 공식 요구학점의 100% 일치를 검증하였다. 이때 907개는 고유 과목 수가 아니라 모듈별 로드맵 항목 수이며, ‘복수 과목 중 택1’ 표기와 공식 모듈 유형을 보존하였다.

이어 개인정보 없이 전 학과·전 모듈 연결을 검증하기 위해 고정 시드(20261025) 기반 합성 학생 1,000명(단과대학별 250명, 24학과·234모듈 100% 포함)과 이수 항목 3,789건을 생성·매칭하였다(초기 20,000건·256명 fixture는 개발 이력으로 분리). 운영 데모 원자료는 Google Sheets에 관계형 탭(Colleges 4행, Departments 24행, Modules 234행, ModuleCourses 907행, Students 1,000행·33열, StudentCourses 3,789행·13열, Guide)으로 구축하고 가상 식별자(`SYN-`)와 합성 플래그를 부여하였다.

### 4.2 교수자용 웹 프로토타입 및 데이터 계약 구현

초기 배포본 사전 점검에서 무작위 생성 데이터, 고정 요약 KPI, 상담 저장 미연결 문제를 확인하고, TypeScript·React·Vite 및 Vercel Serverless Function 기반으로 소스 구조를 정비하였다(`TU-Professor-Assistant`, 커밋 `f23d853`). 구현된 프로토타입은 첫째, 1,000명의 평균 이수율·상담 상태(Good, Warning, Request, Waiting) 집계 및 단과대학·학과·모듈 다중 필터를 제공하는 대시보드·학생 관리 화면, 둘째, 학생 ID 참조 방식으로 연결되어 백그라운드 동기화 시 열린 상태에서도 학점·이수율·평점과 과목별 상태(completed, failed, in-progress, planned)가 즉시 갱신되는 학생 상세·브리핑 모달, 셋째, 234개 공식 모듈 카탈로그 화면으로 구성된다. 모든 화면에 합성 자료 출처와 선택 모듈 한정 계산(졸업 판정 아님)임을 명시하였다.

데이터 동기화는 Fig. 2(a)와 같이 단방향 읽기 전용 파이프라인으로 구현하였다. `GET /api/students`는 `Cache-Control: no-store` 정책으로 두 CSV를 읽어 외래키, 중복 키, 합성 플래그, 미래 학년 과목 완료 금지, 상태–평점 규칙(completed 0초과~4.5, failed 0, 나머지 공란)을 검증한다. 이수율은 completed 학점/공식 모듈 요구학점, 평점은 completed와 failed 과목의 학점가중 평균으로 산출하며 전부 미채점이면 ‘미산출’로 표기한다.

![Figure 2](figures/figure2-workflow.svg)
<div class="figure-caption">Figure 2. Relational Data Pipeline and Isolated T07 Failure–Recovery Verification Flow.</div>

### 4.3 통합 동기화 및 T07 격리 검증 결과

프로토타입의 기술적 신뢰성은 자동 단위 테스트, 실제 시트 왕복 동기화 점검, 격리된 T07(SC-05-P/SC-05-N) 오류·복구 시험의 세 층위에서 검증하였다(Table 3).

코드 수준의 데이터 변환·제약 검증 6개 초기 테스트와 교육과정 매칭 9개 자동 테스트, TypeScript·Vite 빌드를 모두 통과하였다. 운영 API는 HTTP 200으로 학생 1,000명·이수 항목 3,789건·234개 모듈을 반환하였고(약 1.81 MB), 실제 Google Sheets에서 첫 학생의 과목을 `completed/2.5`에서 `failed/0`으로 수정하자 60초 갱신 경로로 열린 상세가 `3/15학점(20%)·GPA 3.17`에서 `1/15학점(7%)·GPA 1.50`으로 자동 갱신되었다. 이어 잘못된 조합(`failed/3.0`) 입력 시 API가 스냅샷 전체를 거부해 마지막 정상 화면을 유지했고, 원상복원 시 초기 수치로 회귀하였다.

또한 운영 시트를 훼손하지 않는 재현 검증을 위해 Fig. 2(b)의 5단계 격리 T07 시험을 수행하였다. 실제 `api/students.ts` 핸들러에 생성 CSV fixture만 주입하고 반환 응답을 PC(1440px)와 모바일(390px) 뷰포트에 순차 재생한 결과, ① `initial`(HTTP 200): `100% / GPA 3.0` 표시, ② `invalid`(HTTP 502, `failed/3.0`): 오류만 반환하고 UI는 `100% / GPA 3.0` 보존 및 `role="alert"` 생성, ③ `unavailable`(HTTP 502, fetch 예외): 기존 정상 데이터 보존 및 알림 유지, ④ `changed`(HTTP 200, `failed/0`): 열린 상세가 `87% / GPA 2.6`으로 갱신되고 알림 자동 해제, ⑤ `restored`(HTTP 200): `100% / GPA 3.0` 및 초기 revision 복원을 확인하였다. 쓰기 요청(`POST`)은 HTTP 405로 차단되었으며 두 뷰포트 모두 가로 넘침과 JS 오류는 0건이었다.

<div class="table-caption">Table 3. Summary of Prototype Implementation and Technical Verification Results (Real Participants = 0).</div>

| Verification Scope | Target & Data Scale | Observed Technical Outcome | Evidentiary Boundary |
| --- | --- | --- | --- |
| Curriculum Structuring | 4 Colleges, 24 Depts, 234 Modules, 907 Items (SHA-256) | 100% match between roadmap sum and official required credits | Single-module catalog only; substitution/graduation rules excluded |
| Synthetic Matching | 1,000 Students, 3,789 Enrollments (Seed 20261025) | Full coverage of 24 depts & 234 modules; synthetic flag enforced | Not real student distribution; 0 real human participants |
| Live Sheet Sync & Build | GET /api/students (33+13 CSV cols), TS/Vite build | HTTP 200 (1.81 MB), 9+6 automated tests passed, live edit/reject/restore OK | Read-only 1-way sync; throughput/concurrency load untested |
| Isolated T07 Validation | 5-stage fixture (initial, invalid, unavailable, changed, restored) | HTTP 200 -> 502 -> 502 -> 200 -> 200, POST 405, 0 page errors (1440px/390px) | Isolated handler + replay test; alert inside modal needs UX check |
| Scenario Plan Integrity | 8 Req. candidates × 2 (16 normal/exception cases) | 8/8 validator tests passed; tampering with status/N rejected | Document validation only; product task execution = 0 |

---

## 5. 논의 및 결론

본 연구는 자기설계 모듈형 교육과정 어드바이징을 공식 교육과정 규칙, 출처 투명성, 오류 내성 동기화, 인간–AI 사건 분리가 결합된 협업 문제로 정식화하고 프로토타입과 격리 검증으로 구체화하였다. 첫째, 기존 LAD 및 대학 어드바이징이 지표 시각화나 위험 예측에 집중했던 것과 달리 [8, 14], 공식 카탈로그 정합성과 Human-in-the-loop 사건 분리(AI 제안–교수자 검토–학생 확정·보류·성찰)를 4계층 아키텍처로 통합 제시하였다. 둘째, 개인정보 없이 공식 234개 모듈·907개 항목과 합성 학생 1,000명을 결합해 스키마 검증, 원자적 오류 거부, 모바일 일관성을 사전 점검하는 재현 가능한 프로토콜을 실증하였다 [19, 20]. 셋째, T07 검증 과정에서 오류 알림(`role="alert"`)이 배경 패널에 위치해 열린 모달 내 인지가 약화될 수 있다는 UX 개선 지점을 조기에 도출하였다.

본 연구는 실제 참여자가 0명인 설계·기술 검증 단계로서, 8개 요구 후보는 실증 타당화된 우선순위가 아니며 사용성·수용도·학습 성과를 입증하지 않는다. 또한 현재 프로토타입은 단방향 읽기 전용 동기화와 단일 모듈 계산에 머물러 있으며, 상담·성찰 영속 저장(T04–T05), 생성형 AI 제안·교수자 수정 이력(T06), 서버 권한 통제(T08)는 미구현 보류 상태이다. 향후 연구에서는 기관 승인 후 교수자·학생 12쌍 요구조사(대응표본 검정·Borich·Locus for Focus)와 전문가 타당화를 실시하고, 영속 저장·RBAC·모달 내 오류 요약·AI 협업 사건 로그를 구현하여 T01–T08 전체 16개 시나리오에 대한 실증 형성평가를 수행할 계획이다.

> **생성형 AI 활용 및 연구윤리 공개:** 본 연구의 프로토타입 사전 코드 점검, 합성 데이터·모의 시나리오 검증 스크립트 보조 및 원고 표현 교정 과정에 생성형 AI 도구가 보조적으로 활용되었으며, 모든 설계 결정, 사실 검증, 테스트 결과 해석 및 최종 원고 작성은 저자가 직접 검토하고 완료하였습니다. 아울러 본 연구는 실제 인간 대상자를 포함하지 않는 공개 교육과정 및 합성 데이터 기반 연구로서, 젠더혁신 정책상 성(sex)·젠더(gender) 보고는 향후 실증 연구 단계에서 적용합니다.

---

## References

[1] Kim, B., & Lee, Y. (2025). Designing liberal-arts-based micro-degrees: Based on an analysis of K University's general education curriculum. *Korean Journal of General Education*, 19(6), 37-54. DOI : 10.46392/kjge.2025.19.6.37

[2] Tongmyong University. (n.d.). *2026 Tongmyong University Module Guidebook* (2026학년도 동명대학교 모듈 가이드북). Retrieved October 25, 2026, from https://www.tu.ac.kr/web/module-guidebook.html

[3] Lim, S. (2024). A study on the experience of utilizing instructor lecture support dashboards: Focusing on University A. *Journal of Teaching & Learning Research*, 17(3), 33-56. DOI : 10.23122/kactl.2024.17.3.002

[4] Han, H., & Lee, D. (2025). Exploring elementary school teachers' perceptions of generative artificial intelligence and teacher collaboration in instructional design. *The Journal of Korean Association of Computer Education*, 28(10), 20-30. DOI : 10.32431/kace.2025.28.10.003

[5] Choi, B., Jeon, S., Yang, H., & Jung, G. (2025). A study on the development of general education micro-degree programs: Focusing on 'K' University. *Korean Journal of General Education*, 19(3), 157-176. DOI : 10.46392/kjge.2025.19.3.157

[6] Jin, S.-H., & Yoo, M. (2024). A systematic literature review on the educational use of generative AI: Focusing on self-regulated learning. *Journal of Educational Information and Media*, 30(6), 1613-1634. DOI : 10.15833/KAFEIAM.30.6.1613

[7] Kim, K., & Kim, J. (2025). The development of AI agent components and framework to support teaching and learning in the university metaverse environment. *Journal of Educational Technology*, 41(4), 1367-1420. DOI : 10.17232/KSET.41.4.1367

[8] Kaliisa, R., Misiejuk, K., López-Pernas, S., Khalil, M., & Saqr, M. (2024, March). Have learning analytics dashboards lived up to the hype? A systematic review of impact on students' achievement, motivation, participation and attitude. *Proceedings of the 14th Learning Analytics and Knowledge Conference*, Kyoto, Japan (295-304). DOI : 10.1145/3636555.3636884

[9] Alfredo, R. D., Echeverria, V., Zhao, L., Lawrence, L., Fan, J. X., Yan, L., Li, X., Swiecki, Z., Gašević, D., & Martinez-Maldonado, R. (2024). Designing a human-centred learning analytics dashboard in-use. *Journal of Learning Analytics*, 11(3), 62-81. DOI : 10.18608/jla.2024.8487

[10] Karademir, O., Di Mitri, D., Schneider, J., Jivet, I., Allmang, J., Gombert, S., Kubsch, M., Neumann, K., & Drachsler, H. (2024). I don't have time! But keep me in the loop: Co-designing requirements for a learning analytics cockpit with teachers. *Journal of Computer Assisted Learning*, 40(6), 2681-2699. DOI : 10.1111/jcal.12997

[11] Chung-Ang University. (n.d.). *CAU e-Advisor System Introduction* (CAU e-Advisor 시스템 소개). Retrieved November 8, 2026, from https://eadvisor.cau.ac.kr/main/popup/introducePop.do

[12] Hanyang University YK Intercollege. (n.d.). *Life Design Center* (라이프디자인센터). Retrieved November 8, 2026, from https://intercollege.hanyang.ac.kr/01_intro/intro10.html

[13] Carnegie Mellon University. (n.d.). *Stellic Frequently Asked Questions*. Retrieved November 8, 2026, from https://www.cmu.edu/es/stellic/faqs.html

[14] The Open University. (n.d.). *OU Analyse*. Retrieved November 8, 2026, from https://research.stem.open.ac.uk/ouanalyse/

[15] Lim, C., Lim, E., Eom, T., Lee, E., Jeong, Y., & Lim, M. (2024). Developing a teacher facing dashboard prototype of AI courseware for supporting instructional design: Focused on elementary mathematics. *Journal of Educational Information and Media*, 30(3), 907-932. DOI : 10.15833/KAFEIAM.30.3.907

[16] Lim, E., Wang, H., Park, J., Ko, J., Lim, C., & Yoo, Y. (2025). Designing a mathematics dashboard for data-driven personalized instruction: Focusing on the cognitive diagnostic assessment platform 'MathCoDi'. *Journal of Educational Technology*, 41(2), 509-546. DOI : 10.17232/KSET.41.2.509

[17] Na, E. (2026). Development of a university performance indicator dashboard applying the rapid prototyping model: Focusing on the use of Google Data Studio at H University. *Journal of Educational Information and Media*, 32(4), 2261-2288. DOI : 10.15833/kaeim.2026.32.4.016

[18] Mohseni, Z. A., & Masiello, I. (2026). Co-designing, developing, and implementing multiple learning analytics dashboards for data-driven decision-making in education: A design-based research approach. *Educational Technology Research and Development*, 74, 517-548. DOI : 10.1007/s11423-025-10577-9

[19] Agal, S. (2026). A privacy preserving synthetic learner dataset for learning analytics in technology enhanced higher education. *Scientific Reports*, 16, Article 14772. DOI : 10.1038/s41598-026-44990-8

[20] Tiukhova, E., Meller, G., Van Landuyt, D., De Laet, T., Baesens, B., & Snoeck, M. (2026). Real enough to matter? Implications of synthetic data for reproducible learning analytics. *Proceedings of the 19th International Conference on Educational Data Mining* (243-255). DOI : 10.5281/zenodo.21039709
