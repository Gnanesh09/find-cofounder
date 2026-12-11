import { embedding } from "@/lib/matching";
import { NextRequest, NextResponse } from "next/server";
import { db, user } from "@/lib/server";
import { z } from "zod";
export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== `${req.nextUrl.protocol}//${req.headers.get("host")}`)
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    const id = await user();
    const profile = z
      .object({
        name: z.string().min(1).max(100),
        answers: z.array(z.string().max(1500)).length(9),
      })
      .parse(await req.json());
    const { error } = await db()
      .from("profiles")
      .upsert({
        id,
        ...profile,
        embedding: embedding(profile.answers),
        updated_at: new Date().toISOString(),
      });
    if (error) throw error;
    return NextResponse.json({ saved: true });
  } catch {
    return NextResponse.json(
      {
        error: "Unable to save your profile. Check your session and try again.",
      },
      { status: 400 },
    );
  }
}
