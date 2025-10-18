"use client";

import { useState } from "react";
import { PDFDocument } from "pdf-lib";

export default function MergePage() {
  const [files, setFiles] = useState<FileList | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleMerge() {
    if (!files || files.length < 2) {
      setError("Select at least two PDF files.");
      return;
    }
    setError(null);
    setIsMerging(true);
    try {
      const out = await mergePdfs([...files]);
      downloadBlob(out, "merged.pdf");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Merge failed");
    } finally {
      setIsMerging(false);
    }
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Merge PDFs</h2>
      <div className="space-y-2">
        <label className="block text-sm">Choose PDFs (order preserved)</label>
        <input
          type="file"
          accept="application/pdf"
          multiple
          onChange={(e) => setFiles(e.target.files)}
        />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={handleMerge}
        disabled={isMerging}
        className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 text-sm disabled:opacity-50"
      >
        {isMerging ? "Merging…" : "Merge and Download"}
      </button>
    </div>
  );
}

async function mergePdfs(files: File[]): Promise<Blob> {
  const outDoc = await PDFDocument.create();
  for (const file of files) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const src = await PDFDocument.load(bytes);
    const pageIndices = src.getPageIndices();
    const copied = await outDoc.copyPages(src, pageIndices);
    copied.forEach((p) => outDoc.addPage(p));
  }
  const mergedBytes = await outDoc.save();
  const ab = new ArrayBuffer(mergedBytes.byteLength);
  new Uint8Array(ab).set(mergedBytes);
  return new Blob([ab], { type: "application/pdf" });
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
