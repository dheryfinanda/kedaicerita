// LEGACY / INACTIVE: this alternative PDF implementation is not loaded by index.html.
// It requires /assets/rekam-psikologis-klinis-dewasa-template.pdf, which is not present.
// The active A4 export currently uses the print-based implementation in rekam-klinis-dewasa.js.
(() => {
  "use strict";
  const TEMPLATE_URL = "/assets/rekam-psikologis-klinis-dewasa-template.pdf";
  const PDF_LIB_URL = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
  const field = id => document.getElementById("record-" + id)?.value || "";
  const clean = value => String(value || "").replace(/\r/g, "").replace(/[–—]/g, "-").replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/•/g, "-").replace(/[^\x09\x0A\x0D\x20-\xFF]/g, "");
  let pdfLibPromise;
  function loadPdfLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (!pdfLibPromise) pdfLibPromise = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = PDF_LIB_URL; s.onload = () => window.PDFLib ? resolve(window.PDFLib) : reject(new Error("Pustaka PDF tidak tersedia."));
      s.onerror = () => reject(new Error("Gagal memuat pustaka PDF. Periksa koneksi internet."));
      document.head.appendChild(s);
    });
    return pdfLibPromise;
  }
  function wrapText(text, font, size, maxWidth) {
    const paragraphs = clean(text).split("\n");
    const lines = [];
    for (const paragraph of paragraphs) {
      if (!paragraph.trim()) { lines.push(""); continue; }
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? line + " " + word : word;
        if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
          lines.push(line); line = word;
        } else line = candidate;
      }
      if (line) lines.push(line);
    }
    return lines;
  }
  function put(page, font, text, x, top, width, height, size = 8) {
    if (!text) return;
    const lines = wrapText(text, font, size, width);
    const lineHeight = size * 1.25;
    const maxLines = Math.max(1, Math.floor(height / lineHeight));
    lines.slice(0, maxLines).forEach((line, i) => {
      if (!line) return;
      page.drawText(line, { x, y: page.getHeight() - top - size - i * lineHeight, size, font, color: PDFLib.rgb(0.12, 0.17, 0.24), maxWidth: width });
    });
  }
  async function generate() {
    const button = document.getElementById("btn-generate-adult-record");
    const oldText = button?.textContent;
    if (button) { button.disabled = true; button.textContent = "Menyiapkan PDF..."; }
    try {
      const [PDFLib] = await Promise.all([loadPdfLib()]);
      const response = await fetch(TEMPLATE_URL, { cache: "no-store" });
      if (!response.ok) throw new Error("Template PDF asli tidak ditemukan (" + response.status + ").");
      const bytes = await response.arrayBuffer();
      const doc = await PDFLib.PDFDocument.load(bytes);
      const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
      const pages = doc.getPages();
      if (pages.length !== 5) throw new Error("Template harus terdiri dari 5 halaman.");
      const d = Object.fromEntries([
        "recordNo","examDate","psychologist","license","clientName","gender","birth","age","education","marital","occupation","ethnicity","address","phone","emergency","referralSource","clientSignature","psychologistSignature",
        "chiefComplaint","onset","impact","family","educationWorkHistory","relationships","medicalHistory","substances","suicideRisk","harmRisk","appearance","mood","speechThought","perception","cognition","insight",
        "test1","test2","test3","test4","predisposing","precipitating","perpetuating","protective","diagnosis","shortTerm","longTerm","therapy","referralPrognosis","soapDate","subjective","objective","assessment","plan"
      ].map(k => [k, field(k)]));
      const p = pages;
      // Halaman 1: metadata, tanda tangan, dan identitas demografis pada lembar asli.
      [["recordNo",180,138,105],["examDate",410,138,125],["psychologist",180,161,105],["license",410,161,125],
       ["clientSignature",112,520,137],["psychologistSignature",347,520,137],
       ["clientName",165,607,52],["gender",365,607,165],["birth",165,631,52],["age",365,631,165],
       ["education",165,654,52],["marital",365,654,165],["occupation",165,678,52],["ethnicity",365,678,165],
       ["address",165,701,365],["phone",165,725,52],["emergency",365,725,165],["referralSource",210,748,330]
      ].forEach(([k,x,y,w]) => put(p[0],font,d[k],x,y,w,17,7.5));
      // Halaman 2: keluhan, anamnesis, skrining risiko, dan tiga aspek status mental.
      [["chiefComplaint",65,165,465,48],["onset",65,252,465,34],["impact",65,323,465,46],
       ["family",210,418,325,32],["educationWorkHistory",210,455,325,32],["relationships",210,492,325,30],
       ["medicalHistory",210,529,325,32],["substances",210,568,325,32],["suicideRisk",210,605,325,16],["harmRisk",210,620,325,16],
       ["appearance",210,704,325,20],["mood",210,728,325,20],["speechThought",210,752,325,34]
      ].forEach(([k,x,y,w,h]) => put(p[1],font,d[k],x,y,w,h,7.2));
      // Halaman 3: lanjutan pemeriksaan status mental pada kolom temuan asli.
      [["perception",210,58,325,27],["cognition",210,95,325,32],["insight",210,132,325,28]]
        .forEach(([k,x,y,w,h]) => put(p[2],font,d[k],x,y,w,h,7.5));
      // Halaman 4: tabel alat tes (empat baris), formulasi 4P, rencana, dan SOAP S/O.
      [d.test1,d.test2,d.test3,d.test4].forEach((v,i) => {
        const y = 116 + i * 34;
        const parts = String(v || "").split("|");
        put(p[3],font,parts[0] || v,60,y,132,25,7);
        put(p[3],font,parts[1] || "",200,y,65,25,7);
        put(p[3],font,parts[2] || "",275,y,88,25,7);
        put(p[3],font,parts[3] || "",370,y,160,25,7);
      });
      [["predisposing",245,278,285,54],["precipitating",245,330,285,48],["perpetuating",245,378,285,49],["protective",245,426,285,48],["diagnosis",245,474,285,28],
       ["shortTerm",240,536,290,24],["longTerm",240,563,290,24],["therapy",206,591,330,32],["referralPrognosis",245,628,290,31],
       ["soapDate",245,706,290,22],["subjective",245,730,290,25],["objective",245,759,290,28]
      ].forEach(([k,x,y,w,h]) => put(p[3],font,d[k],x,y,w,h,7.2));
      // Halaman 5: A dan P pada halaman lanjutan template.
      put(p[4],font,d.assessment,80,58,450,48,8);
      put(p[4],font,d.plan,80,87,450,42,8);
      const output = await doc.save();
      const blob = new Blob([output], {type:"application/pdf"});
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = "Rekam-Psikologis-Klinis-Dewasa-" + clean(window.state?.clientId || "Klien").replace(/\s+/g,"-") + ".pdf";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      const status = document.getElementById("record-status");
      if (status) status.textContent = "PDF dibuat menggunakan template asli 5 halaman A4.";
    } catch (error) {
      const status = document.getElementById("record-status");
      if (status) { status.textContent = error.message || "Gagal membuat PDF."; status.classList.add("text-red-600"); }
      console.error("Adult clinical PDF generation:", error);
    } finally {
      if (button) { button.disabled = false; button.textContent = oldText || "Buat PDF / Cetak"; }
    }
  }
  document.addEventListener("click", event => {
    if (event.target?.closest?.("#btn-generate-adult-record")) {
      event.preventDefault(); event.stopImmediatePropagation(); generate();
    }
  }, true);
})();