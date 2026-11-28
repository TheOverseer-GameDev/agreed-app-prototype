/* Shared statement-PDF engine: pdf.js + the money-tools column parser.
   Copied from /workspace/money-tools/converter on 20 Nov 2026. Runs on-device only. */
import * as pdfjsLib from "./pdf.min.mjs";
import { parseStatement, extractPages, detectBank } from "./parsers.js";

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL("./pdf.worker.min.mjs", import.meta.url).href;

let worker = null;
function getWorker() {
  if (!worker) worker = new pdfjsLib.PDFWorker({ name: "agreed-stmt-pdf" });
  return worker;
}

export async function parsePdfBuffer(data) {
  const pdf = await pdfjsLib.getDocument({
    data,
    worker: getWorker(),
    isEvalSupported: false,
    disableFontFace: true,
    useSystemFonts: false,
    verbosity: 0
  }).promise;
  try {
    const pages = await extractPages(pdf);
    const res = parseStatement(pages);
    return res;
  } finally {
    try { await pdf.destroy(); } catch (e) {}
  }
}

export { parseStatement, extractPages, detectBank };
