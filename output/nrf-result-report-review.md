# 학술활동 결과보고서 검증 기록

검토일 2026-12-24 · 대상 [재단 제출용 핵심 초안](nrf-result-report-draft.md)

| 검토 항목 | 대조 결과와 수정 기준 |
| --- | --- |
| 연구기간과 기한 | 계획서의 연구기간은 2026-06-01~2027-05-31이다. 신청요강의 결과보고서 제출 기준은 연구기간 종료 1개월 전이다. 2027-04-30은 이 기준을 적용한 목표일, 04-23은 내부 점검일이다. 기관의 실제 접수 마감은 별도 확인 대상이다. [계획서 발췌](../.synthetic-data/plan-audit-20261030.txt) · [신청요강 26쪽](https://law.snu.ac.kr/bbs/download.php?bo_table=normal_board&no=0&page=8&wr_id=7127#page=26) |
| 사례와 연구 단계 | 팀 1 기록은 국내 4개·해외 4개 대학의 공개 자료 비교다. 공개 자료에 특정 기능 설명이 없으면 확인 범위를 명시한다. 요약문과 연구방법 본문에서 설계 절차 수, 실시 여부, 자료 기준일을 일치시킨다. [사례 분석 기록](../research/report-draft-100/team1/validation.json) |
| 설문과 분석 | 합성 CSV에서 역할별 가상 ID는 30개·200개, 문항은 각 12개다. 교수자 360행 중 42행, 학생 2,400행 중 264행에서 응답쌍이 불완전하다. 유효쌍은 각각 318행·2,136행이다. 역할×문항 24개 조합에 대해 유효쌍 수, 대응표본 t값, Borich 요구도를 독립 재계산하여 두 결과 CSV와 대조했다. 불일치 0건. 실제 응답자 수나 기능 우선순위를 이 수치로 채울 수 없다. [합성 입력 및 역할별 결과](../research/report-draft-100/team2/simulation/) |
| 요구도 해석 | 역할별 비경계 HH 수를 k로 삼고 Borich 상위 k와의 교집합을 1차 검토 후보로 기록한다. 절단값에서 허용오차 10⁻¹⁰ 내 동률은 모두 포함하고 k=0이면 후보가 없다. 문항별 유효쌍 수와 교수자·학생의 후보 여부를 따로 표시한다. [분석 원고](../research/report-draft-100/team2/chapters-3-4.md) |
| 검증 21항목 | 검증 JSON의 21개 항목이 모두 참이다. 여기에는 수치 재계산과 재현성 외에도 본문 분량, 빈 실자료 양식, 원본 보존 점검이 포함된다. [항목별 검증 기록](../research/report-draft-100/team2/validation.json) |
| 교육과정 집계 | 교육과정 JSON 배열을 다시 세면 단과대학 4개, 학과 24개, 모듈 234개, 모듈과 교과목의 연결 항목 907건이다. 907을 독립 로드맵 수로 표기하면 집계 단위가 달라진다. [교육과정 원자료](../research/data/tu-2026/curriculum.json) |
| 프로토타입 | 11월 9일 PQA06 기록에는 로컬 모의 점검 7개 군, 검토×선택 16조합, 외부 HTTP 요청·브라우저 오류 각 0건이 있다. 10월 29일 T07은 합성 입력에 대한 핸들러 응답을 가로챈 브라우저 요청에 재생한 별도 검증이다. 실참여자 관찰란과 전문가 평정란은 비어 있다. [PQA06](../research/team4/prototype-v0.6/qa-v06-results.json) · [T07](../research/data/t07-fixture-verification-20261029.json) · [관찰표](../research/team4/prototype-v0.6/review-observation-blank.csv) |
| 서지 대조 | Alfredo 등(2024)의 페이지는 학술지 최종 인용 안내에 따라 62–81을 유지한다. Karademir 등(2024)의 권·호·쪽은 40(6), 2681–2699다. 나은창(2026)은 KCI의 32(4), 2261–2288과 일치한다. [학술지 인용 안내](https://learning-analytics.info/index.php/JLA/article/view/8487) · [Wiley](https://onlinelibrary.wiley.com/doi/10.1111/jcal.12997) · [KCI](https://www.kci.go.kr/kciportal/landing/article.kci?arti_id=ART003371872) |

실제 설문·FGI 결과, 전문가 평정, 사용자 관찰, IRB 승인·면제와 최종 제출 행정정보는 각각 해당 원자료나 공식 문서를 확보한 뒤 갱신할 항목이다.