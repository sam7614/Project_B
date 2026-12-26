# 공식 모듈형 교육과정 카탈로그와 합성 학습자 데이터를 연계한 교수자용 이수정보 어드바이징 프로토타입 개발 및 오류 내성 검증

# Developing a Faculty-Facing Course-Progress Advising Prototype Linking Official Modular Curricula and Synthetic Learner Data with Fault-Tolerance Verification

## 요약

대학 모듈형 교육과정 확산에 따라 교수자용 이수정보 어드바이징 도구가 요구되나, 실제 학사 API 연동·IRB 승인 이전에는 실데이터 제약으로 데이터 계약과 오류 내성을 사전 검증하기 어렵다. 본 연구는 동명대학교 2026 공식 모듈 가이드북(SHA-256 고정)의 4단과대·24학과·234모듈·907항목을 정규화해 전 모듈 요구학점 100% 일치를 확인하고, 고정 시드(20261025) 합성 학생 1,000명·이수 3,789건을 SIS 교체 가능한 읽기 전용 구글시트 어댑터(Students 33열, StudentCourses 13열)로 연계하였다. 프로토타입(TU-Professor-Assistant, f23d853)에 ID 참조 모달, 60초·수동 갱신, no-store 및 결정론적 이수율·GPA 재계산을 구현하고, 자동 테스트 15건(9+6), 실제 시트 왕복 점검 및 격리 T07 5단계 시험(200→502→502→200→200, POST 405, PC 1440px·모바일 390px 0 JS 오류)을 통과하였다. 실제 참여자 평가는 0명이며 영속 상담 저장(T04–T05), 생성형 AI 로그(T06), 서버 권한 통제(T08)는 미구현 경계로 명시한다.

**주제어:** 모듈형 교육과정, 교수자용 대시보드, 합성 학습자 데이터, 데이터 계약, 오류 내성 검증

## ABSTRACT

Prior to SIS API integration and IRB approval, restricted access to live records impedes pre-deployment verification of faculty advising software. We normalized 4 colleges, 24 departments, 234 modules, and 907 roadmap slots from the 2026 Tongmyong University guidebook (SHA-256 pinned; 100% credit match) and linked 1,000 synthetic students (3,789 enrollments; seed 20261025) through a read-only Google Sheets adapter (Students 33 cols; StudentCourses 13 cols) decoupled for SIS substitution. In TU-Professor-Assistant (f23d853), we implemented an ID-referenced modal, 60-second/manual refresh, no-store caching, and deterministic progress/GPA recomputation. Verification passed 15 unit tests (9+6), live-sheet round-trip checks, and an isolated five-stage T07 fault-recovery test (200→502→502→200→200, POST 405, zero JS errors at 1440px/390px). This study involves zero human participants and scopes out persistent advising storage (T04–T05), generative AI logging (T06), and access control (T08).

**Keywords:** Modular Curriculum, Faculty Dashboard, Synthetic Learner Data, Data Contract, Fault-Tolerance Verification

---

## 1. 서론

고등교육 현장에서 전공 경계를 유연화하는 모듈형·마이크로디그리 교육과정이 확산되면서[1, 2, 3], 지도교수가 수백 개 모듈의 요구학점과 학생별 이수 현황, 평점 산출 근거를 상담 직전 수작업으로 대조하는 부담이 커지고 있다[4, 5]. 이에 교육과정 구조와 이수 기록을 통합 제시하는 교수자용 학사 어드바이징 웹 프로토타입이 요구된다.

그러나 대학 학사정보시스템(SIS) API 연동 권한과 기관생명윤리위원회(IRB) 승인은 개발 후반부에 확보되는 경우가 많아, 초기 개발 단계에서는 실데이터 접근이 차단되는 ‘사전 검증 공백’이 발생한다. 이로 인해 다수의 초기 프로토타입이 고정 예시 수치나 무작위 모의 데이터에 의존하게 되며, 실제 교육과정 규모의 스키마 정합성, 원자료 수정에 따른 계산 일관성 및 외부 데이터 소스 장애 시의 상태 보존(fault tolerance)을 사전에 검증하지 못하는 한계가 반복된다.

최근 학습분석 분야에서는 개인정보를 노출하지 않고 소프트웨어 파이프라인을 재현 가능하게 점검하기 위해 프라이버시 보존 합성 학습자 데이터(synthetic learner data)를 활용하는 연구가 주목받고 있다[6, 7]. 합성 데이터는 실제 모집단 분포나 교육 효과를 대체할 수 없으나, 공식 교육과정이라는 불변 도메인 사실과 결합될 때 데이터 계약과 오류 내성을 검증하는 재현 가능한 시험 기반(testbed)으로 기능한다[7].

이에 본 연구는 실제 SIS 연동·IRB 승인 이전 단계에서 공식 모듈형 교육과정 카탈로그와 고정 시드 합성 데이터를 연계한 교수자용 프로토타입(`TU-Professor-Assistant`)을 개발하고 다계층 오류 내성을 검증하였다. 구체적 연구 과제는 다음과 같다.

1. 동명대학교 2026 공식 모듈 가이드북 원문에서 4개 단과대학·24개 학과·234개 모듈·907개 교과목 로드맵 항목을 정규화하고 전 모듈 요구학점 일치를 검증한다.
2. 향후 SIS API로 교체 가능한 읽기 전용 시트 어댑터 계약(`Students` 33열, `StudentCourses` 13열)을 정의하고, 고정 시드(`20261025`) 합성 학생 1,000명과 이수 항목 3,789건을 전 모듈에 매칭한다.
3. 웹 프로토타입에 결정론적 이수율·GPA 재계산, ID 참조 상세 모달, 활성 탭 60초·수동 갱신 및 오류 시 마지막 정상 스냅샷 유지 메커니즘을 구현한다.
4. 자동 단위 테스트(15건), 실제 시트 왕복 수정·거부·복원 및 격리된 T07 5단계 오류 주입·복구 시험을 통해 PC·모바일 환경의 정합성과 오류 내성을 검증한다.

본 연구는 실제 참여자 평가가 0명인 기술적 사전 검증 연구로서 사용성·만족도·교육 효과를 주장하지 않는다. 영속 상담 저장(T04–T05), 생성형 AI 제안·교수자 판단 로그(T06) 및 서버 권한 통제(T08)는 미구현 범위로 명시하며, 인간–AI 협업 어드바이징 모형과 교육학적 설계 원리의 심층 정립은 별도 후속 연구로 분리한다.

## 2. 관련 연구

### 2.1 모듈형 교육과정과 교수자용 이수 어드바이징 대시보드

국내 대학의 마이크로디그리·모듈형 교육과정 연구들은 모듈 유형과 교과목 조합이 다변화될수록 학생과 교수자가 이수 요건과 진척을 즉각 확인할 수 있는 지원 체계가 필수적임을 강조한다[2, 3]. 대학 현장에서는 중앙대학교 CAU e-Advisor[8], 카네기멜런대학교 Stellic[9], 영국 개방대학교 OU Analyse[10]와 같은 학사 어드바이징·학습분석 시스템이 운영되고 있으며, 국내에서도 Google Data Studio 기반 대학 성과지표 대시보드[11]와 교사 교수설계·맞춤형 수업 지원 대시보드 프로토타입 개발 연구[12, 13]가 수행되었다.

한편 교수자 대시보드 활용 연구들은 시각적 정보 제공만으로는 현장 신뢰를 얻기 어렵다고 보고한다[4, 5, 14]. 임수진[4]은 지표 산출 근거와 데이터 최신성의 명확성을 핵심 요인으로 지적하였고, Karademir 등[5]은 시간 제약이 큰 교수자가 오류와 불확실성을 통제할 수 있는 인간 참여형(human-in-the-loop) 구조를 요구함을 밝혔다. 또한 Alfredo 등[14]과 Mohseni 및 Masiello[15]는 실제 의사결정 워크플로에 정합된 데이터 흐름 설계를 제안하였으며, Kaliisa 등[16]은 대시보드의 기술적 구현과 교육 효과의 입증을 엄격히 구분해야 한다고 강조하였다. 한형종과 이다연[17] 역시 교수자 지원 도구에서 산출 결과의 투명성과 검증 가능성을 핵심 전제로 제시하였다.

### 2.2 교육 분야 합성 데이터와 사전 오류 내성 검증

개인정보 보호와 기관 윤리 절차로 인해 초기 개발 단계에서 실데이터를 사용하기 어려운 제약을 해소하고자, Agal[6]은 고등교육 학습분석용 프라이버시 보존 합성 데이터셋(20,000건, 85개 변수)을 구축해 분석 파이프라인의 사전 점검 가능성을 제시하였다. Tiukhova 등[7]은 합성 데이터의 평가 차원을 충실도(fidelity)·유용성(utility)·재현성(reproducibility)으로 구분하고, 실제 비교 자료 없이 실증적 타당성을 과잉 해석하지 않도록 경계하였다.

그러나 기존 대시보드 프로토타입 연구[11, 12, 13]는 주로 화면 설계와 시각적 구성에 집중해 왔으며, 공식 교육과정 원문의 해시 고정, 교체 가능한 어댑터 스키마 계약, 그리고 상류(upstream) 데이터 손상·네트워크 예외 시 클라이언트 스냅샷을 안전하게 보존하는 오류 내성을 자동화 테스트와 격리 장애 주입(fault injection)으로 검증한 사례는 드물다. 본 연구는 공식 교육과정 사실과 고정 시드 합성 데이터를 분리형 어댑터 계약으로 결합해 사전 오류 내성 검증 절차를 실증한다는 점에서 차별화된다.

## 3. 시스템 아키텍처 및 데이터 파이프라인

### 3.1 어댑터 기반 3계층 아키텍처와 SIS 교체 경계

기존 `TU-Professor-Assistant` 공개 배포본을 사전 점검한 결과, 학생·성적·관계 데이터가 새로고침마다 무작위 생성되고 대시보드 요약 수치(42명 고정)와 학생 목록(120행)이 불일치하며 일부 페이지네이션과 상세 진입이 동작하지 않는 결함이 확인되었다. 이를 해소하기 위해 데이터 취득 계층과 UI 표현 계층을 공통 `Student` 계약으로 분리한 3계층 아키텍처를 설계하였다(Fig. 1).

![Figure 1](figures/figure1-architecture-300dpi.png)
<div class="figure-caption">Figure 1. Three-layer adapter-based architecture and future SIS API substitution boundary for the faculty advising prototype</div>

Fig. 1과 같이 시스템은 세 계층으로 구성된다. 첫째, **오프라인 생성·고정 계층**에서는 `extract-tu-curriculum.py`가 공식 가이드북 HTML에서 버전 고정 카탈로그(`curriculum.json`)를 추출하고, `match-tu-students.py`가 고정 시드(`20261025`) 합성 학생·이수 원자료를 생성해 `synthetic-manifest.json`에 출처 해시와 스냅샷 리비전을 기록한다. 둘째, **교체형 어댑터 및 서버 검증 계층**의 Vercel 서버리스 엔드포인트(`GET /api/students`)는 Google Sheets의 두 공개 CSV(`Students`, `StudentCourses`)를 읽기 전용으로 조회한 뒤, 내장 `curriculum.json`과 대조해 외래키·학점·상태/평점·중복·합성 플래그를 원자적으로 검증하고 이수율·GPA를 결정론적으로 재계산한다. 응답에는 `Cache-Control: no-store`와 원본 SHA-256 리비전이 포함되며, `POST` 등 비-GET 메서드는 `HTTP 405`로 차단한다. 향후 실제 학사 연동 시에는 공통 `Student` 계약을 유지한 채 CSV 어댑터만 대학 SIS API 또는 OAuth 비공개 저장소로 교체할 수 있다. 셋째, **React 상태 동기화 계층**의 `StudentDataProvider`가 단일 스냅샷을 모든 뷰에 공급해 화면 간 수치 불일치를 구조적으로 차단한다.

### 3.2 공식 모듈형 교육과정 카탈로그 정규화 및 학점 정합성 검증

2026년 10월 25일 기준 동명대학교 공식 모듈 가이드북[1] 원문 HTML(SHA-256: `05fc57f5fbb8a53dcc7a795facf76420fc8233ecb88cb38f439c30c93daf24fa`)에서 4개 단과대학의 구조적 사실(학과·모듈명·유형·학점·권장 학년/학기·교과목 로드맵)만 추출하고, 서술문과 진로 소개는 복제하지 않았다(Table 1).

<div class="table-caption">Table 1. Normalization of the 2026 Official Modular Curriculum Catalog and Synthetic Cohort Allocation across Four Colleges</div>

| 단과대학 | 학과 수 | 모듈 수 | 로드맵 항목 | 요구학점 범위 | 학점 일치율 | 합성 학생 |
| --- | --- | --- | --- | --- | --- | --- |
| 보건복지교육대학 | 8 | 82 | 354 | 6–16학점 | 82/82 (100%) | 250 |
| 뷰티예술대학 | 4 | 34 | 114 | 6–18학점 | 34/34 (100%) | 250 |
| 건축·디자인대학 | 4 | 41 | 150 | 6–15학점 | 41/41 (100%) | 250 |
| ICT융합대학 | 8 | 77 | 289 | 6–18학점 | 77/77 (100%) | 250 |
| 합계 / 전체 | 24 | 234 | 907 | 6–18 (평균 11.07) | 234/234 (100%) | 1,000 |

Table 1과 같이 4단과대·24학과·234모듈·907개 교과목 로드맵 항목이 파싱 오류 0건(`issues: []`)으로 정규화되었다. 모듈 요구학점은 6–18학점(평균 11.07학점), 모듈당 로드맵 항목은 2–8개(평균 3.88개)이며, 원문의 공식 모듈 유형 6종(전공심화 155, 전공공통 27, 계열공통 23, 탐색 22, 융합 6, 이음모듈 1)을 보존하였다. 모든 234개 모듈(100%)에서 공개 요구학점(`publishedCredits`)과 로드맵 학점 합계(`roadmapCredits`)의 일치를 확인하였다.

도메인 경계로서 907개는 고유 교과목 수가 아니라 모듈별 중복을 포함한 로드맵 항목 수이며, ‘여러 과목 중 1개’에 해당하는 선택군(`choiceGroup`) 4건은 원문 표기를 보존한 단일 요구 슬롯으로 처리하였다. 모듈 ID(`M001`–`M234`)는 원문 앵커를 사용하되, `TU2026-Cxx-Dxx` 학과 키와 `Mxxx-Rxx` 과목 행 키는 대학 공식 코드가 아닌 연구용 연결키임을 메타데이터에 명시하였다.

### 3.3 고정 시드 합성 데이터 매칭 및 읽기 전용 시트 계약

실제 학생 원자료를 사용하지 않기 위해 완전 합성 코호트를 구성하였다. 초기에는 Agal[6]의 규모를 참고해 20,000건(및 4학년×4모듈×16상황 256건 교차 fixture)을 생성했으나, 대상 대학 운영 점검 규모에 맞춰 초기 1,000개 `SYN` ID를 보존한 1,000명 코호트(`tu-matched-synthetic-v1`, 시드 `20261025`, 스냅샷 리비전 `204121c6...`)로 고정하고, 잘못된 학점·GPA·중복 ID·명령문 등 음성 사례 6건을 별도 분리하였다. 단과대학별 250명씩 균등 배정하여 24개 학과(31–63명)와 234개 모듈 전체(100%)를 포함하고 학생당 대표 모듈 1개와 합성 이수 항목 3,789건(평균 3.79건)을 연결하였다. 이는 모집단 통계 추정이 아닌 연결 범위 점검 설계이며 실제 참여자는 0명이다.

편집 원본과 서버 간 인터페이스는 Google Sheets의 카탈로그 확인용 4개 탭(`Colleges`, `Departments`, `Modules`, `ModuleCourses`), 원자료 2개 탭(`Students`, `StudentCourses`) 및 안내 탭(`Guide`)으로 구성하고 Table 2의 데이터 계약을 강제하였다.

<div class="table-caption">Table 2. Read-Only Google Sheets Adapter Schema Contract, Validation Constraints, and Deterministic Recomputation Rules</div>

| 계약 구성요소 | 스키마 규모 및 주요 필드 | 서버 검증 제약 및 결정론적 처리 규칙 |
| --- | --- | --- |
| 카탈로그 기준 (`curriculum.json` / 4개 참조 탭) | 4단과대·24학과·234모듈·907항목 (`collegeId`, `departmentId`, `moduleId`, `courseRowId`, `publishedCredits`) | 앱 번들에 버전 고정. 시트 탭은 확인용 사본이며 교육과정 개정 시 소스·시트 일치 후 재배포 필요 |
| `Students` 탭 (편집 원자료) | 1,000행 × 33열 (`SYN-*` ID, `synthetic=true`, `active`, `departmentId`, `moduleId`, `grade`, `attendance`, `status`, 수식열 H/J/K/L/AG) | 고유 ID·중복·활성 인원(1–1,000명)·합성 플래그·외래키 검증. 요약 수식열은 서버 재계산 값으로 대체 |
| `StudentCourses` 탭 (편집 원자료) | 3,789행 × 13열 (`studentId`, `moduleId`, `courseRowId`, `status`, `gradePoint`, 수식열 J:L) | `status` ∈ `{completed, failed, in-progress, planned}`. `completed`→`0<gradePoint≤4.5`, `failed`→`0`, 미이수/계획→공란. 미래 학년 완료 금지 |
| 결정론적 재계산 및 거부 정책 | 이수율(`progress`), 평점(`gpa`), `revision`(CSV SHA-256), `Cache-Control: no-store` | 이수율 = `completed`학점/공식 모듈 요구학점; GPA = (`completed`+`failed`) 학점가중 평균(전부 미채점 시 ‘미산출’). 단일 위반 시 새 스냅샷 전체 거부(502) |

Table 2와 같이 편집자는 `Students`에서 프로필·출석·상담 상태를, `StudentCourses`에서 과목별 `status`와 `gradePoint`만 수정한다. 시트 `SUMIF` 수식은 즉각 확인용일 뿐이며 최종 이수율과 GPA는 `/api/students`가 원자료 CSV와 고정 카탈로그로 재계산한다. 산출값은 전체 성적표·졸업판정이 아니라 선택 모듈 수록 과목만의 계산임을 UI에 명시하였다.

## 4. 교수자용 웹 프로토타입 구현

### 4.1 `TU-Professor-Assistant` 화면 구조 및 동기화 구현

프로토타입(`sam7614/TU-Professor-Assistant`)은 교수자용 `src` 구조 복원(`fc31789`), 시트 연계(`2dd72c3`), 배포 ESM `.js` 경로 수정(`a16768e`), 1,000명 축소(`0941234`), 동명대 교육과정 매칭(`eb6f12a`) 및 동일 원자료 기반 내장 fallback·안내 보강(`f23d853`)을 거쳐 Vercel(`https://micro-degree-student.vercel.app/`)에 배포하였다. Fig. 2와 같이 화면은 단일 스냅샷 기반의 **대시보드**, 단과대(250행)·학과(간호 32행)·모듈 다중 필터를 지원하는 **학생 관리(1,000행)**, **모듈 카탈로그(234행·ICT 77행)** 및 선택 모듈 요구학점·이수율·GPA·과목 원자료를 제시하는 **학생 상세 모달**로 구성된다.

![Figure 2](figures/figure2-prototype-sync-300dpi.png)
<div class="figure-caption">Figure 2. Core UI views of TU-Professor-Assistant (commit f23d853) and ID-referenced state synchronization architecture</div>

### 4.2 ID 참조 모달, 주기 동기화 및 오류 시 상태 보존

기존 값 복사 방식의 상세 모달은 백그라운드 동기화 이후에도 열린 모달 수치가 갱신되지 않는 문제가 있었다. 본 연구는 모달 선택 상태를 **학생 ID(selectedStudentId) 참조 방식**으로 전환하였다(Fig. 2 우측). 이에 따라 새 스냅샷(HTTP 200)이 수신되면 열린 상세 모달의 과목 상태·이수율·GPA가 즉시 갱신되며, 해당 학생이 삭제되거나 `active`에서 제외되면 모달이 자동 닫힘 처리된다.

동기화는 ① 최초 접속, ② ‘지금 동기화’ 수동 버튼, ③ 활성 탭 60초 자동 폴링(비활성 탭 중지·복귀 시 재확인)으로 작동한다. API·CDN 캐시는 `Cache-Control: no-store`로 비활성화했으나, 실제 반영 지연은 Google 응답·네트워크에 의존하므로 정확히 60초 이내 반영을 보장하지 않는다. 최초 연결 실패 시에는 내장 합성 데모(1,000명)임을 명시하고, 정상 연결 이후 HTTP 502 오류가 발생하면 열린 화면과 모달의 마지막 정상 스냅샷을 유지한 채 `role="alert"` 오류와 최종 반영 시각을 표시한다.

## 5. 정합성 및 오류 내성 검증

### 5.1 자동 단위 테스트 및 실제 시트 왕복 점검

다계층 검증 결과는 Table 3에 종합하였다. 첫째, **자동 단위 테스트 15건**에서 시트 어댑터 6건(CSV 인용/개행, 숫자/날짜 오류, 중복, 합성 플래그, 1–1,000명 한도, 접근 실패 및 HTTP 405/`no-store` 정책)과 TU 매칭·재계산 9건(외래키, 공식 학점, 누락·중복, 상태/평점, 미래 학년 완료 차단, GPA 및 ‘미산출’)이 모두 통과하였다. TypeScript 검사 및 Vite 프로덕션 빌드도 통과했으며 번들 크기 최적화 경고는 후속 과제로 남겼다.

<div class="table-caption">Table 3. Multi-Layer Technical Verification Results and Explicit Boundary of Unimplemented Scope</div>

| 검증 계층 | 대상 범위 및 시나리오 | 핵심 확인 지표 및 결과 |
| --- | --- | --- |
| 1. 자동 단위 테스트 및 빌드 | 어댑터 계약(6건) + TU 매칭·재계산(9건) + TS/Vite 빌드 | 15/15 통과(CSV 파싱, 숫자/날짜, 중복, 합성 제한, 인원 한도, 외래키·상태/평점, HTTP 405/`no-store`). 빌드 통과(번들 경고 잔여) |
| 2. 운영 API 및 실제 시트 왕복 (2026-10-25) | 실제 Google Sheets(1,000행·3,789행) → 운영 `/api/students` → 앱 UI | HTTP 200(약 1.81MB), 234모듈 전체 확인. `H2/I2` `completed/2.5→failed/0` 시 `3/15(20%, 3.17)→1/15(7%, 1.50)` 갱신; `failed/3` 거부·정상 유지; 복원 확인 |
| 3. 격리된 T07 5단계 오류·복구 (2026-10-29, `f23d853`) | SC-05-P/N: `initial→invalid→unavailable→changed→restored` + `POST 405` (PC 1440px / 모바일 390px) | 핸들러 `200→502→502→200→200`·`POST 405`(upstream 10회). 양 폭 오류 시 `100%/3.0` 유지 + `role="alert"`, 정상 수정 시 `87%/2.6` 갱신·alert 소거, 복원 시 초기 revision 회복. 넘침·JS 오류 0 |
| 미검증·미구현 경계 (논문 1 범위 외) | 실제 참여자 평가, T04–T05, T06, T08, 부하·보안 감사 | 실제 참여자 0명(사용성·만족도·교육효과 미검증). 영속 상담 저장(T04–T05), 생성형 AI 제안·판단 로그(T06), 서버 권한 통제(T08), 실제 SIS 연동·졸업판정 미구현 |

둘째, **운영 API 및 실제 시트 왕복 점검(2026-10-25)**에서 운영 `/api/students`가 HTTP 200(약 1.81MB; 부하 성능 측정치가 아님)으로 학생 1,000명·이수 항목 3,789건·234모듈 전체를 반환함을 확인하였다. 첫 학생(간호학과 정신간호 모듈 15학점)의 초기 상태는 `3/15학점(20%)·GPA 3.17`이었다. 실제 시트 `StudentCourses` `H2/I2`를 `completed/2.5`에서 `failed/0`으로 수정하자 60초 주기 경로(브라우저 시계 가속; 실제 반영시간 성능 지표 아님)를 통해 열린 상세 모달이 `1/15학점(7%)·GPA 1.50`으로 갱신되었다. 곧바로 계약 위반 조합 `failed/3`을 입력하자 서버가 새 스냅샷 전체를 거부하고 앱이 마지막 정상 상태(`1/15학점·7%·GPA 1.50`)를 유지했으며, `completed/2.5` 복원 후 `3/15학점(20%)·GPA 3.17` 회복을 확인하였다. 학생 관리(1,000행), 단과대(250행)·간호학과(32행)·ICT 모듈(77행) 필터 및 모바일 390px에서 가로 넘침과 JS 오류가 없었다. (선행 256명 버전의 요약 학점 9→3, 19학점 거부·복원 점검은 이전 개발 이력으로 구분한다.)

### 5.2 격리된 T07 5단계 오류 주입·복구 검증

외부 시트·네트워크 변동과 무관하게 오류 내성을 결정론적으로 재현하고자, 2026년 10월 29일 제품 소스(`f23d853`)를 수정하지 않은 상태에서 계획 SC-05-P·SC-05-N(T07)의 2단계 격리 시험을 실행하였다(Fig. 3). 1단계(`run-t07-api-fixture.mjs`)에서는 실제 `api/students.ts → readMatchedSheet → matchCourseSnapshot` 경로를 실행하되 `fetch`만 생성 CSV 픽스처(합성 학생 1명)로 대체하였고, 2단계(`check-t07-browser.cjs`)에서는 기록된 응답을 브라우저 `/api/students` 요청에 재생하여 PC `1440px`와 모바일 `390px`에서 실제 `StudentDataProvider`의 상태 보존과 모달 갱신을 검증하였다.

![Figure 3](figures/figure3-t07-fault-recovery-300dpi.png)
<div class="figure-caption">Figure 3. Isolated five-stage T07 fault-injection and recovery state transition (200→502→502→200→200, POST 405)</div>

Fig. 3과 같이 5단계 상태 전이에서 `initial`(전 과목 `completed/3`)은 HTTP 200(`100%`, GPA `3.0`, 리비전 `8800c0aa...`)을 반환하였다. 이어 첫 과목 `failed/3` 불일치를 주입한 `invalid`와 상류 `fetch` 예외를 주입한 `unavailable` 단계에서 핸들러는 학생 자료 없이 HTTP 502 오류만 반환하였으며, 브라우저는 PC·모바일 모두에서 열린 상세 모달의 `100%·평점 3`을 보존하고 `role="alert"` 오류 요소를 생성하였다. 정상 조합 `failed/0`을 입력한 `changed` 단계에서는 HTTP 200(`87%`, GPA `2.6`, 리비전 `67d58ffa...`)을 반환하며 열린 모달을 즉시 갱신하고 오류 요소를 소거하였다. 마지막 `restored` 단계에서 초기 CSV를 재적용하자 `100%·GPA 3.0`과 초기 리비전(`8800c0aa...`)이 동일하게 회복되었다.

각 `GET` 단계마다 2개 CSV씩 총 10회의 대체 상류 읽기가 기록되었고, 추가 `POST` 요청은 `HTTP 405`로 차단되었다. PC `1440px`와 모바일 `390px` 각각 5회 재생 요청 동안 가로 넘침(`noOverflow: true`)과 JS `pageerror`는 0건이었다. 이 시험은 실제 운영 시트를 통과하는 연속 E2E나 1,000명 동시 부하 시험이 아닌 격리된 2단계 기술 검증으로 한정한다.

## 6. 논의 및 결론

### 6.1 기술적 시사점 및 모달 오류 인지성 개선 과제

본 연구는 실제 SIS API 연동과 IRB 승인 이전 단계에서 공식 교육과정 카탈로그의 구조적 사실과 고정 시드 합성 데이터를 결합해 교수자용 이수정보 프로토타입의 데이터 계약, 계산 정합성 및 오류 내성을 사전 검증하는 재현 가능한 공학적 체계를 실증하였다. 첫째, 공식 가이드북 원문의 SHA-256 해시 고정과 234개 전 모듈 요구학점 100% 일치 검증으로 임의 데모 수치와 실제 교육과정 간의 괴리를 제거하였다. 둘째, 읽기 전용 시트 계약(`Students` 33열, `StudentCourses` 13열)과 서버 측 결정론적 재계산·원자적 거부 정책을 통해, 향후 대학 SIS API로 어댑터만 교체해도 상위 UI와 상태 동기화 로직을 재사용할 수 있는 아키텍처 경계를 확립하였다. 셋째, ID 참조 모달과 격리된 T07 5단계 시험으로 외부 장애(HTTP 502) 시에도 교수자의 상담 화면을 안전하게 보존하고 정상 복구 시 즉시 정합성을 회복함을 PC·모바일 양측에서 검증하였다.

한편 격리 브라우저 검증 과정에서 중요한 인터페이스 개선 과제도 확인되었다. 오류 발생 시 DOM에 `role="alert"` 요소가 생성되었으나, 해당 알림이 배경 동기화 패널에 위치해 학생 상세 모달이 열려 있을 때 사용자의 즉각적 인지가 보장되지 않는 한계(`modalErrorPerceptibility: "not_verified"`)가 드러났다. 이는 기술적 DOM 존재 여부가 곧 사용자 오류 인지로 직결되지 않음을 시사하며[5, 14], 후속 버전에서는 상세 모달 헤더 내부에 스냅샷 출처·최종 반영 시각·오류 요약을 직접 노출할 필요가 있다.

### 6.2 연구의 한계, 미구현 경계 및 후속 과제

본 연구는 다음과 같은 명확한 경계를 갖는다. 첫째, 합성 학생 1,000명(이수 항목 3,789건)과 실제 참여자 0명을 대상으로 수행한 소프트웨어·오류 내성 검증으로서 실제 교수자·학생의 사용성, 만족도, 상담 및 학습 효과를 입증하지 않는다[7, 16]. 둘째, 이수율과 GPA는 학생당 대표 모듈 1개의 수록 과목만을 대상으로 한 4.5 평점 시뮬레이션 가정이며, 복수 모듈 조합·대체인정·재수강·졸업판정 등 공식 학칙을 반영하지 않는다. 셋째, 단방향 읽기 전용 범위에 한정되어 영속 상담 기록 저장(T04–T05), 생성형 AI 제안 및 교수자 수락·수정·기각 판단 로그(T06), 서버 인증·역할 기반 접근 통제(T08)는 미구현 상태이며, 1.81MB 응답에 대한 다중 사용자 부하 시험과 번들 코드 분할도 후속 공학 과제이다.

향후 연구에서는 본 논문에서 검증된 데이터 계약과 오류 내성 기반 위에, 인간–AI 협업 어드바이징 모형과 설계 원리를 별도 연구로 정립하고, 기관 보안·IRB 절차를 거쳐 실제 SIS API 연동, 인증·권한 통제(T08) 및 영속 상담·판단 로그(T04–T06)를 구현한 뒤 현장 형성평가를 수행할 것이다.

## References

[1] 동명대학교. (n.d.). *2026학년도 동명대학교 모듈 가이드북*. Retrieved October 25, 2026, from https://www.tu.ac.kr/web/module-guidebook.html

[2] 김병건, 이연주. (2025). 교양교육 기반 마이크로디그리 설계 연구: K대학 교양교육과정 분석을 바탕으로. *교양교육연구*, 19(6), 37-54. DOI : 10.46392/kjge.2025.19.6.37

[3] 최바올, 전승봉, 양혜진, 정근영. (2025). 교양 마이크로디그리 과정 개발에 관한 연구: K대학을 중심으로. *교양교육연구*, 19(3), 157-176. DOI : 10.46392/kjge.2025.19.3.157

[4] 임수진. (2024). 교수자 강의지원 대시보드 활용 경험연구: A대학을 중심으로. *대학 교수-학습 연구*, 17(3), 33-56. DOI : 10.23122/kactl.2024.17.3.002

[5] Karademir, O., Di Mitri, D., Schneider, J., Jivet, I., Allmang, J., Gombert, S., Kubsch, M., Neumann, K., & Drachsler, H. (2024). I don't have time! But keep me in the loop: Co-designing requirements for a learning analytics cockpit with teachers. *Journal of Computer Assisted Learning*, 40(6), 2681-2699. DOI : 10.1111/jcal.12997

[6] Agal, S. (2026). A privacy preserving synthetic learner dataset for learning analytics in technology enhanced higher education. *Scientific Reports*, 16, Article 14772. DOI : 10.1038/s41598-026-44990-8

[7] Tiukhova, E., Meller, G., Van Landuyt, D., De Laet, T., Baesens, B., & Snoeck, M. (2026). Real enough to matter? Implications of synthetic data for reproducible learning analytics. In A. Botelho, M. M. T. Rodrigo, A. Singla, H. Ogata, H. So, & Y. H. Cho (Eds.), *Proceedings of the 19th International Conference on Educational Data Mining* (pp. 243-255). International Educational Data Mining Society. DOI : 10.5281/zenodo.21039709

[8] 중앙대학교. (n.d.). CAU e-Advisor 시스템 소개. Retrieved November 8, 2026, from https://eadvisor.cau.ac.kr/main/popup/introducePop.do

[9] Carnegie Mellon University. (n.d.). Stellic frequently asked questions. Retrieved November 8, 2026, from https://www.cmu.edu/es/stellic/faqs.html

[10] The Open University. (n.d.). OU Analyse. Retrieved November 8, 2026, from https://research.stem.open.ac.uk/ouanalyse/

[11] 나은창. (2026). 래피드 프로토타입 모형을 적용한 대학 성과지표 대시보드 개발: H대학 Google Data Studio 활용 중심으로. *교육정보미디어연구*, 32(4), 2261-2288. DOI : 10.15833/kaeim.2026.32.4.016

[12] 임철일, 임은선, 엄태연, 이은서, 정예일, 임민희. (2024). 교사의 교수설계 지원을 위한 AI 코스웨어 대시보드 프로토타입 개발 연구: 초등 수학 교과를 중심으로. *교육정보미디어연구*, 30(3), 907-932. DOI : 10.15833/KAFEIAM.30.3.907

[13] 임은선, 왕효원, 박주현, 고준보, 임철일, 유연주. (2025). 데이터 기반 맞춤형 수업을 위한 수학과 대시보드 설계: 인지진단 평가 플랫폼 ‘MathCoDi’를 중심으로. *교육공학연구*, 41(2), 509-546. DOI : 10.17232/KSET.41.2.509

[14] Alfredo, R. D., Echeverria, V., Zhao, L., Lawrence, L., Fan, J. X., Yan, L., Li, X., Swiecki, Z., Gašević, D., & Martinez-Maldonado, R. (2024). Designing a human-centred learning analytics dashboard in-use. *Journal of Learning Analytics*, 11(3), 62-81. DOI : 10.18608/jla.2024.8487

[15] Mohseni, Z. A., & Masiello, I. (2026). Co-designing, developing, and implementing multiple learning analytics dashboards for data-driven decision-making in education: A design-based research approach. *Educational Technology Research and Development*, 74, 517-548. DOI : 10.1007/s11423-025-10577-9

[16] Kaliisa, R., Misiejuk, K., López-Pernas, S., Khalil, M., & Saqr, M. (2024). Have learning analytics dashboards lived up to the hype? A systematic review of impact on students’ achievement, motivation, participation and attitude. In *Proceedings of the 14th Learning Analytics and Knowledge Conference* (pp. 295-304). Association for Computing Machinery. DOI : 10.1145/3636555.3636884

[17] 한형종, 이다연. (2025). 교수설계에서의 생성형 인공지능과 교사 협력에 대한 초등교사 인식 탐색. *컴퓨터교육학회 논문지*, 28(10), 20-30. DOI : 10.32431/kace.2025.28.10.003

> **생성형 AI 활용 및 연구윤리 공개:** 본 연구의 프로토타입 코드 리팩터링, 자동화 테스트 스크립트 작성 및 원고 표현 다듬기에 생성형 AI 기반 개발 보조 도구를 활용하였다. 공식 교육과정 해시 대조, 합성 데이터 생성·검증, 실제 시트 왕복 점검, 격리된 T07 시험 확인 및 최종 사실 검증의 책임은 모두 저자에게 있으며, 실제 학생·교수자의 개인정보는 일절 사용하지 않았다.
