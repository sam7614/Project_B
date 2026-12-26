# 자기설계 모듈형 교육과정을 위한 인간–AI 협업 어드바이징 모형 및 설계 원리 개발

# Developing a Human–AI Collaborative Advising Model and Design Principles for Self-Designed Modular Curricula

## Abstract

Self-designed modular curricula expand learners' choices across disciplinary boundaries, yet they substantially increase cognitive demands for verifying curriculum rules and impose heavy advising preparation workloads on faculty. To address this challenge, this study proposes a human–AI collaborative advising model and four design principles (P1–P4) grounded in self-regulated learning, voluntary reflection, and advising analytics. Through a comparative analysis of domestic and international university advising systems (CAU e-Advisor, Hanyang University Life Design Center, CMU Stellic, and OU Analyse) and design-based research benchmarking, this study conceptualizes an event-separated human-in-the-loop workflow that explicitly separates AI proposals, faculty review decisions (adopt, modify, reject, or hold), and student final choices (confirm, hold, retain existing plan, or optional reflection). Furthermore, the study develops parallel 12-pair faculty and student needs-assessment instruments (R01–R12) for paired t-test, Borich, and Locus for Focus analyses, and verifies protocol traceability using nine synthetic expert profiles (72 responses) mapped to eight requirement candidates (REQ-M01–M08), eight tasks (T01–T08), and 16 normal/exception scenarios. Because no empirical human data have been collected yet (N = 0), empirical validation slots are explicitly demarcated for subsequent institutional approval and field evaluation.

**Key words :** Self-designed modular curriculum, Human-AI collaboration, Academic advising, Design principles, Needs assessment

---

## Ⅰ. 서 론

### 1. 연구의 필요성 및 목적

고등교육이 학과 중심의 고정된 이수 체계에서 벗어나 학생의 진로와 역량에 따라 교과와 소단위 교육과정을 조합하는 유연한 학사 구조로 전환되면서 마이크로디그리와 자기설계 모듈형 교육과정이 빠르게 확산되고 있다. 자기설계 모듈형 교육과정은 학생이 대학이 제공하는 모듈과 교과목을 자신의 학업 목표에 비추어 연결하고, 이수 경험에 따라 학업 경로를 지속적으로 조정하는 운영 방식을 의미한다. 그러나 선택권의 확대가 곧 설계 역량의 확보로 이어지지는 않는다. 선행연구가 지적하듯 소규모 모듈형 교육과정은 교과목의 단순 묶음이 아니라 역량 기반 설계, 교육과정 정합성·누적성 및 체계적 질 관리 기준을 요구하므로(Kim and Lee, 2025; Choi et al., 2025), 학생은 모듈의 교육목표·구성 교과·이수 조건과 자신의 현재 이수 이력 및 진로 관심을 동시에 검토해야 하는 높은 인지적 부담을 겪는다.

대학이 공식 모듈 가이드북을 통해 교과목·학점·진로 정보를 공개하더라도(Tongmyong University, n.d.), ‘어떤 과목이 개설되어 있는가’를 조회하는 것과 ‘자신의 목표와 제약 속에서 어떤 경로를 선택·조정할 것인가’를 판단하는 것은 별개의 과업이다. 특히 공개 가이드북의 학점 정보만으로는 복수 모듈 간 중복 인정, 대체 이수, 선수 조건, 졸업 요건 충족 여부까지 일괄 확정하기 어렵다. 따라서 어드바이징 지원 체계는 이수 수치의 제시에 그치지 않고 판단에 사용된 공식 기준의 출처, 적용 범위 및 판단 유보 경계를 함께 드러내야 한다.

교수자의 어드바이징 과업 역시 구조적 한계에 직면해 있다. 상담자는 제한된 면담 시간 안에 학생의 현재 이수 현황뿐 아니라 이전 학업 목표, 과거에 검토한 대안, 선택을 변경한 사유와 합의된 후속 과제를 연결하여 이해해야 한다. 국내 대학 교수자용 강의지원 대시보드 활용 경험을 활동이론으로 분석한 연구는 화면에 정보를 제공하는 것만으로 새로운 도구가 현장에 안착하지 않으며, 역할 분담과 업무 규칙의 긴장을 함께 다루어야 함을 보여 준다(Lim, 2024). 또한 생성형 인공지능(AI)과의 교사 협력 인식을 탐색한 연구에서도 효율성에 대한 기대와 함께 부정확한 추천, 판단 책임의 불명확성에 대한 우려가 공존하는 것으로 나타났다(Han and Lee, 2025).

이상의 논의를 종합하면, 지능형 어드바이징의 본질적 과제는 AI 추천 기능을 단순히 추가하는 데 있지 않고, 공식 교육과정 기준·이수 정보·교수자 검토·학생의 목표와 자발적 성찰을 근거가 추적되는 인간–AI 협업 구조로 조직하는 데 있다. 이에 본 연구는 다음 네 가지 목적을 설정하였다. 첫째, 자기조절학습, 자발적 성찰, 어드바이징 분석의 이론적 토대와 국내·외 대학 어드바이징 사례 비교를 통해 설계 공백을 규명한다. 둘째, 문헌·사례의 직접 관찰 사실과 연구자 제안 설계 결정을 엄격히 구분하여 4대 설계 원리(P1–P4)와 Human-in-the-Loop(HITL) 사건 분리 개념 모형을 정립한다. 셋째, 교수자·학생 각 12쌍 요구조사 도구(R01–R12)와 분석 절차를 설계하고, 가상 전문가 9인(72응답) 기반 사전 점검 체계를 통해 요구 후보(REQ-M01–M08)와 과업(T01–T08) 간 추적 가능성을 점검한다. 넷째, 실제 참여자 조사가 미실시된 현 단계(참여자 0명)의 증거 경계를 명시하고 향후 실증 요구조사 및 전문가 타당화 보완 구조를 제시한다.

### 2. 연구문제 및 연구의 범위

본 연구의 목적을 달성하기 위한 연구문제는 다음과 같다.

첫째, 자기설계 모듈형 교육과정의 어드바이징 지원에서 국내·외 대학 사례와 선행 문헌이 시사하는 핵심 구성 요소와 설계 공백은 무엇인가?

둘째, 이론적 토대와 사례 분석을 통합한 인간–AI 협업 어드바이징의 4대 설계 원리(P1–P4)와 사건 분리 개념 모형은 어떻게 구성되는가?

셋째, 모형과 설계 원리의 현장 적합성을 검증하기 위한 교수자·학생 요구조사 도구(R01–R12)와 사전 과업 점검 체계(REQ-M01–M08 ↔ T01–T08)는 어떻게 설계·연결되는가?

본 연구는 병행 수행 중인 이수정보 웹 프로토타입 및 합성데이터 기술 검증 연구(별도 연구)와 범위를 명확히 분리한다. 본고는 시스템 구현 세부나 서버 동기화 성능 검증 대신, 어드바이징의 교육학적 이론 기반, 사례 비교, 인간–AI 협업 개념 모형, 4대 설계 원리, 요구조사 도구 및 시나리오 기반 사전 점검 체계의 정립에 집중한다. 현 시점 실제 학생·교수자·전문가 참여자는 0명이므로, 본고는 실제 설문 통계·델파이 합의율·내용타당도(CVI)·형성평가 수치를 산출하지 않으며 향후 실증 자료가 투입될 영역을 명확히 구분하여 제시한다.

---

## Ⅱ. 이론적 배경 및 선행 사례 분석

### 1. 자기설계 모듈형 교육과정과 자기조절학습·자발적 성찰

마이크로디그리 및 모듈형 교육과정 개발 연구들은 학습자의 선택 유연성이 교육적 성과로 이어지기 위해서는 역량 기반 설계와 교과 간 정합성·누적성, 운영 질 관리 체계가 필수적임을 강조한다(Kim and Lee, 2025; Choi et al., 2025). 이러한 구조에서 학생의 교육과정 자기설계는 최초 이수 계획을 한 번 제출하는 행정 절차가 아니라, 목표 설정–현재 이수 상태 점검–대안 비교 및 선택–실행 결과 해석–경로 재조정으로 이어지는 순환적 자기조절학습(Self-Regulated Learning, SRL) 과정으로 이해할 필요가 있다.

생성형 AI 활용 학습과 자기조절학습의 관계를 검토한 체계적 문헌고찰은 AI가 제공하는 정보나 피드백이 학습자의 인지적·메타인지적 조절 전략과 연결될 때 학습 지원의 실효성이 확보된다고 보고하였다(Jin and Yoo, 2024). 대학 교수·학습 지원용 AI 에이전트 프레임워크 연구 역시 정보 제공 기능과 학습 맥락 파악, 상호작용 구조를 통합적 구성요소로 설계할 것을 제안한다(Kim and Kim, 2025). 다만 선행연구가 다룬 교과 학습이나 메타버스 맥락과 대학 교육과정 선택 맥락은 의사결정의 규정 구속력과 장기성 측면에서 차이가 있으므로, 본 연구는 이를 ‘목표–선택–성찰–조정’의 어드바이징 순환 구조로 재정식화한다.

특히 본 연구는 성찰(reflection)을 자신의 선택을 사후에 정당화하기 위해 의무적으로 제출하는 보고서와 구별한다. 성찰은 학생이 특정 시점의 학업 목표와 제약 조건, 검토한 대안, 선택 사유, 경험 이후의 변화와 후속 행동을 스스로 복기하는 자발적 활동으로 정의된다. 이를 지원하기 위해서는 새 목표를 입력할 때 과거 목표를 덮어쓰지 않고 시점별 변화 이력을 보존해야 하며, 성찰 미작성을 곧바로 동기 저하나 정서적 위험 지표로 환산하지 않는 비처벌적 설계가 요구된다.

### 2. 어드바이징 분석과 인간–AI 협업 설계

본 연구는 어드바이징 분석(advising analytics)을 허용된 이수·목표·상담·성찰 자료를 교수자와 학생의 의사결정을 돕는 근거 정보로 변환하고, 판단 이후의 선택과 후속 행동을 다음 상담으로 환류하는 과정으로 정의한다. 이수 학점이나 이수율은 현재 상태를 요약하는 정량 지표이며, 상담 기록과 성찰은 그 상태가 형성된 맥락을 설명하는 질적 자료이다. 두 자료는 상호 보완적이며, 수치화하기 쉽다는 이유만으로 접속 횟수·작성 분량·이수율을 상담의 질이나 자기조절 역량과 동일시해서는 안 된다.

학습분석 대시보드(Learning Analytics Dashboard, LAD)의 교육적 효과를 검토한 체계적 문헌고찰은 시각화 자체만으로 학업성취나 동기 향상이 보장되지 않으며, 평가 방법과 현장 맥락에 따른 신중한 해석이 필요함을 지적하였다(Kaliisa et al., 2024). 실제 사용 맥락에서의 인간 중심 대시보드 연구(Alfredo et al., 2024)와 교사 공동설계 기반 학습분석 콕핏 연구(Karademir et al., 2024)는 도구가 교사의 해석과 시간 제약 속에서 어떻게 실질적 피드백과 행동으로 연결되는지에 주목하였다. 이는 인간–AI 협업 어드바이징의 핵심이 인간의 형식적 승인 버튼에 있는 것이 아니라, AI의 입력 자료와 추론 한계, 교수자의 수정·유보 권한, 학생의 최종 선택 권한을 구조적으로 분리·가시화하는 데 있음을 시사한다.

### 3. 국내·외 대학 어드바이징 및 AI/LAD 사례 비교

국내·외 대학이 공개한 대표적 어드바이징 및 학습분석 사례 4종을 목적 표집하여 공개 공식 문서 범위에서 핵심 기능, 자료·역할 경계, 본 연구의 설계 시사점을 비교하였다(<Table 1>). 본 비교는 기관의 공개 소개 자료와 운영 FAQ를 근거로 한 문서 분석이며, 로그인 이후의 비공개 기능이나 실제 운영 효과를 검증한 결과로 확장하지 않는다.

<Table 1> Comparison of domestic and international university advising and LAD systems based on public documentation

| System (Institution) | Observed Core Functions (Public Docs) | Role & Authority Boundary | Design Implications & Unaddressed Gaps |
| --- | --- | --- | --- |
| CAU e-Advisor (Chung-Ang Univ., n.d.) | Academic planning, AI major-course recommendation, learning analytics, advisee management | Connects institutional academic data with advisor guidance and student planning | Discloses integrated recommendation, but provenance trace between AI output and advisor revision is not specified |
| Life Design Center (Hanyang Univ., n.d.) | Pre-counseling survey, tailored advising, satisfaction survey, follow-up management | Structured human counseling workflow operated by dedicated support center | Clarifies continuous counseling stages, yet workflow is distinct from AI-assisted modular curriculum logic |
| Stellic (CMU, n.d.) | Degree/plan audit, what-if program checks, advisor exception handling, data refresh notes | Separates student plan drafts, official degree rules, and authorized advisor exceptions | Highlights explicit authority and refresh boundaries; lacks voluntary reflection-linked AI collaboration |
| OU Analyse (Open Univ., n.d.) | ML-based prediction of assignment-failure risk; early-alert dashboard | Faculty and student support teams review risk predictions to decide interventions | Focuses on risk detection rather than self-designed modular curriculum co-design and reflection |

*Note.* LAD = Learning Analytics Dashboard; AI = Artificial Intelligence; ML = Machine Learning; CMU = Carnegie Mellon University; Open Univ. = The Open University. All entries reflect publicly available institutional documentation rather than authenticated system testing.

<Table 1>에서 중앙대학교 CAU e-Advisor는 학사자료와 AI를 결합해 학업계획, 전공과목 추천, 학습분석 및 지도학생 관리를 연계하는 방향을 보여 준다(Chung-Ang University, n.d.). 한양대학교 한양YK인터칼리지 라이프디자인센터는 사전 설문, 맞춤형 상담, 만족도 조사와 사후 관리로 이어지는 지속적 상담 절차를 공식화하고 있으나, 해당 상담 절차 자체를 AI 자동 추천 기능으로 동일시할 수는 없다(Hanyang University YK Intercollege, n.d.). 해외 사례인 Carnegie Mellon University의 Stellic 운영 FAQ는 학생의 학업계획 수정·타 프로그램 검토(what-if)와 권한 있는 지도교수의 예외 처리, 그리고 학사자료 갱신 경계를 명확히 구분한다(Carnegie Mellon University, n.d.). The Open University의 OU Analyse는 기계학습으로 과제 실패 위험을 예측하여 교원과 학생지원팀의 개입 검토를 지원하지만(The Open University, n.d.), 위험 예측과 자기설계 모듈형 교육과정의 목표·성찰 지원은 목적과 자료 구조가 다르다.

이들 사례를 종합할 때, 기존 시스템을 단순 행정 도구로 일괄 규정하거나 상담 기능이 부재하다고 단정하는 것은 타당하지 않다. 본 연구가 포착한 설계 공백은 공개 근거에서 충분히 명시되지 않은 연결 구조, 즉 ‘공식 모듈 규정 및 출처 확인–AI의 근거 기반 제안–교수자의 채택·수정·기각·보류 판단–학생의 최종 확정·보류·기존 계획 유지 및 선택적 성찰’을 어떤 권한과 버전·사건 관계로 통합할 것인가에 있다.

---

## Ⅲ. 연구 방법 및 사전 점검 절차

### 1. 설계·개발 연구 절차 및 방법 벤치마킹

본 연구는 교육공학 및 학습분석 분야의 설계·개발 연구 절차를 채택하였다. 방법론적 정합성을 확보하기 위해 2024–2026년 국내 KCI 등재 웹 기반 교육지원 시스템·대시보드 개발 연구 5편과 해외 공동설계 연구 2편을 목적 표집하여 방법 벤치마킹을 수행하였다. 국내 연구에서는 문헌·사례에서 사용자 요구, 설계 원리, 프로토타입·사용성으로 연결하는 절차(Lim et al., 2024), 현존자료와 요구·과제 분석의 연계(Na, 2026), 실제 활용 맥락의 역할·규칙 분석(Lim, 2024), 설계 원리·전문가 검토·현장 적용의 단계 분리(Lim et al., 2025), 기능·플랫폼·인프라 통합 관점(Kim and Kim, 2025)을 참고하였다. 해외 연구에서는 기능 화면을 제시하기 전 현행 업무의 어려움을 먼저 탐색하는 절차(Karademir et al., 2024)와 면담–설계–개발·사용성 점검–현장 적용의 추적 구조(Mohseni and Masiello, 2026)를 반영하였다. 다만 국내 KCI 5편은 공개 서지 및 초록 확인 범위를 명시하고, 초·중등 수학이나 메타버스 등 원 연구의 표본·척도 타당성·효과를 대학 어드바이징 맥락에 그대로 귀속하지 않았다.

전체 연구 절차는 첫째, 사전 자료 8종(PR01–PR08: 연구계획, 공식 교육과정, 현행 상담 자료, 모집단 현황, 기존 프로토타입 증거, 자료 사전, 문헌·사례표, 윤리·운영 절차) 등록, 둘째, 이론·사례 기반 4대 설계 원리(P1–P4) 및 HITL 사건 분리 개념 모형 도출, 셋째, 교수자·학생 12쌍 요구조사 도구(R01–R12) 및 문항 검토 패킷 작성, 넷째, 가상 전문가 9인 기반 모의 사전 점검(REQ-M01–M08 ↔ T01–T08, 16개 시나리오)으로 구성되며, 향후 기관 심의(IRB) 승인 후 실제 요구조사, 전문가 타당화 및 형성평가 단계로 이어지도록 설계하였다.

### 2. 교수자·학생 요구조사 도구 설계(R01–R12) 및 분석 계획

본 연구에서 요구는 사용자가 원하는 기능 목록이 아니라 ‘사용자 역할 × 의사결정 과업 × 필요 정보 × 현재 수단 × 제약’ 사이의 불일치로 정의한다. 이에 교수자·교육과정 관리자용과 학생용 설문지를 각각 배경 6문항, 기능 목록 제시 전 현행 어려움 개방형 1문항(O01), 핵심 12쌍의 필요수준(I)과 현재 지원수준(C) 문항(R01–R12, 총 24수치 응답), 우선 개선 상위 3개 선택 1문항(P01), 누락 기능 및 우려·조건 개방형 2문항(O02–O03)으로 자체 개발하였다(도구 버전 needs-1.0-proposal).

척도는 5점 리커트(I: 1=전혀 필요하지 않다~5=매우 필요하다; C: 1=전혀 지원되지 않는다~5=충분히 지원된다)를 사용하되, ‘모름’이나 ‘경험 없음’을 중간값(3)이나 최하점(1)으로 왜곡 응답하는 문제를 방지하기 위해 모든 문항에 DK(판단하기 어려움), NE(경험 없음), RF(응답하지 않음) 선택지를 별도로 두었다. 또한 화면이나 기능 목록을 먼저 보여 주어 연구자의 설계 의도에 맞춘 응답을 유도하는 편향을 줄이기 위해 개방형 O01을 핵심 12쌍 앞에 배치하였다(Karademir et al., 2024). <Table 2>는 12쌍 문항의 정의, 역할별 관점 경계 및 과업 대응을 요약한다.

<Table 2> Structure of the 12-pair needs-assessment instruments (R01–R12) and task mapping

| Item ID | Core Construct | Role-Specific Perspective & Interpretation Boundary | Linked Tasks |
| --- | --- | --- | --- |
| R01 | Module completion status | View selected-module progress on one screen (single module, not graduation) | T01 |
| R02 | Remaining requirements | Identify unmet items within a selected module; distinct from multi-module rules | T02 |
| R03 | Official rule provenance | Verify official curriculum source used for progress judgment (version as metadata) | T03 |
| R04 | Academic/career goals | Record student academic and career goals as advising context | T04 |
| R05 | Plan-revision rationale | Preserve reasons for changing modular plans rather than tracking changes alone | T04 |
| R06 | Student reflection log | Record voluntary reflection on module choice (not a metacognitive test score) | T04 |
| R07 | Advisor feedback retrieval | Store and re-access previous advising feedback across sessions | T05 |
| R08 | Follow-up task tracking | Monitor completion status of agreed post-advising action items | T05 |
| R09 | Rationale for path advice | Inspect supporting evidence for any path suggestion (no prior AI use assumed) | T06 |
| R10 | Faculty final judgment | Faculty: record final review; Student: view advisor review (not directly pooled) | T06 |
| R11 | Data error notification | Receive clear alerts when reading or refreshing enrollment data fails | T07 |
| R12 | Information access scope | Faculty: role-limited viewing; Student: access boundary protection (role-split) | T08 |

*Note.* Each item pairs Importance (I) and Current support level (C) on a 1–5 scale with explicit missing-reason codes (DK = Do not know; NE = No experience; RF = Refused). R10 and R12 represent asymmetric role tasks and are analyzed separately by role rather than compared via raw group-mean differences.

실증 자료 확보 후 적용할 통계 분석 계획은 다음과 같다. 첫째, 교수자와 학생 자료를 분리하여 각 문항의 유효 완전 쌍수(n), I와 C의 평균·분포, 차이값(D = I − C), 결측 사유(DK/NE/RF) 분포를 산출한다. 둘째, 동일 응답자 내 I와 C의 차이를 검증하는 대응표본 t-검정(정규성·이상치 검토 및 효과크기·다중검정 보정 포함)을 실시한다. 셋째, Borich 요구도 공식(Borich = M(I) × M(D))과 Locus for Focus(LF) 사분면(가로축 M(I), 세로축 M(D), 절단선은 역할별 포함 문항의 전체 평균)을 교차 분석하여 제1사분면(HH) 및 상위 요구 후보를 도출한다. 넷째, R10(교수자 검토 기록 vs. 학생 확인)과 R12(교수자 권한 제한 vs. 학생 정보 보호)는 역할별 과업 관점이 비대칭적이므로 직접 집단 평균 차이를 비교하지 않으며, 요구 순위만으로 구현 우선순위를 단정하지 않고 질적 사유·학사 규정·보안 및 구현 의존성과 함께 결정표로 검토한다.

### 3. 가상 전문가 기반 사전 점검 체계 및 증거 경계

실제 전문가 FGI와 요구조사 실시에 앞서 질문 구조, 코딩 범주, 예외 시나리오의 누락 여부를 점검하기 위해 가상 전문가 프로필 9개(교육공학, 교육과정, 학생상담, 소프트웨어 공학, 교육측정·평가, UX/접근성, 정보보호, 보건계열 학사, ICT융합 학사 관점; 11–27년 가정 경력)와 8개 가정형 질문에 대한 72개 모의 서면 응답을 생성하여 추적성 점검을 수행하였다. 최근 학습분석 분야의 합성 데이터 연구들이 강조하듯, 합성·모의 자료는 파이프라인과 검증 프로토콜의 사전 점검에는 유용하지만 실제 참여자의 분포나 실증 합의를 대체할 수 없다(Agal, 2026; Tiukhova et al., 2026). 따라서 본 연구는 가상 전문가 코퍼스의 출현 빈도를 합의율·포화도·CVI로 해석하지 않고, 오직 요구 후보(REQ-M01–M08), 과업(T01–T08), 16개 정상·예외 시나리오의 논리적 누락을 점검하는 개발용 사전 점검(readiness check) 수단으로만 제한하였다.

---

## Ⅳ. 인간–AI 협업 어드바이징 모형 및 설계 원리

### 1. 4대 설계 원리(P1–P4)와 사실–제안 경계

이론적 토대, <Table 1>의 국내·외 사례 분석, 그리고 사전 자료(PR01–PR08) 검토를 통합하여 자기설계 모듈형 교육과정을 위한 4대 설계 원리(P1–P4)를 도출하였다. 이때 문헌·사례에서 직접 관찰된 사실과 이를 토대로 연구자가 확장 제안한 설계 결정을 명시적으로 구분하였다.

**원리 1(P1): 근거·출처 투명성(Provenance & Scope Transparency).** 모든 이수율, 평점, 잔여 학점 및 추천 근거는 참조한 공식 교육과정 연도, 적용 범위(단일 선택 모듈 한정 vs. 졸업 요건 전체), 자료 갱신 기준 시각 및 합성/실제 데이터 표식과 함께 제시되어야 한다. 공개 가이드북만으로 확정할 수 없는 중복 인정·대체 이수·졸업 판정은 시스템이 임의로 확정하지 않고 ‘판단 유보(deferred verdict)’ 대상으로 명시한다. 이는 Stellic의 계획안–공식 판정 분리(Carnegie Mellon University, n.d.)와 공개 가이드북의 정보 범위(Tongmyong University, n.d.)에서 직접 관찰된 근거에 기초한다.

**원리 2(P2): 인간 주도 통제권과 사건 분리(Human-in-the-Loop Event Separation).** 학점 및 이수 요건 계산은 결정론적 규칙 엔진이 담당하고, AI의 역할은 허용된 자료의 요약, 대안 비교, 상담 질문 제안으로 한정한다. 핵심은 AI 제안, 교수자의 검토, 학생의 최종 선택을 서로 덮어쓰지 않는 독립 사건(event)으로 기록하는 것이다. 교사의 판단 책임 우려(Han and Lee, 2025)와 교사 참여형 루프 요구(Karademir et al., 2024)는 선행연구에서 확인된 사실이나, 이를 구체적으로 ‘교수자의 채택·수정·기각·보류 저장이 학생 계획을 자동 확정하지 않으며, 학생이 AI 제안을 보류하거나 기존 계획을 유지할 수 있게 분리’한 사건 규칙은 본 연구가 새롭게 제안한 설계 결정이다.

**원리 3(P3): 자발적 성찰과 비처벌적 기록(Voluntary & Non-Punitive Reflection).** 학생의 학업 목표 변경 사유와 성찰 기록은 다음 상담의 맥락 복기에 연결하되, 기본 비공개와 항목별 공유 범위 선택(교수자 공유와 AI 입력 허용의 분리)을 원칙으로 한다. 선행연구는 AI와 자기조절학습의 연결을 강조하지만(Jin and Yoo, 2024), 성찰 미작성을 동기 저하·위험 지표로 환산하지 않고 ‘현재안 유지’, ‘추가 확인을 위한 보류’, ‘변경 취소’를 정당한 자기결정으로 보존하며 이전 확정 계획을 덮어쓰지 않는 규칙은 학습자 자율성을 보호하기 위한 본 연구의 설계적 제안이다.

**원리 4(P4): 오류 내성·권한 경계 및 증거 구분(Fault Tolerance, Access Boundary & Evidentiary Separation).** 외부 학사 자료의 스키마 오류나 갱신 실패 시 신규 스냅샷을 원자적으로 거부하고 마지막 정상 자료와 기준 시각을 유지하며, 역할 기반 접근 통제(RBAC)를 통해 교수자 조회 범위와 학생 상담 메모의 최소 노출을 보장한다. 또한 개발·시험용 합성 자료와 실제 실증 자료를 원장·화면·검증기 수준에서 엄격히 분리하여 기술 구현과 교육적 효과 검증의 혼동을 방지한다(Kaliisa et al., 2024; Tiukhova et al., 2026).

### 2. Human-in-the-Loop 사건 분리 개념 모형

4대 설계 원리를 어드바이징 업무 흐름으로 통합한 인간–AI 협업 개념 모형은 [Fig. 1]과 같다. 모형은 자료 입력 및 규칙 검증, 근거 기반 AI 제안, 교수자 검토 사건, 학생 최종 선택 및 자발적 성찰 사건, 그리고 버전 보존 및 다음 상담 환류의 5단계 순환 구조로 작동한다.

![Figure 1](figures/fig1-hitl-advising-model.svg)
[Fig. 1] Conceptual model of event-separated human-in-the-loop collaborative advising for self-designed modular curricula.

[Fig. 1]의 핵심 차별성은 세 가지 상태 전이 규칙에 있다. 첫째, 단방향 비덮어쓰기(non-overwriting) 사건 분리이다. AI 제안(Stage 2)과 교수자 검토(Stage 3)는 각각 타임스탬프, 근거 출처, 버전 식별자를 지닌 독립 사건으로 누적되며, 교수자가 검토 의견을 저장하더라도 학생의 기존 확정 계획이 자동으로 변경되지 않는다. 둘째, 학생의 보류·유지 권리 보장이다. 학생은 Stage 4에서 새 계획을 명시적으로 확정할 때만 신규 확정 버전을 생성하며, ‘보류’, ‘기존 계획 유지’, ‘변경 취소’를 선택하면 이전 확정안이 그대로 보존된다. 셋째, 공유와 AI 입력의 이중 통제이다. 학생이 성찰을 교수자에게 공유하더라도 이를 AI 프롬프트 입력으로 사용할지 여부는 별도의 동의 항목으로 분리하여 프라이버시와 심리적 안전을 확보한다.

### 3. 요구 후보(REQ-M01–M08)·과업(T01–T08) 추적 연결 및 사전 점검 결과

가상 전문가 9인(72개 모의 응답) 코퍼스에 8개 초기 범주(C01–C08)를 부여하여 추적성을 점검한 결과, 모든 범주가 8개 설계 요구 후보(REQ-M01–M08)와 요구조사 문항(R01–R12), 그리고 8개 교수자 평가 과업(T01–T08) 및 16개 정상·예외 시험 시나리오에 누락 없이 연결됨을 확인하였다(<Table 3>, <Table 4>).

<Table 3> Mapping of synthetic expert readiness categories (C01–C08) to requirement candidates (REQ-M01–M08) and survey items

| Category ID & Label | Mock Docs (of 9) | Coded Excerpts | Requirement Candidate (REQ-M01–M08) | Linked Items |
| --- | --- | --- | --- | --- |
| C01 Curriculum rules & provenance | 4 | 17 | REQ-M01: View module status with official rules, source, and deferral scope | R01–R03 |
| C02 Advising record continuity | 8 | 12 | REQ-M02: Persist and re-query advising feedback and follow-up across sessions | R07–R08 |
| C03 Goals, reflection & student choice | 5 | 16 | REQ-M03: Preserve goal history, optional reflection, and hold/keep-plan choices | R04–R06 |
| C04 Advice rationale & human judgment | 9 | 15 | REQ-M04: Log advice provenance, uncertainty, and faculty edit/hold rationale | R09–R10 |
| C05 Data quality & error handling | 7 | 14 | REQ-M05: Enforce data contract, refresh timestamps, error preserve & recovery | R03, R11 |
| C06 Access scope & data protection | 9 | 20 | REQ-M06: Enforce role-based access scope and minimal exposure of advising notes | R12 |
| C07 UX & accessibility | 5 | 13 | REQ-M07: Maintain overview-to-detail hierarchy, mobile layout, and focus state | R01, R07, R11 |
| C08 Measurement & evidence boundary | 9 | 21 | REQ-M08: Separate role asymmetry, missing reasons, and synthetic vs. real data | R01–R12 |

*Note.* UX = User Experience. Counts represent document-traceability checks within an AI-generated synthetic readiness corpus (real participants = 0) and must not be interpreted as empirical expert consensus, thematic saturation, or priority weights.

<Table 4> Traceability matrix distinguishing observed literature/case facts from researcher-proposed design decisions and readiness status

| Principle & Req. | Observed Facts (Literature / Cases) | Researcher-Proposed Design Decision | Tasks (Scenarios) | Readiness & Empirical Boundary |
| --- | --- | --- | --- | --- |
| P1 / REQ-M01 | Micro-degrees require coherence/QA (Kim and Lee, 2025); Stellic separates drafts from official rules (CMU, n.d.) | Display single-module status with official source/version; defer unconfirmed graduation/substitution verdicts | T01–T03 (2) | Doc plan checked; companion prototype covers single-module view; Real Eval N = 0 |
| P2 / REQ-M02 | Instructor dashboards involve role/rule tensions (Lim, 2024); HYU links pre-survey and follow-up (Hanyang Univ., n.d.) | Persist advising feedback and follow-up tasks across sessions with duplicate-write protection | T05 (2) | Doc plan checked; persistent write deferred (not_run); Real Eval N = 0 |
| P3 / REQ-M03 | SRL reviews link AI to regulation (Jin and Yoo, 2024); Stellic supports plan edits (CMU, n.d.), yet hold/non-punitive rules are unstated | *(Researcher extension)* Keep voluntary reflection default-private; treat hold, keep-existing-plan, and cancel as valid non-punitive choices | T04 (2) | Doc plan checked; persistence deferred (not_run); Real Eval N = 0 |
| P2 / REQ-M04 | Teachers cite AI error/responsibility risks (Han and Lee, 2025) and HITL need (Karademir et al., 2024); CAU/OU omit edit-trace split | *(Researcher extension)* Separate AI proposal, faculty review (adopt/modify/reject/hold), and student final choice (confirm/hold/keep-plan) | T06 (2) | Doc plan checked; AI & review-event log deferred (not_run); Real Eval N = 0 |
| P4 / REQ-M05 | Stellic notes refresh boundaries (CMU, n.d.); synthetic data aids reproducible error checks (Agal, 2026; Tiukhova et al., 2026) | Enforce schema/key/grade contract, atomic snapshot rejection on errors, and clean state recovery | T03, T07 (2) | Doc plan checked; isolated technical fixture verified in companion study; Real Eval N = 0 |
| P4 / REQ-M06 | Role boundaries shape faculty tools (Lim, 2024); Stellic distinguishes advisor authority (CMU, n.d.) | Enforce server-side RBAC for advisor scope and block direct API exposure of private advising memos | T08 (2) | Doc plan checked; auth/RBAC deferred (not_run); Real Eval N = 0 |
| P1, P4 / REQ-M07 | Human-centred & rapid-prototype LAD studies emphasize flow and usability (Alfredo et al., 2024; Lim et al., 2024; Na, 2026) | Preserve selected student, focus state, draft inputs, and source status across refresh and mobile views | T01, T05, T07 (2) | Doc plan checked; responsive UI built in companion study; Real Eval N = 0 |
| P1, P4 / REQ-M08 | LAD review separates build from impact (Kaliisa et al., 2024); synthetic studies warn against real-cohort conflation | Enforce automated schema validation rejecting any tampering that converts not_run or synthetic N into empirical pass | T01–T08 (2) | Automated doc validator passed (8/8 checks); Product task exec = 0; Real N = 0 |

*Note.* QA = Quality Assurance; SRL = Self-Regulated Learning; HITL = Human-in-the-Loop; RBAC = Role-Based Access Control; LAD = Learning Analytics Dashboard; HYU = Hanyang University; not_run = planned product scenario not yet executed with human participants. Companion technical prototype verification is reported separately to avoid duplication.

<Table 3>의 모의 관점 간 대비에서는 교육과정·보건 관점(SYN-E02, SYN-E08)이 규정 확정과 판단 유보를 강조한 반면 ICT융합 관점(SYN-E09)이 대안 탐색을 강조하도록 구성하여 ‘규정 기반 판정’과 ‘탐색용 제안’의 상태 분리 필요성을 도출하였다. 또한 상담 관점(SYN-E03)의 자발적 성찰 선택권과 정보보호 관점(SYN-E07)의 최소 노출 원칙이 결합되면서 ‘정보 공유가 많을수록 좋다’는 단순 가정을 제한하는 설계 조건이 구체화되었다. <Table 4>는 이러한 관찰 사실과 연구자 제안 설계 결정, 설계 원리(P1–P4), 교수자 과업(T01–T08) 및 16개 시나리오의 사전 점검 상태를 통합적으로 제시한다.

자동 문서 검증 스크립트와 8개 단위 검사(정상 1건, 상태·참여자 수 변조 및 참조 오류 거부 7건)를 실행한 결과, 16개 정상·예외 시나리오의 구조적 무결성과 ‘가상 전문가 9인을 실제 참여자 9명으로 변조하거나 미실시(not_run) 과업을 통과(passed)로 표기하는 오류 차단’ 기능이 모두 정상 작동함을 확인하였다. 한편 병행 개발된 읽기 전용 이수정보 프로토타입의 소스 점검에서는 영속 상담 저장(T04–T05), 실제 AI 제안·판단 로그(T06), 서버 권한 통제(T08)가 미구현 상태임을 확인하여 해당 과업의 통과 판정을 보류 상태로 유지하였다.

### 4. [실증 데이터 확보 후 반영 영역] 실증 요구조사 및 전문가 타당화 결과

본 절은 기관 생명윤리위원회(IRB) 심의·면제 확정 및 표집틀 확보 이후 실제 자료를 수집·분석하여 채워 넣는 실증 보완 영역이다. 현 시점 실제 참여자 수는 0명이므로 어떠한 가상 통계치나 임의의 합의율도 기재하지 않으며, 최종 투고 전 다음 세 항목의 실증 결과를 본 절에 반영한다.

1) **교수자·학생 12쌍 실증 요구분석 결과:** 역할별 유효 표본수(n), 문항별 I/C 평균·표준편차·결측 사유(DK/NE/RF) 분포, 대응표본 t-검정(신뢰구간·효과크기·다중검정 보정 포함), Borich 요구도 순위, Locus for Focus 1사분면(HH) 도출 표 및 O01–O03 질적 코딩 결과를 제시한다.

2) **문항 이해도 및 전문가 타당화 결과:** 교육공학·학사·상담·정보보호 전문가 패널의 4대 설계 원리(P1–P4), HITL 사건 분리 모형, R01–R12 문항에 대한 내용타당도(CVI 등 사전 확정 지표), 서술형 수정 의견 및 원문→수정문 변경 이력을 제시한다.

3) **과업 기반 형성평가 결과:** 영속 저장·AI 판단 로그·RBAC 구현 이후 교수자·학생 대상 T01–T08 핵심 과업 수행 관찰 결과와 모형·인터페이스 수정 내역을 제시한다.

---

## Ⅴ. 결론 및 제언

본 연구는 자기설계 모듈형 교육과정에서 학생의 교육과정 설계 부담과 교수자의 상담 준비 부담을 완화하기 위해, 자기조절학습·자발적 성찰·어드바이징 분석의 이론적 토대와 국내·외 대학 사례 비교를 바탕으로 인간–AI 협업 어드바이징 모형과 4대 설계 원리(P1–P4), 그리고 실증 검증용 요구조사·사전 점검 체계를 개발하였다. 연구 결과를 바탕으로 도출한 주요 결론과 제언은 다음과 같다.

첫째, 자기설계 모듈형 교육과정의 어드바이징은 단순한 이수 학점 조회나 학업 위험 예측을 넘어 공식 규정 확인, 대안 비교, 교수자 검토, 학생의 최종 선택과 자발적 성찰을 연결하는 협업 의사결정 과정으로 설계되어야 한다. 국내·외 사례 비교(CAU e-Advisor, 한양대 라이프디자인센터, CMU Stellic, OU Analyse)에서 확인된 추천·상담·권한 분리·위험 예측의 강점을 통합하되, 공개 근거에서 충분히 정립되지 않은 ‘근거 추적과 사건 분리’의 공백을 4대 설계 원리(P1–P4)로 구체화하였다.

둘째, 인간–AI 협업의 실질적 통제권은 UI의 승인 버튼이 아니라 데이터와 사건 구조에서 구현되어야 한다. 본 연구가 제안한 HITL 사건 분리 모형([Fig. 1])은 AI 제안, 교수자 검토(채택·수정·기각·보류), 학생 최종 결정(확정·보류·기존 계획 유지·선택적 성찰)을 비덮어쓰기 독립 사건으로 분리하고, 성찰의 교수자 공유와 AI 입력 허용을 구분함으로써 학생의 자기결정권과 교수자의 전문적 판단 책임을 동시에 보호하는 설계 지식을 제시하였다.

셋째, 실증 조사 이전 단계에서 문헌·사례의 직접 관찰 사실과 연구자 제안 설계 결정을 엄격히 구분하고, 역할 비대칭(R10, R12)과 결측 사유(DK/NE/RF)를 반영한 12쌍 요구조사 도구(R01–R12) 및 16개 정상·예외 시나리오 검증 체계를 선제적으로 정비한 것은 설계–요구–검증 간 추적 가능성을 높이는 방법론적 의의를 지닌다. 이는 후속 현장 조사에서 발생할 수 있는 문항 오해와 기술·교육효과 간 증거 혼동을 예방하는 기준선으로 기능할 수 있다.

본 연구는 실제 학생·교수자·전문가 참여자가 0명인 개념 모형·설계 원리 및 사전 점검 단계의 연구라는 명확한 한계를 지닌다. 따라서 본고에서 제시한 4대 설계 원리와 8개 요구 후보는 실증적으로 검증된 최종 우선순위가 아니라 현장 조사와 전문가 타당화를 통해 수정·기각될 수 있는 설계 가설로 해석되어야 한다. 향후 연구에서는 첫째, 기관 승인 및 표집틀 확정 후 교수자·학생 대상 R01–R12 실증 요구조사와 Borich·Locus for Focus 분석을 수행하여 역할별 핵심 요구를 확정하고, 둘째, 교육공학·상담·학사·정보보호 전문가 패널을 통한 모형·원리 타당화(델파이·CVI)를 완료하며, 셋째, 병행 프로토타입에 영속 상담 저장(T04–T05), AI 제안·교수자 검토 사건 로그(T06), 서버 권한 통제(T08)를 구현한 뒤 실제 사용자 과업 기반 형성평가를 실시할 것을 제언한다.

---

## References

Agal S(2026). A privacy preserving synthetic learner dataset for learning analytics in technology enhanced higher education. *Scientific Reports*, 16, Article 14772. https://doi.org/10.1038/s41598-026-44990-8

Alfredo RD, Echeverria V, Zhao L, Lawrence L, Fan JX, Yan L, Li X, Swiecki Z, Gašević D and Martinez-Maldonado R(2024). Designing a human-centred learning analytics dashboard in-use. *Journal of Learning Analytics*, 11(3), 62~81. https://doi.org/10.18608/jla.2024.8487

Carnegie Mellon University(n.d.). Stellic frequently asked questions. Retrieved November 8, 2026, from https://www.cmu.edu/es/stellic/faqs.html

Choi B, Jeon S, Yang H and Jung G(2025). A study on the development of general education micro-degree programs: Focusing on 'K' University. *Korean Journal of General Education*, 19(3), 157~176. https://doi.org/10.46392/kjge.2025.19.3.157

Chung-Ang University(n.d.). CAU e-Advisor system introduction. Retrieved November 8, 2026, from https://eadvisor.cau.ac.kr/main/popup/introducePop.do

Han H and Lee D(2025). Exploring elementary school teachers' perceptions of generative artificial intelligence and teacher collaboration in instructional design. *The Journal of Korean Association of Computer Education*, 28(10), 20~30. https://doi.org/10.32431/kace.2025.28.10.003

Hanyang University YK Intercollege(n.d.). Life Design Center. Retrieved November 8, 2026, from https://intercollege.hanyang.ac.kr/01_intro/intro10.html

Jin SH and Yoo M(2024). A systematic literature review on the educational use of generative AI: Focusing on self-regulated learning. *Journal of Educational Information and Media*, 30(6), 1613~1634. https://doi.org/10.15833/KAFEIAM.30.6.1613

Kaliisa R, Misiejuk K, López-Pernas S, Khalil M and Saqr M(2024). Have learning analytics dashboards lived up to the hype? A systematic review of impact on students' achievement, motivation, participation and attitude. *Proceedings of the 14th Learning Analytics and Knowledge Conference*, 295~304. https://doi.org/10.1145/3636555.3636884

Karademir O, Di Mitri D, Schneider J, Jivet I, Allmang J, Gombert S, Kubsch M, Neumann K and Drachsler H(2024). I don't have time! But keep me in the loop: Co-designing requirements for a learning analytics cockpit with teachers. *Journal of Computer Assisted Learning*, 40(6), 2681~2699. https://doi.org/10.1111/jcal.12997

Kim B and Lee Y(2025). Designing liberal-arts-based micro-degrees: Based on an analysis of K University's general education curriculum. *Korean Journal of General Education*, 19(6), 37~54. https://doi.org/10.46392/kjge.2025.19.6.37

Kim K and Kim J(2025). The development of AI agent components and framework to support teaching and learning in the university metaverse environment. *Journal of Educational Technology*, 41(4), 1367~1420. https://doi.org/10.17232/KSET.41.4.1367

Lim C, Lim E, Eom T, Lee E, Jeong Y and Lim M(2024). Developing a teacher facing dashboard prototype of AI courseware for supporting instructional design: Focused on elementary mathematics. *Journal of Educational Information and Media*, 30(3), 907~932. https://doi.org/10.15833/KAFEIAM.30.3.907

Lim E, Wang H, Park J, Ko J, Lim C and Yoo Y(2025). Designing a mathematics dashboard for data-driven personalized instruction: Focusing on the cognitive diagnostic assessment platform 'MathCoDi'. *Journal of Educational Technology*, 41(2), 509~546. https://doi.org/10.17232/KSET.41.2.509

Lim S(2024). A study on the experience of utilizing instructor lecture support dashboards: Focusing on University A. *Journal of Teaching & Learning Research*, 17(3), 33~56. https://doi.org/10.23122/kactl.2024.17.3.002

Mohseni ZA and Masiello I(2026). Co-designing, developing, and implementing multiple learning analytics dashboards for data-driven decision-making in education: A design-based research approach. *Educational Technology Research and Development*, 74, 517~548. https://doi.org/10.1007/s11423-025-10577-9

Na E(2026). Development of a university performance indicator dashboard applying the rapid prototyping model: Focusing on the use of Google Data Studio at H University. *Journal of Educational Information and Media*, 32(4), 2261~2288. https://doi.org/10.15833/kaeim.2026.32.4.016

The Open University(n.d.). OU Analyse. Retrieved November 8, 2026, from https://research.stem.open.ac.uk/ouanalyse/

Tiukhova E, Meller G, Van Landuyt D, De Laet T, Baesens B and Snoeck M(2026). Real enough to matter? Implications of synthetic data for reproducible learning analytics. *Proceedings of the 19th International Conference on Educational Data Mining*, 243~255. https://doi.org/10.5281/zenodo.21039709

Tongmyong University(n.d.). 2026 Tongmyong University Module Guidebook. Retrieved October 25, 2026, from https://www.tu.ac.kr/web/module-guidebook.html
