import "server-only";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
export function db() {
  if (!process.env.SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY)
    throw Error("Database configuration is pending. Please try again later.");
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } },
  );
}
export function secret() {
  if (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 32)
    throw Error("Authentication configuration is pending.");
  return new TextEncoder().encode(process.env.SESSION_SECRET);
}
export function mail() {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASSWORD)
    throw Error("Email delivery is being configured. Please try again later.");
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT || 465),
    secure: (process.env.SMTP_PORT || "465") === "465",
    requireTLS: true,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
}
export async function user() {
  const token = (await cookies()).get("session")?.value;
  if (!token) throw Error("Please log in.");
  const { payload } = await jwtVerify(token, secret(), {
    algorithms: ["HS256"],
  });
  return payload.sub!;
}
