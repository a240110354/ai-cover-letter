// Minimal dependency-free PDF writer used by the generator's "Download PDF"
// action. Emits a standards-compliant, text-only PDF (Helvetica, WinAnsi) so
// the visitor keeps the letter as a real file without any library. Runs in
// the browser, on the already-generated letter — nothing is uploaded.

const PAGE_W = 612;
const PAGE_H = 792;
const MARGIN = 72;
const LINE_H = 16;
const FONT_SIZE = 11;
const MAX_LINES = Math.floor((PAGE_H - MARGIN * 2) / LINE_H);
const WRAP_AT = 92;

function toWinAnsi(text: string): string {
  return text
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, "-")
    .replace(/\u2026/g, "...")
    .replace(/\u2022/g, "-")
    .replace(/\u00A0/g, " ")
    .replace(/[^\x20-\x7E]/g, "");
}

function escapePdf(text: string): string {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrap(text: string, max: number): string[] {
  const out: string[] = [];
  for (const paragraph of text.split("\n")) {
    if (!paragraph.trim()) {
      out.push("");
      continue;
    }
    let current = "";
    for (const word of paragraph.split(/\s+/)) {
      const candidate = current ? `${current} ${word}` : word;
      if (candidate.length <= max) {
        current = candidate;
        continue;
      }
      if (current) out.push(current);
      if (word.length > max) {
        for (let i = 0; i < word.length; i += max) out.push(word.slice(i, i + max));
        current = "";
      } else {
        current = word;
      }
    }
    if (current) out.push(current);
  }
  return out;
}

export function letterPdfBytes(letter: string): Uint8Array {
  const lines = wrap(toWinAnsi(letter), WRAP_AT);
  const pages: string[][] = [];
  for (let i = 0; i < Math.max(lines.length, 1); i += MAX_LINES) {
    pages.push(lines.slice(i, i + MAX_LINES));
  }
  if (!pages.length) pages.push([""]);

  const objects: string[] = [];
  const pageIds = pages.map((_, i) => 4 + i * 2);
  objects[1] = "<< /Type /Catalog /Pages 2 0 R >>";
  objects[2] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(" ")}] /Count ${pages.length} >>`;
  objects[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>";

  pages.forEach((pageLines, i) => {
    const pageId = pageIds[i] ?? 4;
    const contentId = pageId + 1;
    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] ` +
      `/Resources << /Font << /F1 3 0 R >> >> /Contents ${contentId} 0 R >>`;
    let ops = "";
    let y = PAGE_H - MARGIN;
    for (const line of pageLines) {
      ops += `1 0 0 1 ${MARGIN} ${y} Tm (${escapePdf(line)}) Tj\n`;
      y -= LINE_H;
    }
    const stream = `BT\n/F1 ${FONT_SIZE} Tf\n${ops}ET`;
    objects[contentId] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  });

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = pdf.length;
    pdf += `${i} 0 obj\n${objects[i] ?? ""}\nendobj\n`;
  }
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;
  for (let i = 1; i < objects.length; i++) {
    pdf += `${String(offsets[i] ?? 0).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  const bytes = new Uint8Array(pdf.length);
  for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
  return bytes;
}

export function downloadLetterPdf(letter: string, applicantName: string): void {
  const bytes = letterPdfBytes(letter);
  const slug =
    (applicantName || "cover-letter")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "cover-letter";
  const blob = new Blob([bytes.buffer as ArrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cover-letter-${slug}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
