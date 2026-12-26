# 학술활동 결과보고서 제출용 핵심 초안 (개조식 수정본)

> **문서 작성 및 확인 기준**
> - 본 문서는 **2026년도 한국연구재단 인문사회학술연구교수(B유형 - 성장연구 트랙)** 학술활동 결과보고서 제출용 핵심 초안을 **[본문 서식].hwp 규격(휴먼명조 14p/12p, 개조식 계층 `1. → 1.1. → 가. → □ → ○ → -`)**에 맞춰 개조식으로 재작성한 수정본(v0.4)임
> - **자료 확인 시점 구분**: 2026-11-09까지 워크스페이스에 보존된 산출물(`v0.12`, `draft-100-v0.1`, 1~4팀 패키지, `prototype-v0.6`, `T07`, `TU` 매칭, `needs-1.0-proposal`)과 2026-12-24 추가 확인 사항(학생용 저장소 `tu-student-ai-assistant-2` 커밋 `f8a216d`[2025-12-18] 코드 확인 및 연구자 보고: Codex 활용·Supabase DB 적용·Vercel 발행·향후 대학 시스템 연계 방향)을 기준으로 2026-12-24 작성함
> - **실증 대기 원칙**: 2026-11-09 확인 기록 기준 실제 참여자(설문·FGI·전문가 검토·형성평가)는 0명이며, 2026-12-24 수정 시점에도 추가 실증·IRB 승인/면제·학술지 투고 증빙은 미확인 상태임. 미실시 항목은 완료형 서술이나 사전 결정 수치를 배제하고 `[실제 조사 후 기입]`, `[실제 검토 후 기입]`, `[실제 확정 후 기입]`으로 구분함

## 과제 기본 정보

| 항목 | 내용 |
| --- | --- |
| 사업명 | 2026년도 인문사회학술연구교수 지원사업 (B유형 - 성장연구 트랙) |
| 연구과제명(국문) | 자기설계 모듈형 교육과정 지원을 위한 AI 기반 지능형 어드바이징 시스템 설계 및 프로토타입 개발 |
| 연구과제명(영문) | Design and Prototype Development of an AI-based Intelligent Advising System for Self-designed Modular Curriculums |
| 협약 과제번호 | `[실제 확정 후 기입]` *(신청 접수번호와 구분)* |
| 주관연구기관 / 연구책임자 | `[실제 확정 후 기입]` |
| 협약 연구기간 | 2026. 06. 01. ~ 2027. 05. 31. (1년, 선정 연구활동계획서 1쪽) |
| 제출 기한 및 내부 목표 구분 | • **연구계획서 예정**: 최종 보고서 제출 2027년 5월(계획서 14쪽)<br>• **요강 기준 기한(프로젝트 기록 기준)**: 연구 종료 1개월 전(2027. 04. 30.) — *최종 공식 기한 및 주관기관 승인 마감일은 2027년 재단 공식 공지 우선 확인*<br>• **내부 실행 목표일**: 사전 제출·접수 확인 2027. 04. 23. / 보완·누락 점검 2027. 04. 28. / 사용실적보고 확인 잠정 목표 2027. 08. 31. *(주관기관 정산 공지 우선)* |
| 기반 산출물 및 확인 시점 | 누적 원고 v0.12(2026-11-08) / 통합 초안 draft-100-v0.1·프로토타입 v0.6(2026-11-09) / 설문 도구 needs-1.0-proposal(2026-10-27) / 연구자 추가 확인·개조식 수정 2026-12-24 |

## 1. 시스템 입력용 요약 (학술활동 요약문·연구결과 개요·색인어)

### 1.1. 국문 학술활동 요약문

□ 연구 목적
○ 마이크로디그리·자기설계 모듈형 교육과정 확산에 따라 학생의 자율적 학업 경로 조합·조정 부담이 증가하고 있으나, 기존 학사시스템·LMS는 행정적 이수 조회에 치중되어 상담 이력과 성찰이 단절됨
○ 본 연구는 교과 이수 정보·목표·상담 이력·성찰을 근거 추적 가능 과정으로 통합하는 인간–AI 협업형(Human-in-the-loop) 지능형 어드바이징 모형·설계 원리 도출 및 프로토타입 개발을 목적으로 함

□ 연구 방법 (설계 및 개발 연구 5단계)
○ ① 최근 국내·외 선행연구와 국내 4개(중앙대·한양대·인천대·서울여대)·해외 4개(CMU·The Open Univ.·Georgia State Univ.·Univ. of Sydney) 대학 공개 사례를 비교 분석함
○ ② 사전 자료 8종 정비 및 교수자·관리자용/학생용 설문지(`needs-1.0-proposal`, 핵심 I/C 12쌍·개방형 3문항)·FGI 질문안을 개발함
- 실제 설문·FGI는 기관 심의/면제 및 표집 확정 후 실시 예정임(2026-11-09 확인 기준 실제 참여자 0명; `[실제 조사 후 기입: 기관 절차·표본 구성·실증 분석 수행 내역]`)
○ ③ 이론·사례 기반 개념 모형 및 6대 잠정 설계 원리(`T3-P01`~`T3-P06`)를 도출함
○ ④ 동명대 공개 교육과정 구조화를 바탕으로 Google AI Studio 기반 학생용 앱(`tu-student-ai-assistant-2`), 교수자용 앱(`TU-Professor-Assistant`), 로컬 8화면 시제품(`prototype-v0.6`)과 더불어 Codex 활용·Supabase DB 적용·Vercel 발행으로 웹 프로토타입을 구축함(학생용 공개 커밋 `f8a216d`에는 Supabase 미포함으로 최신 연동 증빙은 별도 확인)
○ ⑤ 전문가 검토·사용자 형성평가용 8개 과업(`RV01`~`RV08`) 및 빈 양식을 준비함(`[실제 검토 후 기입: 검토자 구성·관찰 절차·수정 내역]`)

□ 연구 결과 (확인 시점 기준 및 실증 대기 항목)
○ ① 8개 대학 사례 분석으로 탐색·계획과 공식 학사 승인·등록의 경계, 상담 전·중·후 인간 개입 구조, 추천 제한 명시 및 성찰·AI 분리 통제 공백을 도출함
○ ② 실제 사용자 요구분석 결과는 미실시 상태임(`[실제 조사 후 기입: 역할별 대응표본 t-검정·Borich·LF 분석 결과 및 FGI 주요 내용]`)
○ ③ 이수·규정 확인, 목표·대안 비교, AI 제안, 교수자 검토(채택·수정·기각·보류), 공유 상담, 학생 선택(대안 확정·현재안 유지·보류·취소), 선택적 성찰(기본 비공개·공유와 AI 허용 분리), 이력 환류로 구성된 잠정 모형·6대 원리를 명세함
○ ④ 로컬 시제품(`UI01`~`UI08`)은 `PQA06` 7개 점검군을 통과하였으며, 학생용·교수자용 웹 프로토타입을 Vercel로 발행함(Supabase 연동 커밋·스키마·권한 증빙 및 실학사 연계·사용자 평가는 별도 확인·후속 범위)
○ ⑤ `[실제 검토 후 기입: 전문가 검토·사용자 형성평가 결과 및 프로토타입 수정 사항]`

□ 의의 및 활용
○ 어드바이징을 단순 추천·행정 조회에서 근거 기반 교육적 케어로 확장하는 잠정 설계 지식 및 책임 있는 인간–AI 협업 검토 준거를 제시함
○ 실증 검증 후 대학 맞춤형 어드바이징 설계, 학술지 투고 및 성과 확산에 활용하며, 향후 대학 학사정보시스템 연계 방안 모색 및 장기 교육효과 검증은 후속 연구로 추진함

### 1.2. 영문 학술활동 요약문 (Abstract)

□ Purpose
○ With the expansion of micro-degrees and self-designed modular curriculums, students face growing cognitive burdens in planning academic pathways, whereas existing LMS and academic portals mainly serve administrative credit tracking
○ This study aims to establish a human-in-the-loop intelligent advising model and design principles integrating completion data, goals, advising histories, and optional reflections into an evidence-traceable decision cycle, and to materialize them as a UI/UX and core algorithm prototype

□ Methods (Five-Stage DDR Procedure)
○ (1) Reviewed recent literature on self-regulated learning, advising analytics, and human–AI collaboration alongside a purposive comparative analysis of eight university cases (four domestic: Chung-Ang, Hanyang, Incheon National, Seoul Women's Univ.; four international: CMU, The Open Univ., Georgia State Univ., Univ. of Sydney)
○ (2) Cataloged eight prerequisite datasets and prepared role-specific survey instruments (`needs-1.0-proposal`, 12 paired I/C and 3 open-ended items per role) and interview guides; empirical survey and FGI remain pending institutional review and sampling confirmation (0 actual participants verified as of 2026-11-09; `[To be completed after empirical survey: institutional procedure, sample profile, and empirical analysis]`)
○ (3) Formulated a provisional conceptual model and six design principles (`T3-P01`–`T3-P06`)
○ (4) Structured public curriculum data, verified an isolated local interactive prototype (`prototype-v0.6`, 8 screens and 4 workflows), published a Google AI Studio–originated student web app (`tu-student-ai-assistant-2`, commit `f8a216d`) and a faculty web app (`TU-Professor-Assistant`, commit `f23d853`) via Vercel, and recorded researcher-reported Codex-assisted development with Supabase DB adoption (noting `f8a216d` contains static/mock data plus client-side `@google/genai` without Supabase, so Supabase commit/RLS verification is tracked separately)
○ (5) Prepared expert validation and user formative evaluation packets (`RV01`–`RV08` and blank recording sheets), with empirical review pending (`[To be completed after empirical review: reviewer panel, procedure, and revision log]`)

□ Results (Verified Progress and Pending Empirical Items)
○ (1) Cross-case analysis separated exploratory planning from official academic approval/registration and identified design gaps in longitudinal continuity, explicit limitation disclosure, and decoupled consent for sharing versus AI input
○ (2) Empirical needs analysis is pending (`[To be completed after empirical survey: role-specific paired t-test, Borich, LF findings, and FGI themes]`)
○ (3) Specified the provisional model and six principles decoupling AI proposals, faculty reviews (adopt/modify/reject/defer), and student decisions (confirm alternative/keep current/defer/cancel), while keeping reflections optional, private by default, and governed by independent sharing and AI-input toggles
○ (4) The local mock prototype (`UI01`–`UI08`) passed seven verification suites (`PQA06`) with zero external HTTP calls or browser errors, and the Codex/Supabase/Vercel web prototype was published (formal DB schema/RLS audit logs, university SIS integration, and human evaluation remain pending or scoped for follow-up)
○ (5) `[To be completed after empirical review: expert review outcomes, formative findings, and prototype revisions]`

□ Implications
○ Contributes provisional, traceable design knowledge shifting intelligent advising from opaque automated recommendation toward transparent educational care, providing a reviewable blueprint for subsequent empirical validation, future university SIS integration, and longitudinal effectiveness studies

### 1.3. 연구결과 및 활용방안 개요·색인어

□ 주요 연구결과 요약
○ 국내 4개·해외 4개 대학 공개 자료 기반 어드바이징·AI 활용 사례 비교 분석 및 핵심 설계 공백 도출
○ 교수자·관리자 및 학생용 설문 도구(`needs-1.0-proposal`), FGI 질문안 및 합성 자료 전용 분석 검증 파이프라인 구축 — `[실제 조사 후 기입: 실증 요구분석 결과 및 역할별 검토 후보]`
○ 인간–AI 협업형 잠정 개념 모형, 6대 설계 원리(`T3-P01`~`T3-P06`) 및 상태 전이 조건(`G`, 16조합, 4조합) 명세
○ 동명대 공개 교육과정 구조화 기반(4단과대학·24학과·234모듈·907로드맵 항목), 로컬 8화면 시제품(`prototype-v0.6`, `PQA06` 7개 군 통과) 및 Codex·Supabase·Vercel 기반 웹 프로토타입 발행 — `[실제 검토 후 기입: 전문가 검토·형성평가 결과 및 수정 내역]`

□ 활용방안
○ 대학 자기설계·모듈형 교육과정 상담 대시보드 및 하이브리드 어드바이징 설계 준거로 활용
○ Supabase·Vercel 기반 프로토타입 아키텍처를 토대로 향후 대학 공식 학사정보시스템(교과·이수·학적·인증)과 안전하게 연계하는 방안 모색
○ KCI 등재지 이상 학술지 투고·학술대회 발표 및 대학 관계자·예비 연구자 대상 성과 확산 자료로 활용(`[실제 확정 후 기입]`)

□ 색인어 (Keywords)
○ 국문: 자기설계 모듈형 교육과정, 지능형 어드바이징 시스템, 인공지능 기반 학습분석, 인간-AI 협업형 모델, 시스템 프로토타입 설계
○ 영문: Self-designed Modular Curriculum, Intelligent Academic Advising System, AI-based Learning Analytics, Human-in-the-loop Model, System Prototype Design

## 2. 연구 개요

### 2.1. 연구의 필요성 및 배경

□ 자기설계 모듈형 교육과정 확산과 학생의 설계 부담
○ 고등교육 유연화로 마이크로디그리·자기설계 모듈형 교육과정이 확산되고 있으나, 선택권 확대가 학생의 설계 역량 확보로 직결되지 않음
○ 소규모 교육과정은 과목의 단순 묶음이 아니라 목표·역량·정합성·질 관리가 결합된 단위임(김병건·이연주, 2025; 최바올 등, 2025)
○ 동명대학교 모듈 가이드북처럼 공개 안내가 존재하더라도(동명대학교, n.d.), 학생이 이수 현황·적용 규정·개설 조건·진로 목표를 대조해 경로를 선택하는 과정에는 높은 인지적 부담이 발생함

□ 상담·성찰 기록의 파편화와 학생 통제권 문제
○ 오프라인 중심 학사 지도는 학점 확인에 치우쳐 상담 이력과 학생 성찰이 휘발되기 쉬움
○ 학습분석 도구 설계는 기능 구현뿐 아니라 역할 분담과 규칙의 맥락 속에서 다루어져야 하며(임수진, 2024), 성찰은 사후 의무 제출이 아닌 자발적 판단 복기 과정으로 지원되어야 함(진성희·유미나, 2024)

□ 근거 기반 어드바이징 분석과 인간–AI 협업의 필요성
○ 학습분석 대시보드의 시각화 자체가 교육효과를 보장하지 않으며(Kaliisa et al., 2024), 실제 사용 맥락에서의 해석과 정련이 필수적임(Alfredo et al., 2024)
○ 생성형 AI 협력에는 효율성 기대와 오류 우려가 공존하므로(한형종·이다연, 2025), 확인된 규칙 계산·설명 가능한 제안·교수자 검토·학생 선택을 구분·연결하는 인간–AI 협업형(Human-in-the-loop) 설계가 요구됨(Karademir et al., 2024)

### 2.2. 연구 목적 및 연구문제

□ 연구 목적
○ 자기설계 모듈형 교육과정에서 교과 이수 현황·목표·상담 이력·성찰을 통합하여 교수자와 학생의 근거 있는 판단을 지원하는 AI 기반 지능형 어드바이징 모형·설계 원리 도출 및 UI/UX·핵심 알고리즘 포함 프로토타입 구체화

□ 연구문제 (RQ1 ~ RQ4)
○ [RQ1] 국내·외 대학의 어드바이징 시스템 및 AI 활용 사례에서 자기설계 지원에 필요한 핵심 구성 요소와 적용 조건은 무엇인가?
○ [RQ2] 교수자(교육과정 관리자 포함)와 학생이 지각하는 어드바이징 지원의 필요수준(중요도)·현재 지원수준 및 질적 요구는 무엇이며, 역할별 우선순위는 어떻게 나타나는가?
○ [RQ3] 이론·사례·사용자 요구를 통합한 인간–AI 협업형 지능형 어드바이징 모형과 설계 원리는 무엇인가?
○ [RQ4] 도출된 모형과 원리를 반영한 프로토타입은 핵심 어드바이징 과업을 어떻게 지원하며, 전문가 검토와 형성평가에 따라 무엇을 수정·보완해야 하는가?

### 2.3. 연구 범위 및 구현 도구 변경·관리 기준

□ 연구 수행 범위
○ 선정 계획서의 1년 기간·예산에 따라 문헌·사례 분석, 사용자 요구분석, 모형·원리·알고리즘·UI/UX 설계, 프로토타입 개발 및 전문가·사용자 검토까지를 수행 범위로 설정함
○ 기능·플랫폼·인프라 구분 관점(김기덕·김정겸, 2025)을 적용하여 프로토타입 화면 표현과 운영 인프라 검증을 구분하고, 단일 대표 모듈 중심의 최소 핵심 과업을 우선 구현함

□ 구현 도구 확인 현황 및 실제 구현물 구성 (계획 대비 조정)
○ 선정 계획서(3, 14쪽)는 Kiro 스팩코딩·Google AI Studio 활용을 제시했으며, 실제 저장소 코드 확인과 연구자 수행 보고(2026-12-24)의 관계는 다음과 같음
- ① 학생용 웹앱(`tu-student-ai-assistant-2`, Vercel 배포 `https://tu-student-ai-assistant-2.vercel.app/`, 저장소 `https://github.com/sam7614/tu-student-ai-assistant-2`, 커밋 `f8a216d`, 2025-12-18): **Google AI Studio**로 생성된 React 19·TypeScript·Vite·Recharts·`@google/genai`(`gemini-2.5-flash`) 기반 앱(6개 활성 메뉴 + 미연결 `ModuleStatisticsView.tsx`)으로 확인됨. 단, `f8a216d` 공개 코드에는 **Supabase·영속 DB·백엔드 API가 미포함**이며 정적/모의 데이터와 클라이언트 측 Gemini 호출·데모 폴백 구조임
- ② 교수자용 웹앱(`TU-Professor-Assistant`, Vercel 배포 `https://micro-degree-student.vercel.app/`, 저장소 `https://github.com/sam7614/TU-Professor-Assistant`, 커밋 `f23d853`): React·TypeScript·Vite 및 `api/students.ts` 핸들러 기반으로 `T07` 격리 검증(2026-10-29) 완료
- ③ 학생·교수자 8화면 통합 로컬 시제품(`prototype-v0.6`, `research/team4/prototype-v0.6/PATH-prototype.html`, 2026-11-09): 6대 설계 원리와 협업 상태 전이를 독립 검증하는 단일 HTML·CSS·JS 파일 시제품
- ④ 연구자 추가 개발·DB 전환 보고(2026-12-24): 계획서의 Kiro 스팩코딩 대신 **Codex**를 개발 보조 도구로 활용하고 데이터 저장 안정성을 위해 **Supabase** 데이터베이스 적용 및 **Vercel** 발행을 추진함(Supabase가 실제 연동된 최신 커밋·DB 스키마·RLS 권한·API 키 서버 분리 증빙은 `[실제 확정 후 기입]`으로 별도 첨부)
※ 도구 조정은 연구 목적 변경이 아닌 구현·데이터 관리 안정성 개선이며, 모든 설계 명세와 화면 검증은 연구자 직접 통제 아래 수행함

□ 후속 연구 및 대학 시스템 연계 범위 구분
○ 향후 **대학 공식 학사정보시스템(교과 카탈로그·수강/이수 원장·통합 인증)과 안전하게 연계할 수 있는 인터페이스(어댑터)·권한·보안 방안**을 모색함
○ 다중 모듈 중복·대체 인정 자동 판정, 상용 LLM 실운영 배포, 학업성취·전공 만족도·학업 지속성에 대한 장기 인과효과 검증은 후속 연구 범위로 구분함

## 3. 연구 방법 및 추진 경과

### 3.1. 연구 설계: 설계 및 개발 연구(DDR) 5단계 절차

□ 절차 구성
○ Richey와 Klein(2007)의 설계·개발 연구 방법론과 국내·외 대시보드 개발 연구 절차(임철일 등, 2024; 임은선 등, 2025; 나은창, 2026; Mohseni & Masiello, 2026)를 참고해 5단계 순환 절차를 적용함
- 1단계: 문헌 검토 및 국내·외 8개 대학 사례 분석
- 2단계: 사전 자료 정비 및 사용자 요구조사 도구 개발·실시
- 3단계: 인간–AI 협업형 개념 모형 및 6대 설계 원리 도출
- 4단계: 교육과정 구조화 및 프로토타입 설계·구현·기술 점검
- 5단계: 전문가 타당성 검토 및 사용자 형성평가·수정

### 3.2. 문헌 검토 및 국내·외 사례 분석 방법

□ 문헌 검토
○ 자기설계 모듈형 교육과정, 자기조절·성찰, 학습분석 대시보드, 인간–AI 협업, 합성 자료 경계 및 개발 방법론 중심으로 최근(2024~2026년) 국내 학술논문 9편·해외 학술논문 6편을 핵심 근거로 선정하고 기초 이론·방법론 문헌 및 공식 운영자료를 분리 관리함

□ 사례 분석
○ 국내 4개 대학·해외 4개 대학을 목적표집하여 공식 안내·매뉴얼·FAQ·실천 보고·학술 문헌을 대조함
○ 학업계획·상담을 직접 다루는 **직접 비교 4개 사례**와 특정 지원 기능(추천·예측·챗봇·성찰)을 다루는 **기능 비교 4개 사례**로 구분하여 확인 사실과 미확인 범위를 분리 기록함

### 3.3. 사용자 요구조사 대상·도구 및 분석 기준

□ 사전 자료 8종(`PR01`~`PR08`) 정비
○ 선정 계획(`PR01`), 공개 교육과정(`PR02`), 현행 상담 업무 자료(`PR03`, 미확보), 모집단 현황(`PR04`, 미확보), 기존 웹앱 증거(`PR05`), 자료 사전·제약(`PR06`), 선행연구·사례표(`PR07`), 윤리·운영 조건(`PR08`, 승인 미확인)의 확보 상태를 구분 정리함(`research/02-methods/needs-analysis-prerequisites.md`)

□ 조사 대상 및 표본수 근거
○ **교수자·교육과정 관리자용**: 현재 학생 학업 상담 또는 교육과정·학사 관리 업무 담당 교직원(모듈제도 미인지·상담 미경험자 포함)
○ **학생용**: 해당 기관 재학생(모듈 참여·검토·미참여·제도 미인지 모두 포함)
○ **표본수 근거**: 실제 모집단·표집틀(`PR04`) 미확보로 목표 표본수와 모집 경로는 기관 현황·정밀도/검정력·응답률 검토 후 확정 예정이며 현재 실제 응답자는 0명임
- 기존 TU 매칭용 합성 학생 1,000명이나 개발용 합성 설문 단위(교수자 30·학생 200)는 실제 표본수 산정 근거로 사용하지 않음

□ 자체작성 설문 도구(`needs-1.0-proposal`)
○ 교수자·관리자용 및 학생용 2종으로 구성: 배경 6문항(`B01`~`B06`), 화면·기능 목록 제시 전 어려움을 먼저 묻는 개방형 1문항(`O01`, Karademir et al., 2024 참고), 핵심 기능 12쌍 I/C(`R01`~`R12`, 1~5점 정수 + `DK`/`NE`/`RF` 분리 코딩), 우선 선택 1문항(`P01`, 최대 3개), 누락 기능·우려 조건 개방형 2문항(`O02`~`O03`)
○ `R10`(교수자 검토 기록 vs 학생 확인) 및 `R12`(업무상 조회 제한 vs 본인 정보 접근 제한)는 역할별 의미가 달라 집단 간 직접 비교를 금지하며, 타 문항도 의미 동등성 확인 전 역할 합산을 금지함

□ 통계 분석 및 우선순위 결합 원 기준
○ 조대연(2009)과 Borich(1980)에 기초하고 사전 고정 규칙(`research/report-draft-100/team2/analysis-plan-before-generation.json`, `research/02-methods/needs-analysis-readiness.md`)에 따라 **역할×문항별 유효 완전쌍**만 분석함
- 양측 대응표본 t-검정: 차이 $D = I - C$의 평균·SD·분포(왜도·첨도·천장/바닥)·양측 $t$·$p$·개별 95% CI·효과크기 $d_z$·역할별 12문항 Holm 보정 $p$ 산출(분산 0 또는 $n < 2$ 시 미산출)
- Borich 요구도: 완전쌍 기준 문항별 평균 $I \times$ 평균 $D$($\bar{I} \times \bar{D}$, 부호 유지·절사 없음), 동률 허용오차 `1e-10` 경쟁 순위 부여
- Locus for Focus(LF) 및 교집합 규칙: 가로축 문항별 평균 $I$, 세로축 평균 $D$, 분할선은 역할별 12문항 평균의 비가중 산술평균 적용. 절대 허용오차 `1e-10`(상대오차 0) 이내 축 경계 항목은 `B`로 분리해 `HH`에서 제외함
- **검토 후보 도출**: 비경계 `HH` 수 $k$를 기준으로 Borich 상위 $k$개($k$번째 기준값과 `1e-10` 이내 동률 전부 포함)와 `HH`의 교집합을 산출($k = 0$이면 후보 없음). 이 교집합은 자동 확정 순위가 아닌 질적 이유·규정·보안·의존성과 함께 판단할 **검토 후보**임

□ 합성 자료 활용의 방법적 경계
○ Agal(2026)과 Tiukhova 등(2026)의 구분을 참고하여 개발 단계의 코드·재현성 점검은 완전 합성 자료로 수행하되 실자료 유사성·실제 요구 추정으로 해석하지 않음

### 3.4. 연구윤리(IRB)·참여자·자료 관리

□ 기관 심의 및 모집·동의
○ **연구윤리 심의/면제**: `[실제 확정 후 기입: 주관기관 IRB 승인번호 또는 심의면제 확인번호, 승인일자, 대상 범위]` *(현재 연구윤리 교육 수료증만 확보, 기관 심의/면제 증빙 미확인)*
○ **참여자 모집 및 동의**: `[실제 조사 후 기입: 모집 기관·기간, 자발적 동의 절차, 철회 방법 및 익명/철회코드 운영 기준]`

□ 익명화 및 자료 보관
○ 설문·면담 응답에서 실명·학번·교직원번호·연락처를 제외하거나 별도 비공개 원장으로 분리 보관하며, 공개 저장소·합성 시트에 실제 응답·식별자료를 수록하지 않음
○ **세부 운영값**: `[실제 확정 후 기입: 수집 도구 계정/IP 차단 설정, 비공개 저장 위치, 접근 권한자, 보관 기간 및 폐기 절차]`

### 3.5. 연구계획 대비 실제 확인일 및 현재 상태 요약

**표 1. 월별 연구계획 대비 실제 확인일(워크스페이스 근거 기준) 및 현재 상태 요약**

| 계획서 추진 시기(월) | 계획서 주요 과업 | 실제 확인일 (근거 기준) | 현재 상태 (준비·설계 vs 실증·제출 구분) |
| --- | --- | --- | --- |
| 2026. 6 ~ 7 | 세부 실행 계획, 문헌 고찰, 국내·외 사례 분석 | 2026-10-25 ~ 2026-11-09 | **1차 완료(공개문서 범위)**: 서론 5쪽·최근 학술 15편(`v0.12`, 11/08) 및 국내 4·해외 4 대학 사례 비교·원리 대조(`team1`, 11/09) 확인 |
| 2026. 8 | 설문 도구 개발, IRB 승인, 문항 타당성 검토 | 2026-10-27 ~ 2026-11-09 | **도구 준비 완료 / 승인·검토 대기**: `needs-1.0-proposal` 2종·사전 자료 8종(10/27), 검토 패킷 v1.2(11/08~09) 확인; **IRB·문항 내용 검토 미확인/미실시** |
| 2026. 9 ~ 10 | 설문·FGI 실시, t-검정·Borich·LF 분석 및 기능 우선순위 확정 | 2026-10-25 ~ 2026-11-09 *(사전 점검만)* | **합성 사전 점검 완료 / 실증 미실시**: 산술 7검사(10/25)·LF 그림 3검사(10/27)·가상 전문가 9프로필(10/28)·합성 패키지 21검증(11/09) 확인; **실제 설문·FGI·실증 분석 미실시(응답자 0명)** |
| 2026. 11 ~ 12 | 중간 점검, 전문가 자문, 성찰 기반 알고리즘·개념 모형 설계 | 2026-11-08 ~ 2026-11-09 *(잠정안 선행)* | **잠정 모형·원리 완료 / 자문 대기**: 개념 모형·6대 원리(`T3-P01`~`06`)·상태 명세(`team3-model-0.2`, 11/08~09) 확인; **실제 전문가 자문 미실시** |
| 2027. 1 | 화면 설계, UI/UX 기획, 인간–AI 협업 대시보드 설계 | 2026-10-25, 10-29, 11-09 *(워크스페이스 확인)* / 2025-12-18 *(학생용 `f8a216d`)* / 2026-12-24 *(저장소·추가 확인)* | **로컬 시제품 점검 완료 및 웹 프로토타입 발행**: TU 234모듈 매칭(10/25), `T07` 격리 검증(10/29), 로컬 `prototype-v0.6` 8화면·`PQA06` 7개 군(11/09), 학생용 Google AI Studio 앱(`tu-student-ai-assistant-2`, `f8a216d`) 확인 및 연구자 Codex·Supabase·Vercel 추진 반영(12/24; `f8a216d` 내 Supabase 미포함으로 연동 커밋·DB/RLS 증빙 첨부 및 대학 시스템 연계는 후속 확인) |
| 2027. 2 ~ 3 | 전문가 타당성 검토(델파이 등), 사용자 시나리오 수정, 보고서 초안 완성 | 2026-10-27, 11-09 *(검토 도구만)* / 2026-12-24 *(본 초안)* | **검토 도구·초안 골격 준비 / 실증 검토 대기**: `review-kit-v0.6`·8과업(`RV01`~`08`)·빈 관찰표(11/09), 개조식 제출용 초안(12/24); **실제 전문가 검토·형성평가·수정 확정 미실시** |
| 2027. 4 ~ 5 | KCI 학술지 투고, 성과 공유·특강, 최종 결과보고서 제출 | 미실시 *(계획 예정)* | **실시 대기**: 요강 기준 2027.04.30.(내부 사전 목표 2027.04.23.), 계획서 5월 예정 — 공식 공지 확인 후 이행 |

## 4. 주요 연구 결과

### 4.1. [RQ1] 국내·외 대학 어드바이징 및 AI 활용 사례 분석 결과

□ 국내·외 8개 대학 사례 비교 현황
○ 국내 4개·해외 4개 대학의 공식 운영자료·관련 연구를 직접 비교 사례(학업계획·상담 중심)와 기능 비교 사례(특정 지원 기능 중심)로 구조화함(표 2)

**표 2. 국내·외 8개 대학 어드바이징 및 AI 활용 사례 비교 요약**

| 구분 | 기관 / 시스템 (ID) | 확인된 핵심 기능 및 운영 절차 | 본 연구 설계 시사점 및 확인 경계 |
| --- | --- | --- | --- |
| 국내·직접 | 중앙대학교 CAU e-Advisor (`PB1-C-KR01`) | 학사자료·AI 과목 추천(중앙대학교, n.d.), 2024-2 학생용 매뉴얼 기준 학생의 계획 편집(이동·삭제) 후 교수자 공개 및 Rainbow 상담·CAU세미나 연계(중앙대학교, 2024) | 계획 편집–공개–상담 입력–반영 시점 구분(`T3-P02, P04, P06`). 추천 정확도·AI 성찰 재사용·2026년 동일 UI 지속 여부는 미확인 |
| 국내·직접 | 한양대학교 서울 HY-CDP·라이프디자인센터 (`PB1-C-KR02`) | 사전 설문 기반 상담, 종료 후 2주 이내 만족도·1개월 이내 안부 메일 사후관리, 참고 안내와 HY-in 공식 졸업사정 분리(한양대학교 한양YK인터칼리지, n.d.) | 상담 전·중·후 연속 절차(`T3-P03`) 및 참고 안내 vs 공식 사정 경계(`T3-P01, P05`). 실제 추적률·AI 구현 여부는 미확인 |
| 국내·직접 | 인천대학교 UNIAI·학생설계융합전공 (`PB1-C-KR03`) | 교과목 추천·가중치 설정·관심 강좌 찜(인천대학교, 2026a); 어드바이저 상담→UNIAI 설계→담임교수 검토→공식 신청→학과 심사(인천대학교, 2026b) | 탐색(찜)·설계·교수 검토·공식 신청·학과 심사의 다단계 분리(`T3-P01, P04`). 학생 보류·성찰 장기 활용은 미확인 |
| 국내·기능 | 서울여자대학교 AI 교양 교과목 추천 (`PB1-C-KR04`) | 4개 추천 범주 제공 및 안내문 2쪽 ‘졸업요건 미반영·기이수 과목 추천 가능’ 명시 경고(서울여자대학교, 2026) | 추천 기능의 판정 한계와 별도 규정 확인 안내의 명시성(`T3-P01, P05`). 상담·성찰 기능은 미확인 |
| 해외·직접 | Carnegie Mellon Univ. Stellic (`PB1-C-US01`) | 학업계획 편집·미선언 전공 탐색, 지도교수 면제·대체 예외 처리, S3 익일 반영(Carnegie Mellon University, n.d.-b); 계획(Stellic)과 공식 등록(SIO) 분리(Carnegie Mellon University, n.d.-a) | 공식 등록·예외 권한·자료 갱신 시점 구분(`T3-P01, P02, P04, P05`). 구조화된 학생 성찰·AI 재사용은 미확인 |
| 해외·기능 | The Open University OU Analyse (`PB1-C-GB01`) | 기계학습 기반 과제 실패 위험 주간 예측 및 교직원 전용 지원 검토 정보 제공(The Open University, n.d.; Herodotou et al., 2019) | 분석 조회와 실제 지원 개입의 구분(`T3-P03, P04, P05`), 교직원 전용 접근 제한. 학생 자기설계·성찰 목적과 상이 |
| 해외·기능 | Georgia State Univ. Pounce (`PB1-C-US02`) | 강좌 일정·과제 문자 안내·질의응답 및 낮은 매칭 확신 질문의 TA 직접 검토·회신(Meyer et al., 2023) | 불확실성·낮은 확신 시 담당자 연결 회복 경로(`T3-P05`). 강좌 지원 맥락이며 종단 상담·성찰·AI 통제는 미확인 |
| 해외·기능 | Univ. of Sydney SRES (`PB1-C-AU01`) | 그룹과제 비채점 기여 성찰·동료 피드백의 담당 교원 맥락 검토·평가 조정 및 설명(Lin & Sadowski, 2025) | 성찰 기록–교원 검토–설명의 연결(`T3-P03, P04`). 과목 평가 실천 보고이며 학위설계 자율 선택권과 경계 유지 |

□ 사례 분석 종합 설계 시사점
○ **탐색·계획과 공식 판정·등록의 분리**: CMU(Stellic vs SIO), 인천대(설계·검토 vs 공식 신청·심사), 한양대(참고 안내 vs HY-in 졸업사정), 서울여대(졸업요건 미반영 경고) 모두 내부 계획 선택과 공식 학사 승인의 분리를 요구함
○ **인간 개입의 다층성과 상담 연속성**: 교수자 검토는 단일 승인 버튼이 아니라 근거 확인·조건 수정·보류·후속 과제 확인으로 분화되어야 하며 분석 조회와 실제 개입을 구분해야 함
○ **성찰 자발성 및 공유–AI 분리 통제 공백**: 공개 사례에서 ‘교수자 공유’와 ‘AI 입력 허용’의 독립 통제 및 회수 후 파생 요약 재검토 절차는 공백으로 남아 본 연구의 핵심 잠정 설계 과제로 설정함

### 4.2. [RQ2] 교수자 및 학생 요구분석 결과

#### 가. 실제 설문조사 및 FGI 결과 `[실제 조사 후 기입 — 현재 미실시]`

□ 조사 개요 및 실증 결과 기입 안내
○ 현재(2026-11-09 확인 기록 및 2026-12-24 수정 기준) 실제 설문 응답자와 FGI 참여자는 0명임
○ **조사 개요·응답자 특성**: `[실제 조사 후 기입: 조사 기간, 모집 기관·경로, 교수자·관리자 및 학생 총 유효 응답자 수, 배경 분포(B01~B06), 결측 사유(DK/NE/RF) 분포]`
○ **역할별 최우선 검토 후보 및 `P01` 대조**: `[실제 조사 후 기입: 교수자 비경계 HH 수 k 및 교집합 후보, 학생 비경계 HH 수 k 및 교집합 후보, P01 선택 빈도 비교]`
○ **개방형 응답(`O01`~`O03`) 및 FGI 결과**: `[실제 조사 후 기입: FGI 참여자 구성, 현행 어려움, 신규 제안 기능, AI 제안·정보 보호 우려 조건]`

**표 3. 역할별·문항별 기능 요구도 실증 분석 결과 기입 양식 (대응표본 t-검정, Borich, LF)** `[실제 조사 후 기입]`

| 문항 ID | 핵심 기능 영역 | 교수자·관리자<br>(문항별 유효쌍 $n$ / $I$·$C$ 평균 / $t$·$p_{\text{Holm}}$ / Borich / LF) | 교수자<br>검토 후보 | 학생<br>(문항별 유효쌍 $n$ / $I$·$C$ 평균 / $t$·$p_{\text{Holm}}$ / Borich / LF) | 학생<br>검토 후보 |
| --- | --- | --- | --- | --- | --- |
| R01 | 선택 모듈 이수 현황 통합 조회 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R02 | 미충족 이수 항목 확인 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R03 | 이수 판단 공식 기준 출처 확인 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R04 | 학업·진로 목표 상담 기록 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R05 | 모듈 계획 변경 사유 기록 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R06 | 학생 선택 성찰 기록 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R07 | 상담 피드백 재조회 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R08 | 합의된 후속 과제 이행 점검 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R09 | 학업 경로 제안 근거 확인 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R10* | 교수자 최종 검토 의견 기록(교수) / 확인(학생) | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R11 | 이수 자료 읽기·갱신 오류 안내 | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |
| R12* | 업무상 조회 제한(교수) / 본인 정보 접근 제한(학생) | `n=[기입] / [실제 조사 후 기입]` | `[기입]` | `n=[기입] / [실제 조사 후 기입]` | `[기입]` |

*\* 주: R10·R12는 역할별 과업 의미가 달라 집단 간 평균 비교를 수행하지 않음. 검토 후보 열에는 비경계 HH 수 $k$ 기준 `HH∩Borich상위k(동률포함)` / `HH만` / `Borich만` / `기타` / `후보없음(k=0)`을 역할별로 구분 기입함.*

#### 나. [개발 준비 참고] 조사 도구 및 합성 분석 사전 점검 현황 (실증 대체 불가)

□ 사전 점검 수행 내역 (실제 참여자 0명; Agal, 2026; Tiukhova et al., 2026 구분 적용)
○ **초기 산술·그림 단위 검사 (`2026-10-25`, `10-27`)**: 가상 ID 4개 × 더미 항목 3개(12행, `research/data/needs-fixture.csv`)로 `scripts/test-needs-analysis.py` 산술·입력 단위 검사 7건(p값·CI 미실행) 및 `scripts/test-lf-render.py` LF 그림 출력·거부 검사 3건 통과
○ **합성 설문 패키지 검증 (`2026-11-09`, `research/report-draft-100/team2/validation.json`)**:
- 시드 `20261109`로 교수자 30건·학생 200건(총 long **2,760행** / wide 230행) 생성; CSV 직접 집계 결과 **한쪽 이상 결측 306행(교수자 42행, 학생 264행)**과 **유효 완전쌍 2,454행(교수자 318행[문항별 24~29쌍], 학생 2,136행[문항별 171~189쌍])** 확인
- `validate-package.py`의 **21개 패키지 검증 항목**은 통계 계산(CSV 독립 재계산·LF/교집합 규칙·동일 시드 재현)뿐 아니라 본문 쪽수·빈 문단 부재·매 쪽 합성 고지, 실제 조사용 빈 CSV 양식, 48개 원문 문구 보존, 기준 파일 미변경, 질적 발언 비조작까지 포괄함
- **제한 명시**: `run-simulation.py`는 합성 전용으로 실제 응답을 입력받지 않으며, 21개 검증 통과가 실자료에서의 오류 없는 실행이나 조사 품질·문항 타당화를 보장하지 않음(실제 조사 시 비공개 입력 어댑터·분석 스크립트 별도 준비·검증 필요)
○ **가상 전문가 9개 관점 시나리오 코딩 점검 (`2026-10-28`)**: 가상 프로필 9개(`SYN-E01`~`E09`, AI 작성 모의 구절 72개)로 8개 범주(`C01`~`C08`)·8개 검토 후보(`REQ-M01`~`M08`) 연결 구조 사전 점검(실제 전문가 FGI 아님)

### 4.3. [RQ3] 인간–AI 협업형 지능형 어드바이징 잠정 모형 및 6대 설계 원리

□ 잠정 개념 모형 및 상담 순환 구조 (`team3-model-0.2`)
○ 자동 추천기가 아닌 **‘확인된 이수·규정 근거 ↔ 학생 목표·제약 ↔ 대안 비교 ↔ AI 제안(근거·부족정보 명시) ↔ 교수자 검토 ↔ 공유 상담·후속 과제 ↔ 학생 선택 ↔ 선택적 성찰 ↔ 종단 이력 환류’** 순환으로 구성함
○ **계산·제안·판단·선택 분리**: 학점 계산은 결정적 규칙이, 요약·대안·질문 제안은 AI가 담당하며, 교수자 검토(`Review`)는 원제안(`Proposal`)을 덮어쓰지 않고 학생 확정 계획(`PlanVersion`)을 자동 변경하지 않음
○ **연속성과 무효화(`stale`) 보존**: 입력·목표·담당 관계 변경 시 과거 판단을 삭제하지 않고 `stale` 상태로 구분 보관하여 재검토와 이력 대조를 지원함

□ 6대 잠정 설계 원리 (`T3-P01` ~ `T3-P06`)

**표 4. 인간–AI 협업형 6대 잠정 설계 원리(`T3-P01`~`T3-P06`) 요약**

| 원리 ID | 원리명 | 핵심 실행 지침 | 주요 근거·경계 | 대응 화면·과업 |
| --- | --- | --- | --- | --- |
| **T3-P01** | 판단 근거와 적용 범위 추적 | 취득·미충족 수치와 공식 기준 출처, 입력 기준 시점, 미확인 규정(개설·선수·중복 인정)을 함께 제시 | CMU·인천대·서울여대 경계; 단일 대표 모듈 범위 명시 | `UI01`, `UI05` / `RV01`, `RV05` |
| **T3-P02** | 목표·제약에 비춘 대안과 현재안 동등 비교 | 자동 최적 순위 대신 목표 부합·미충족 조건·부족 정보·변화점을 동일 기준으로 제시하고 ‘현재안 유지’를 동등 선택지로 배치 | 중앙대·인천대·CMU 부분 근거; 현재안 편향 완화 | `UI02`, `UI03` / `RV01` |
| **T3-P03** | 상담 기록·성찰·후속 과제의 연속적 연결 | 상담 요약·합의 과제·선택적 학생 성찰의 작성 주체와 시점을 분리 기록하고 다음 상담에서 복기; 성찰 미작성을 실패·위험으로 환산 금지 | 한양대·Sydney 부분 근거; 자기조절학습 순환(Panadero, 2017) | `UI06`, `UI07`, `UI08` / `RV01`, `RV03`, `RV07` |
| **T3-P04** | 교수자 검토 판단과 학생 최종 선택의 분리 | AI 제안·교수자 검토(채택/수정/기각/보류)·학생 선택(대안 확정/현재안 유지/보류/취소)을 독립 사건으로 기록; 기각·보류 원제안의 직접 확정 차단 | Amershi 등(2019); 중앙대·인천대·CMU·Sydney 경계 | `UI05`, `UI06`, `UI07` / `RV01`, `RV02` |
| **T3-P05** | 불확실성·변경·오류에 따른 보류와 회복 경로 제공 | 자료 부족·AI 생성 실패·저장 실패·입력 변경을 구분 안내하고, 수동 상담·초안 보존·이전 판단 보관 및 재검토 경로 제공 | GSU·서울여대·CMU 부분 근거; 장애 시 상담 지속성 보장 | `UI02`, `UI05`, `UI06`, `UI08` / `RV05`, `RV06`, `RV07` |
| **T3-P06** | 성찰의 공유 범위와 AI 활용 허용의 독립적 통제 | 성찰은 선택 작성·기본 비공개 원칙; ‘교수자 공유’와 ‘AI 입력 허용’을 독립 선택하고 회수 시 원문 차단 및 의존 파생 요약 재검토 안내 | 중앙대·OU 역할 제한 부분 근거; 분리 통제·회수는 핵심 설계 제안 | `UI04`, `UI05`, `UI07`, `UI08` / `RV03`, `RV04`, `RV08` |

□ 핵심 상태 전이 및 권한 규칙
○ **내부 계획 확정 조건(`G`) 및 16개 검토×선택 조합**: 학생 본인 확인, 현재 입력·정확한 대안에 대한 유효 공유 검토(채택·수정·새 수동 검토), 확인 범위 내 미해결 규칙 위반 부재, 입력·허용·담당 변경 없음, 학생 명시 확인을 모두 충족할 때만 새 확정 버전(`v1 → v2`) 생성
- 기각·보류된 원제안의 직접 확정은 차단하며, 현재안 유지(`keep`)·보류(`defer`)·취소(`cancel`)는 항상 최신 확정안을 보존함
○ **성찰 공유×AI 허용 4조합**: 교수자 경로에서 원문 열람은 `공유=허용`, AI 제안 입력 포함은 `공유=허용 ∧ AI=허용`일 때만 허용하며 `비공개 + AI 허용` 조합은 교수자 경로에서 제외함(회수 시 의존 요약 제한·재검토 전환; 서버·백업 삭제 정책은 기관 확정 사항)

### 4.4. [RQ4] 지능형 어드바이징 플랫폼 프로토타입 설계·개발 및 검토 결과

#### 가. 교육과정 데이터 기반 및 프로토타입 아키텍처

□ 동명대 공개 교육과정 구조화 및 907개 집계 단위 (`2026-10-25`, `research/03-results/tu-curriculum-matching.md`)
○ 동명대 공식 모듈 가이드북(동명대학교, n.d.; 원문 HTML SHA-256 `05fc57f5...`)에서 지정 4개 단과대학(보건복지교육 8학과·82모듈, 뷰티예술 4학과·34모듈, 건축·디자인 4학과·41모듈, ICT융합 8학과·77모듈)의 **24개 학과·234개 모듈·907개 로드맵 항목(`ModuleCourses` 907행)**을 구조화함
- **907개 실제 집계 단위**: 고유 교과목 907개가 아니라 234개 모듈별 로드맵에 등재된 요구 항목 행 수임(공통 과목은 모듈별 중복 집계 가능, ‘여러 과목 중 1개 선택’은 공식 표기를 보존한 단일 행으로 집계)
- 전 234개 모듈에서 로드맵 학점 합계와 공개 요구학점 일치를 확인했으나 선택 조합·대체 인정·재수강·중복 학점·졸업 규정은 검증 범위 밖임
○ 개발용 합성 학생 1,000명(단과대학별 250명, 시드 `20261025`, 학생당 대표 모듈 1개) 및 합성 이수 항목 3,789행(`StudentCourses`)을 기존 교수자용 React·TypeScript·Vite 웹앱(`TU-Professor-Assistant`, 커밋 `f23d853`)과 연결해 재계산·갱신을 점검함(실제 재적 통계·설문 표본 아님)

□ 로컬 클릭 가능 프로토타입(`prototype-v0.6`, `2026-11-09`)
○ 기존 운영 제품과 분리된 독립 HTML·CSS·JS 단일 파일 시제품(`research/team4/prototype-v0.6/PATH-prototype.html`)으로 구축함
○ 단일 선택 모듈(`MOD-DEMO-01`, 요구 15학점·취득 3학점·남은 12학점)과 합성 학생(`SYN-DEMO-01`)을 사용해 학생·교수자 관점 전환 및 정상·예외 흐름을 탭 메모리 기반 모의 상태(`source=mock`)로 검증 가능하게 구현함

□ 웹 프로토타입 발행 현황(저장소 코드 확인 및 2026-12-24 연구자 수행 보고) 및 대학 시스템 연계 방향
○ **학생용 페이지**: `https://tu-student-ai-assistant-2.vercel.app/` (저장소: `https://github.com/sam7614/tu-student-ai-assistant-2`, 커밋 `f8a216d`, 2025-12-18)
- **Google AI Studio**로 생성된 React 19·TypeScript·Vite·Recharts·`@google/genai`(`gemini-2.5-flash`, 데모 폴백 포함) 구조이며, 6개 활성 메뉴(대시보드·학습 이력·모듈 탐색·모듈 카트·나의 모듈 설계·AI 추천; 미연결 `ModuleStatisticsView.tsx` 포함 총 7개 뷰 파일)를 확인함
- 확인된 `f8a216d` 공개 코드에는 **Supabase 데이터베이스 연동·영속 저장·백엔드 API가 미포함**임(정적/모의 데이터 + 클라이언트 측 Gemini 호출 구조)
○ **교수자용 페이지**: `https://micro-degree-student.vercel.app/` (저장소: `https://github.com/sam7614/TU-Professor-Assistant`, 커밋 `f23d853`, `T07` 격리 점검 대상)
○ **학생·교수자 통합 로컬 시제품(`v0.6`)**: `research/team4/prototype-v0.6/PATH-prototype.html` (`PQA06` 7개 점검군 통과)
○ **Codex·Supabase·Vercel 전환 및 학교 시스템 연계 방향(연구자 수행 보고)**: 계획서의 Kiro 스팩코딩 대신 **Codex**로 구현하고, 탭 메모리·임시 시트·정적 데모의 한계를 보완하여 데이터 저장 안정성을 높이기 위해 **Supabase** 데이터베이스 적용 및 **Vercel** 발행을 추진하며, 향후 **대학 공식 학사정보시스템(교과·수강·이수·권한 체계)과 안전하게 연결할 수 있는 연계 방안**을 모색함
※ 학생용 `f8a216d` 저장소에 Supabase 코드가 미포함이므로, 최종 제출 전 Supabase가 실제 연동된 최신 저장소·커밋, DB 스키마·접근 권한(RLS) 및 API 키 서버 분리 검증 증빙을 `[실제 확정 후 기입: Supabase 연동 커밋·테이블·권한·배포 점검 증빙]`에 별도 수록함

#### 나. 8개 핵심 화면(`UI01`~`UI08`) 및 4대 핵심 알고리즘 절차

**표 5. 프로토타입 `v0.6` 8개 화면(`UI01`~`UI08`) 및 4대 알고리즘 절차 요약**

| 화면 ID | 화면명 (역할) | 핵심 기능 및 설계 반영 포인트 | 연계 알고리즘 절차 |
| --- | --- | --- | --- |
| **UI01** | 이수 현황 (공통) | 선택 모듈 요구·취득·남은 학점, 출처 식별자, 입력 개정값(`rev`), 현재 확정 계획 버전(`v1`) 표시 및 공식 졸업 판정 아님 명시 | **A1. 이수 계산·근거 확인**: 결정적 규칙 계산(15-3=12), 기준 시점·미확인 조건 병기 |
| **UI02** | 목표와 계획 (학생) | 학업 목표(필수)와 시간·참여 제약(선택) 작성, 초안 기록과 확정 계획 변경의 분리, 목표 변경 시 기존 검토 무효화 | **A4. 입력 변경·실패 재확인**: 변경 시 `stale` 전환, 저장 실패·충돌 시 입력 초안 보존 |
| **UI03** | 대안 비교 (학생) | ‘현재안 유지’와 ‘계획안 A’를 동등한 시각적 비중과 4개 공통 항목(목표 부합·미충족·부족 정보·변화점)으로 비교 | **A1/A2 연계**: 자동 점수·순위 배제, 부족 정보(개설·시간표·선수) 상담 의제화 |
| **UI04** | 상담 준비 (교수자) | 담당 관계 확인 후 학생 목표·제약·이수·현재안·공유 성찰 통합 조회; 비공개·미작성을 학업 위험으로 오인하지 않도록 안내 | **A2. 허용 입력 구성**: 담당 해제 시 화면 차단, 4조합 권한 필터링 적용 |
| **UI05** | 제안 검토 (교수자) | 허용 입력 기반 모의 요약·대안 생성(`source=mock`), 교수자 판단(채택/수정/기각/보류) 및 이유 분리 기록, AI 실패 시 수동 상담 전환 | **A2/A3 연계**: 재생성 시 이전 제안·검토 메모리 보관 및 검토 상태 초기화 |
| **UI06** | 상담 기록 (교수자) | 유효한 검토(또는 새 수동 검토) 기반 공유 요약·후속 과제 작성 및 학생 공유; 오래된 검토의 재공유 차단 | **A3. 검토·공유 유효성 검증**: 수동 검토에도 목표·이수·담당 유효성 바인딩 |
| **UI07** | 선택과 성찰 (학생) | 공유 의견 확인 후 4개 선택(A확정/현재안 유지/보류/취소) 실행, 선택적 성찰 작성 및 공유·AI 허용 독립 토글·회수 | **A3/A4 연계**: 조건 `G` 모의 점검 후 `v1→v2` 갱신; 회수 시 의존 요약 제한 |
| **UI08** | 이력과 후속 확인 (공통) | 현재 확정안, 타임라인 사건, 이전 제안·검토 아카이브, 역할별 허용 범위가 반영된 성찰·후속 과제 상태 조회 | **A4. 이력 대조·권한 반영**: 과거 입력 기준(`rev1`)과 현재 상태(`rev2`) 분리 표시 |

#### 다. 로컬 모의 및 격리 기술 검증 범위 (`PQA06` 및 `T07`)

□ 프로토타입 `v0.6` 로컬 모의 점검 (`PQA06`, `2026-11-09`, `research/team4/prototype-v0.6/qa-v06-results.json`)
○ Edge 기반 로컬 환경에서 7개 점검군 통과(단위가 달라 단일 성공률로 합산하지 않으며 `v0.5`·초기 `v0.1` 5개 군과 분리 관리)
- `PQA06-M16`(16건): 교수자 검토 4종 × 학생 선택 4종 모의 UI 조합
- `PQA06-C4`(4건): 성찰 공유 × AI 허용 4조합(교수자 모의 경로 한정; 학생 전용 비공개 AI 제외)
- `PQA06-H1`: 재생성 시 이전 모의 제안·검토의 탭 메모리 보관
- `PQA06-G8`(8건): 검토 안내 8개 대표 과업 진입 버튼 초기화 확인
- `PQA06-S`(5건): A 확정(`v2`) 후 `keep`/`defer`/`cancel`/A 재선택 시 최신 `v2` 유지(UI 중복 선택 범위, 서버 `requestId` 보장 아님)
- `PQA06-MAN`(3건): 제안 없는 수동 검토의 목표·이수·담당 변경 시 무효화 및 새 수동 검토·공유 후 복구
- `PQA06-L4`: 8개 화면 + 검토 안내 대화상자의 4개 뷰포트 폭(1440·768·390·360px) 배치 확인
○ 관찰값 및 제외 범위: 외부 HTTP 요청 0건, 브라우저 오류 0건, 실행 제품 시험 0건, 실제 참여자 0명(실제 DB·서버 인증·상용 AI 품질·사용자 이해도 검증 아님)

□ 갱신 오류·복구 격리 기술 검증 (`T07`, `2026-10-29`, `research/03-results/t07-fixture-verification.md`, `research/data/t07-fixture-verification-20261029.json`)
○ 기존 교수자용 대시보드 소스(`f23d853`)의 `api/students.ts` 핸들러와 배포 프런트엔드(`micro-degree-student.vercel.app`)를 대상으로 전체 16개 계획 중 2개(`SC-05-P`·`SC-05-N`)만 연결한 2단계 격리 점검 수행
- 실제 시트·학교 API를 읽지 않고 합성 학생 1명 생성 CSV로 대체해 5단계 응답(`initial` 200 → `invalid` 502 → `unavailable` 502 → `changed` 200 → `restored` 200; 총 10건 대체 읽기 + POST 405) 확인
- 응답 파일을 브라우저 `/api/students`에 재생해 PC(1440px)·모바일(390px) 폭별 5회 요청에서 기존 정상값 유지·`role=alert` 표시·복원 및 가로 넘침·`pageerror` 0건 확인
○ 제외 범위: 실제 운영 시트/API 연속 E2E, 1,000명 부하, 모달 내 오류 인지성, 상담 저장·성찰·권한·사용자 평가

#### 라. 전문가 타당성 검토 및 사용자 형성평가 결과 `[실제 검토 후 기입 — 현재 미실시]`

□ 검토 준비 및 실증 기입 안내
○ 현재(2026-11-09 확인 기록 및 2026-12-24 수정 기준) 실제 전문가 검토자 및 사용자 형성평가 참여자는 0명이며, 8개 과업(`RV01`~`RV08`)의 빈 관찰 양식은 `research/team4/prototype-v0.6/review-observation-blank.csv`에 준비됨
○ **전문가 타당성 검토 개요**: `[실제 검토 후 기입: 전문가 패널 구성(분야·인원), 확정된 검토 차수·평가 준거·판정 기준, 정량/정성 결과 및 판단 곤란 사유]`
○ **사용자 형성평가 개요**: `[실제 검토 후 기입: 교수자·학생 참여자 구성, 진행 방식, 과업별 완료·부분 완료·실패·중단 현황 및 주요 이해도 관찰 결과]`

**표 6. 대표 검토 과업(`RV01`~`RV08`)별 실제 검토·형성평가 및 프로토타입 수정 반영 기입 양식** `[실제 검토 후 기입]`

| 과업 ID | 핵심 검토 초점 | 실제 관찰 및 전문가·사용자 의견 | 프로토타입·원리 수정 반영(또는 보류) 내용 |
| --- | --- | --- | --- |
| RV01 | 정상 상담 순환(판단–선택 분리, 무성찰 선택) | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |
| RV02 | 변경 없음·보류·취소 및 최신 확정안 유지 | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |
| RV03 | 성찰의 교수자 공유 vs AI 활용 허용 4조합 | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |
| RV04 | 허용 회수 후 원문·파생 요약 제한과 삭제 구분 | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |
| RV05 | 이수·목표 입력 변경 시 `stale` 및 과거 이력 대조 | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |
| RV06 | AI 생성 실패 후 수동 상담 전환 및 재검토 | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |
| RV07 | 저장 실패·버전 충돌 시 초안 보존 및 회복 | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |
| RV08 | 담당 해제 접근 제한 및 모바일(360~390px) 조작 | `[실제 검토 후 기입]` | `[실제 검토 후 기입]` |

## 5. 목표 달성도, 종합 논의 및 활용방안

### 5.1. 연구계획 대비 목표 달성도 및 5대 핵심 산출물 현황

**표 7. 선정 계획서 5대 산출물별 현재 달성 수준(2026-11-09 근거 확인·2026-12-24 수정 기준) 및 근거 경로**

| 계획서 약속 산출물 | 현재 달성 수준 | 확인된 워크스페이스 근거 경로 및 잔여 과제 |
| --- | --- | --- |
| 1. 국내·외 대학 어드바이징 및 AI 활용 사례 분석 보고서 | **1차 완료** (국내 4·해외 4 공개문서 비교·원리 대조표 구축) | `research/report-draft-100/team1/chapter-package.json`<br>/ 필요 시 최신 기관 변경사항 최종 점검 |
| 2. 사용자(교수·학생) 요구조사 설문지 및 통계 데이터 | **도구·합성 검증 완료 / 실증 대기** (`needs-1.0-proposal` 2종, FGI 질문안, 합성 21항목 검증) | `research/02-methods/needs-instrument-design.md`, `research/02-methods/survey-faculty-v1.md`, `research/02-methods/survey-student-v1.md`, `research/report-draft-100/team2/chapter-package.json`, `research/report-draft-100/team2/validation.json`<br>/ **`[실제 조사 후 기입]`**: IRB·실제 응답 수집·실증 분석·FGI |
| 3. 지능형 어드바이징 모형 및 설계 원리 | **잠정 모형·6대 원리 완료 / 타당화 대기** (`T3-P01`~`06`, 상태 전이 명세) | `research/report-draft-100/team3/chapter-package.json`<br>/ **`[실제 검토 후 기입]`**: 실증 요구·전문가 검토 반영 확정 |
| 4. UI/UX 및 핵심 알고리즘 플로차트 포함 프로토타입 설계안 | **로컬 시제품 점검 완료 + 학생용·교수자용 웹 발행 / DB 증빙·수정 대기** (`prototype-v0.6` 8화면·4알고리즘·`PQA06`·`T07` + 학생용 `f8a216d`·교수자용 `f23d853` Vercel 발행 + Codex·Supabase 전환 보고) | 학생용: `https://tu-student-ai-assistant-2.vercel.app/` (저장소 `https://github.com/sam7614/tu-student-ai-assistant-2`, `f8a216d`, Google AI Studio·`@google/genai`, Supabase 미포함) / 교수자용: `https://micro-degree-student.vercel.app/` (`TU-Professor-Assistant`, `f23d853`) / 로컬 시제품: `research/team4/prototype-v0.6/PATH-prototype.html`, `qa-v06-results.json`, `research/report-draft-100/team4/chapter-package.json`, `research/03-results/tu-curriculum-matching.md`, `t07-fixture-verification.md`<br>/ **`[실제 확정 후 기입]`**: Supabase 실제 연동 커밋·DB 스키마·권한(RLS)·API 키 보안 분리 검증 증빙<br>/ **`[실제 검토 후 기입]`**: 형성평가 수정본 반영 |
| 5. 시스템 타당성·수용도 확인용 전문가 검토 결과 자료 | **검토 패킷·빈 양식 준비 완료 / 실증 대기** (`review-kit-v0.6`, 8과업 빈 관찰표) | `research/team4/prototype-v0.6/review-kit-v0.6.md`, `research/team4/prototype-v0.6/review-observation-blank.csv`<br>/ **`[실제 검토 후 기입]`**: 실제 전문가 평정·사용자 관찰 완료 |

### 5.2. 종합 논의 및 연구의 의의

□ 핵심 학문적·설계적 기여
○ **어드바이징 지원 단위의 전환**: ‘과목·이수율 조회 도구’에서 ‘목표–근거–검토–선택–성찰이 추적되는 의사결정 과정’으로 재정의함
○ **책임 있는 인간–AI 협업의 상태·권한 구체화**: 교수자 검토와 학생 계획 확정의 분리, 기각·보류 원제안의 직접 확정 차단, 성찰의 선택 작성·기본 비공개·공유/AI 분리 통제, 입력 변경 시 `stale` 전환을 점검 가능한 규칙으로 명세함
○ **현장 전이 조건 명확화**: 특정 화면 복제가 아닌 ‘공식 승인 주체·규정 버전·접근 권한·회수 정책’ 확정 후 기관 맞춤형으로 적용할 수 있는 설계 준거를 제시함

### 5.3. 연구의 한계 및 후속 연구 방향

□ 연구의 한계
○ 현재 시점 기준 실제 사용자 요구조사·전문가 검토·사용자 형성평가가 미실시 상태(실제 참여자 0명)로, 실증 완료 전 현장 타당성 확정 불가
○ 국내·외 사례 분석은 목적표집 공개문서 중심으로 기관 내부 권한·실제 이용률·장기 효과를 포괄하지 못함
○ 로컬 시제품 `v0.6`은 탭 메모리·모의 데이터 기준이며, Supabase·Vercel 발행본도 대학 공식 학사정보시스템·실학생 원장 직접 연동 및 상용 AI 품질 검증을 완료한 운영 서비스가 아님
○ 선택 기록·과업 완료만으로 자기조절 역량·전공 만족도·학업 지속성 향상의 인과효과 주장 불가

□ 후속 연구 방향 (대학 시스템 연계 포함)
○ **대학 공식 학사정보시스템 연계 방안 구체화**: Codex·Supabase·Vercel 프로토타입의 데이터 계약을 기반으로 대학 학사 DB/API(교과 카탈로그·수강/이수 원장·통합 인증)와 안전하게 연동하는 읽기 전용 어댑터·접근 통제·보관 정책 정립 및 제한적 파일럿 적용
○ **실제 LLM 연계 평가**: 근거 충실성·환각 억제·교수자 검토 부담 및 비용 평가
○ **종단 효과 검증 및 기관 간 전이 연구**: 복수 학기 추적을 통한 자기주도 설계 역량·학업 지속성 검증 및 타 대학 모듈형 교육과정 전이성 비교(학술연구교수 A유형 등 중장기 과제 연계 구상 — 미확정)

### 5.4. 연구성과 확산 및 활용방안

□ 성과 등록 유의사항 및 확산 실적 기입란
○ e-R&D 전문학술지 논문은 연구시작일(2026.06.01.) 이후 사사표기(교육부·한국연구재단 지원 명시) 포함 및 권·호·쪽 확정 **정식 게재 완료** 건만 등록 가능함(`ERND/붙임2_연구사업통합지원시스템_연구성과_항목기준_2026년.pdf`)
- **학술지 투고·게재 실적**: `[실제 확정 후 기입: 투고 학술지명(KCI 등재지 이상), 논문제목, 투고일/심사상태/게재확정일, 권(호)·쪽·DOI, 사사표기 확인]`
- **학술대회 발표 실적**: `[실제 확정 후 기입: 학술대회명, 발표일, 발표제목, 구두/포스터 구분]`
- **대학 현장 확산·교육 활용**: `[실제 확정 후 기입: 성과 공유회·교수법 특강·전공 수업 활용 일시, 대상, 인원 및 공유 자료]`

## 6. 참고문헌

### 6.1. 핵심 학술논문 (최근 2024–2026년, 국내 9편·해외 6편)

김기덕, 김정겸. (2025). 대학 메타버스 기반 교육환경에서 교수·학습 지원을 위한 AI 에이전트 구성요소 및 프레임워크 개발 연구. *교육공학연구, 41*(4), 1367–1420. https://doi.org/10.17232/KSET.41.4.1367

김병건, 이연주. (2025). 교양교육 기반 마이크로디그리 설계 연구: K대학 교양교육과정 분석을 바탕으로. *교양교육연구, 19*(6), 37–54. https://doi.org/10.46392/kjge.2025.19.6.37

나은창. (2026). 래피드 프로토타입 모형을 적용한 대학 성과지표 대시보드 개발: H대학 Google Data Studio 활용 중심으로. *교육정보미디어연구, 32*(4), 2261–2288. https://doi.org/10.15833/kaeim.2026.32.4.016

임수진. (2024). 교수자 강의지원 대시보드 활용 경험연구: A대학을 중심으로. *대학 교수-학습 연구, 17*(3), 33–56. https://doi.org/10.23122/kactl.2024.17.3.002

임은선, 왕효원, 박주현, 고준보, 임철일, 유연주. (2025). 데이터 기반 맞춤형 수업을 위한 수학과 대시보드 설계: 인지진단 평가 플랫폼 ‘MathCoDi’를 중심으로. *교육공학연구, 41*(2), 509–546. https://doi.org/10.17232/KSET.41.2.509

임철일, 임은선, 엄태연, 이은서, 정예일, 임민희. (2024). 교사의 교수설계 지원을 위한 AI 코스웨어 대시보드 프로토타입 개발 연구: 초등 수학 교과를 중심으로. *교육정보미디어연구, 30*(3), 907–932. https://doi.org/10.15833/KAFEIAM.30.3.907

진성희, 유미나. (2024). 생성형 AI 활용 학습에 대한 체계적 문헌 고찰 연구: 자기조절학습을 중심으로. *교육정보미디어연구, 30*(6), 1613–1634. https://doi.org/10.15833/KAFEIAM.30.6.1613

최바올, 전승봉, 양혜진, 정근영. (2025). 교양 마이크로디그리 과정 개발에 관한 연구: K대학을 중심으로. *교양교육연구, 19*(3), 157–176. https://doi.org/10.46392/kjge.2025.19.3.157

한형종, 이다연. (2025). 교수설계에서의 생성형 인공지능과 교사 협력에 대한 초등교사 인식 탐색. *컴퓨터교육학회 논문지, 28*(10), 20–30. https://doi.org/10.32431/kace.2025.28.10.003

Agal, S. (2026). A privacy preserving synthetic learner dataset for learning analytics in technology enhanced higher education. *Scientific Reports, 16*, Article 14772. https://doi.org/10.1038/s41598-026-44990-8

Alfredo, R. D., Echeverria, V., Zhao, L., Lawrence, L., Fan, J. X., Yan, L., Li, X., Swiecki, Z., Gašević, D., & Martinez-Maldonado, R. (2024). Designing a human-centred learning analytics dashboard in-use. *Journal of Learning Analytics, 11*(3), 62–81. https://doi.org/10.18608/jla.2024.8487

Kaliisa, R., Misiejuk, K., López-Pernas, S., Khalil, M., & Saqr, M. (2024). Have learning analytics dashboards lived up to the hype? A systematic review of impact on students’ achievement, motivation, participation and attitude. In *Proceedings of the 14th Learning Analytics and Knowledge Conference* (pp. 295–304). Association for Computing Machinery. https://doi.org/10.1145/3636555.3636884

Karademir, O., Di Mitri, D., Schneider, J., Jivet, I., Allmang, J., Gombert, S., Kubsch, M., Neumann, K., & Drachsler, H. (2024). I don't have time! But keep me in the loop: Co-designing requirements for a learning analytics cockpit with teachers. *Journal of Computer Assisted Learning, 40*(6), 2681–2699. https://doi.org/10.1111/jcal.12997

Mohseni, Z. A., & Masiello, I. (2026). Co-designing, developing, and implementing multiple learning analytics dashboards for data-driven decision-making in education: A design-based research approach. *Educational Technology Research and Development, 74*, 517–548. https://doi.org/10.1007/s11423-025-10577-9

Tiukhova, E., Meller, G., Van Landuyt, D., De Laet, T., Baesens, B., & Snoeck, M. (2026). Real enough to matter? Implications of synthetic data for reproducible learning analytics. In A. Botelho, M. M. T. Rodrigo, A. Singla, H. Ogata, H. So, & Y. H. Cho (Eds.), *Proceedings of the 19th International Conference on Educational Data Mining* (pp. 243–255). International Educational Data Mining Society. https://doi.org/10.5281/zenodo.21039709

### 6.2. 기초 이론·방법론 및 사례 연구 문헌

조대연. (2009). 설문조사를 통한 요구분석에서 우선순위결정 방안 탐색. *교육문제연구, 35*, 165–187.

Amershi, S., Weld, D., Vorvoreanu, M., Fourney, A., Nushi, B., Collisson, P., Suh, J., Iqbal, S., Bennett, P. N., Inkpen, K., Teevan, J., Kikin-Gil, R., & Horvitz, E. (2019). Guidelines for human-AI interaction. In *Proceedings of the 2019 CHI Conference on Human Factors in Computing Systems* (Article 3, pp. 1–13). Association for Computing Machinery. https://doi.org/10.1145/3290605.3300233

Borich, G. D. (1980). A needs assessment model for conducting follow-up studies. *Journal of Teacher Education, 31*(3), 39–42. https://doi.org/10.1177/002248718003100310

Herodotou, C., Hlosta, M., Boroowa, A., Rienties, B., Zdrahal, Z., & Mangafa, C. (2019). *Empowering online teachers through predictive learning analytics* [Preprint]. The Open University. https://oro.open.ac.uk/62192/3/BJET_ORO_preprint.pdf

Lin, J. H., & Sadowski, A. (2025, September 18). Feedback, fairness and flow: Group work management reimagined with SRES. *Teaching@Sydney*. https://educational-innovation.sydney.edu.au/teaching@sydney/feedback-fairness-and-flow-group-work-management-reimagined-with-sres/

Meyer, K., Page, L. C., Mata, C., Smith, E., Walsh, B. T., Fifield, C. L., Eremionkhale, A., Evans, M., & Frost, S. (2023). *Let’s chat: Leveraging chatbot outreach for improved course performance* (EdWorkingPaper No. 22-564, September 2023 version). Annenberg Institute at Brown University. https://doi.org/10.26300/es6b-sm82

Panadero, E. (2017). A review of self-regulated learning: Six models and four directions for research. *Frontiers in Psychology, 8*, Article 422. https://doi.org/10.3389/fpsyg.2017.00422

Richey, R. C., & Klein, J. D. (2007). *Design and development research: Methods, strategies, and issues*. Routledge.

### 6.3. 연구대상 공식 운영자료

동명대학교. (n.d.). *2026학년도 동명대학교 모듈 가이드북*. https://www.tu.ac.kr/web/module-guidebook.html

서울여자대학교. (2026). *AI 기반 교양 교과목 추천 시스템 안내: 2026학년도 제2학기*. https://www.swu.ac.kr/sites/swu/files/lecture/2026-2/4.pdf

인천대학교. (2026a). *2026학년도 1학기 수강신청편람: UNIAI 매뉴얼*. https://www.inu.ac.kr/bbs/inu/246/379144/download.do

인천대학교. (2026b, 6월 2일). *2026학년도 2학기 학생설계융합전공 신청 안내*. https://bio-robot.inu.ac.kr/meca/3049/subview.do?enc=Zm5jdDF8QEB8JTJGYmJzJTJGbWVjYSUyRjM0OSUyRjQyNTAwNCUyRmFydGNsVmlldy5kbyUzRg%3D%3D

중앙대학교. (n.d.). *CAU e-Advisor 시스템 소개*. https://eadvisor.cau.ac.kr/main/popup/introducePop.do

중앙대학교. (2024). *2024학년도 2학기 CAU세미나 매뉴얼: 학생용*. https://econ.cau.ac.kr/wp-content/uploads/2025/03/2024-2-CAU%EC%84%B8%EB%AF%B8%EB%82%98-%EB%A7%A4%EB%89%B4%EC%96%BC%ED%95%99%EC%83%9D%EC%9A%A9.pdf

한양대학교 한양YK인터칼리지. (n.d.). *라이프디자인센터*. https://intercollege.hanyang.ac.kr/01_intro/intro10.html

Carnegie Mellon University. (n.d.-a). *Register for courses in 4 easy steps*. https://www.cmu.edu/hub/registrar/registration/steps/index.html

Carnegie Mellon University. (n.d.-b). *Stellic frequently asked questions*. https://www.cmu.edu/es/stellic/faqs.html

The Open University. (n.d.). *OU Analyse*. https://research.stem.open.ac.uk/ouanalyse/

## 7. 최종 제출 전 보완 체크리스트

- [ ] **기본 행정 정보 확정**: 과제 기본 정보 표의 협약 과제번호, 주관연구기관, 연구책임자, 최종 제출일 기입
- [ ] **IRB·기관 승인 증빙 반영**: 3.4절 심의 승인/면제 번호, 모집·동의·보관/폐기 기준 및 `PR03`·`PR04`·`PR08` 확보 내역 기입
- [ ] **실제 설문·FGI 결과 교체**: 1.1~1.2절 요약문 및 4.2절 **표 3**의 `[실제 조사 후 기입]` 표시자 교체, 실자료용 비공개 분석 어댑터 검증 및 LF 실증 그림 삽입
- [ ] **전문가 검토·형성평가 결과 교체**: 1.1~1.2절 요약문 및 4.4절 **표 6**(`RV01`~`RV08`)의 `[실제 검토 후 기입]` 표시자 교체, 검토자 구성·판정 기준·수정 전후 증빙 첨부
- [ ] **프로토타입 구현·배포 증빙 첨부**: 학생용(`tu-student-ai-assistant-2`, `f8a216d`)·교수자용(`TU-Professor-Assistant`, `f23d853`) 저장소와 별도로 Codex 활용 투명성 기록, **Supabase가 실제 연동된 최신 저장소·커밋 및 DB 스키마·접근 권한(RLS)·서버 측 API 키 분리 검증 내역**, Vercel 최종 배포 URL 및 향후 대학 학사시스템 연계 구조안 첨부
- [ ] **학술지 투고·발표·확산 실적 반영**: 5.4절 기입 및 `ERND/붙임2_연구사업통합지원시스템_연구성과_항목기준_2026년.pdf` 기준(정식 게재 완료·사사표기) 확인
- [ ] **공식 기한 확인 및 지정 서식 이관**: 2027년 재단 공식 제출 공지(요강 기준 2027.04.30. vs 최종 공고일)와 주관기관 승인 마감일 확인 후 공식 양식(.hwp/.docx) 및 e-R&D/IRIS 입력 글자 수 기준에 맞춰 최종 편집
