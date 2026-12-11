import { NextRequest, NextResponse } from "next/server";
import { db, user } from "@/lib/server";
export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== `${req.nextUrl.protocol}//${req.headers.get("host")}`)
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    const id = await user();
    const form = await req.formData();
    const file = form.get("file");
    if (
      !(file instanceof File) ||
      file.size > 5 * 1024 * 1024 ||
      file.type !== "application/pdf"
    )
      return NextResponse.json(
        { error: "Choose a PDF up to 5 MB." },
        { status: 400 },
      );
    const buffer = Buffer.from(await file.arrayBuffer());
    if (buffer.subarray(0, 5).toString() !== "%PDF-")
      return NextResponse.json(
        { error: "This file is not a valid PDF." },
        { status: 400 },
      );
    const { error } = await db()
      .storage.from("resumes")
      .upload(`${id}/resume.pdf`, buffer, {
        upsert: true,
        contentType: "application/pdf",
      });
    if (error) throw error;
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to upload your résumé. Please try again." },
      { status: 503 },
    );
  }
}
export async function GET() {
  try {
    const id = await user();
    const { data, error } = await db()
      .storage.from("resumes")
      .createSignedUrl(`${id}/resume.pdf`, 60);
    if (error) throw error;
    return NextResponse.json({ url: data.signedUrl });
  } catch {
    return NextResponse.json(
      { error: "No résumé available." },
      { status: 404 },
    );
  }
}
