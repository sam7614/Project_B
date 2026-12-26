# 논문 1 전용 작업 지침 (Paper 1: 시스템·프로토타입·기술 검증)

## 1. 논문 위치 및 목표
- **작업 폴더:** `research/paper1-prototype/` (이 폴더 안에서만 초안·그림·빌드 스크립트·HWP/HWPX/PDF 산출물을 생성·수정하며, `research/paper2-advising-model/` 및 기존 `research/kace-paper/`는 참조만 하고 덮어쓰지 않음)
- **목표 학술지 및 분량:** 한국컴퓨터교육학회 《컴퓨터교육학회논문지》(KACE), **공식 심사용 양식 기준 정확히 8쪽**
- **공식 한글 양식(복사해서만 사용, 원본 수정 금지):**  
  `G:\다른 컴퓨터\원드라이브\OneDrive - kmou.ac.kr\[[연구]] 한번 해보자\[진행] 2026-01-18 디지털 소양 평가 척도 개발 연구\한국컴퓨터교육학회\KACE_논문투고 양식_심사용.hwp`
- **가제(국문):** 공식 모듈형 교육과정 카탈로그와 합성 학습자 데이터를 연계한 교수자용 이수정보 어드바이징 프로토타입 개발 및 오류 내성 검증
- **가제(영문):** Developing a Faculty-Facing Course-Progress Advising Prototype Linking Official Modular Curricula and Synthetic Learner Data with Fault-Tolerance Verification

## 2. 이 논문의 고유 범위 (논문 2와의 경계)
- **집중할 내용:**
  1. 실제 학사 API 연동·IRB 승인 이전 단계에서 공식 교육과정 카탈로그와 프라이버시 보존 합성 데이터를 결합해 어드바이징 도구의 데이터 계약·계산 정합성·오류 내성을 사전 검증하는 재현 가능한 아키텍처
  2. 동명대학교 2026 공식 모듈 가이드북(4단과대학·24학과·234모듈·907교과목 로드맵 항목, SHA-256 해시 고정) 정규화 및 요구학점 100% 일치 검증
  3. 고정 시드(`20261025`) 합성 학생 1,000명·이수 항목 3,789건 생성 및 매칭 파이프라인(Google Sheets `Students` 33열 / `StudentCourses` 13열 읽기 전용 어댑터, 향후 SIS API 교체 가능한 계약)
  4. 교수자용 웹 프로토타입(`TU-Professor-Assistant`, 커밋 `f23d853`) UI·상태 동기화(ID 참조 모달, 60초/수동 갱신, `Cache-Control: no-store`, 결정론적 이수율·GPA 계산)
  5. 자동 단위 테스트(9+6건), 실제 시트 왕복 수정·거부·복원 점검, 및 격리된 T07 5단계 오류·복구 검증(`200 -> 502 -> 502 -> 200 -> 200`, `POST 405`, PC 1440px/모바일 390px 0 JS 오류)
- **제외 및 경계 명시:**
  - 실제 참여자 평가 0명(사용성 점수·만족도·학습 성과 없음)
  - 영속 상담 저장(T04–T05), 생성형 AI 제안·교수자 판단 로그(T06), 서버 권한 통제(T08)는 미구현 범위로 명시하고, 인간–AI 협업 모형·설계 원리 심층 정립은 논문 2의 영역으로 분리
  - 기존 통합본(`research/kace-paper/`)의 문장을 그대로 복붙하지 않고 시스템·데이터·검증 중심으로 재구성

## 3. 참조할 작업실 근거 파일
- `research/03-results/tu-curriculum-matching.md`
- `research/03-results/google-sheet-integration.md`
- `research/03-results/t07-fixture-verification.md`
- `research/03-results/prototype.md`, `research/03-results/prototype-review.md`
- `research/06-references/references.md`
- 기존 KACE 공식 양식 빌드 참고: `research/kace-paper/build-kace-official-hwp.mjs`
