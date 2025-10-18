import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof Blob)) {
      return new NextResponse("No file provided", { status: 400 });
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const pdfParse = (await import("pdf-parse")).default as (b: Buffer) => Promise<{ text: string }>;
    const result = await pdfParse(buffer);
    return NextResponse.json({ text: result.text ?? "" });
  } catch (err) {
    console.error(err);
    return new NextResponse("Failed to extract text", { status: 500 });
  }
}
