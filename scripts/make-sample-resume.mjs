import { writeFileSync } from "node:fs";

const lines = [
  "Avery Vale - Fictional demo resume",
  "Grade 11 | Northfield Learning Studio (fictional)",
  "Research interest: environmental science and urban climate",
  "Project: Measuring shade in public spaces",
  "Used a handheld thermometer to compare pavement temperatures",
  "in shaded and unshaded locations at different times of day.",
  "Recorded observations in a spreadsheet and charted the data.",
  "Skills: data collection, spreadsheets, data visualization",
];
const stream = "BT /F1 12 Tf 56 735 Td 22 TL " + lines.map(line =>
  `(${line.replace(/[()\\]/g, "\\$&")}) Tj T*`).join(" ") + " ET";
const objects = [
  "<< /Type /Catalog /Pages 2 0 R >>",
  "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
  "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
  "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
];
let pdf = "%PDF-1.4\n";
const offsets = objects.map((object, i) => {
  const offset = pdf.length;
  pdf += `${i + 1} 0 obj\n${object}\nendobj\n`;
  return offset;
});
const xref = pdf.length;
pdf += `xref\n0 6\n0000000000 65535 f \n${offsets.map(n => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
writeFileSync(new URL("../fixtures/fictional-resume.pdf", import.meta.url), pdf);
