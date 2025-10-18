"use client";

import { useState } from "react";
import { PDFDocument, degrees } from "pdf-lib";

export default function RotatePage() {
  const [file, setFile] = useState<File | null>(null);
  const [angle, setAngle] = useState<number>(90);
  const [ranges, setRanges] = useState<string>("");
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleRotate() {
    if (!file) {
      setError("Choose a PDF file first.");
      return;
    }
    setError(null);
    setIsWorking(true);
    try {
      const out = await rotatePdf(file, angle, ranges);
      downloadBlob(out, "rotated.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Rotate failed");
    } finally {
      setIsWorking(false);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Rotate PDF</h2>
      <div className="space-y-2">
        <label className="block text-sm">Choose a PDF</label>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      <div className="space-y-2">
        <label className="block text-sm">Angle</label>
        <select
          className="w-40 rounded-md border border-black/20 px-3 py-2 text-sm bg-transparent"
          value={angle}
          onChange={(e) => setAngle(parseInt(e.target.value, 10))}
        >
          <option value={90}>90° clockwise</option>
          <option value={180}>180°</option>
          <option value={270}>270° clockwise</option>
        </select>
      </div>
      <div className="space-y-2">
        <label className="block text-sm">Pages or ranges</label>
        <input
          type="text"
          placeholder="e.g. 1,3-5 (empty = all)"
          className="w-full max-w-sm rounded-md border border-black/20 px-3 py-2 text-sm bg-transparent"
          value={ranges}
          onChange={(e) => setRanges(e.target.value)}
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={handleRotate}
        disabled={isWorking}
        className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 text-sm disabled:opacity-50"
      >
        {isWorking ? "Working…" : "Rotate and Download"}
      </button>
    </div>
  );
}

async function rotatePdf(file: File, angle: number, ranges: string): Promise<Blob> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const doc = await PDFDocument.load(bytes);
  const total = doc.getPageCount();
  const indices = ranges.trim() ? parseRanges(ranges, total) : doc.getPageIndices();
  for (const i of indices) {
    const page = doc.getPage(i);
    page.setRotation(degrees(angle));
  }
  const outBytes = await doc.save();
  const ab = new ArrayBuffer(outBytes.byteLength);
  new Uint8Array(ab).set(outBytes);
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
    for (let i = start; i <= end; i++) set.add(i - 1);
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
