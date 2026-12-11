import { NextRequest, NextResponse } from "next/server";
import { randomInt, createHmac } from "node:crypto";
import { SignJWT } from "jose";
import { z } from "zod";
import { db, mail, secret } from "@/lib/server";
const schema = z.object({
  email: z.email().max(254),
  code: z
    .string()
    .regex(/^\d{6}$/)
    .optional(),
});
export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== `${req.nextUrl.protocol}//${req.headers.get("host")}`)
      return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
    const parsed = schema.safeParse(await req.json());
    if (!parsed.success)
      return NextResponse.json(
        { error: "Enter a valid email and six-digit code." },
        { status: 400 },
      );
    const email = parsed.data.email.toLowerCase();
    const key = secret();
    const client = db();
    const hash = (value: string) =>
      createHmac("sha256", key)
        .update(email + ":" + value)
        .digest("hex");
    if (!parsed.data.code) {
      const transport = mail();
      const code = String(randomInt(100000, 1000000));
      const { data, error } = await client.rpc("issue_otp", {
        p_email: email,
        p_hash: hash(code),
      });
      if (error) throw error;
      if (!data)
        return NextResponse.json(
          { error: "Please wait one minute before requesting another code." },
          { status: 429 },
        );
      await transport.sendMail({
        from: process.env.SMTP_USER,
        to: email,
        subject: "Your Buildmate sign-in code",
        text: `Your code is ${code}. It expires in 10 minutes. If you did not request this, ignore this email.`,
      });
      return NextResponse.json({ sent: true });
    }
    const { data, error } = await client.rpc("verify_otp", {
      p_email: email,
      p_hash: hash(parsed.data.code),
    });
    if (error) throw error;
    if (!data)
      return NextResponse.json(
        { error: "Code expired or incorrect. Request a new code." },
        { status: 400 },
      );
    const token = await new SignJWT({})
      .setProtectedHeader({ alg: "HS256" })
      .setSubject(data)
      .setIssuedAt()
      .setExpirationTime("7d")
      .sign(key);
    const response = NextResponse.json({ verified: true });
    response.cookies.set("session", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 604800,
    });
    return response;
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    return NextResponse.json(
      {
        error:
          message.includes("configuration") || message.includes("configured")
            ? message
            : "Unable to complete sign-in. Please try again.",
      },
      { status: 503 },
    );
  }
}
export async function DELETE() {
  const r = NextResponse.json({ ok: true });
  r.cookies.set("session", "", { maxAge: 0, path: "/" });
  return r;
}
