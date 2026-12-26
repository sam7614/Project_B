import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const figDir = path.resolve(
  'C:/Users/AI-LG07/orca/workspaces/[프로젝트B_클론/교육학-논문/research/paper1-prototype/figures'
);
const chromePath = 'C:/Program Files/Google/Chrome/Application/chrome.exe';

const specs = [
  { svg: 'figure1-architecture.svg', png: 'figure1-architecture-300dpi.png', w: 760, h: 330 },
  { svg: 'figure2-prototype-sync.svg', png: 'figure2-prototype-sync-300dpi.png', w: 760, h: 285 },
  { svg: 'figure3-t07-fault-recovery.svg', png: 'figure3-t07-fault-recovery-300dpi.png', w: 760, h: 250 },
];

for (const s of specs) {
  const svgContent = fs.readFileSync(path.join(figDir, s.svg), 'utf8');
  const tmpHtml = path.join(figDir, `${s.svg}.render.html`);
  const outPng = path.join(figDir, s.png);
  const scale = 3; // 2280px wide (~380 DPI at 152mm KACE print width)
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    html,body{margin:0;padding:0;background:#fff;overflow:hidden;width:${s.w}px;height:${s.h}px;}
    svg{display:block;width:${s.w}px;height:${s.h}px;}
  </style></head><body>${svgContent}</body></html>`;
  fs.writeFileSync(tmpHtml, html, 'utf8');
  execFileSync(chromePath, [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    `--force-device-scale-factor=${scale}`,
    `--window-size=${s.w},${s.h}`,
    `--screenshot=${outPng}`,
    `file:///${tmpHtml.replace(/\\/g, '/')}`,
  ]);
  fs.unlinkSync(tmpHtml);
  const stat = fs.statSync(outPng);
  console.log(`Rendered ${s.png}: ${stat.size} bytes (${s.w * scale}x${s.h * scale}px)`);
}
