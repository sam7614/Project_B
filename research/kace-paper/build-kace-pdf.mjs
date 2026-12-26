import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const baseDir = path.resolve(
  'C:/Users/AI-LG07/orca/workspaces/[프로젝트B_클론/교육학-논문/research/kace-paper'
);
const mdPath = path.join(baseDir, 'manuscript-kace-8p.md');
const htmlPath = path.join(baseDir, 'manuscript-kace-8p.html');
const pdfPath = path.join(baseDir, 'manuscript-kace-8p.pdf');

const md = fs.readFileSync(mdPath, 'utf8').replace(/\r\n/g, '\n');

function escapeHtml(s) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function formatInline(text) {
  let out = escapeHtml(text);
  // inline code
  out = out.replace(/`([^`]+)`/g, '<code>$1</code>');
  // bold
  out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  // italic
  out = out.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  // URLs in references
  out = out.replace(/(https?:\/\/[^\s<]+)/g, '<span class="url">$1</span>');
  return out;
}

// Parse sections cleanly
const lines = md.split('\n');
let titleKo = '';
let titleEn = '';
let idx = 0;

// Extract titles
while (idx < lines.length) {
  const line = lines[idx].trim();
  if (line.startsWith('# ') && !titleKo) {
    titleKo = line.slice(2).trim();
  } else if (line.startsWith('# ') && titleKo && !titleEn) {
    titleEn = line.slice(2).trim();
    idx++;
    break;
  }
  idx++;
}

// Extract abstractKo, keywordsKo, abstractEn, keywordsEn, and body+references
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

// Convert mainMatter markdown to HTML
function renderMainMatter(text) {
  const blocks = text.split(/\n{2,}/);
  const htmlParts = [];
  let inRefs = false;

  for (let i = 0; i < blocks.length; i++) {
    const raw = blocks[i].trim();
    if (!raw || raw === '---') continue;

    if (raw.startsWith('## ')) {
      const heading = raw.slice(3).trim();
      if (heading === 'References') {
        inRefs = true;
        htmlParts.push(`<h2 class="sec-heading ref-heading">References</h2><div class="references">`);
      } else {
        htmlParts.push(`<h2 class="sec-heading">${formatInline(heading)}</h2>`);
      }
      continue;
    }

    if (raw.startsWith('### ')) {
      const sub = raw.slice(4).trim();
      htmlParts.push(`<h3 class="sub-heading">${formatInline(sub)}</h3>`);
      continue;
    }

    // Table caption + next table block combined into a full-span figure/table container
    if (raw.startsWith('<div class="table-caption">')) {
      const cap = raw.replace(/^<div class="table-caption">/, '').replace(/<\/div>$/, '').trim();
      const next = (blocks[i + 1] || '').trim();
      if (next.startsWith('|')) {
        i++;
        const rows = next.split('\n').map((r) => r.trim()).filter(Boolean);
        const parseRow = (r) =>
          r
            .replace(/^\|/, '')
            .replace(/\|$/, '')
            .split('|')
            .map((c) => c.trim());
        const headers = parseRow(rows[0]);
        const bodyRows = rows.slice(2).map(parseRow);
        const thead = `<thead><tr>${headers.map((h) => `<th>${formatInline(h)}</th>`).join('')}</tr></thead>`;
        const tbody = `<tbody>${bodyRows
          .map((cols) => `<tr>${cols.map((c) => `<td>${formatInline(c)}</td>`).join('')}</tr>`)
          .join('')}</tbody>`;
        htmlParts.push(
          `<div class="table-wrap"><div class="table-caption">${formatInline(cap)}</div><table>${thead}${tbody}</table></div>`
        );
        continue;
      }
    }

    // Image + figure caption
    if (raw.startsWith('![Figure')) {
      const imgLines = raw.split('\n').map((l) => l.trim());
      const imgMatch = imgLines[0].match(/!\[[^\]]*\]\(([^)]+)\)/);
      const capLine = imgLines[1] || '';
      const cap = capLine.replace(/^<div class="figure-caption">/, '').replace(/<\/div>$/, '').trim();
      let svgHtml = '';
      if (imgMatch) {
        const svgFile = path.join(baseDir, imgMatch[1]);
        svgHtml = fs.readFileSync(svgFile, 'utf8');
      }
      htmlParts.push(
        `<div class="figure-wrap"><div class="svg-box">${svgHtml}</div><div class="figure-caption">${formatInline(cap)}</div></div>`
      );
      continue;
    }

    // Blockquote (Generative AI disclosure or Final Author Biography Template)
    if (raw.startsWith('> ')) {
      const inner = raw
        .split('\n')
        .map((l) => l.replace(/^>\s?/, ''))
        .join('<br/>');
      if (inRefs) {
        htmlParts.push(`</div><div class="author-bio-box">${formatInline(raw.split('\n').map((l) => l.replace(/^>\s?/, '')).join('\n')).replace(/\n/g, '<br/>')}</div>`);
        inRefs = false;
      } else {
        htmlParts.push(`<div class="disclosure-box">${formatInline(raw.split('\n').map((l) => l.replace(/^>\s?/, '')).join(' '))}</div>`);
      }
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(raw)) {
      const items = raw.split(/\n(?=\d+\.\s)/).map((it) => it.replace(/^\d+\.\s+/, '').trim());
      htmlParts.push(
        `<ol class="body-ol">${items.map((it) => `<li>${formatInline(it)}</li>`).join('')}</ol>`
      );
      continue;
    }

    // Unordered list
    if (/^-\s/.test(raw)) {
      const items = raw.split(/\n(?=-\s)/).map((it) => it.replace(/^-\s+/, '').trim());
      htmlParts.push(
        `<ul class="body-ul">${items.map((it) => `<li>${formatInline(it)}</li>`).join('')}</ul>`
      );
      continue;
    }

    // Reference items
    if (inRefs && raw.startsWith('[')) {
      const refMatch = raw.match(/^(\[\d+\])\s*([\s\S]+)$/);
      if (refMatch) {
        htmlParts.push(
          `<p class="ref-item"><span class="ref-num">${refMatch[1]}</span><span class="ref-body">${formatInline(
            refMatch[2]
          )}</span></p>`
        );
        continue;
      }
    }

    // Normal paragraph
    htmlParts.push(`<p class="body-p">${formatInline(raw.replace(/\n/g, ' '))}</p>`);
  }

  if (inRefs) {
    htmlParts.push('</div>');
  }
  return htmlParts.join('\n');
}

const bodyHtml = renderMainMatter(mainMatter);

const fullHtml = `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="UTF-8" />
<title>${escapeHtml(titleKo)}</title>
<style>
  @page {
    size: A4 portrait;
    margin: 19mm 16mm 18mm 16mm;
    @top-left {
      content: "컴퓨터교육학회논문지 (투고 초안 · 심사용 블라인드)";
      font-family: "Malgun Gothic", sans-serif;
      font-size: 7.5pt;
      color: #64748b;
    }
    @top-right {
      content: "The Journal of Korean Association of Computer Education";
      font-family: "Times New Roman", serif;
      font-size: 7.5pt;
      font-style: italic;
      color: #64748b;
    }
    @bottom-center {
      content: "- " counter(page) " -";
      font-family: "Times New Roman", serif;
      font-size: 8.5pt;
      color: #334155;
    }
  }

  @page :first {
    @top-left { content: "한국컴퓨터교육학회 논문지 투고 원고 (8쪽 기준)"; }
    @top-right { content: "Blind Review Manuscript"; }
  }

  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    padding: 0;
    color: #111827;
    font-family: "Batang", "HCR Batang", "NanumMyeongjo", "Malgun Gothic", serif;
    font-size: 9.2pt;
    line-height: 1.56;
    word-break: keep-all;
    overflow-wrap: break-word;
  }

  /* Header (1-column) */
  .paper-header {
    text-align: center;
    margin-bottom: 10pt;
    padding-bottom: 8pt;
    border-bottom: 1.2pt solid #1e293b;
  }

  .title-ko {
    font-family: "Malgun Gothic", "NanumGothic", sans-serif;
    font-size: 14.5pt;
    font-weight: 700;
    line-height: 1.32;
    margin: 0 0 4pt 0;
    color: #0f172a;
    letter-spacing: -0.02em;
  }

  .title-en {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 11pt;
    font-weight: 700;
    line-height: 1.28;
    margin: 0 0 6pt 0;
    color: #1e293b;
  }

  .author-blind {
    font-family: "Malgun Gothic", sans-serif;
    font-size: 8.5pt;
    color: #475569;
    margin: 0;
  }

  /* Abstracts (1-column) */
  .abstract-block {
    margin: 0 0 11pt 0;
    padding: 7.5pt 10pt;
    background: #f8fafc;
    border-top: 0.9pt solid #475569;
    border-bottom: 0.9pt solid #475569;
  }

  .abs-title-ko {
    font-family: "Malgun Gothic", sans-serif;
    font-size: 9pt;
    font-weight: 700;
    text-align: center;
    margin: 0 0 3.5pt 0;
    letter-spacing: 0.2em;
  }

  .abs-title-en {
    font-family: "Times New Roman", serif;
    font-size: 9.2pt;
    font-weight: 700;
    text-align: center;
    margin: 7pt 0 3.5pt 0;
    letter-spacing: 0.08em;
  }

  .abs-text-ko {
    font-size: 8.5pt;
    line-height: 1.48;
    text-align: justify;
    margin: 0 0 3.5pt 0;
  }

  .abs-text-en {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 8.6pt;
    line-height: 1.38;
    text-align: justify;
    margin: 0 0 3.5pt 0;
    word-break: normal;
  }

  .keywords-ko {
    font-size: 8.2pt;
    line-height: 1.4;
    margin: 0;
    color: #1e293b;
  }

  .keywords-en {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 8.4pt;
    line-height: 1.35;
    margin: 0;
    color: #1e293b;
    word-break: normal;
  }

  /* Two-column Body */
  .two-col {
    column-count: 2;
    column-gap: 7.5mm;
    column-fill: balance;
  }

  .sec-heading {
    font-family: "Malgun Gothic", sans-serif;
    font-size: 10.5pt;
    font-weight: 700;
    color: #0f172a;
    margin: 10pt 0 4.5pt 0;
    padding-bottom: 1.5pt;
    border-bottom: 0.6pt solid #cbd5e1;
    break-after: avoid;
    page-break-after: avoid;
  }

  .sub-heading {
    font-family: "Malgun Gothic", sans-serif;
    font-size: 9.5pt;
    font-weight: 700;
    color: #1e293b;
    margin: 7.5pt 0 3pt 0;
    break-after: avoid;
    page-break-after: avoid;
  }

  .body-p {
    text-align: justify;
    text-indent: 1em;
    margin: 0 0 4.5pt 0;
    orphans: 2;
    widows: 2;
  }

  .body-ol, .body-ul {
    margin: 2pt 0 5pt 0;
    padding-left: 14pt;
    text-align: justify;
  }

  .body-ol li, .body-ul li {
    margin-bottom: 3pt;
  }

  code {
    font-family: "Consolas", "Courier New", monospace;
    font-size: 8.2pt;
    background: #f1f5f9;
    padding: 0.5pt 2pt;
    border-radius: 2pt;
  }

  /* Full-width Tables & Figures */
  .table-wrap, .figure-wrap {
    column-span: all;
    margin: 8pt 0 9pt 0;
    break-inside: avoid;
    page-break-inside: avoid;
  }

  .table-caption {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 8.6pt;
    font-weight: 700;
    text-align: center;
    margin: 0 0 4pt 0;
    color: #0f172a;
    word-break: normal;
  }

  .figure-caption {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 8.6pt;
    font-weight: 700;
    text-align: center;
    margin: 4pt 0 0 0;
    color: #0f172a;
    word-break: normal;
  }

  .svg-box {
    border: 0.6pt solid #cbd5e1;
    border-radius: 3pt;
    padding: 4pt;
    background: #ffffff;
    text-align: center;
  }

  .svg-box svg {
    width: 100%;
    height: auto;
    display: block;
    margin: 0 auto;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-family: "Times New Roman", "Segoe UI", Arial, sans-serif;
    font-size: 7.9pt;
    line-height: 1.32;
    word-break: normal;
  }

  thead th {
    background: #f1f5f9;
    border-top: 1.2pt solid #0f172a;
    border-bottom: 0.8pt solid #334155;
    padding: 4pt 4.5pt;
    text-align: left;
    font-weight: 700;
    color: #0f172a;
  }

  tbody td {
    border-bottom: 0.45pt solid #cbd5e1;
    padding: 3.5pt 4.5pt;
    vertical-align: top;
    color: #1e293b;
  }

  tbody td:first-child {
    white-space: nowrap;
    font-weight: 600;
  }

  tbody tr:last-child td {
    border-bottom: 1.1pt solid #0f172a;
  }

  /* Author biography / final metadata placeholder */
  .author-bio-box {
    column-span: all;
    margin-top: 12pt;
    padding: 7pt 9pt;
    border: 0.7pt dashed #94a3b8;
    border-radius: 3pt;
    background: #f8fafc;
    font-size: 8.1pt;
    line-height: 1.48;
    color: #334155;
    break-inside: avoid;
  }

  /* Disclosure box */
  .disclosure-box {
    margin: 6pt 0 6pt 0;
    padding: 5.5pt 7pt;
    background: #f8fafc;
    border-left: 2pt solid #475569;
    font-size: 8.2pt;
    line-height: 1.45;
    text-align: justify;
    break-inside: avoid;
  }

  /* References */
  .ref-heading {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 10.5pt;
  }

  .references {
    font-family: "Times New Roman", Georgia, serif;
    font-size: 7.9pt;
    line-height: 1.34;
    word-break: normal;
  }

  .ref-item {
    display: flex;
    align-items: flex-start;
    margin: 0 0 3.2pt 0;
    text-align: justify;
    break-inside: avoid;
  }

  .ref-num {
    flex: 0 0 18pt;
    font-weight: 600;
    color: #0f172a;
  }

  .ref-body {
    flex: 1;
  }

  .url {
    word-break: break-all;
  }
</style>
</head>
<body>
  <header class="paper-header">
    <h1 class="title-ko">${formatInline(titleKo)}</h1>
    <div class="title-en">${formatInline(titleEn)}</div>
    <p class="author-blind">[심사용 블라인드 원고] 저자 성명 · 소속 · 직위 · ORCID · 사사 비식별화 (최종 게재 확정 시 기재)</p>
  </header>

  <section class="abstract-block">
    <div class="abs-title-ko">요 약</div>
    <p class="abs-text-ko">${formatInline(abstractKo)}</p>
    <p class="keywords-ko"><strong>주제어:</strong> ${formatInline(keywordsKo)}</p>

    <div class="abs-title-en">ABSTRACT</div>
    <p class="abs-text-en">${formatInline(abstractEn)}</p>
    <p class="keywords-en"><strong>Keywords:</strong> ${formatInline(keywordsEn)}</p>
  </section>

  <main class="two-col">
    ${bodyHtml}
  </main>
</body>
</html>
`;

fs.writeFileSync(htmlPath, fullHtml, 'utf8');

const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
execFileSync(chromePath, [
  '--headless=new',
  '--disable-gpu',
  '--no-pdf-header-footer',
  `--print-to-pdf=${pdfPath}`,
  `file:///${htmlPath.replace(/\\/g, '/')}`,
]);

// Count PDF pages by parsing /Type /Page (not /Pages)
const pdfBuf = fs.readFileSync(pdfPath);
const pdfStr = pdfBuf.toString('latin1');
const pageMatches = pdfStr.match(/\/Type\s*\/Page\b(?!s)/g) || [];
console.log(`Generated HTML: ${htmlPath}`);
console.log(`Generated PDF: ${pdfPath}`);
console.log(`Estimated PDF pages: ${pageMatches.length}`);
