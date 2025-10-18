"use client";

import { useState } from "react";

export default function ExtractTextPage() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState<string>("");
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleExtract() {
    if (!file) {
      setError("Choose a PDF file first.");
      return;
    }
    setError(null);
    setIsWorking(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/extract-text", { method: "POST", body: form });
      if (!res.ok) throw new Error("Extraction failed");
      const data: { text: string } = await res.json();
      setText(data.text || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Extraction failed");
    } finally {
      setIsWorking(false);
    }
  }

  function downloadText() {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extracted.txt";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold">Extract Text</h2>
      <div className="space-y-2">
        <label className="block text-sm">Choose a PDF</label>
        <input type="file" accept="application/pdf" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      <button
        onClick={handleExtract}
        disabled={isWorking}
        className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 text-sm disabled:opacity-50"
      >
        {isWorking ? "Working…" : "Extract"}
      </button>
      <div>
        <label className="block text-sm mb-1">Result</label>
        <textarea
          className="w-full h-64 max-w-3xl rounded-md border border-black/20 p-2 text-sm bg-transparent"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="mt-2">
          <button
            onClick={downloadText}
            disabled={!text}
            className="inline-flex items-center rounded-md bg-black text-white px-4 py-2 text-sm disabled:opacity-50"
          >
            Download .txt
          </button>
        </div>
      </div>
    </div>
  );
}
