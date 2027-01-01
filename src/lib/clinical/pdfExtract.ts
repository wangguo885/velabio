'use client';

/**
 * 100% on-device PDF text extractor using local pdf.worker.min.mjs (zero server upload, zero CDN).
 * Dynamically imports pdfjs-dist so SSR never touches DOMMatrix or canvas.
 */
export async function extractTextFromPdfLocal(file: File): Promise<{ text: string; pages: number }> {
  const buffer = await file.arrayBuffer();
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const loadingTask = pdfjs.getDocument({ data: buffer });
  const doc = await loadingTask.promise;
  const maxPages = Math.min(doc.numPages, 15);
  const chunks: string[] = [];

  for (let pageNum = 1; pageNum <= maxPages; pageNum += 1) {
    const page = await doc.getPage(pageNum);
    const content = await page.getTextContent();
    let lastY: number | null = null;
    const lineParts: string[] = [];

    for (const item of content.items) {
      if (!('str' in item)) continue;
      const y = Array.isArray(item.transform) ? Math.round(item.transform[5]) : null;
      if (lastY !== null && y !== null && Math.abs(y - lastY) > 4) {
        chunks.push(lineParts.join(' '));
        lineParts.length = 0;
      }
      if (item.str.trim()) lineParts.push(item.str);
      lastY = y;
    }
    if (lineParts.length > 0) chunks.push(lineParts.join(' '));
  }

  return { text: chunks.join('\n'), pages: doc.numPages };
}
