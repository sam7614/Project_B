import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const baseDir = path.resolve(
  'C:/Users/AI-LG07/orca/workspaces/[프로젝트B_클론/교육학-논문/research/paper1-prototype'
);
const tplExtract = path.join(baseDir, '_tpl_extract');
const workDir = path.join(baseDir, '_hwpx_work');
const mdPath = path.join(baseDir, 'manuscript-paper1-8p.md');
const outHwpx = path.join(baseDir, 'manuscript-paper1-8p.hwpx');
const outHwp = path.join(baseDir, 'manuscript-paper1-8p.hwp');
const outPdf = path.join(baseDir, 'manuscript-paper1-8p.pdf');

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

// 1. Patch header.xml minimally while preserving 100% of KACE's official fonts, borderFills, styles
const headerPath = path.join(workDir, 'Contents', 'header.xml');
let headerXml = fs.readFileSync(headerPath, 'utf8');

const cpCountMatch = headerXml.match(/<hh:charProperties itemCnt="(\d+)">/);
const oldCpCnt = Number(cpCountMatch[1]);
const CP_BODY_BOLD = oldCpCnt;       // 9pt 휴먼명조 Bold
const CP_TBL_HEADER = oldCpCnt + 1;  // 7.5pt 휴먼명조 Bold
const CP_REF_BOLD = oldCpCnt + 2;    // 8.5pt 휴먼명조 Bold
const CP_TBL_ITALIC = oldCpCnt + 3;  // 7.5pt 휴먼명조 Italic
const CP_TBL_COMPACT = oldCpCnt + 4; // 7.2pt 휴먼명조 Regular
const CP_TBL_CBOLD = oldCpCnt + 5;   // 7.2pt 휴먼명조 Bold
const CP_TBL_CITALIC = oldCpCnt + 6; // 7.2pt 휴먼명조 Italic

function mkHumCharPr(id, height, bold = false, italic = false) {
  const ratio = bold ? 98 : 95;
  const sp = bold ? 0 : -5;
  return `<hh:charPr id="${id}" height="${height}" textColor="#000000" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="2"><hh:fontRef hangul="1" latin="1" hanja="1" japanese="1" other="2" symbol="1" user="2"/><hh:ratio hangul="${ratio}" latin="${ratio}" hanja="${ratio}" japanese="${ratio}" other="${ratio}" symbol="${ratio}" user="${ratio}"/><hh:spacing hangul="${sp}" latin="${sp}" hanja="${sp}" japanese="${sp}" other="${sp}" symbol="${sp}" user="${sp}"/><hh:relSz hangul="100" latin="100" hanja="100" japanese="100" other="100" symbol="100" user="100"/><hh:offset hangul="0" latin="0" hanja="0" japanese="0" other="0" symbol="0" user="0"/>${italic ? '<hh:italic/>' : ''}${bold ? '<hh:bold/>' : ''}<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/><hh:outline type="NONE"/><hh:shadow type="NONE" color="#B2B2B2" offsetX="10" offsetY="10"/></hh:charPr>`;
}

const addedCps =
  mkHumCharPr(CP_BODY_BOLD, 900, true, false) +
  mkHumCharPr(CP_TBL_HEADER, 750, true, false) +
  mkHumCharPr(CP_REF_BOLD, 850, true, false) +
  mkHumCharPr(CP_TBL_ITALIC, 750, false, true) +
  mkHumCharPr(CP_TBL_COMPACT, 720, false, false) +
  mkHumCharPr(CP_TBL_CBOLD, 720, true, false) +
  mkHumCharPr(CP_TBL_CITALIC, 720, false, true);

headerXml = headerXml
  .replace(`<hh:charProperties itemCnt="${oldCpCnt}">`, `<hh:charProperties itemCnt="${oldCpCnt + 7}">`)
  .replace('</hh:charProperties>', `${addedCps}</hh:charProperties>`);

const ppCountMatch = headerXml.match(/<hh:paraProperties itemCnt="(\d+)">/);
const oldPpCnt = Number(ppCountMatch[1]);
const PP_TBL_LEFT = oldPpCnt;
const PP_LIST = oldPpCnt + 1;
const PP_REF_LEFT = oldPpCnt + 2;

function mkKaceParaPr(id, { align, lineSpacing, indent = 0, left = 0, prev = 0, next = 0 }) {
  return `<hh:paraPr id="${id}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="1" suppressLineNumbers="0" checked="0"><hh:align horizontal="${align}" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/><hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="1" keepWithNext="0" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/><hh:autoSpacing eAsianEng="0" eAsianNum="0"/><hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar"><hh:margin><hc:intent value="${indent}" unit="HWPUNIT"/><hc:left value="${left}" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="${prev}" unit="HWPUNIT"/><hc:next value="${next}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${lineSpacing}" unit="HWPUNIT"/></hp:case><hp:default><hh:margin><hc:intent value="${indent * 2}" unit="HWPUNIT"/><hc:left value="${left * 2}" unit="HWPUNIT"/><hc:right value="0" unit="HWPUNIT"/><hc:prev value="${prev * 2}" unit="HWPUNIT"/><hc:next value="${next * 2}" unit="HWPUNIT"/></hh:margin><hh:lineSpacing type="PERCENT" value="${lineSpacing}" unit="HWPUNIT"/></hp:default></hp:switch><hh:border borderFillIDRef="2" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>`;
}

const addedPps =
  mkKaceParaPr(PP_TBL_LEFT, { align: 'LEFT', lineSpacing: 116, indent: 0, left: 0 }) +
  mkKaceParaPr(PP_LIST, { align: 'JUSTIFY', lineSpacing: 138, indent: -900, left: 900, next: 80 }) +
  mkKaceParaPr(PP_REF_LEFT, { align: 'LEFT', lineSpacing: 130, indent: -1500, left: 1500, next: 80 });

headerXml = headerXml
  .replace(`<hh:paraProperties itemCnt="${oldPpCnt}">`, `<hh:paraProperties itemCnt="${oldPpCnt + 3}">`)
  .replace('</hh:paraProperties>', `${addedPps}</hh:paraProperties>`);

for (const hPp of [5, 6, 13]) {
  headerXml = headerXml.replace(
    new RegExp(`(<hh:paraPr id="${hPp}"[\\s\\S]*?keepWithNext=")0(")`),
    '$11$2'
  );
}

fs.writeFileSync(headerPath, headerXml, 'utf8');

// 2. Embed 3 figures as BinData/image2.png, image3.png, image4.png (image1.png = KACE official logo)
const binDir = path.join(workDir, 'BinData');
const figFiles = [
  { id: 'image2', file: 'figure1-architecture-300dpi.png', w: 2280, h: 990 },
  { id: 'image3', file: 'figure2-prototype-sync-300dpi.png', w: 2280, h: 855 },
  { id: 'image4', file: 'figure3-t07-fault-recovery-300dpi.png', w: 2280, h: 750 },
];
for (const f of figFiles) {
  fs.copyFileSync(path.join(baseDir, 'figures', f.file), path.join(binDir, `${f.id}.png`));
}

const hpfPath = path.join(workDir, 'Contents', 'content.hpf');
let hpfXml = fs.readFileSync(hpfPath, 'utf8');
const manifestAdds = figFiles
  .map((f) => `<opf:item id="${f.id}" href="BinData/${f.id}.png" media-type="image/png" isEmbeded="1"/>`)
  .join('');
hpfXml = hpfXml.replace('</opf:manifest>', `${manifestAdds}</opf:manifest>`);
fs.writeFileSync(hpfPath, hpfXml, 'utf8');

// 3. Parse markdown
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
const abstractKo = koAbsMatch ? koAbsMatch[1].trim().replace(/`/g, '') : '';
const keywordsKo = koAbsMatch ? koAbsMatch[2].trim().replace(/`/g, '') : '';
const abstractEn = enAbsMatch ? enAbsMatch[1].trim().replace(/`/g, '') : '';
const keywordsEn = enAbsMatch ? enAbsMatch[2].trim().replace(/`/g, '') : '';

// 4. Extract official P0 (Cover) and P1 (Section 1 + Headers/Footers)
function extractTopParas(secXml, count) {
  const secInner = secXml.slice(secXml.indexOf('<hs:sec'), secXml.lastIndexOf('</hs:sec>'));
  const out = [];
  let pos = secInner.indexOf('>') + 1;
  while (pos < secInner.length && out.length < count) {
    const nextOpen = secInner.indexOf('<hp:p ', pos);
    if (nextOpen === -1) break;
    let cur = nextOpen + 6;
    let d = 1;
    while (d > 0 && cur < secInner.length) {
      const o = secInner.indexOf('<hp:p ', cur);
      const o2 = secInner.indexOf('<hp:p>', cur);
      const c = secInner.indexOf('</hp:p>', cur);
      const nextO = o !== -1 && (o2 === -1 || o < o2) ? o : o2;
      if (nextO !== -1 && nextO < c) { d++; cur = nextO + 5; }
      else { d--; cur = c + 7; }
    }
    out.push(secInner.slice(nextOpen, cur));
    pos = cur;
  }
  return out;
}

const tplSecXml = fs.readFileSync(path.join(tplExtract, 'Contents', 'section0.xml'), 'utf8');
let [p0Xml, p1Xml] = extractTopParas(tplSecXml, 2);

// Patch P0 (cover page) — blind review (no author info, no fabricated grant)
p0Xml = p0Xml
  .replace(/Volume 00,\s*Issue 0,\s*2025/g, 'Volume 00,  Issue 0,  2026')
  .replace(/컴퓨터교육학회 논문지 2025년 제00권 제0호/g, '컴퓨터교육학회 논문지 2026년 제00권 제0호')
  .replace(/kace\.2025\.00\.0\.000/g, 'kace.2026.00.0.000')
  .replace(
    /<hp:run charPrIDRef="1"><hp:t>국문 제목<\/hp:t><\/hp:run><hp:run charPrIDRef="41"><hp:t>\*<\/hp:t><\/hp:run><hp:run charPrIDRef="1"><hp:t> <\/hp:t><\/hp:run><hp:run charPrIDRef="44"><hp:t>\(휴먼명조, 17\)<\/hp:t><\/hp:run>/,
    `<hp:run charPrIDRef="1"><hp:t>${escXml(titleKo)}</hp:t></hp:run>`
  )
  .replace(
    /<hp:run charPrIDRef="20"><hp:t>English Title <\/hp:t><\/hp:run><hp:run charPrIDRef="45"><hp:t>\(휴먼명조, 14\)<\/hp:t><\/hp:run>/,
    `<hp:run charPrIDRef="20"><hp:t>${escXml(titleEn)}</hp:t></hp:run>`
  )
  .replace(
    /<hp:run charPrIDRef="58"><hp:t>※ 논문투고 시 저자정보가 절대 드러나지 않도록 작성하십시오\.<\/hp:t><\/hp:run>/,
    `<hp:run charPrIDRef="58"><hp:t/></hp:run>`
  )
  .replace(/<hp:cellSz width="15064" height="41144"\/>/g, '<hp:cellSz width="15064" height="34000"/>')
  .replace(/<hp:cellSz width="1198" height="41144"\/>/g, '<hp:cellSz width="1198" height="34000"/>')
  .replace(/<hp:cellSz width="26733" height="18633"\/>/g, '<hp:cellSz width="26733" height="16200"/>')
  .replace(/<hp:cellSz width="26733" height="22511"\/>/g, '<hp:cellSz width="26733" height="17800"/>')
  .replace(/<hp:sz width="42995" widthRelTo="ABSOLUTE" height="59988"/g, '<hp:sz width="42995" widthRelTo="ABSOLUTE" height="52800"')
  .replace(/<hp:cellMargin left="141" right="142" top="850" bottom="850"\/>/g, '<hp:cellMargin left="141" right="142" top="260" bottom="260"/>')
  .replace(
    /<hp:run charPrIDRef="17"><hp:t>본 논문은 컴퓨터교육학회 논문지 최종본 작성에 관한 안내입니다\.[\s\S]*?<\/hp:t><\/hp:run><hp:run charPrIDRef="46"><hp:t>국영문_초록\(휴먼명조, 8\)<\/hp:t><\/hp:run><hp:run charPrIDRef="17"><hp:t> <\/hp:t><\/hp:run>/,
    `<hp:run charPrIDRef="17"><hp:t>${escXml(abstractKo)}</hp:t></hp:run>`
  )
  .replace(
    /<hp:run charPrIDRef="17"><hp:t>: 컴퓨터 교과교육, 주제어, 5-6개 내외 작성, 콤마\(,\)로 구분<\/hp:t><\/hp:run>/,
    `<hp:run charPrIDRef="17"><hp:t>: ${escXml(keywordsKo)}</hp:t></hp:run>`
  )
  .replace(
    /<hp:run charPrIDRef="17"><hp:t>This is a guide to the final edition of the Journal of Korean Association of Computer Education\. <\/hp:t><\/hp:run><hp:run charPrIDRef="47"><hp:t>국영문_초록\(휴먼명조, 8\)<\/hp:t><\/hp:run>/,
    `<hp:run charPrIDRef="17"><hp:t>${escXml(abstractEn)}</hp:t></hp:run>`
  )
  .replace(
    /<hp:run charPrIDRef="17"><hp:t>: Computer Education, 5-6 keywords<\/hp:t><\/hp:run>/,
    `<hp:run charPrIDRef="17"><hp:t>: ${escXml(keywordsEn)}</hp:t></hp:run>`
  )
  .replace(/<hp:t>국문 제목<hp:tab/g, `<hp:t>${escXml(titleKo)}<hp:tab`)
  .replace(/<hp:linesegarray>[\s\S]*?<\/hp:linesegarray>/g, '');

// Patch P1 (Section 1 + Headers/Footers)
p1Xml = p1Xml
  .replace(/Volume 00,\s*Issue 0,\s*2025/g, 'Volume 00,  Issue 0,  2026')
  .replace(/<hp:t>1\. 서론 <\/hp:t>/, '<hp:t>1. 서론</hp:t>')
  .replace(/<hp:t>제목_1\.\(휴먼명조, 11\)<\/hp:t>/, '')
  .replace(/<hp:t>국문 제목<hp:tab/g, `<hp:t>${escXml(titleKo)}<hp:tab`)
  .replace(/<hp:linesegarray>[\s\S]*?<\/hp:linesegarray>/g, '');

// 5. Builders
let nextId = 600001;
const uid = () => String(nextId++);
const COL_1 = `<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="2268"/></hp:ctrl>`;
const COL_2 = `<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="2" sameSz="1" sameGap="2268"/></hp:ctrl>`;

function mkPara(paraPr, styleId, runsXml) {
  return `<hp:p id="${uid()}" paraPrIDRef="${paraPr}" styleIDRef="${styleId}" pageBreak="0" columnBreak="0" merged="0">${runsXml}</hp:p>`;
}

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
      runs.push(`<hp:run charPrIDRef="${boldCp}"><hp:t>${escXml(tok.slice(2, -2).replace(/`/g, ''))}</hp:t></hp:run>`);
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

function mkOfficialTable(captionText, headers, bodyRows, colRatios, centeredCols = [0], compact = false) {
  const tblW = 42800;
  const rowCnt = 1 + bodyRows.length;
  const colCnt = headers.length;
  const sumR = colRatios.reduce((a, b) => a + b, 0);
  const colWidths = colRatios.map((r) => Math.floor((tblW * r) / sumR));
  colWidths[colCnt - 1] += tblW - colWidths.reduce((a, b) => a + b, 0);

  const capMatch = captionText.match(/^(Table \d+)([\s\S]*)$/);
  const capRuns = capMatch
    ? `<hp:run charPrIDRef="27"><hp:t>${escXml(capMatch[1])}</hp:t></hp:run><hp:run charPrIDRef="23"><hp:t>${escXml(capMatch[2])}</hp:t></hp:run>`
    : `<hp:run charPrIDRef="23"><hp:t>${escXml(captionText)}</hp:t></hp:run>`;

  const captionXml = `<hp:caption side="TOP" fullSz="0" width="8504" gap="420" lastWidth="${tblW}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${mkPara(3, 12, capRuns)}</hp:subList></hp:caption>`;

  const regCp = compact ? CP_TBL_COMPACT : 8;
  const boldCp = compact ? CP_TBL_CBOLD : CP_TBL_HEADER;
  const italicCp = compact ? CP_TBL_CITALIC : CP_TBL_ITALIC;
  const padLR = compact ? 130 : 160;
  const padTB = compact ? 85 : 100;

  const mkRow = (cells, rowIdx, isHeader) => {
    const trCells = cells
      .map((txt, cIdx) => {
        let bf;
        if (isHeader) {
          bf = cIdx === 0 ? 12 : cIdx === colCnt - 1 ? 13 : 11;
        } else {
          bf = cIdx === 0 ? 14 : cIdx === colCnt - 1 ? 15 : 5;
        }
        const isCentered = isHeader || centeredCols.includes(cIdx);
        const cellPp = isCentered ? 19 : PP_TBL_LEFT;
        const isSumRow = !compact && rowIdx === bodyRows.length;
        const baseCp = isHeader || isSumRow ? boldCp : regCp;
        const pXml = mkPara(cellPp, 13, inlineRuns(txt, baseCp, boldCp, italicCp));
        return `<hp:tc name="" header="${isHeader ? 1 : 0}" hasMargin="1" protect="0" editable="0" dirty="0" borderFillIDRef="${bf}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${pXml}</hp:subList><hp:cellAddr colAddr="${cIdx}" rowAddr="${rowIdx}"/><hp:cellSpan colSpan="1" rowSpan="1"/><hp:cellSz width="${colWidths[cIdx]}" height="900"/><hp:cellMargin left="${padLR}" right="${padLR}" top="${padTB}" bottom="${padTB}"/></hp:tc>`;
      })
      .join('');
    return `<hp:tr>${trCells}</hp:tr>`;
  };

  const rowsXml = [
    mkRow(headers, 0, true),
    ...bodyRows.map((r, i) => mkRow(r, i + 1, false)),
  ].join('');

  const tblXml = `<hp:tbl id="${uid()}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="NONE" repeatHeader="1" rowCnt="${rowCnt}" colCnt="${colCnt}" cellSpacing="0" borderFillIDRef="4" noAdjust="0"><hp:sz width="${tblW}" widthRelTo="ABSOLUTE" height="${rowCnt * 900}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="120" bottom="140"/>${captionXml}<hp:inMargin left="${padLR}" right="${padLR}" top="${padTB}" bottom="${padTB}"/>${rowsXml}</hp:tbl>`;

  return mkPara(15, 11, `<hp:run charPrIDRef="31">${COL_1}${tblXml}</hp:run>`);
}

function mkOfficialFigure(binId, pxW, pxH, captionText, targetW = 39200) {
  const targetH = Math.round((targetW * pxH) / pxW);
  const orgW = pxW * 75;
  const orgH = pxH * 75;
  const capMatch = captionText.match(/^(Figure \d+\.)([\s\S]*)$/);
  const capRuns = capMatch
    ? `<hp:run charPrIDRef="25"><hp:t>${escXml(capMatch[1])}</hp:t></hp:run><hp:run charPrIDRef="23"><hp:t>${escXml(capMatch[2])}</hp:t></hp:run>`
    : `<hp:run charPrIDRef="23"><hp:t>${escXml(captionText)}</hp:t></hp:run>`;

  const captionXml = `<hp:caption side="BOTTOM" fullSz="0" width="8504" gap="400" lastWidth="${targetW}"><hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="TOP" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">${mkPara(3, 12, capRuns)}</hp:subList></hp:caption>`;

  const picXml = `<hp:pic id="${uid()}" zOrder="0" numberingType="PICTURE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" href="" groupLevel="0" instid="${uid()}" reverse="0"><hp:offset x="0" y="0"/><hp:orgSz width="${orgW}" height="${orgH}"/><hp:curSz width="${targetW}" height="${targetH}"/><hp:flip horizontal="0" vertical="0"/><hp:rotationInfo angle="0" centerX="${Math.floor(targetW / 2)}" centerY="${Math.floor(targetH / 2)}" rotateimage="1"/><hp:renderingInfo><hc:transMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/><hc:scaMatrix e1="${(targetW / orgW).toFixed(6)}" e2="0" e3="0" e4="0" e5="${(targetH / orgH).toFixed(6)}" e6="0"/><hc:rotMatrix e1="1" e2="0" e3="0" e4="0" e5="1" e6="0"/></hp:renderingInfo><hc:img binaryItemIDRef="${binId}" bright="0" contrast="0" effect="REAL_PIC" alpha="0"/><hp:imgRect><hc:pt0 x="0" y="0"/><hc:pt1 x="${orgW}" y="0"/><hc:pt2 x="${orgW}" y="${orgH}"/><hc:pt3 x="0" y="${orgH}"/></hp:imgRect><hp:imgClip left="0" right="${orgW}" top="0" bottom="${orgH}"/><hp:inMargin left="0" right="0" top="0" bottom="0"/><hp:imgDim dimwidth="${orgW}" dimheight="${orgH}"/><hp:effects/><hp:sz width="${targetW}" widthRelTo="ABSOLUTE" height="${targetH}" heightRelTo="ABSOLUTE" protect="0"/><hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/><hp:outMargin left="0" right="0" top="120" bottom="140"/>${captionXml}</hp:pic>`;

  return mkPara(18, 0, `<hp:run charPrIDRef="19">${COL_1}${picXml}</hp:run>`);
}

function applyKaceBodyTextStyle(s) {
  return s.replace(/\bFigure (\d+)/g, 'Fig. $1');
}

function formatKaceReference(raw) {
  let s = raw.replace(/\n/g, ' ').replace(/DOI\s*:\s*(10\.[^\s]+)/g, 'https://doi.org/$1');
  s = s.replace(/\*([^*]+)\*,\s*(\d+)\(/g, '*$1, $2*(');
  s = s.replace(/\*([^*]+)\*,\s*(\d+),/g, '*$1, $2*,');
  return s;
}

// 6. Assemble body paragraphs
const bodyParas = [p0Xml, p1Xml];
const blocks = mainMatter.split(/\n{2,}/);
let inTwoCol = true;
let inRefs = false;
let tableCount = 0;
let aiDisclosureText = '';

function emitTwoCol(pp, st, runsXml) {
  if (!inTwoCol) {
    inTwoCol = true;
    return mkPara(pp, st, `<hp:run charPrIDRef="31">${COL_2}</hp:run>${runsXml}`);
  }
  return mkPara(pp, st, runsXml);
}

for (let i = 0; i < blocks.length; i++) {
  const raw = blocks[i].trim();
  if (!raw || raw === '---') continue;
  if (raw === '## 1. 서론') continue;

  if (raw.startsWith('## ')) {
    const h = raw.slice(3).trim();
    if (h === 'References') {
      inRefs = true;
      bodyParas.push(emitTwoCol(6, 8, `<hp:run charPrIDRef="13"><hp:t>참고문헌</hp:t></hp:run>`));
    } else {
      bodyParas.push(emitTwoCol(5, 8, `<hp:run charPrIDRef="13"><hp:t>${escXml(h)}</hp:t></hp:run>`));
    }
    continue;
  }

  if (raw.startsWith('### ')) {
    const sh = raw.slice(4).trim();
    bodyParas.push(emitTwoCol(13, 9, `<hp:run charPrIDRef="29"><hp:t>${escXml(sh)}</hp:t></hp:run>`));
    continue;
  }

  if (raw.startsWith('<div class="table-caption">')) {
    const cap = raw.replace(/^<div class="table-caption">/, '').replace(/<\/div>$/, '').trim();
    const next = (blocks[i + 1] || '').trim();
    if (next.startsWith('|')) {
      i++;
      tableCount++;
      const rows = next.split('\n').map((r) => r.trim()).filter(Boolean);
      const parseRow = (r) => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      const headers = parseRow(rows[0]);
      const bodyRows = rows.slice(2).map(parseRow);
      let ratios, centeredCols, compact;
      if (tableCount === 1) {
        ratios = [22, 9, 10, 12, 18, 17, 12];
        centeredCols = [0, 1, 2, 3, 4, 5, 6];
        compact = false;
      } else if (tableCount === 2) {
        ratios = [20, 32, 48];
        centeredCols = [0];
        compact = true;
      } else {
        ratios = [20, 30, 50];
        centeredCols = [0];
        compact = true;
      }
      inTwoCol = false;
      bodyParas.push(mkOfficialTable(cap, headers, bodyRows, ratios, centeredCols, compact));
      continue;
    }
  }

  if (raw.startsWith('![Figure')) {
    const imgLines = raw.split('\n').map((l) => l.trim());
    const capLine = imgLines[1] || '';
    const cap = capLine.replace(/^<div class="figure-caption">/, '').replace(/<\/div>$/, '').trim();
    inTwoCol = false;
    if (raw.includes('figure1')) {
      bodyParas.push(mkOfficialFigure('image2', 2280, 990, cap, 35800));
    } else if (raw.includes('figure2')) {
      bodyParas.push(mkOfficialFigure('image3', 2280, 855, cap, 35800));
    } else {
      bodyParas.push(mkOfficialFigure('image4', 2280, 750, cap, 35800));
    }
    continue;
  }

  if (raw.startsWith('> ')) {
    aiDisclosureText = raw
      .split('\n')
      .map((l) => l.replace(/^>\s?/, '').trim())
      .join(' ')
      .replace(/^\*\*생성형 AI 활용 및 연구윤리 공개[^*]*\*\*\s*/, '');
    continue;
  }

  if (/^\d+\.\s/.test(raw)) {
    const items = raw.split(/\n(?=\d+\.\s)/);
    for (const it of items) {
      const kaceItem = applyKaceBodyTextStyle(it.trim().replace(/^(\d+)\.\s+/, '$1) '));
      bodyParas.push(emitTwoCol(PP_LIST, 11, inlineRuns(kaceItem, 31, CP_BODY_BOLD, 34)));
    }
    continue;
  }

  if (/^-\s/.test(raw)) {
    const items = raw.split(/\n(?=-\s)/);
    for (const it of items) {
      const kaceItem = '• ' + applyKaceBodyTextStyle(it.replace(/^-\s+/, '').trim());
      bodyParas.push(emitTwoCol(PP_LIST, 11, inlineRuns(kaceItem, 31, CP_BODY_BOLD, 34)));
    }
    continue;
  }

  if (inRefs && raw.startsWith('[')) {
    const refText = formatKaceReference(raw);
    bodyParas.push(emitTwoCol(PP_REF_LEFT, 14, inlineRuns(refText, 23, CP_REF_BOLD, 35)));
    continue;
  }

  const paraTxt = applyKaceBodyTextStyle(raw.replace(/\n/g, ' '));
  bodyParas.push(emitTwoCol(14, 11, inlineRuns(paraTxt, 31, CP_BODY_BOLD, 34)));
}

if (aiDisclosureText) {
  bodyParas.push(emitTwoCol(6, 8, `<hp:run charPrIDRef="13"><hp:t>부 록</hp:t></hp:run>`));
  bodyParas.push(
    emitTwoCol(
      37,
      11,
      `<hp:run charPrIDRef="31"><hp:t>(생성형 AI를 사용한 경우) ${escXml(aiDisclosureText)}</hp:t></hp:run>`
    )
  );
}

const section0Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes" ?><hs:sec xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:opf="http://www.idpf.org/2007/opf/" xmlns:ooxmlchart="http://www.hancom.co.kr/hwpml/2016/ooxmlchart" xmlns:hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar" xmlns:epub="http://www.idpf.org/2007/ops" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0">${bodyParas.join('')}</hs:sec>`;

fs.writeFileSync(path.join(workDir, 'Contents', 'section0.xml'), section0Xml, 'utf8');
fs.writeFileSync(
  path.join(workDir, 'Preview', 'PrvText.txt'),
  `${titleKo}\r\n${titleEn}\r\n\r\n${abstractKo}`,
  'utf16le'
);

// 7. Zip as HWPX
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
console.log(`Built HWPX: ${outHwpx} (${fs.statSync(outHwpx).size} bytes)`);

// 8. Convert HWPX -> HWP and PDF via Hangul COM, and report exact PageCount!
const psHwp = `
$hwp = New-Object -ComObject HWPFrame.HwpObject
$hwp.XHwpWindows.Item(0).Visible = $false
$hwp.RegisterModule("FilePathCheckDLL", "FilePathCheckerModule") | Out-Null
$opened = $hwp.Open('${outHwpx}', "HWPX", "forceopen:true")
$pages = $hwp.PageCount
$savedHwp = $hwp.SaveAs('${outHwp}', "HWP", "")
$savedPdf = $hwp.SaveAs('${outPdf}', "PDF", "")
$hwp.Quit()
[System.Runtime.Interopservices.Marshal]::ReleaseComObject($hwp) | Out-Null
Write-Output "Hangul Opened=$opened PageCount=$pages SavedHwp=$savedHwp SavedPdf=$savedPdf"
`;
const out = execFileSync('powershell.exe', ['-NoProfile', '-Command', psHwp], { encoding: 'utf8' });
console.log(out.trim());
