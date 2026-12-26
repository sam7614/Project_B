import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const baseDir = path.resolve(
  'C:/Users/AI-LG07/orca/workspaces/[프로젝트B_클론/교육학-논문/research/kace-paper'
);
const normalHwtx =
  'C:/Program Files (x86)/Hnc/Office 2022/HOffice120/Bin/Shared/HwpTemplate/Doc/ko-KR/Normal.hwtx';
const mdPath = path.join(baseDir, 'manuscript-kace-8p.md');
const outHwpx = path.join(baseDir, 'manuscript-kace-8p.hwpx');
const workDir = path.join(baseDir, '_hwpx_build');

// 1. Clean & extract Normal.hwtx via PowerShell .NET ZipFile
fs.rmSync(workDir, { recursive: true, force: true });
fs.mkdirSync(workDir, { recursive: true });
execFileSync('powershell.exe', [
  '-NoProfile',
  '-Command',
  `Add-Type -AssemblyName System.IO.Compression.FileSystem; [System.IO.Compression.ZipFile]::ExtractToDirectory('${normalHwtx}', '${workDir}')`,
]);

function escXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// 2. Patch Contents/header.xml
const headerPath = path.join(workDir, 'Contents', 'header.xml');
let headerXml = fs.readFileSync(headerPath, 'utf8');

// Add font id="2" (Times New Roman for LATIN/SYMBOL/OTHER, 함초롬바탕 for CJK) to every fontface
headerXml = headerXml.replace(
  /<hh:fontface lang="([^"]+)" fontCnt="2">([\s\S]*?)<\/hh:fontface>/g,
  (_, lang, inner) => {
    const face =
      lang === 'LATIN' || lang === 'SYMBOL' || lang === 'OTHER' || lang === 'USER'
        ? 'Times New Roman'
        : '함초롬바탕';
    const extraFont = `<hh:font id="2" face="${face}" type="TTF" isEmbedded="0"><hh:typeInfo familyType="FCAT_MYUNGJO" weight="5" proportion="4" contrast="0" strokeVariation="1" armStyle="1" letterform="1" midline="1" xHeight="1"/></hh:font>`;
    return `<hh:fontface lang="${lang}" fontCnt="3">${inner}${extraFont}</hh:fontface>`;
  }
);

// Helper to build borderFill
function mkBorderFill(id, { top = 'NONE', topW = '0.12 mm', topC = '#000000', bottom = 'NONE', bottomW = '0.12 mm', bottomC = '#000000', left = 'NONE', leftW = '0.12 mm', leftC = '#000000', right = 'NONE', rightW = '0.12 mm', rightC = '#000000', fill = 'none' }) {
  const fillXml =
    fill === 'none'
      ? `<hc:fillBrush><hc:winBrush faceColor="none" hatchColor="#999999" alpha="0"/></hc:fillBrush>`
      : `<hc:fillBrush><hc:winBrush faceColor="${fill}" hatchColor="#999999" alpha="0"/></hc:fillBrush>`;
  return `<hh:borderFill id="${id}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/><hh:leftBorder type="${left}" width="${leftW}" color="${leftC}"/><hh:rightBorder type="${right}" width="${rightW}" color="${rightC}"/><hh:topBorder type="${top}" width="${topW}" color="${topC}"/><hh:bottomBorder type="${bottom}" width="${bottomW}" color="${bottomC}"/><hh:diagonal type="NONE" width="0.1 mm" color="#000000"/>${fillXml}</hh:borderFill>`;
}

const extraBorderFills = [
  // 3: Abstract box (top/bottom ruled + light slate fill)
  mkBorderFill(3, { top: 'SOLID', topW: '0.4 mm', topC: '#334155', bottom: 'SOLID', bottomW: '0.4 mm', bottomC: '#334155', fill: '#F8FAFC' }),
  // 4: Table header cell (booktabs top thick + bottom mid + header shade)
  mkBorderFill(4, { top: 'SOLID', topW: '0.4 mm', topC: '#0F172A', bottom: 'SOLID', bottomW: '0.25 mm', bottomC: '#334155', fill: '#F1F5F9' }),
  // 5: Table body cell
  mkBorderFill(5, { bottom: 'SOLID', bottomW: '0.12 mm', bottomC: '#CBD5E1', fill: '#FFFFFF' }),
  // 6: Table last row cell
  mkBorderFill(6, { bottom: 'SOLID', bottomW: '0.4 mm', bottomC: '#0F172A', fill: '#FFFFFF' }),
  // 7: Disclosure / Author Bio box
  mkBorderFill(7, { left: 'SOLID', leftW: '0.7 mm', leftC: '#475569', top: 'SOLID', topW: '0.12 mm', topC: '#CBD5E1', right: 'SOLID', rightW: '0.12 mm', rightC: '#CBD5E1', bottom: 'SOLID', bottomW: '0.12 mm', bottomC: '#CBD5E1', fill: '#F8FAFC' }),
  // 8: Table container transparent
  mkBorderFill(8, { fill: 'none' }),
  // 9: Title bottom divider
  mkBorderFill(9, { bottom: 'SOLID', bottomW: '0.4 mm', bottomC: '#1E293B', fill: 'none' }),
  // 10: Section heading thin underline
  mkBorderFill(10, { bottom: 'SOLID', bottomW: '0.12 mm', bottomC: '#CBD5E1', fill: 'none' }),
].join('');

headerXml = headerXml.replace(
  /<hh:borderFills itemCnt="2">([\s\S]*?)<\/hh:borderFills>/,
  `<hh:borderFills itemCnt="10">$1${extraBorderFills}</hh:borderFills>`
);

// Helper to build charPr
function mkCharPr(id, { height = 920, color = '#111827', hangul = 1, latin = 2, bold = false, italic = false, spacing = 0, ratio = 100 }) {
  const bXml = bold ? '<hh:bold/>' : '';
  const iXml = italic ? '<hh:italic/>' : '';
  return `<hh:charPr id="${id}" height="${height}" textColor="${color}" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="2"><hh:fontRef hangul="${hangul}" latin="${latin}" hanja="${hangul}" japanese="${hangul}" other="${latin}" symbol="${latin}" user="${latin}"/><hh:ratio hangul="${ratio}" latin="${ratio}" hanja="${ratio}" japanese="${ratio}" other="${ratio}" symbol="${ratio}" user="${ratio}"/><hh:spacing hangul="${spacing}" latin="${spacing}" hanja="${spacing}" japanese="${spacing}" other="${spacing}" symbol="${spacing}" user="${spacing}"/><hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>${iXml}${bXml}<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE" color="#C0C0C0" offsetX="10" offsetY="10"/></hh:charPr>`;
}

const extraCharPrs = [
  mkCharPr(7, { height: 1450, color: '#0F172A', hangul: 0, latin: 0, bold: true, spacing: -2 }), // Title KO
  mkCharPr(8, { height: 1100, color: '#1E293B', hangul: 2, latin: 2, bold: true }), // Title EN
  mkCharPr(9, { height: 850, color: '#475569', hangul: 0, latin: 2 }), // Blind author line
  mkCharPr(10, { height: 900, color: '#0F172A', hangul: 0, latin: 2, bold: true }), // Abstract title
  mkCharPr(11, { height: 840, color: '#111827', hangul: 1, latin: 2, spacing: -2 }), // Abstract KO body
  mkCharPr(12, { height: 850, color: '#111827', hangul: 2, latin: 2 }), // Abstract EN body
  mkCharPr(13, { height: 830, color: '#0F172A', hangul: 0, latin: 2, bold: true }), // Keywords label
  mkCharPr(14, { height: 1050, color: '#0F172A', hangul: 0, latin: 2, bold: true }), // Sec heading (1. 서론)
  mkCharPr(15, { height: 950, color: '#1E293B', hangul: 0, latin: 2, bold: true }), // Sub heading (2.1 ...)
  mkCharPr(16, { height: 950, color: '#111827', hangul: 1, latin: 2, spacing: -2, ratio: 98 }), // Body regular (9.5pt KACE standard)
  mkCharPr(17, { height: 950, color: '#111827', hangul: 1, latin: 2, bold: true, spacing: -2, ratio: 98 }), // Body bold
  mkCharPr(18, { height: 950, color: '#111827', hangul: 1, latin: 2, italic: true, spacing: -2, ratio: 98 }), // Body italic
  mkCharPr(19, { height: 880, color: '#0F172A', hangul: 2, latin: 2, bold: true }), // Table/Figure caption
  mkCharPr(20, { height: 800, color: '#0F172A', hangul: 2, latin: 2, bold: true }), // Table header
  mkCharPr(21, { height: 800, color: '#1E293B', hangul: 2, latin: 2 }), // Table body
  mkCharPr(22, { height: 800, color: '#0F172A', hangul: 2, latin: 2, bold: true }), // Table body bold
  mkCharPr(23, { height: 830, color: '#111827', hangul: 1, latin: 2 }), // Reference regular
  mkCharPr(24, { height: 830, color: '#111827', hangul: 1, latin: 2, italic: true }), // Reference italic
  mkCharPr(25, { height: 820, color: '#334155', hangul: 1, latin: 2, spacing: -2 }), // Disclosure / Bio / Footnote
  mkCharPr(26, { height: 820, color: '#0F172A', hangul: 0, latin: 2, bold: true, spacing: -2 }), // Disclosure / Bio Bold
  mkCharPr(27, { height: 750, color: '#64748B', hangul: 0, latin: 2 }), // Running header
  mkCharPr(28, { height: 750, color: '#64748B', hangul: 2, latin: 2, italic: true }), // Running header EN italic
].join('');

headerXml = headerXml.replace(
  /<hh:charProperties itemCnt="7">([\s\S]*?)<\/hh:charProperties>/,
  `<hh:charProperties itemCnt="29">$1${extraCharPrs}</hh:charProperties>`
);

// Helper to build paraPr (note: HwpUnitChar uses 100/pt; legacy default uses 200/pt!)
function mkParaPr(id, { align = 'JUSTIFY', lineSpacing = 150, indentPt = 0, leftPt = 0, rightPt = 0, prevPt = 0, nextPt = 0, keepWithNext = 0, keepLines = 0, borderFill = 2, borderOffset = 0, connect = 0 }) {
  const c = (pt) => Math.round(pt * 100);
  const d = (pt) => Math.round(pt * 200);
  return `<hh:paraPr id="${id}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="0" suppressLineNumbers="0" checked="0"><hh:align horizontal="${align}" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="1" keepWithNext="${keepWithNext}" keepLines="${keepLines}" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/><hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar"><hh:margin><hc:intent value="${c(indentPt)}" unit="HWPUNIT"/><hc:left value="${c(leftPt)}" unit="HWPUNIT"/><hc:right value="${c(rightPt)}" unit="HWPUNIT"/><hc:prev value="${c(prevPt)}" unit="HWPUNIT"/><hc:next value="${c(nextPt)}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${lineSpacing}" unit="HWPUNIT"/></hp:case><hp:default><hh:margin><hc:intent value="${d(indentPt)}" unit="HWPUNIT"/><hc:left value="${d(leftPt)}" unit="HWPUNIT"/><hc:right value="${d(rightPt)}" unit="HWPUNIT"/><hc:prev value="${d(prevPt)}" unit="HWPUNIT"/><hc:next value="${d(nextPt)}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${lineSpacing}" unit="HWPUNIT"/></hp:default></hp:switch><hh:border borderFillIDRef="${borderFill}" offsetLeft="${borderOffset}" offsetRight="${borderOffset}" offsetTop="${borderOffset}" offsetBottom="${borderOffset}" connect="${connect}" ignoreMargin="0"/></hh:paraPr>`;
}

const extraParaPrs = [
  mkParaPr(20, { align: 'CENTER', lineSpacing: 132, prevPt: 0, nextPt: 4 }), // Title KO
  mkParaPr(21, { align: 'CENTER', lineSpacing: 128, prevPt: 0, nextPt: 6 }), // Title EN
  mkParaPr(22, { align: 'CENTER', lineSpacing: 130, prevPt: 0, nextPt: 8, borderFill: 9, borderOffset: 150 }), // Blind author w/ bottom rule
  mkParaPr(23, { align: 'CENTER', lineSpacing: 130, prevPt: 2, nextPt: 2 }), // Abstract heading
  mkParaPr(24, { align: 'JUSTIFY', lineSpacing: 140, prevPt: 0, nextPt: 2.5 }), // Abstract KO/EN text
  mkParaPr(25, { align: 'LEFT', lineSpacing: 135, prevPt: 0, nextPt: 4 }), // Keywords
  mkParaPr(26, { align: 'LEFT', lineSpacing: 135, prevPt: 9, nextPt: 3.5, keepWithNext: 1, borderFill: 10, borderOffset: 80 }), // Sec heading
  mkParaPr(27, { align: 'LEFT', lineSpacing: 135, prevPt: 6.5, nextPt: 2.5, keepWithNext: 1 }), // Sub heading
  mkParaPr(28, { align: 'JUSTIFY', lineSpacing: 158, indentPt: 9.5, prevPt: 0, nextPt: 3.5 }), // Body paragraph (158% KACE standard)
  mkParaPr(29, { align: 'JUSTIFY', lineSpacing: 154, indentPt: -9.5, leftPt: 11.5, prevPt: 0, nextPt: 2.8 }), // List item
  mkParaPr(30, { align: 'CENTER', lineSpacing: 130, prevPt: 5, nextPt: 2.5, keepWithNext: 1 }), // Table caption
  mkParaPr(31, { align: 'CENTER', lineSpacing: 130, prevPt: 2.5, nextPt: 2 }), // Figure caption (inside non-splitting wrapper)
  mkParaPr(32, { align: 'CENTER', lineSpacing: 105, prevPt: 3, nextPt: 1, keepWithNext: 1 }), // Figure image para
  mkParaPr(33, { align: 'LEFT', lineSpacing: 130, prevPt: 0, nextPt: 0 }), // Table cell
  mkParaPr(34, { align: 'LEFT', lineSpacing: 138, indentPt: -17, leftPt: 17, prevPt: 0, nextPt: 2.6 }), // Reference item (LEFT to avoid URL spacing gaps)
  mkParaPr(35, { align: 'JUSTIFY', lineSpacing: 142, prevPt: 5, nextPt: 5, keepLines: 1, borderFill: 7, borderOffset: 280 }), // Disclosure/Bio box
  mkParaPr(36, { align: 'LEFT', lineSpacing: 125, prevPt: 0, nextPt: 0 }), // Header/Footnote
  mkParaPr(37, { align: 'JUSTIFY', lineSpacing: 135, prevPt: 0, nextPt: 0 }), // Abstract box cell inner
].join('');

headerXml = headerXml.replace(
  /<hh:paraProperties itemCnt="20">([\s\S]*?)<\/hh:paraProperties>/,
  `<hh:paraProperties itemCnt="38">$1${extraParaPrs}</hh:paraProperties>`
);

fs.writeFileSync(headerPath, headerXml, 'utf8');

// 3. Copy 300+ DPI PNGs into BinData/ and register in Contents/content.hpf
const binDir = path.join(workDir, 'BinData');
fs.mkdirSync(binDir, { recursive: true });
fs.copyFileSync(
  path.join(baseDir, 'figures', 'figure1-architecture-300dpi.png'),
  path.join(binDir, 'image1.png')
);
fs.copyFileSync(
  path.join(baseDir, 'figures', 'figure2-workflow-300dpi.png'),
  path.join(binDir, 'image2.png')
);

const hpfPath = path.join(workDir, 'Contents', 'content.hpf');
let hpfXml = fs.readFileSync(hpfPath, 'utf8');
hpfXml = hpfXml.replace(
  '</opf:manifest>',
  `<opf:item id="image1" href="BinData/image1.png" media-type="image/png" isEmbeded="1"/><opf:item id="image2" href="BinData/image2.png" media-type="image/png" isEmbeded="1"/></opf:manifest>`
);
hpfXml = hpfXml.replace(
  '<opf:title/>',
  `<opf:title>${escXml('자기설계 모듈형 교육과정을 위한 인간–AI 협업 어드바이징 시스템 설계와 프로토타입 개발')}</opf:title>`
);
fs.writeFileSync(hpfPath, hpfXml, 'utf8');

// 4. Parse manuscript-kace-8p.md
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
const sec1Pos = rest.indexOf('\n## 1. ');
const frontMatter = rest.slice(0, sec1Pos);
const mainMatter = rest.slice(sec1Pos + 1);

const koAbsMatch = frontMatter.match(/## 요약\n+([\s\S]*?)\n+\*\*주제어:\*\*\s*(.+)/);
const enAbsMatch = frontMatter.match(/## ABSTRACT\n+([\s\S]*?)\n+\*\*Keywords:\*\*\s*(.+)/);
const abstractKo = koAbsMatch ? koAbsMatch[1].trim() : '';
const keywordsKo = koAbsMatch ? koAbsMatch[2].trim() : '';
const abstractEn = enAbsMatch ? enAbsMatch[1].trim() : '';
const keywordsEn = enAbsMatch ? enAbsMatch[2].trim() : '';

// Inline markdown -> <hp:run> array
let nextId = 100001;
const uid = () => String(nextId++);

function inlineRuns(text, baseCharPr, boldCharPr, italicCharPr) {
  // Tokenize **bold**, *italic*, `code`
  const runs = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let last = 0;
  let m;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) {
      runs.push(`<hp:run charPrIDRef="${baseCharPr}"><hp:t>${escXml(text.slice(last, m.index))}</hp:t></hp:run>`);
    }
    const tok = m[0];
    if (tok.startsWith('**')) {
      runs.push(`<hp:run charPrIDRef="${boldCharPr}"><hp:t>${escXml(tok.slice(2, -2))}</hp:t></hp:run>`);
    } else if (tok.startsWith('*')) {
      runs.push(`<hp:run charPrIDRef="${italicCharPr}"><hp:t>${escXml(tok.slice(1, -1))}</hp:t></hp:run>`);
    } else if (tok.startsWith('`')) {
      runs.push(`<hp:run charPrIDRef="${baseCharPr}"><hp:t>${escXml(tok.slice(1, -1))}</hp:t></hp:run>`);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) {
    runs.push(`<hp:run charPrIDRef="${baseCharPr}"><hp:t>${escXml(text.slice(last))}</hp:t></hp:run>`);
  }
  return runs.join('');
}

function mkPara(paraPr, runsXml, extraAttrs = '') {
  return `<hp:p id="${uid()}" paraPrIDRef="${paraPr}" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"${extraAttrs}>${runsXml}</hp:p>`;
}

// Column control helper
const COL_1 = `<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="0"/></hp:ctrl>`;
const COL_2 = `<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="2" sameSz="1" sameGap="1984"/></hp:ctrl>`;

// Build a clean 1-cell ruled box for Abstracts (48190 HWPUNIT wide = 170mm with 20mm L/R margins)
const PRINT_W = 48190;

function mkAbstractBox() {
  const cellParas = [
    mkPara(23, `<hp:run charPrIDRef="10"><hp:t>요  약</hp:t></hp:run>`),
    mkPara(24, `<hp:run charPrIDRef="11"><hp:t>${escXml(abstractKo)}</hp:t></hp:run>`),
    mkPara(
      25,
      `<hp:run charPrIDRef="13"><hp:t>주제어: </hp:t></hp:run><hp:run charPrIDRef="11"><hp:t>${escXml(keywordsKo)}</hp:t></hp:run>`
    ),
    mkPara(23, `<hp:run charPrIDRef="10"><hp:t>ABSTRACT</hp:t></hp:run>`),
    mkPara(24, `<hp:run charPrIDRef="12"><hp:t>${escXml(abstractEn)}</hp:t></hp:run>`),
    mkPara(
      25,
      `<hp:run charPrIDRef="13"><hp:t>Keywords: </hp:t></hp:run><hp:run charPrIDRef="12"><hp:t>${escXml(keywordsEn)}</hp:t></hp:run>`
    ),
  ].join('');

  const tblXml = `<hp:tbl id="${uid()}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="0" rowCnt="1" colCnt="1" cellSpacing="0" borderFillIDRef="8" noAdjust="0"><hp:sz width="${PRINT_W}" widthRelTo="ABSOLUTE" height="14000" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="0" bottom="350"/><hp:inMargin left="500" right="500" top="400" bottom="350"/><hp:tr><hp:tc name="" header="0" hasMargin="1" protect="0" editable="0" dirty="0" borderFillIDRef="3"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${cellParas}</hp:subList><hp:cellAddr colAddr="0" rowAddr="0"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="${PRINT_W}" height="14000"/><hp:cellMargin left="500" right="500" top="380" bottom="320"/></hp:tc></hp:tr></hp:tbl>`;

  return mkPara(32, `<hp:run charPrIDRef="0">${tblXml}</hp:run>`);
}

// Build a clean full-width academic booktabs table WITH glued top caption row (never splits across pages!)
function mkAcademicTable(captionText, headers, bodyRows, colRatios) {
  const rowCnt = 2 + bodyRows.length; // row 0 = caption (colSpan all), row 1 = header, rows 2.. = body
  const colCnt = headers.length;
  const sumR = colRatios.reduce((a, b) => a + b, 0);
  const colWidths = colRatios.map((r) => Math.floor((PRINT_W * r) / sumR));
  colWidths[colCnt - 1] += PRINT_W - colWidths.reduce((a, b) => a + b, 0);

  const capRow = `<hp:tr><hp:tc name="" header="1" hasMargin="1" protect="0" editable="0" dirty="0" borderFillIDRef="8"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="BOTTOM" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${mkPara(30, `<hp:run charPrIDRef="19"><hp:t>${escXml(captionText)}</hp:t></hp:run>`)}</hp:subList><hp:cellAddr colAddr="0" rowAddr="0"/><hp:cellSpan colSpan="${colCnt}" rowSpan="1"/><hp:cellSz width="${PRINT_W}" height="1200"/><hp:cellMargin left="0" right="0" top="120" bottom="180"/></hp:tc></hp:tr>`;

  const mkRow = (cells, rowIdx, isHeader, isLast) => {
    const bf = isHeader ? 4 : isLast ? 6 : 5;
    const trCells = cells
      .map((txt, cIdx) => {
        const baseCp = isHeader ? 20 : cIdx === 0 ? 22 : 21;
        const boldCp = isHeader ? 20 : 22;
        const pXml = mkPara(33, inlineRuns(txt, baseCp, boldCp, 21));
        return `<hp:tc name="" header="${isHeader ? 1 : 0}" hasMargin="1" protect="0" editable="0" dirty="0" borderFillIDRef="${bf}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${pXml}</hp:subList><hp:cellAddr colAddr="${cIdx}" rowAddr="${rowIdx}"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="${colWidths[cIdx]}" height="1400"/><hp:cellMargin left="220" right="220" top="170" bottom="170"/></hp:tc>`;
      })
      .join('');
    return `<hp:tr>${trCells}</hp:tr>`;
  };

  const rowsXml = [
    capRow,
    mkRow(headers, 1, true, false),
    ...bodyRows.map((r, i) => mkRow(r, i + 2, false, i === bodyRows.length - 1)),
  ].join('');

  const tblXml = `<hp:tbl id="${uid()}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="NONE" repeatHeader="1" rowCnt="${rowCnt}" colCnt="${colCnt}" cellSpacing="0" borderFillIDRef="8" noAdjust="0"><hp:sz width="${PRINT_W}" widthRelTo="ABSOLUTE" height="${rowCnt * 1400}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="180" bottom="240"/><hp:inMargin left="220" right="220" top="160" bottom="160"/>${rowsXml}</hp:tbl>`;

  return mkPara(32, `<hp:run charPrIDRef="0">${COL_1}${tblXml}</hp:run>`);
}

// Build embedded 300+ DPI picture + bottom caption inside a non-splitting 1-cell borderless table
function mkFigureBlock(binId, pxW, pxH, captionText, targetW = 46600) {
  const targetH = Math.round((targetW * pxH) / pxW);
  const orgW = pxW * 75;
  const orgH = pxH * 75;
  const picId = uid();
  const instId = uid();
  const picXml = `<hp:pic id="${picId}" zOrder="0" numberingType="PICTURE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" href="" groupLevel="0" instid="${instId}" reverse="0"><hp:offset x="0" y="0"/><hp:orgSz width="${orgW}" height="${orgH}"/><hp:curSz width="${targetW}" height="${targetH}"/><hp:flip horizontal="0" vertical="0"/><hp:rotationInfo angle="0" centerX="${Math.floor(targetW / 2)}" centerY="${Math.floor(targetH / 2)}" rotateimage="1"/><hp:renderingInfo><hc:transMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:scaMatrix e1="${(targetW / orgW).toFixed(6)}" e2="0" e3="0" e4="0" e5="${(targetH / orgH).toFixed(6)}" e6="0"/><hc:rotMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/></hp:renderingInfo><hc:img binaryItemIDRef="${binId}" bright="0" contrast="0" effect="REAL_PIC" alpha="0"/><hp:imgRect><hc:pt0 x="0" y="0"/><hc:pt1 x="${orgW}" y="0"/><hc:pt2 x="${orgW}" y="${orgH}"/><hc:pt3 x="0" y="${orgH}"/></hp:imgRect><hp:imgClip left="0" right="${orgW}" top="0" bottom="${orgH}"/><hp:inMargin left="0" right="0" top="0" bottom="0"/><hp:imgDim dimwidth="${orgW}" dimheight="${orgH}"/><hp:effects/><hp:sz width="${targetW}" widthRelTo="ABSOLUTE" height="${targetH}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="80" bottom="80"/></hp:pic>`;
  const innerParas =
    mkPara(32, `<hp:run charPrIDRef="0">${picXml}</hp:run>`) +
    mkPara(31, `<hp:run charPrIDRef="19"><hp:t>${escXml(captionText)}</hp:t></hp:run>`);
  const boxH = targetH + 2200;
  const wrapTbl = `<hp:tbl id="${uid()}" zOrder="0" numberingType="NONE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="NONE" repeatHeader="0" rowCnt="1" colCnt="1" cellSpacing="0" borderFillIDRef="8" noAdjust="0"><hp:sz width="${PRINT_W}" widthRelTo="ABSOLUTE" height="${boxH}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="180" bottom="220"/><hp:inMargin left="0" right="0" top="60" bottom="60"/><hp:tr><hp:tc name="" header="0" hasMargin="1" protect="0" editable="0" dirty="0" borderFillIDRef="8"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${innerParas}</hp:subList><hp:cellAddr colAddr="0" rowAddr="0"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="${PRINT_W}" height="${boxH}"/><hp:cellMargin left="0" right="0" top="60" bottom="60"/></hp:tc></hp:tr></hp:tbl>`;
  return mkPara(32, `<hp:run charPrIDRef="0">${COL_1}${wrapTbl}</hp:run>`);
}

// 5. Build section0.xml (margins: L/R 20mm=5669, Top 16mm=4535, Header 10mm=2835, Bottom 14mm=3969, Footer 10mm=2835)
const secPrXml = `<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="HWPUNIT" outlineShapeIDRef="1" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0"><hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0"/><hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/><hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/><hp:lineNumberShape restartType="0" countBy="0" distance="0" startNumber="0"/><hp:pagePr landscape="WIDELY" width="59528" height="84186" gutterType="LEFT_ONLY"><hp:margin header="2835" footer="2835" gutter="0" left="5669" right="5669" top="4535" bottom="3969"/></hp:pagePr><hp:footNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="1"/><hp:noteLine length="14173" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="283" belowLine="425" aboveLine="600"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="MERGED_COLUMN" beneathText="0"/></hp:footNotePr><hp:endNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="14692344" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="0" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="END_OF_DOCUMENT" beneathText="0"/></hp:endNotePr><hp:pageBorderFill type="BOTH" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill><hp:pageBorderFill type="EVEN" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill><hp:pageBorderFill type="ODD" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill></hp:secPr>`;

// Header + Page number controls
const headerCtrl = `<hp:ctrl><hp:header id="${uid()}" applyPageType="BOTH"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="${PRINT_W}" textHeight="1500" hasTextRef="0" hasNumRef="0">${mkPara(36, `<hp:run charPrIDRef="27"><hp:t>컴퓨터교육학회논문지 (투고 원고 · 심사용 블라인드)      </hp:t></hp:run><hp:run charPrIDRef="28"><hp:t>The Journal of Korean Association of Computer Education</hp:t></hp:run>`)}</hp:subList></hp:header></hp:ctrl>`;
const pageNumCtrl = `<hp:ctrl><hp:pageNum pos="BOTTOM_CENTER" formatType="DIGIT" sideChar="-"/></hp:ctrl>`;

// KACE Article 12 Footnote on Page 1 (blind-review dashed acknowledgement)
const footnoteCtrl = `<hp:ctrl><hp:footNote number="1" suffixChar=")" instId="${uid()}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${mkPara(36, `<hp:run charPrIDRef="25"><hp:t>이 논문은 2026년 대한민국 교육부와 한국연구재단의 지원을 받아 수행된 연구임(NRF--------). [KACE 투고규정 제12조에 따른 심사용 비공개 처리]</hp:t></hp:run>`)}</hp:subList></hp:footNote></hp:ctrl>`;

const paras = [];

// Front matter (1-column)
paras.push(
  mkPara(
    20,
    `<hp:run charPrIDRef="7">${secPrXml}${COL_1}${headerCtrl}${pageNumCtrl}<hp:t>${escXml(titleKo)}</hp:t>${footnoteCtrl}</hp:run>`
  )
);
paras.push(mkPara(21, `<hp:run charPrIDRef="8"><hp:t>${escXml(titleEn)}</hp:t></hp:run>`));
paras.push(
  mkPara(
    22,
    `<hp:run charPrIDRef="9"><hp:t>[심사용 블라인드 원고] 저자 성명 · 소속 · 직위 · ORCID 비식별화 (최종 게재 확정 시 기재)</hp:t></hp:run>`
  )
);
paras.push(mkAbstractBox());

// Convert body blocks (switching to 2-column at Section 1, and temporarily 1-column for full-width Tables/Figures)
const blocks = mainMatter.split(/\n{2,}/);
let inTwoCol = false;
let inRefs = false;
let tableCount = 0;

function startTwoCol(paraPr, runsXml) {
  if (!inTwoCol) {
    inTwoCol = true;
    return mkPara(paraPr, `<hp:run charPrIDRef="0">${COL_2}</hp:run>${runsXml}`);
  }
  return mkPara(paraPr, runsXml);
}

for (let i = 0; i < blocks.length; i++) {
  const raw = blocks[i].trim();
  if (!raw || raw === '---') continue;

  if (raw.startsWith('## ')) {
    const h = raw.slice(3).trim();
    if (h === 'References') inRefs = true;
    paras.push(startTwoCol(26, `<hp:run charPrIDRef="14"><hp:t>${escXml(h)}</hp:t></hp:run>`));
    continue;
  }

  if (raw.startsWith('### ')) {
    const sh = raw.slice(4).trim();
    paras.push(startTwoCol(27, `<hp:run charPrIDRef="15"><hp:t>${escXml(sh)}</hp:t></hp:run>`));
    continue;
  }

  // Table block (switch to 1-col for full-width booktabs table, then back to 2-col on next text para)
  if (raw.startsWith('<div class="table-caption">')) {
    const cap = raw.replace(/^<div class="table-caption">/, '').replace(/<\/div>$/, '').trim();
    const next = (blocks[i + 1] || '').trim();
    if (next.startsWith('|')) {
      i++;
      tableCount++;
      const rows = next.split('\n').map((r) => r.trim()).filter(Boolean);
      const parseRow = (r) =>
        r
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(rows[0]);
      const bodyRows = rows.slice(2).map(parseRow);
      const ratios =
        tableCount === 1
          ? [16, 28, 26, 30]
          : tableCount === 2
          ? [12, 43, 13, 32]
          : [17, 26, 29, 28];

      // Switch to 1 column with non-splitting caption+table block
      inTwoCol = false;
      paras.push(mkAcademicTable(cap, headers, bodyRows, ratios));
      continue;
    }
  }

  // Figure block (non-splitting 1-col wrapper with 300+ DPI figure + bottom caption)
  if (raw.startsWith('![Figure')) {
    const imgLines = raw.split('\n').map((l) => l.trim());
    const capLine = imgLines[1] || '';
    const cap = capLine.replace(/^<div class="figure-caption">/, '').replace(/<\/div>$/, '').trim();
    const isFig1 = raw.includes('figure1');
    inTwoCol = false;
    paras.push(
      isFig1
        ? mkFigureBlock('image1', 2280, 1068, cap, 46600)
        : mkFigureBlock('image2', 2280, 792, cap, 46600)
    );
    continue;
  }

  // Blockquote (Generative AI disclosure or Final Author Bio)
  if (raw.startsWith('> ')) {
    const linesQ = raw.split('\n').map((l) => l.replace(/^>\s?/, '').trim());
    if (inRefs) {
      // Author bio / final template in 1-col at bottom of page 8
      inTwoCol = false;
      const joined = linesQ.join('  ');
      paras.push(
        mkPara(
          35,
          `<hp:run charPrIDRef="0">${COL_1}</hp:run>${inlineRuns(joined, 25, 26, 25)}`
        )
      );
    } else {
      const joined = linesQ.join(' ');
      paras.push(startTwoCol(35, inlineRuns(joined, 25, 26, 25)));
    }
    continue;
  }

  // Ordered list
  if (/^\d+\.\s/.test(raw)) {
    const items = raw.split(/\n(?=\d+\.\s)/);
    for (const it of items) {
      paras.push(startTwoCol(29, inlineRuns(it.trim(), 16, 17, 18)));
    }
    continue;
  }

  // Unordered list
  if (/^-\s/.test(raw)) {
    const items = raw.split(/\n(?=-\s)/);
    for (const it of items) {
      const clean = '• ' + it.replace(/^-\s+/, '').trim();
      paras.push(startTwoCol(29, inlineRuns(clean, 16, 17, 18)));
    }
    continue;
  }

  // Reference entry
  if (inRefs && raw.startsWith('[')) {
    paras.push(startTwoCol(34, inlineRuns(raw.replace(/\n/g, ' '), 23, 23, 24)));
    continue;
  }

  // Normal paragraph
  paras.push(startTwoCol(28, inlineRuns(raw.replace(/\n/g, ' '), 16, 17, 18)));
}

const section0Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><hs:sec xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf/" xmlns:ooxmlchart="http://www.hancom.co.kr/hwpml/2016/ooxmlchart" xmlns:hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar" xmlns:epub="http://www.idpf.org/2007/ops" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0">${paras.join('')}</hs:sec>`;

fs.writeFileSync(path.join(workDir, 'Contents', 'section0.xml'), section0Xml, 'utf8');

// Update Preview/PrvText.txt
fs.writeFileSync(
  path.join(workDir, 'Preview', 'PrvText.txt'),
  `${titleKo}\r\n${titleEn}\r\n\r\n${abstractKo}`,
  'utf16le'
);

// 6. Repackage as valid HWPX ZIP (mimetype stored uncompressed first per OCF/OWPML spec!)
if (fs.existsSync(outHwpx)) fs.unlinkSync(outHwpx);
const psZipScript = `
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$src = '${workDir}'
$dst = '${outHwpx}'
$fs = [System.IO.File]::Create($dst)
$zip = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create)
# Add mimetype FIRST with NoCompression (required by HWPX/OCF standard)
$mimeEntry = $zip.CreateEntry('mimetype', [System.IO.Compression.CompressionLevel]::NoCompression)
$ms = $mimeEntry.Open()
$mb = [System.IO.File]::ReadAllBytes((Join-Path $src 'mimetype'))
$ms.Write($mb, 0, $mb.Length); $ms.Close()
# Add remaining files
Get-ChildItem -LiteralPath $src -Recurse -File | Where-Object { $_.FullName -ne (Join-Path $src 'mimetype') } | ForEach-Object {
  $rel = $_.FullName.Substring($src.Length + 1).Replace('\\', '/')
  $entry = $zip.CreateEntry($rel, [System.IO.Compression.CompressionLevel]::Optimal)
  $es = $entry.Open()
  $bytes = [System.IO.File]::ReadAllBytes($_.FullName)
  $es.Write($bytes, 0, $bytes.Length); $es.Close()
}
$zip.Dispose(); $fs.Close()
`;
execFileSync('powershell.exe', ['-NoProfile', '-Command', psZipScript]);
fs.rmSync(workDir, { recursive: true, force: true });

const stat = fs.statSync(outHwpx);
console.log(`Generated HWPX: ${outHwpx} (${stat.size} bytes)`);
