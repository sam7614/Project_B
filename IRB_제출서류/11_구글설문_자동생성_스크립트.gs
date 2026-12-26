/**
 * 프로젝트 B — 완전 익명 온라인 요구분석 설문 자동 생성 스크립트 (Google Apps Script)
 * 도구 버전: needs-1.1-irb-draft
 * 작성일: 2026-12-26
 *
 * [사용 방법]
 * 1. https://script.google.com 접속 → [새 프로젝트] 클릭
 * 2. 기존 Code.gs 내용을 모두 지우고, 이 파일 전체를 붙여넣기
 * 3. 아래 CONFIG 항목의 [입력 필요] 값만 실제 정보로 수정 (아직 미정이면 그대로 두고 미리보기 생성 가능)
 * 4. 상단 함수 선택에서 `createBothSurveys` 선택 후 [실행] 클릭 (권한 허용 1회)
 * 5. 하단 [실행 로그]에 출력되는 학생용 / 교수자·관리자용 편집 URL 및 응답자 URL 확인
 *
 * [중요]
 * - 본 스크립트는 Google Forms를 생성만 하며, 자동으로 배포(발송)하지 않습니다.
 * - 실제 링크 배포는 부산대학교 IRB 심의 면제 확인(또는 승인) 번호 수령 후에만 진행하세요.
 * - 생성 후 각 설문지 [설정] → [응답]에서 이메일 수집 안 함, 로그인 제한(1회 응답 제한) 해제를 한 번 더 확인하세요.
 */

const CONFIG = {
  // === 여기만 실제 정보로 수정하세요 ===
  TARGET_UNIVERSITY: '[입력 필요: 대상 대학명]',
  TARGET_SCOPE: '[입력 필요: 적용 단과대학/교육과정명]',
  REFERENCE_SEMESTER: '[입력 필요: 예) 2026학년도 2학기]',
  SURVEY_PERIOD: '[입력 필요: 예) 2027년 O월 O일 ~ O월 O일]',
  PI_EMAIL: '[입력 필요: 부산대 이메일]',
  IRB_NUMBER: '[입력 필요: 승인/면제 통지 후 기입]',
  REWARD_TEXT: '없음', // 예: '커피 기프티콘 3,000원 (제출 완료 화면의 별도 링크에서 연락처 수집, 설문 응답과 완전 분리)'
  REWARD_URL: '',      // 보상 있을 때만 별도 폼 URL 입력 (없으면 빈 문자열 '')

  // B02 단과대학 보기 (대상 대학 확정 시 실제 단과대학명으로 수정)
  STUDENT_COLLEGES: [
    '보건복지교육대학',
    '뷰티예술대학',
    '건축·디자인대학',
    'ICT융합대학',
    '기타',
    '응답하지 않음',
  ],
  FACULTY_COLLEGES: [
    '보건복지교육대학',
    '뷰티예술대학',
    '건축·디자인대학',
    'ICT융합대학',
    '복수·공통 조직',
    '기타',
    '응답하지 않음',
  ],
};

const SCALE_IMPORTANCE = [
  '1 전혀 필요하지 않다',
  '2 별로 필요하지 않다',
  '3 보통이다',
  '4 필요하다',
  '5 매우 필요하다',
  'DK 판단하기 어려움',
  'NE 경험 없음',
  'RF 응답하지 않음',
];

const SCALE_CURRENT = [
  '1 전혀 지원되지 않는다',
  '2 별로 지원되지 않는다',
  '3 보통이다',
  '4 지원된다',
  '5 충분히 지원된다',
  'DK 판단하기 어려움',
  'NE 경험 없음',
  'RF 응답하지 않음',
];

const ITEMS_STUDENT = [
  {
    id: 'R01',
    label: '모듈 이수 현황',
    iText: '내가 선택한 모듈의 이수 현황을 확인하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내가 선택한 모듈의 이수 현황을 확인할 수 있다.',
  },
  {
    id: 'R02',
    label: '남은 이수 항목',
    iText: '내가 선택한 모듈에서 아직 충족하지 못한 이수 항목을 확인하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내가 선택한 모듈의 미충족 이수 항목을 확인할 수 있다.',
  },
  {
    id: 'R03',
    label: '이수 기준의 출처',
    iText: '내 모듈 이수 판단에 사용한 공식 기준의 출처를 확인하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내 모듈 이수 판단에 사용한 공식 기준의 출처를 확인할 수 있다.',
  },
  {
    id: 'R04',
    label: '학업·진로 목표 기록',
    iText: '내 학업·진로 목표를 상담 기록에 남기는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내 학업·진로 목표를 상담 기록에 남길 수 있다.',
  },
  {
    id: 'R05',
    label: '설계 변경 사유',
    iText: '내 모듈 이수 계획 변경 사유를 기록하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내 모듈 이수 계획 변경 사유를 기록할 수 있다.',
  },
  {
    id: 'R06',
    label: '학생 성찰 기록',
    iText: '내 모듈 선택을 돌아본 내용을 기록하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내 모듈 선택을 돌아본 내용을 기록할 수 있다.',
  },
  {
    id: 'R07',
    label: '교수자 피드백 재조회',
    iText: '내가 받은 상담 피드백을 나중에 다시 조회하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내가 받은 상담 피드백을 나중에 다시 조회할 수 있다.',
  },
  {
    id: 'R08',
    label: '후속 과제 점검',
    iText: '상담에서 합의한 내 후속 과제의 이행 상태를 확인하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 상담에서 합의한 내 후속 과제의 이행 상태를 확인할 수 있다.',
  },
  {
    id: 'R09',
    label: '선택 제안의 근거',
    iText: '내게 제시된 학업 경로 제안의 근거를 확인하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내게 제시된 학업 경로 제안의 근거를 확인할 수 있다.',
  },
  {
    id: 'R10',
    label: '교수자 최종 검토 의견 확인',
    iText: '학업 경로 제안에 대한 교수자의 최종 검토 의견을 확인하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 학업 경로 제안에 대한 교수자의 최종 검토 의견을 확인할 수 있다.',
  },
  {
    id: 'R11',
    label: '자료 불러오기 오류 안내',
    iText: '내 이수 자료를 불러오는 데 문제가 생겼을 때 오류 안내를 받는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내 이수 자료를 불러올 때 생긴 문제에 대한 오류 안내를 받을 수 있다.',
  },
  {
    id: 'R12',
    label: '내 정보 접근자 범위 제한',
    iText: '내 학업 정보에 접근할 수 있는 사람의 범위를 제한하는 기능이 필요하다.',
    cText: '현재 학교의 지원 환경에서 내 학업 정보에 접근할 수 있는 사람의 범위가 제한된다.',
  },
];

const ITEMS_FACULTY = [
  {
    id: 'R01',
    label: '모듈 이수 현황',
    iText: '학생별 선택 모듈의 이수 현황을 확인하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생별 선택 모듈의 이수 현황을 확인할 수 있다.',
  },
  {
    id: 'R02',
    label: '남은 이수 항목',
    iText: '학생이 선택한 모듈에서 아직 충족하지 못한 이수 항목을 확인하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생이 선택한 모듈의 미충족 이수 항목을 확인할 수 있다.',
  },
  {
    id: 'R03',
    label: '이수 기준의 출처',
    iText: '학생의 모듈 이수 판단에 사용한 공식 기준의 출처를 확인하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생의 모듈 이수 판단에 사용한 공식 기준의 출처를 확인할 수 있다.',
  },
  {
    id: 'R04',
    label: '학업·진로 목표 기록',
    iText: '학생의 학업·진로 목표를 상담 기록에 남기는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생의 학업·진로 목표를 상담 기록에 남길 수 있다.',
  },
  {
    id: 'R05',
    label: '설계 변경 사유',
    iText: '학생의 모듈 이수 계획 변경 사유를 기록하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생의 모듈 이수 계획 변경 사유를 기록할 수 있다.',
  },
  {
    id: 'R06',
    label: '학생 성찰 기록',
    iText: '학생이 자신의 모듈 선택을 돌아본 내용을 기록하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생이 자신의 모듈 선택을 돌아본 내용을 기록할 수 있다.',
  },
  {
    id: 'R07',
    label: '교수자 피드백 재조회',
    iText: '학생에게 제공한 상담 피드백을 나중에 다시 조회하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생에게 제공한 상담 피드백을 나중에 다시 조회할 수 있다.',
  },
  {
    id: 'R08',
    label: '후속 과제 점검',
    iText: '상담에서 합의한 학생의 후속 과제 이행 상태를 확인하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 상담에서 합의한 학생의 후속 과제 이행 상태를 확인할 수 있다.',
  },
  {
    id: 'R09',
    label: '선택 제안의 근거',
    iText: '학생에게 제시된 학업 경로 제안의 근거를 확인하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생에게 제시된 학업 경로 제안의 근거를 확인할 수 있다.',
  },
  {
    id: 'R10',
    label: '교수자 최종 검토 의견 기록',
    iText: '학업 경로 제안에 대한 교수자의 최종 검토 의견을 기록하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학업 경로 제안에 대한 교수자의 최종 검토 의견을 기록할 수 있다.',
  },
  {
    id: 'R11',
    label: '자료 불러오기 오류 안내',
    iText: '학생 이수 자료를 불러오는 데 문제가 생겼을 때 오류 안내를 받는 기능이 필요하다.',
    cText: '현재 업무 환경에서 학생 이수 자료를 불러올 때 생긴 문제에 대한 오류 안내를 받을 수 있다.',
  },
  {
    id: 'R12',
    label: '허용 학생정보 조회 제한',
    iText: '담당 업무상 허용된 학생 정보만 조회하도록 접근 범위를 제한하는 기능이 필요하다.',
    cText: '현재 업무 환경에서 담당 업무상 허용된 학생 정보만 조회하도록 접근 범위가 제한된다.',
  },
];

/**
 * 학생용 + 교수자·관리자용 Google Form 2개를 한 번에 생성합니다.
 */
function createBothSurveys() {
  const studentInfo = createStudentSurvey();
  const facultyInfo = createFacultySurvey();

  Logger.log('====================================');
  Logger.log('[완료] Google 설문지 2개 생성됨 (needs-1.1-irb-draft)');
  Logger.log('------------------------------------');
  Logger.log('[학생용 편집 URL] ' + studentInfo.editUrl);
  Logger.log('[학생용 응답 URL] ' + studentInfo.publishedUrl);
  Logger.log('------------------------------------');
  Logger.log('[교수자·관리자용 편집 URL] ' + facultyInfo.editUrl);
  Logger.log('[교수자·관리자용 응답 URL] ' + facultyInfo.publishedUrl);
  Logger.log('====================================');
  Logger.log('※ 배포 전 [설정] → [응답]에서 이메일 수집 안 함, 1회 응답 제한(로그인) 해제를 꼭 확인하세요.');
}

/**
 * 학생용 Google Form 단독 생성
 */
function createStudentSurvey() {
  const title = '자기설계 모듈형 교육과정 학업 설계·상담 지원 요구분석 설문 (대학생용)';
  const form = FormApp.create(title);
  configureAnonymousForm(form, 'student');
  form.setDescription(buildStudentDescription());

  // 1. 참여 동의 (필수)
  const consentItem = form
    .addMultipleChoiceItem()
    .setTitle('[참여 동의] 위 설명을 충분히 읽고 이해하였으며, 자발적 참여·중단 권리 및 완전 익명 설문의 특성(제출 후 개별 응답 철회 제한)에 대해 이해했습니다. 본 설문에 참여하는 데 동의하십니까?')
    .setRequired(true);

  // 2. 섹션 1: 대상 확인
  const sectionElig = form
    .addPageBreakItem()
    .setTitle('1. 참여 대상 확인')
    .setHelpText('아직 모듈형 교육과정을 잘 모르거나 상담 경험이 없어도 대상에 해당하면 응답할 수 있습니다.');

  const eligItem = form
    .addMultipleChoiceItem()
    .setTitle(`[Q-ELIG-1] 현재 ${CONFIG.TARGET_UNIVERSITY}의 재학생이며, 만 19세 이상 성인입니까? (그리고 연구책임자 한상준의 현재 수업 수강생 또는 지도학생이 아닙니까?)`)
    .setRequired(true);

  // 3. 섹션 2: A. 기본 배경 (6문항)
  const sectionA = form
    .addPageBreakItem()
    .setTitle('A. 기본 배경 (6문항)')
    .setHelpText('모든 문항은 비강제 응답이며, 답하기 어려운 항목은 건너뛰거나 "응답하지 않음"을 선택할 수 있습니다.');

  form.addMultipleChoiceItem()
    .setTitle('S-B01. 현재 학년은 무엇입니까? (1개 선택)')
    .setChoiceValues(['1학년', '2학년', '3학년', '4학년 이상', '기타', '응답하지 않음'])
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('S-B02. 소속 단과대학은 어디입니까? (1개 선택)')
    .setChoiceValues(CONFIG.STUDENT_COLLEGES)
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('S-B03. 현재 모듈형 교육과정 참여 상태는 무엇입니까? (1개 선택)')
    .setChoiceValues([
      '참여·이수 중',
      '신청·선택 검토 중',
      '아직 참여하지 않음',
      '모듈제도를 모름',
      '응답하지 않음',
    ])
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('S-B04. 모듈형 교육과정 이수 기준을 어느 정도 알고 있습니까? (1개 선택)')
    .setChoiceValues([
      '1 전혀 모른다',
      '2 잘 모른다',
      '3 보통이다',
      '4 알고 있다',
      '5 잘 알고 있다',
      '판단하기 어려움',
    ])
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('S-B05. 이번 학기에 학업·모듈 선택 관련 상담을 얼마나 받았습니까? (1개 선택)')
    .setChoiceValues(['없음', '1회', '2–3회', '4회 이상', '기억나지 않음', '응답하지 않음'])
    .setRequired(false);

  form.addCheckboxItem()
    .setTitle('S-B06. 이번 학기 이수 현황 확인이나 학업 상담에 사용한 수단은 무엇입니까? (복수 선택 가능)')
    .setHelpText('※ "사용 수단 없음" 또는 "응답하지 않음"을 선택한 경우 다른 항목과 함께 선택하지 말아 주세요.')
    .setChoiceValues([
      '학사정보시스템',
      'LMS',
      '엑셀·구글시트',
      '이메일·메신저',
      '종이·개인 메모',
      '별도 상담 시스템',
      '사용 수단 없음 (단독 선택)',
      '응답하지 않음 (단독 선택)',
    ])
    .showOtherOption(true)
    .setRequired(false);

  // 4. 섹션 3: B. 기능 목록 제시 전 어려움
  form.addPageBreakItem()
    .setTitle('B. 먼저 떠올리는 어려움 (기능 목록 제시 전)')
    .setHelpText('다음 화면의 기능 목록을 보기 전에 먼저 떠올려 적어 주세요.');

  form.addParagraphTextItem()
    .setTitle('S-O01. 이번 학기에 자신의 학업 경로나 모듈 이수를 확인·선택하면서 가장 어려웠던 상황 1가지를 자유롭게 적어 주세요. (어떤 수단을 사용했고 무엇이 불편했나요?)')
    .setHelpText('※ 경험이 없으면 "경험 없음"이라고 적거나 건너뛸 수 있습니다. 본인·타인의 이름, 학번, 연락처는 적지 마세요.')
    .setRequired(false);

  // 5. 섹션 4-1: C. R01~R06
  form.addPageBreakItem()
    .setTitle('C. 기능별 필요수준(I)과 현재 지원수준(C) — 1/2 (R01–R06)')
    .setHelpText(buildScaleGuide('student'));

  addCorePairs(form, 'S', ITEMS_STUDENT.slice(0, 6));

  // 6. 섹션 4-2: C. R07~R12
  form.addPageBreakItem()
    .setTitle('C. 기능별 필요수준(I)과 현재 지원수준(C) — 2/2 (R07–R12)')
    .setHelpText('앞 화면과 동일한 기준입니다. 기능이 전혀 없음을 알면 C=1, 모르거나 경험 없으면 DK/NE를 선택해 주세요. (모듈 = 하나의 선택 모듈)');

  addCorePairs(form, 'S', ITEMS_STUDENT.slice(6, 12));

  // 7. 섹션 5: D. 우선 선택 및 추가 의견
  form.addPageBreakItem()
    .setTitle('D. 우선 개선 기능 선택 및 추가 의견');

  const p01 = form.addCheckboxItem()
    .setTitle('S-P01. 위 R01–R12 가운데 가장 먼저 개선되었으면 하는 기능을 최대 3개 선택해 주세요.')
    .setHelpText('순위를 매기지 않으며, 3개 미만 선택하거나 "판단하기 어려움"을 단독 선택할 수 있습니다.')
    .setChoiceValues(
      ITEMS_STUDENT.map((it) => `${it.id} ${it.label}`).concat(['판단하기 어려움 (단독 선택)'])
    )
    .setRequired(false);

  p01.setValidation(
    FormApp.createCheckboxValidation()
      .requireSelectAtMost(3)
      .setHelpText('최대 3개까지만 선택할 수 있습니다.')
      .build()
  );

  form.addParagraphTextItem()
    .setTitle('S-O02. 위 목록에 없지만 추가로 필요한 기능이 있다면 무엇이며, 어떤 상황에서 필요한지 간단히 적어 주세요.')
    .setHelpText('예: 대안 비교, 이수 계획 수정·거부, 저장/갱신 오류 안내 등. 식별정보는 적지 마세요.')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('S-O03. 학업 정보가 연결되거나 시스템이 학업 경로를 제안할 때, 내 선택권 또는 내 정보 보호와 관련하여 우려되는 점이나 꼭 지켜야 할 조건이 있다면 적어 주세요.')
    .setHelpText('※ 본인·타인의 이름, 학번, 연락처는 적지 마세요.')
    .setRequired(false);

  // 조건 분기 연결
  consentItem.setChoices([
    consentItem.createChoice('예, 동의하고 설문에 참여합니다.', sectionElig),
    consentItem.createChoice('아니오, 참여하지 않습니다.', FormApp.PageNavigationType.SUBMIT),
  ]);

  eligItem.setChoices([
    eligItem.createChoice('예', sectionA),
    eligItem.createChoice('아니오', FormApp.PageNavigationType.SUBMIT),
    eligItem.createChoice('응답하지 않음', FormApp.PageNavigationType.SUBMIT),
  ]);

  return { editUrl: form.getEditUrl(), publishedUrl: form.getPublishedUrl() };
}

/**
 * 교수자·교육과정 관리자용 Google Form 단독 생성
 */
function createFacultySurvey() {
  const title = '자기설계 모듈형 교육과정 학업 설계·상담 지원 요구분석 설문 (교수자·관리자용)';
  const form = FormApp.create(title);
  configureAnonymousForm(form, 'faculty');
  form.setDescription(buildFacultyDescription());

  // 1. 참여 동의 (필수)
  const consentItem = form
    .addMultipleChoiceItem()
    .setTitle('[참여 동의] 위 설명을 충분히 읽고 이해하였으며, 자발적 참여·중단 권리 및 완전 익명 설문의 특성(제출 후 개별 응답 철회 제한)에 대해 이해했습니다. 본 설문에 참여하는 데 동의하십니까?')
    .setRequired(true);

  // 2. 섹션 1: 대상 확인
  const sectionElig = form
    .addPageBreakItem()
    .setTitle('1. 참여 대상 확인')
    .setHelpText('아직 모듈형 교육과정을 잘 모르거나 이번 학기 상담 경험이 없어도 관련 업무를 담당하시면 계속 응답하실 수 있습니다.');

  const eligItem = form
    .addMultipleChoiceItem()
    .setTitle(`[Q-ELIG-1] 현재 ${CONFIG.TARGET_UNIVERSITY}에서 학생의 학업 상담 또는 교육과정·학사 관리 업무를 담당하고 있습니까?`)
    .setRequired(true);

  // 3. 섹션 2: A. 기본 배경 (6문항)
  const sectionA = form
    .addPageBreakItem()
    .setTitle('A. 기본 배경 (6문항)')
    .setHelpText('모든 문항은 비강제 응답이며, 분석 시 교수자와 관리자를 자동 합산하지 않고 별도 구분합니다.');

  form.addMultipleChoiceItem()
    .setTitle('F-B01. 현재 주된 역할은 무엇입니까? (1개 선택)')
    .setChoiceValues(['교수자', '교육과정·학사 관리자', '두 역할 병행', '기타 관련 역할', '응답하지 않음'])
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('F-B02. 현재 주로 담당하는 단과대학은 어디입니까? (1개 선택)')
    .setChoiceValues(CONFIG.FACULTY_COLLEGES)
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('F-B03. 학생 상담 또는 교육과정 관리 경력은 어느 범위입니까? (1개 선택)')
    .setChoiceValues(['1년 미만', '1–3년 미만', '3–5년 미만', '5년 이상', '해당 없음', '응답하지 않음'])
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('F-B04. 모듈형 교육과정 이수 기준을 어느 정도 알고 있습니까? (1개 선택)')
    .setChoiceValues([
      '1 전혀 모른다',
      '2 잘 모른다',
      '3 보통이다',
      '4 알고 있다',
      '5 잘 알고 있다',
      '판단하기 어려움',
    ])
    .setRequired(false);

  form.addMultipleChoiceItem()
    .setTitle('F-B05. 이번 학기에 학생의 학업·모듈 이수 상담을 얼마나 자주 담당했습니까? (1개 선택)')
    .setChoiceValues(['없음', '학기 중 1–2회', '월 1–2회', '주 1회 이상', '해당 없음', '응답하지 않음'])
    .setRequired(false);

  form.addCheckboxItem()
    .setTitle('F-B06. 이번 학기 상담·이수 관리에 실제 사용하는 수단은 무엇입니까? (복수 선택 가능)')
    .setHelpText('※ "사용 수단 없음" 또는 "응답하지 않음"을 선택한 경우 다른 항목과 함께 선택하지 말아 주세요.')
    .setChoiceValues([
      '학사정보시스템',
      'LMS',
      '엑셀·구글시트',
      '이메일·메신저',
      '종이·개인 메모',
      '별도 상담 시스템',
      '사용 수단 없음 (단독 선택)',
      '응답하지 않음 (단독 선택)',
    ])
    .showOtherOption(true)
    .setRequired(false);

  // 4. 섹션 3: B. 기능 목록 제시 전 어려움
  form.addPageBreakItem()
    .setTitle('B. 먼저 떠올리는 어려움 (기능 목록 제시 전)')
    .setHelpText('다음 화면의 기능 목록을 보기 전에 먼저 떠올려 적어 주세요.');

  form.addParagraphTextItem()
    .setTitle('F-O01. 이번 학기에 학생의 학업 경로나 모듈 이수를 상담·관리하면서 가장 어려웠던 실제 업무 상황 1가지를 자유롭게 적어 주세요. (어떤 수단을 사용했고 무엇이 불편했나요?)')
    .setHelpText('※ 경험이 없으면 "경험 없음"이라고 적거나 건너뛸 수 있습니다. 본인·동료·특정 학생의 이름, 학번, 연락처는 적지 마세요.')
    .setRequired(false);

  // 5. 섹션 4-1: C. R01~R06
  form.addPageBreakItem()
    .setTitle('C. 기능별 필요수준(I)과 현재 지원수준(C) — 1/2 (R01–R06)')
    .setHelpText(buildScaleGuide('faculty'));

  addCorePairs(form, 'F', ITEMS_FACULTY.slice(0, 6));

  // 6. 섹션 4-2: C. R07~R12
  form.addPageBreakItem()
    .setTitle('C. 기능별 필요수준(I)과 현재 지원수준(C) — 2/2 (R07–R12)')
    .setHelpText('앞 화면과 동일한 기준입니다. 기능이 전혀 없음을 알면 C=1, 모르거나 경험 없으면 DK/NE를 선택해 주세요. (모듈 = 하나의 선택 모듈)');

  addCorePairs(form, 'F', ITEMS_FACULTY.slice(6, 12));

  // 7. 섹션 5: D. 우선 선택 및 추가 의견
  form.addPageBreakItem()
    .setTitle('D. 우선 개선 기능 선택 및 추가 의견');

  const p01 = form.addCheckboxItem()
    .setTitle('F-P01. 위 R01–R12 가운데 가장 먼저 개선되었으면 하는 기능을 최대 3개 선택해 주세요.')
    .setHelpText('순위를 매기지 않으며, 3개 미만 선택하거나 "판단하기 어려움"을 단독 선택할 수 있습니다.')
    .setChoiceValues(
      ITEMS_FACULTY.map((it) => `${it.id} ${it.label}`).concat(['판단하기 어려움 (단독 선택)'])
    )
    .setRequired(false);

  p01.setValidation(
    FormApp.createCheckboxValidation()
      .requireSelectAtMost(3)
      .setHelpText('최대 3개까지만 선택할 수 있습니다.')
      .build()
  );

  form.addParagraphTextItem()
    .setTitle('F-O02. 위 목록에 없지만 추가로 필요한 기능이 있다면 무엇이며, 어떤 상황에서 필요한지 간단히 적어 주세요.')
    .setHelpText('예: 저장/갱신 오류 안내, 중복 인정·대체 규정 검토 보조, 대안 비교 등. 식별정보는 적지 마세요.')
    .setRequired(false);

  form.addParagraphTextItem()
    .setTitle('F-O03. 학업 정보가 연결되거나 시스템이 학업 경로를 제안할 때, 상담 담당자의 판단 책임 또는 학생 정보 보호와 관련하여 우려되는 점이나 꼭 지켜야 할 조건이 있다면 적어 주세요.')
    .setHelpText('※ 본인·동료·특정 학생의 이름, 학번, 연락처는 적지 마세요.')
    .setRequired(false);

  // 조건 분기 연결
  consentItem.setChoices([
    consentItem.createChoice('예, 동의하고 설문에 참여합니다.', sectionElig),
    consentItem.createChoice('아니오, 참여하지 않습니다.', FormApp.PageNavigationType.SUBMIT),
  ]);

  eligItem.setChoices([
    eligItem.createChoice('예', sectionA),
    eligItem.createChoice('아니오', FormApp.PageNavigationType.SUBMIT),
    eligItem.createChoice('응답하지 않음', FormApp.PageNavigationType.SUBMIT),
  ]);

  return { editUrl: form.getEditUrl(), publishedUrl: form.getPublishedUrl() };
}

function configureAnonymousForm(form, role) {
  form.setCollectEmail(false);
  form.setLimitOneResponsePerUser(false);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setProgressBar(true);

  const greeting =
    role === 'student'
      ? '소중한 의견을 보내 주셔서 감사합니다. 여러분의 응답은 완전 익명으로 저장되었으며, 자기설계 모듈형 교육과정 지원 도구 설계 연구에 활용됩니다.'
      : '소중한 의견을 보내 주셔서 감사합니다. 귀하의 응답은 완전 익명으로 저장되었으며, 자기설계 모듈형 교육과정 지원 도구 설계 연구에 활용됩니다.';

  let confirmMsg = greeting;
  if (CONFIG.REWARD_URL) {
    confirmMsg +=
      '\n\n답례품 수령을 원하시면 설문 응답과 완전히 분리된 아래 별도 링크로 이동하여 연락처를 입력해 주세요:\n' +
      CONFIG.REWARD_URL;
  }
  confirmMsg += '\n\n문의: 한상준 (부산대학교 산학협력단) / ' + CONFIG.PI_EMAIL;
  form.setConfirmationMessage(confirmMsg);
}

function addCorePairs(form, prefix, items) {
  items.forEach((item) => {
    form.addSectionHeaderItem().setTitle(`${prefix}-${item.id}. ${item.label}`);

    form.addMultipleChoiceItem()
      .setTitle(`[${prefix}-${item.id}-I 필요수준] ${item.iText}`)
      .setChoiceValues(SCALE_IMPORTANCE)
      .setRequired(false);

    form.addMultipleChoiceItem()
      .setTitle(`[${prefix}-${item.id}-C 현재 지원수준] ${item.cText}`)
      .setChoiceValues(SCALE_CURRENT)
      .setRequired(false);
  });
}

function buildScaleGuide(role) {
  const envLabel =
    role === 'student'
      ? `${CONFIG.REFERENCE_SEMESTER} 현재 학교의 지원 환경(학사시스템·문서·상담 절차 전체)`
      : `${CONFIG.REFERENCE_SEMESTER} 현재 업무 환경(학사시스템·문서·상담 절차 전체)`;

  return [
    '• 필요수준(I): 이 기능이 앞으로 얼마나 필요한가요? (1 전혀 필요하지 않다 ~ 5 매우 필요하다)',
    `• 현재 지원수준(C): ${envLabel}에서 해당 일이 얼마나 지원되나요? (1 전혀 지원되지 않는다 ~ 5 충분히 지원된다)`,
    '• 해당 기능이 현재 전혀 없음을 확실히 알면 C=1을 선택하세요. 존재 여부를 모르거나 경험이 없으면 1로 추측하지 말고 DK(판단하기 어려움) 또는 NE(경험 없음)를 선택하세요.',
    '• "학업 경로 제안"은 교수자·학사 담당자·현재 이용 중인 안내 수단의 제안을 모두 포함합니다. AI 추천 경험을 전제하지 않습니다.',
    '• "모듈"은 졸업요건 전체가 아니라 검토하는 하나의 선택 모듈을 뜻합니다.',
  ].join('\n');
}

function buildStudentDescription() {
  return [
    '안녕하세요. 본 연구는 2026년도 한국연구재단 인문사회학술연구교수(B유형) 선정과제로 수행 중인 「자기설계 모듈형 교육과정 지원을 위한 AI 기반 지능형 어드바이징 시스템 설계 및 프로토타입 개발」의 일환입니다.',
    '',
    '1. 연구의 목적: 학생이 모듈형 교육과정을 탐색·선택·조정하고 학업 상담을 받을 때 어떤 지원이 얼마나 필요한지, 현재 학교의 지원 환경이 이를 어느 정도 충족하는지 알아보기 위한 조사입니다. 성적·능력 평가나 신규 앱 만족도 조사가 아니며, AI 사용 경험이나 모듈 이수 경험이 없어도 참여할 수 있습니다.',
    `2. 참여 대상: ${CONFIG.TARGET_UNIVERSITY} (${CONFIG.TARGET_SCOPE}) 만 19세 이상 재학생 (연구책임자 한상준의 담당 수업 수강생·지도학생 제외)`,
    `3. 참여 절차 및 소요시간: 배경 6문항 + 지원 기능 12쌍(I/C) + 우선 선택 1문항 + 자유 의견 3문항 (약 7~10분 소요) / 모집 기간: ${CONFIG.SURVEY_PERIOD}`,
    '4. 자발적 참여 및 중단 권리: 참여 여부와 개별 문항 응답은 자율이며, 참여하지 않거나 중단해도 성적·학업 상담·장학 등에 어떤 불이익도 없습니다. 제출 전에는 언제든 창을 닫아 중단할 수 있습니다.',
    `5. 예상 위험 및 이익: 응답 중 경미한 피로나 불편을 느낄 수 있으며, 해당 문항을 건너뛰거나 중단할 수 있습니다. 직접적인 학업상 혜택은 보장되지 않습니다. 참여 보상: ${CONFIG.REWARD_TEXT}`,
    '6. 완전 익명 및 개인정보 보호: 이름, 학번, 전화번호, 이메일, 로그인 계정, IP 주소를 수집하지 않습니다. 자유 의견란에도 본인·타인의 식별정보를 적지 마세요. (완전 익명이므로 제출 후 개별 응답 철회는 어렵습니다.)',
    '7. 자료 보관 및 활용: 암호화된 비공개 저장소에 보관되며 외부 생성형 AI 서비스에 입력하지 않습니다. 집계 통계와 비식별 인용문으로만 연구보고서·학술지에 활용하고, 연구 종료일로부터 3년간 보관 후 영구 삭제합니다.',
    `8. 문의처: 연구책임자 한상준 (부산대학교 산학협력단) / ${CONFIG.PI_EMAIL}`,
    `   참여자 권리·연구윤리 문의: 부산대학교 생명윤리위원회(PNU IRB) / 051-510-3677 / https://irb.pusan.ac.kr`,
    `   IRB 승인/면제 확인 번호: ${CONFIG.IRB_NUMBER}`,
  ].join('\n');
}

function buildFacultyDescription() {
  return [
    '안녕하십니까. 본 연구는 2026년도 한국연구재단 인문사회학술연구교수(B유형) 선정과제로 수행 중인 「자기설계 모듈형 교육과정 지원을 위한 AI 기반 지능형 어드바이징 시스템 설계 및 프로토타입 개발」의 일환입니다.',
    '',
    '1. 연구의 목적: 학생의 학업 설계·모듈 이수 상담 또는 교육과정·학사 관리를 담당하시는 교수자·관리자께서 어떤 지원 기능을 얼마나 필요로 하는지, 현재 업무 환경이 이를 어느 정도 지원하는지 파악하기 위한 조사입니다. 개인 역량 평가나 신규 앱 만족도 조사가 아니며, AI 사용 경험이 없어도 참여하실 수 있습니다.',
    `2. 참여 대상: ${CONFIG.TARGET_UNIVERSITY} (${CONFIG.TARGET_SCOPE}) 학업 상담 또는 교육과정·학사 관리 담당 교수자 및 직원 (만 19세 이상)`,
    `3. 참여 절차 및 소요시간: 배경 6문항 + 지원 기능 12쌍(I/C) + 우선 선택 1문항 + 자유 의견 3문항 (약 7~10분 소요) / 모집 기간: ${CONFIG.SURVEY_PERIOD}`,
    '4. 자발적 참여 및 중단 권리: 참여 여부와 개별 문항 응답은 자율이며, 참여하지 않거나 중단해도 업무·교원 평가에 어떠한 불이익도 없습니다. 제출 전에는 언제든 창을 닫아 중단하실 수 있습니다.',
    `5. 예상 위험 및 이익: 응답 중 경미한 시간 부담이나 불편을 느낄 수 있으며, 해당 문항을 건너뛰거나 중단하실 수 있습니다. 직접적인 개인 이익은 보장되지 않습니다. 참여 보상: ${CONFIG.REWARD_TEXT}`,
    '6. 완전 익명 및 개인정보 보호: 성명, 교직원번호, 연락처, 이메일, 로그인 계정, IP 주소를 수집하지 않습니다. 자유 의견란에도 본인·동료·학생의 식별정보를 적지 말아 주세요. (소수 집단은 통합/생략하며, 완전 익명이므로 제출 후 개별 응답 철회는 어렵습니다.)',
    '7. 자료 보관 및 활용: 암호화된 비공개 저장소에 보관되며 외부 생성형 AI 서비스에 입력하지 않습니다. 집계 통계와 비식별 인용문으로만 연구보고서·학술지에 활용하고, 연구 종료일로부터 3년간 보관 후 영구 삭제합니다.',
    `8. 문의처: 연구책임자 한상준 (부산대학교 산학협력단) / ${CONFIG.PI_EMAIL}`,
    `   참여자 권리·연구윤리 문의: 부산대학교 생명윤리위원회(PNU IRB) / 051-510-3677 / https://irb.pusan.ac.kr`,
    `   IRB 승인/면제 확인 번호: ${CONFIG.IRB_NUMBER}`,
  ].join('\n');
}
