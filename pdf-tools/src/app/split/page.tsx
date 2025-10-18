"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function SplitPage() {
  const [file, setFile] = useState<File | null>(null);
  const [ranges, setRanges] = useState<string>("");
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSplit() {
    if (!file) {
      setError("Choose a PDF file first.");
      return;
    }
    setError(null);
    setIsWorking(true);
    try {
      const out = await extractRanges(file, ranges);
      downloadBlob(out, "extracted.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Split failed");
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Split PDF (extract pages)</h2>
      <div className="space-y-2">
        <label className="block text-sm">Choose a PDF</label>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      <div className="space-y-2">
        <label className="block text-sm">Pages or ranges</label>
        <input
          type="text"
          placeholder="e.g. 1,3-5"
          className="w-full max-w-sm rounded-md border border-black/20 px-3 py-2 text-sm bg-transparent"
          value={ranges}
          onChange={(e) => setRanges(e.target.value)}
        />
        <p className="text-xs text-black/60 dark:text-white/60">Leave empty to extract all pages.</p>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={handleSplit}
        disabled={isWorking}
        className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 text-sm disabled:opacity-50"
      >
        {isWorking ? "Working…" : "Extract and Download"}
      </button>
    </div>
  );
}

async function extractRanges(file: File, ranges: string): Promise<Blob> {
  const srcBytes = new Uint8Array(await file.arrayBuffer());
  const src = await PDFDocument.load(srcBytes);
  const total = src.getPageCount();
  const indices = ranges.trim() ? parseRanges(ranges, total) : src.getPageIndices();
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, indices);
  copied.forEach((p) => out.addPage(p));
  const bytes = await out.save();
  const ab = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(ab).set(bytes);
  return new Blob([ab], { type: "application/pdf" });
}

function parseRanges(input: string, total: number): number[] {
  const parts = input.split(/\s*,\s*/).filter(Boolean);
  const set = new Set<number>();
  for (const part of parts) {
    const m = part.match(/^([0-9]+)(?:-([0-9]+))?$/);
    if (!m) throw new Error(`Invalid range: ${part}`);
    let start = parseInt(m[1], 10);
    let end = m[2] ? parseInt(m[2], 10) : start;
    if (start < 1 || end < 1 || start > total || end > total) {
      throw new Error(`Range out of bounds: ${part}`);
    }
    if (start > end) [start, end] = [end, start];
    for (let i = start; i <= end; i++) set.add(i - 1); // to 0-based
  }
  return [...set].sort((a, b) => a - b);
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
