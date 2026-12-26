import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const baseDir = path.resolve(
  'C:/Users/AI-LG07/orca/workspaces/[프로젝트B_클론/교육학-논문/research/paper2-advising-model'
);
const tplExtract = path.resolve(
  'C:/Users/AI-LG07/AppData/Roaming/orca/agy-sessions/b69021ab21f3d9fe390831f5775d841e/brain/cbac19bc-938b-408d-bcf0-b0ac7e7dce7c/scratch/jfmse_user_tpl/extract'
);
const workDir = path.join(baseDir, '_jfmse_hwpx_build');
const mdPath = path.join(baseDir, 'manuscript-jfmse-blind.md');
const outHwpx = path.join(baseDir, 'manuscript-jfmse-blind.hwpx');
const fig1Png = path.join(baseDir, 'figures', 'fig1-hitl-advising-model-300dpi.png');

// 1. Copy extracted official JFMSE template directory
fs.rmSync(workDir, { recursive: true, force: true });
fs.cpSync(tplExtract, workDir, { recursive: true });

function escXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// 2. Patch header.xml minimally while preserving 100% of JFMSE template fonts/styles/margins
const headerPath = path.join(workDir, 'Contents', 'header.xml');
let headerXml = fs.readFileSync(headerPath, 'utf8');

// Add 1 clean booktabs header borderFill (top 0.3mm, bottom 0.12mm, no vertical borders, subtle tint)
const bfCountMatch = headerXml.match(/<hh:borderFills itemCnt="(\d+)">/);
const oldBfCnt = Number(bfCountMatch[1]);
const BF_TBL_HDR = oldBfCnt + 1; // borderFill IDs are 1-based!
const addedBf = `<hh:borderFill id="${BF_TBL_HDR}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/><hh:leftBorder type="NONE" width="0.12 mm" color="#000000"/><hh:rightBorder type="NONE" width="0.12 mm" color="#000000"/><hh:topBorder type="SOLID" width="0.3 mm" color="#000000"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/><hc:fillBrush><hc:winBrush faceColor="#F1F5F9" hatchColor="#999999" alpha="0"/></hc:fillBrush></hh:borderFill>`;
headerXml = headerXml
  .replace(`<hh:borderFills itemCnt="${oldBfCnt}">`, `<hh:borderFills itemCnt="${oldBfCnt + 1}">`)
  .replace('</hh:borderFills>', `${addedBf}</hh:borderFills>`);

// Add clean #000000 charPrs using exact JFMSE template font IDs (hangul=5 휴먼명조, latin=7 Times New Roman; hangul=4 휴먼고딕)
const cpCountMatch = headerXml.match(/<hh:charProperties itemCnt="(\d+)">/);
const oldCpCnt = Number(cpCountMatch[1]);
const CP_BODY_BOLD = oldCpCnt;        // 9.5pt 휴먼명조/TNR Bold
const CP_SUBSEC = oldCpCnt + 1;       // 11pt 휴먼고딕/TNR Bold
const CP_TBL_REG = oldCpCnt + 2;      // 7.8pt 휴먼명조/TNR Regular
const CP_TBL_BOLD = oldCpCnt + 3;     // 7.8pt 휴먼명조/TNR Bold
const CP_TBL_ITALIC = oldCpCnt + 4;   // 7.8pt 휴먼명조/TNR Italic
const CP_TBL4_REG = oldCpCnt + 5;     // 7.2pt 휴먼명조/TNR Regular (5-col traceability table)
const CP_TBL4_BOLD = oldCpCnt + 6;    // 7.2pt 휴먼명조/TNR Bold
const CP_TBL4_ITALIC = oldCpCnt + 7;  // 7.2pt 휴먼명조/TNR Italic
const CP_NOTE_REG = oldCpCnt + 8;     // 8.0pt 휴먼명조/TNR Regular
const CP_NOTE_ITALIC = oldCpCnt + 9;  // 8.0pt 휴먼명조/TNR Italic
const CP_REF_REG = oldCpCnt + 10;     // 8.5pt 휴먼명조/TNR Regular
const CP_REF_ITALIC = oldCpCnt + 11;  // 8.5pt 휴먼명조/TNR Italic
const CP_CAP_BOLD = oldCpCnt + 12;    // 9.0pt 휴먼고딕/TNR Bold
const CP_CAP_REG = oldCpCnt + 13;     // 9.0pt 휴먼명조/TNR Regular

function mkCharPr(id, height, { hFont = 5, lFont = 7, ratio = 95, spacing = -3, bold = false, italic = false } = {}) {
  return `<hh:charPr id="${id}" height="${height}" textColor="#000000" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="3"><hh:fontRef hangul="${hFont}" latin="${lFont}" hanja="11" japanese="10" other="8" symbol="7" user="8"/><hh:ratio hangul="${ratio}" latin="${ratio}" hanja="${ratio}" japanese="${ratio}" other="${ratio}" symbol="${ratio}" user="${ratio}"/><hh:spacing hangul="${spacing}" latin="${spacing}" hanja="${spacing}" japanese="${spacing}" other="${spacing}" symbol="${spacing}" user="${spacing}"/><hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>${italic ? '<hh:italic/>' : ''}${bold ? '<hh:bold/>' : ''}<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE" color="#C0C0C0" offsetX="10" offsetY="10"/></hh:charPr>`;
}

const addedCps =
  mkCharPr(CP_BODY_BOLD, 920, { hFont: 4, lFont: 7, ratio: 95, spacing: -3, bold: false }) +
  mkCharPr(CP_SUBSEC, 1080, { hFont: 4, lFont: 7, ratio: 95, spacing: -3, bold: false }) +
  mkCharPr(CP_TBL_REG, 750, { ratio: 95, spacing: -2 }) +
  mkCharPr(CP_TBL_BOLD, 750, { ratio: 95, spacing: -2, bold: true }) +
  mkCharPr(CP_TBL_ITALIC, 750, { ratio: 95, spacing: -2, italic: true }) +
  mkCharPr(CP_TBL4_REG, 690, { ratio: 94, spacing: -2 }) +
  mkCharPr(CP_TBL4_BOLD, 690, { ratio: 94, spacing: -2, bold: true }) +
  mkCharPr(CP_TBL4_ITALIC, 690, { ratio: 94, spacing: -2, italic: true }) +
  mkCharPr(CP_NOTE_REG, 750, { ratio: 95, spacing: -2 }) +
  mkCharPr(CP_NOTE_ITALIC, 750, { ratio: 95, spacing: -2, italic: true }) +
  mkCharPr(CP_REF_REG, 770, { ratio: 94, spacing: -3 }) +
  mkCharPr(CP_REF_ITALIC, 770, { ratio: 94, spacing: -3, italic: true }) +
  mkCharPr(CP_CAP_BOLD, 880, { hFont: 4, lFont: 7, ratio: 98, spacing: -2, bold: false }) +
  mkCharPr(CP_CAP_REG, 880, { hFont: 5, lFont: 7, ratio: 98, spacing: -2 });

headerXml = headerXml
  .replace(`<hh:charProperties itemCnt="${oldCpCnt}">`, `<hh:charProperties itemCnt="${oldCpCnt + 14}">`)
  .replace('</hh:charProperties>', `${addedCps}</hh:charProperties>`);

// Add clean helper paraPrs
const ppCountMatch = headerXml.match(/<hh:paraProperties itemCnt="(\d+)">/);
const oldPpCnt = Number(ppCountMatch[1]);
const PP_TBL_LEFT = oldPpCnt;
const PP_TBL_CENTER = oldPpCnt + 1;
const PP_TBL_CAP = oldPpCnt + 2;
const PP_FIG_CAP = oldPpCnt + 3;
const PP_NOTE = oldPpCnt + 4;
const PP_SUBSEC = oldPpCnt + 5;
const PP_LIST = oldPpCnt + 6;
const PP_REF_LEFT = oldPpCnt + 7;
const PP_SPAN_CENTER = oldPpCnt + 8;

function mkParaPr(id, { align, lineSpacing, indent = 0, left = 0, prev = 0, next = 0, keepWithNext = 0 }) {
  return `<hh:paraPr id="${id}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="${align}" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="1" keepWithNext="${keepWithNext}" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/><hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar"><hh:margin><hc:intent value="${indent}" unit="HWPUNIT"/><hc:left value="${left}" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="${prev}" unit="HWPUNIT"/><hc:next value="${next}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${lineSpacing}" unit="HWPUNIT"/></hp:case><hp:default><hh:margin><hc:intent value="${indent * 2}" unit="HWPUNIT"/><hc:left value="${left * 2}" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="${prev * 2}" unit="HWPUNIT"/><hc:next value="${next * 2}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${lineSpacing}" unit="HWPUNIT"/></hp:default></hp:switch><hh:border borderFillIDRef="2" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>`;
}

const addedPps =
  mkParaPr(PP_TBL_LEFT, { align: 'LEFT', lineSpacing: 110 }) +
  mkParaPr(PP_TBL_CENTER, { align: 'CENTER', lineSpacing: 110 }) +
  mkParaPr(PP_TBL_CAP, { align: 'LEFT', lineSpacing: 118, prev: 40, next: 30, keepWithNext: 1 }) +
  mkParaPr(PP_FIG_CAP, { align: 'CENTER', lineSpacing: 118, prev: 30, next: 80 }) +
  mkParaPr(PP_NOTE, { align: 'LEFT', lineSpacing: 115, prev: 25, next: 80 }) +
  mkParaPr(PP_SUBSEC, { align: 'LEFT', lineSpacing: 128, prev: 140, next: 45, keepWithNext: 1 }) +
  mkParaPr(PP_LIST, { align: 'JUSTIFY', lineSpacing: 145, indent: -800, left: 800, next: 20 }) +
  mkParaPr(PP_REF_LEFT, { align: 'LEFT', lineSpacing: 112, indent: -800, left: 800, next: 10 }) +
  mkParaPr(PP_SPAN_CENTER, { align: 'CENTER', lineSpacing: 102, prev: 25, next: 15 });

headerXml = headerXml
  .replace(`<hh:paraProperties itemCnt="${oldPpCnt}">`, `<hh:paraProperties itemCnt="${oldPpCnt + 9}">`)
  .replace('</hh:paraProperties>', `${addedPps}</hh:paraProperties>`);

// Ensure official section heading (pp=29) has keepWithNext="1" and crisp prev/next spacing
headerXml = headerXml
  .replace(/(<hh:paraPr id="29"[\s\S]*?keepWithNext=")0(")/, '$11$2')
  .replace(/(<hh:paraPr id="29"[\s\S]*?<hc:prev value=")\d+("[\s\S]*?<hc:next value=")\d+(")/, '$1240$2340$3');

fs.writeFileSync(headerPath, headerXml, 'utf8');

// 3. Replace BinData cleanly with only our 300+ DPI Figure 1 PNG
const binDir = path.join(workDir, 'BinData');
fs.rmSync(binDir, { recursive: true, force: true });
fs.mkdirSync(binDir, { recursive: true });
fs.copyFileSync(fig1Png, path.join(binDir, 'fig1.png'));

const hpfPath = path.join(workDir, 'Contents', 'content.hpf');
let hpfXml = fs.readFileSync(hpfPath, 'utf8');
hpfXml = hpfXml.replace(/<opf:item [^>]*href="BinData\/[^"]+"[^>]*\/>/g, '');
hpfXml = hpfXml.replace(
  '</opf:manifest>',
  `<opf:item id="fig1" href="BinData/fig1.png" media-type="image/png" isEmbeded="1"/></opf:manifest>`
);
fs.writeFileSync(hpfPath, hpfXml, 'utf8');

// 4. Parse manuscript-jfmse-blind.md
const md = fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');
const lines = md.split('\n');
let titleKo = '';
let titleEn = '';
let idx = 0;
while (idx < lines.length) {
  const line = lines[idx].trim();
  if (line.startsWith('# ') && !titleKo) titleKo = line.slice(2).trim();
  else if (line.startsWith('# ') && titleKo && !titleEn) {
    titleEn = line.slice(2).trim();
    idx++;
    break;
  }
  idx++;
}
const rest = lines.slice(idx).join('\n');
const sec1Pos = rest.indexOf('\n## Ⅰ. ');
const frontMatter = rest.slice(0, sec1Pos);
const mainMatter = rest.slice(sec1Pos + 1);

const absMatch = frontMatter.match(/## Abstract\n+([\s\S]*?)\n+\*\*Key words\s*:\*\*\s*(.+)/);
const abstractEn = absMatch ? absMatch[1].trim() : '';
const keywordsEn = absMatch ? absMatch[2].trim() : '';

// 5. Extract original P0 secPr & header from user JFMSE template
const tplSecXml = fs.readFileSync(path.join(tplExtract, 'Contents', 'section0.xml'), 'utf8');
const secPrXml = tplSecXml.match(/<hp:secPr[\s\S]*?<\/hp:secPr>/)[0];
let headerCtrlXml = tplSecXml.match(/<hp:header id="2"[\s\S]*?<\/hp:header>/)[0];
headerCtrlXml = headerCtrlXml
  .replace(/201\*/g, '202*')
  .replace(/http:\/\/dx\.doi\.org\/10\.13000/g, 'https://doi.org/10.13000')
  .replace(/<hp:linesegarray>[\s\S]*?<\/hp:linesegarray>/g, '');

// Build blind-review Page 1 front-matter box + bottom blind footnote box (matching template geometry!)
// Clean 2-line Korean title break per JFMSE rule ("제목은 인쇄 시 두 줄을 넘지 않도록")
const titleKoLine1 = '자기설계 모듈형 교육과정을 위한 인간–AI 협업';
const titleKoLine2 = '어드바이징 모형 및 설계 원리 개발';

let nextId = 600001;
const uid = () => String(nextId++);
const COL_1 = `<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="1701"/></hp:ctrl>`;
const COL_2 = `<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="2" sameSz="1" sameGap="1701"/></hp:ctrl>`;

function mkPara(paraPr, styleId, runsXml) {
  return `<hp:p id="${uid()}" paraPrIDRef="${paraPr}" styleIDRef="${styleId}" pageBreak="0" columnBreak="0" merged="0">${runsXml}</hp:p>`;
}

const frontBoxXml = `<hp:tbl id="1521779932" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="NONE" repeatHeader="1" rowCnt="1" colCnt="1" cellSpacing="0" borderFillIDRef="9" noAdjust="0"><hp:sz width="42220" widthRelTo="ABSOLUTE" height="26400" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="0" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PAGE" horzRelTo="PAGE" vertAlign="TOP" horzAlign="LEFT" vertOffset="66" horzOffset="275"/><hp:outMargin left="0" right="0" top="0" bottom="350"/><hp:inMargin left="0" right="0" top="0" bottom="0"/><hp:tr><hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="5"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">` +
  // Korean Title (15pt 휴먼명조 Bold, centered, 2 lines)
  mkPara(13, 5, `<hp:run charPrIDRef="7"><hp:t>${escXml(titleKoLine1)}<hp:lineBreak/>${escXml(titleKoLine2)}</hp:t></hp:run>`) +
  // English Title (13.5pt Times New Roman Bold, centered; author & affiliation omitted for blind review)
  mkPara(30, 9, `<hp:run charPrIDRef="6"><hp:t>${escXml(titleEn)}</hp:t></hp:run>`) +
  // Abstract Heading (11pt Times New Roman Bold, centered)
  mkPara(31, 13, `<hp:run charPrIDRef="36"><hp:t>Abstract</hp:t></hp:run>`) +
  // Abstract Body (9pt Times New Roman, justified)
  mkPara(28, 14, `<hp:run charPrIDRef="37"><hp:t>${escXml(abstractEn)}</hp:t></hp:run>`) +
  // Key words (9pt Times New Roman Bold) + reset page numbering to 1
  mkPara(26, 15, `<hp:run charPrIDRef="34"><hp:t>Key words : ${escXml(keywordsEn)}</hp:t><hp:ctrl><hp:newNum num="1" numType="PAGE"/></hp:ctrl></hp:run>`) +
  `</hp:subList><hp:cellAddr colAddr="0" rowAddr="0"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="42220" height="26400"/><hp:cellMargin left="141" right="141" top="100" bottom="100"/></hp:tc></hp:tr></hp:tbl>`;

// Bottom Page-1 Footnote Box (blind review: omits author phone/email/grant)
const footBoxXml = `<hp:tbl id="1306106592" zOrder="31" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="NONE" repeatHeader="1" rowCnt="1" colCnt="1" cellSpacing="0" borderFillIDRef="9" noAdjust="0"><hp:sz width="41806" widthRelTo="ABSOLUTE" height="1700" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="0" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PAPER" horzRelTo="PAPER" vertAlign="TOP" horzAlign="LEFT" vertOffset="65800" horzOffset="8850"/><hp:outMargin left="0" right="0" top="283" bottom="0"/><hp:inMargin left="140" right="140" top="120" bottom="120"/><hp:tr><hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="17"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">` +
  mkPara(33, 18, `<hp:run charPrIDRef="9"><hp:t>†Corresponding author: (Omitted for blind review)</hp:t></hp:run>`) +
  `</hp:subList><hp:cellAddr colAddr="0" rowAddr="0"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="41806" height="1700"/><hp:cellMargin left="141" right="141" top="100" bottom="100"/></hp:tc></hp:tr></hp:tbl>`;

const p0Xml = `<hp:p id="0" paraPrIDRef="29" styleIDRef="2" pageBreak="0" columnBreak="0" merged="0">` +
  `<hp:run charPrIDRef="45">${secPrXml}${COL_2}</hp:run>` +
  `<hp:run charPrIDRef="45"><hp:ctrl><hp:pageNum pos="BOTTOM_CENTER" formatType="DIGIT" sideChar="-"/></hp:ctrl><hp:ctrl><hp:newNum num="1" numType="PAGE"/></hp:ctrl><hp:ctrl>${headerCtrlXml}</hp:ctrl>${frontBoxXml}${footBoxXml}<hp:t/></hp:run>` +
  `</hp:p>`;

// 6. Helper builders
function inlineRuns(text, baseCp, boldCp, italicCp) {
  const runs = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) {
      runs.push(`<hp:run charPrIDRef="${baseCp}"><hp:t>${escXml(text.slice(last, m.index))}</hp:t></hp:run>`);
    }
    const tok = m[0];
    if (tok.startsWith('**')) {
      runs.push(`<hp:run charPrIDRef="${boldCp}"><hp:t>${escXml(tok.slice(2, -2))}</hp:t></hp:run>`);
    } else if (tok.startsWith('*')) {
      runs.push(`<hp:run charPrIDRef="${italicCp}"><hp:t>${escXml(tok.slice(1, -1))}</hp:t></hp:run>`);
    } else if (tok.startsWith('`')) {
      runs.push(`<hp:run charPrIDRef="${baseCp}"><hp:t>${escXml(tok.slice(1, -1))}</hp:t></hp:run>`);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) {
    runs.push(`<hp:run charPrIDRef="${baseCp}"><hp:t>${escXml(text.slice(last))}</hp:t></hp:run>`);
  }
  return runs.join('');
}

// Official JFMSE Booktabs Table (full 2-column width = 42200, top-left English caption, no vertical lines!)
function mkJfmseTable(captionText, headers, bodyRows, colRatios, compact = false, needCol1 = true) {
  const tblW = 42200;
  const rowCnt = 1 + bodyRows.length;
  const colCnt = headers.length;
  const sumR = colRatios.reduce((a, b) => a + b, 0);
  const colWidths = colRatios.map((r) => Math.floor((tblW * r) / sumR));
  colWidths[colCnt - 1] += tblW - colWidths.reduce((a, b) => a + b, 0);

  const capMatch = captionText.match(/^(<Table \d+>)([\s\S]*)$/);
  const capRuns = capMatch
    ? `<hp:run charPrIDRef="${CP_CAP_BOLD}"><hp:t>${escXml(capMatch[1])}</hp:t></hp:run><hp:run charPrIDRef="${CP_CAP_REG}"><hp:t>${escXml(capMatch[2])}</hp:t></hp:run>`
    : `<hp:run charPrIDRef="${CP_CAP_REG}"><hp:t>${escXml(captionText)}</hp:t></hp:run>`;

  const captionXml = `<hp:caption side="TOP" fullSz="0" width="8504" gap="380" lastWidth="${tblW}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${mkPara(PP_TBL_CAP, 4, capRuns)}</hp:subList></hp:caption>`;

  const regCp = compact ? CP_TBL4_REG : CP_TBL_REG;
  const boldCp = compact ? CP_TBL4_BOLD : CP_TBL_BOLD;
  const italicCp = compact ? CP_TBL4_ITALIC : CP_TBL_ITALIC;
  const padLR = compact ? 75 : 100;
  const padTB = compact ? 30 : 38;
  const rowH = compact ? 380 : 420;

  const mkRow = (cells, rowIdx, isHeader, isLast) => {
    const trCells = cells
      .map((txt, cIdx) => {
        const bf = isHeader ? BF_TBL_HDR : isLast ? 13 : 16;
        const isCentered = isHeader || (colCnt === 4 && cIdx === 3 && txt.length <= 12) || (colCnt === 5 && (cIdx === 1 || cIdx === 2) && txt.length <= 4) || (colCnt === 4 && cIdx === 0 && txt.length <= 6) || (compact && cIdx === 3);
        const cellPp = isCentered ? PP_TBL_CENTER : PP_TBL_LEFT;
        const baseCp = isHeader || cIdx === 0 ? boldCp : regCp;
        const pXml = mkPara(cellPp, 38, inlineRuns(txt, baseCp, boldCp, italicCp));
        return `<hp:tc name="" header="${isHeader ? 1 : 0}" hasMargin="1" protect="0" editable="0" dirty="0" borderFillIDRef="${bf}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${pXml}</hp:subList><hp:cellAddr colAddr="${cIdx}" rowAddr="${rowIdx}"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="${colWidths[cIdx]}" height="${rowH}"/><hp:cellMargin left="${padLR}" right="${padLR}" top="${padTB}" bottom="${padTB}"/></hp:tc>`;
      })
      .join('');
    return `<hp:tr>${trCells}</hp:tr>`;
  };

  const rowsXml = [
    mkRow(headers, 0, true, false),
    ...bodyRows.map((r, i) => mkRow(r, i + 1, false, i === bodyRows.length - 1)),
  ].join('');

  const tblXml = `<hp:tbl id="${uid()}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="1" rowCnt="${rowCnt}" colCnt="${colCnt}" cellSpacing="0" borderFillIDRef="4" noAdjust="0"><hp:sz width="${tblW}" widthRelTo="ABSOLUTE" height="${rowCnt * rowH}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="80" bottom="40"/>${captionXml}<hp:inMargin left="${padLR}" right="${padLR}" top="${padTB}" bottom="${padTB}"/>${rowsXml}</hp:tbl>`;

  return mkPara(PP_SPAN_CENTER, 1, `<hp:run charPrIDRef="11">${needCol1 ? COL_1 : ''}${tblXml}</hp:run>`);
}

// Official JFMSE Figure (full 2-column width = 41400, centered bottom English caption!)
function mkJfmseFigure(binId, pxW, pxH, captionText, targetW = 41400) {
  const targetH = Math.round((targetW * pxH) / pxW);
  const orgW = pxW * 75;
  const orgH = pxH * 75;
  const capMatch = captionText.match(/^(\[Fig\. \d+\])([\s\S]*)$/);
  const capRuns = capMatch
    ? `<hp:run charPrIDRef="${CP_CAP_BOLD}"><hp:t>${escXml(capMatch[1])}</hp:t></hp:run><hp:run charPrIDRef="${CP_CAP_REG}"><hp:t>${escXml(capMatch[2])}</hp:t></hp:run>`
    : `<hp:run charPrIDRef="${CP_CAP_REG}"><hp:t>${escXml(captionText)}</hp:t></hp:run>`;

  const captionXml = `<hp:caption side="BOTTOM" fullSz="0" width="8504" gap="360" lastWidth="${targetW}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${mkPara(PP_FIG_CAP, 4, capRuns)}</hp:subList></hp:caption>`;

  const picXml = `<hp:pic id="${uid()}" zOrder="0" numberingType="PICTURE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" href="" groupLevel="0" instid="${uid()}" reverse="0"><hp:offset x="0" y="0"/><hp:orgSz width="${orgW}" height="${orgH}"/><hp:curSz width="${targetW}" height="${targetH}"/><hp:flip horizontal="0" vertical="0"/><hp:rotationInfo angle="0" centerX="${Math.floor(targetW / 2)}" centerY="${Math.floor(targetH / 2)}" rotateimage="1"/><hp:renderingInfo><hc:transMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:scaMatrix e1="${(targetW / orgW).toFixed(6)}" e2="0" e3="0" e4="0" e5="${(targetH / orgH).toFixed(6)}" e6="0"/><hc:rotMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/></hp:renderingInfo><hc:img binaryItemIDRef="${binId}" bright="0" contrast="0" effect="REAL_PIC" alpha="0"/><hp:imgRect><hc:pt0 x="0" y="0"/><hc:pt1 x="${orgW}" y="0"/><hc:pt2 x="${orgW}" y="${orgH}"/><hc:pt3 x="0" y="${orgH}"/></hp:imgRect><hp:imgClip left="0" right="${orgW}" top="0" bottom="${orgH}"/><hp:inMargin left="0" right="0" top="0" bottom="0"/><hp:imgDim dimwidth="${orgW}" dimheight="${orgH}"/><hp:effects/><hp:sz width="${targetW}" widthRelTo="ABSOLUTE" height="${targetH}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="140" bottom="140"/>${captionXml}</hp:pic>`;

  return mkPara(PP_SPAN_CENTER, 1, `<hp:run charPrIDRef="11">${COL_1}${picXml}</hp:run>`);
}

// 7. Assemble body paragraphs
const bodyParas = [p0Xml];
const blocks = mainMatter.split(/\n{2,}/);
let inTwoCol = true;
let inRefs = false;
let pendingTableCap = null;
let tableIndex = 0;

function emitTwoCol(pp, st, runsXml) {
  if (!inTwoCol) {
    inTwoCol = true;
    return mkPara(pp, st, `<hp:run charPrIDRef="11">${COL_2}</hp:run>${runsXml}`);
  }
  return mkPara(pp, st, runsXml);
}

for (let i = 0; i < blocks.length; i++) {
  const raw = blocks[i].trim();
  if (!raw || raw === '---') continue;

  // Major Section Heading (## Ⅰ. ..., ## References)
  if (raw.startsWith('## ')) {
    const title = raw.slice(3).trim();
    if (title === 'References') inRefs = true;
    bodyParas.push(emitTwoCol(29, 2, `<hp:run charPrIDRef="15"><hp:t>${escXml(title)}</hp:t></hp:run>`));
    continue;
  }

  // Subsection Heading (### 1. ...)
  if (raw.startsWith('### ')) {
    const sub = raw.slice(4).trim();
    bodyParas.push(emitTwoCol(PP_SUBSEC, 3, `<hp:run charPrIDRef="${CP_SUBSEC}"><hp:t>${escXml(sub)}</hp:t></hp:run>`));
    continue;
  }

  // Table caption line ONLY (<Table N> English Title... — NOT Korean body paragraphs starting with <Table N>에서!)
  if (/^<Table \d+>\s+[A-Z]/.test(raw)) {
    pendingTableCap = raw;
    continue;
  }

  // Markdown Table
  if (raw.startsWith('|')) {
    tableIndex++;
    const tblLines = raw.split('\n').map((l) => l.trim()).filter((l) => l.startsWith('|'));
    const parseRow = (line) => line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
    const headers = parseRow(tblLines[0]);
    const dataRows = tblLines.slice(2).map(parseRow);
    let ratios;
    let compact = false;
    if (tableIndex === 1) ratios = [18, 28, 25, 29];
    else if (tableIndex === 2) ratios = [8, 23, 58, 11];
    else if (tableIndex === 3) ratios = [26, 9, 10, 43, 12];
    else { ratios = [11, 26, 29, 10, 24]; compact = true; }
    const needCol1 = inTwoCol;
    inTwoCol = false;
    bodyParas.push(mkJfmseTable(pendingTableCap || `<Table ${tableIndex}>`, headers, dataRows, ratios, compact, needCol1));
    pendingTableCap = null;
    continue;
  }

  // Table Note (*Note.* ...) -> keep in 1-col directly under the full-width table!
  if (raw.startsWith('*Note.*')) {
    bodyParas.push(mkPara(PP_NOTE, 1, inlineRuns(raw, CP_NOTE_REG, CP_NOTE_REG, CP_NOTE_ITALIC)));
    continue;
  }

  // Figure block (![Figure 1](...)\n[Fig. 1] ...)
  if (raw.startsWith('![Figure 1]')) {
    const capLine = raw.split('\n').slice(1).join(' ').trim();
    inTwoCol = false;
    bodyParas.push(mkJfmseFigure('fig1', 2460, 1290, capLine, 33800));
    continue;
  }

  // Reference entry
  if (inRefs) {
    const refText = raw.replace(/\n/g, ' ');
    bodyParas.push(emitTwoCol(PP_REF_LEFT, 8, inlineRuns(refText, CP_REF_REG, CP_REF_REG, CP_REF_ITALIC)));
    continue;
  }

  // Numbered list items (1) ..., 2) ..., 3) ...)
  if (/^\d+\)\s/.test(raw)) {
    const paraTxt = raw.replace(/\n/g, ' ');
    bodyParas.push(emitTwoCol(PP_LIST, 1, inlineRuns(paraTxt, 11, CP_BODY_BOLD, 53)));
    continue;
  }

  // Standard body paragraph (pp=45, st=1, cp=11: 9.5pt 휴먼명조/TNR, 160% line spacing, 996 indent!)
  const paraTxt = raw.replace(/\n/g, ' ');
  bodyParas.push(emitTwoCol(45, 1, inlineRuns(paraTxt, 11, CP_BODY_BOLD, 53)));
}

const section0Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><hs:sec xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/opf/" xmlns:ooxmlchart="http://www.hancom.co.kr/hwpml/2016/ooxmlchart" xmlns:hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar" xmlns:epub="http://www.idpf.org/ops" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0">${bodyParas.join('')}</hs:sec>`;

fs.writeFileSync(path.join(workDir, 'Contents', 'section0.xml'), section0Xml, 'utf8');
fs.writeFileSync(
  path.join(workDir, 'Preview', 'PrvText.txt'),
  `${titleKo}\r\n${titleEn}\r\n\r\n${abstractEn}`,
  'utf16le'
);

// 8. Zip cleanly into HWPX (mimetype uncompressed first)
if (fs.existsSync(outHwpx)) fs.unlinkSync(outHwpx);
const psZip = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$src = '${workDir}'
$dst = '${outHwpx}'
$fs = [System.IO.File]::Create($dst)
$zip = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create)
$mimeEntry = $zip.CreateEntry('mimetype', [System.IO.Compression.CompressionLevel]::NoCompression)
$ms = $mimeEntry.Open()
$mb = [System.IO.File]::ReadAllBytes((Join-Path $src 'mimetype'))
$ms.Write($mb, 0, $mb.Length); $ms.Close()
Get-ChildItem -LiteralPath $src -Recurse -File | Where-Object { $_.FullName -ne (Join-Path $src 'mimetype') } | ForEach-Object {
  $rel = $_.FullName.Substring($src.Length + 1).Replace('\\', '/')
  $entry = $zip.CreateEntry($rel, [System.IO.Compression.CompressionLevel]::Optimal)
  $es = $entry.Open()
  $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
  $es.Write($bytes, 0, $bytes.Length); $es.Close()
}
$zip.Dispose(); $fs.Close()
`;
execFileSync('powershell.exe', ['-NoProfile', '-Command', psZip]);
fs.rmSync(workDir, { recursive: true, force: true });

console.log(`Built JFMSE Official-Template Blind HWPX: ${outHwpx} (${fs.statSync(outHwpx).size} bytes)`);
