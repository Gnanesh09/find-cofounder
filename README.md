# Buildmate

Next.js and Tailwind cofounder discovery application. Run `npm ci` and `npm run dev -- --hostname 0.0.0.0`.

## Configuration

Copy `.env.example` to `.env.local` and supply values securely. SESSION_SECRET must be at least 32 random characters. SMTP_PASSWORD is a Gmail app password. Execute `supabase/schema.sql` in your Supabase SQL editor. Tables use RLS with no public access. Server routes use the service role. Never expose this key to browser code.

## Implementation status

The public discovery screen contains explicitly labeled illustrative profiles. Email OTP routes implement hashed codes, expiry, atomic consumption, five-attempt limits, resend cooldown, and seven-day HttpOnly JWT sessions. Onboarding saves nine answers through an authenticated endpoint. SQL includes pgvector and foundation tables for matches, blocks, reports, and notifications.

Authenticated dashboard supports real candidate retrieval, mutual-match transactions, explicit bilateral email consent, block/report actions, notification history, and profile edits. Compatibility explanations use Groq on request. Notifications refresh every 30 seconds.

Private PDF resume upload and owner-only signed downloads are included.

Candidate retrieval uses pgvector with free deterministic lexical embeddings. These measure word overlap and do not provide semantic understanding. Groq adds on-demand qualitative scoring.

Pending implementation: automatic AI ranking, new-candidate email jobs, websocket delivery, final avatar images, and adaptive onboarding. Live authentication, persistence, AI and two-account flows require supplied services and SQL migration. These have not been integration-tested. Do not deploy this as a completed matching service.

In Codex Cloud, start the app with `NODE_USE_ENV_PROXY=1 npm run dev -- --hostname 0.0.0.0` so server fetch requests use the managed proxy. Groq defaults to `openai/gpt-oss-20b`, verified against the live API. Override with GROQ_MODEL if needed. SMTP connections on ports 465 and 587 could not complete in this Cloud environment and need verification in a host with SMTP egress.

## Diagnosing sign-in failures

The sign-in response includes a safe diagnostic code. The server also logs its failing stage and an allowlisted error code, without email addresses, OTPs, or credentials.

- `EMAIL_EAUTH` means SMTP authentication was rejected. For Gmail, use the full email address and an app password.
- `EMAIL_ESOCKET`, `EMAIL_EDNS`, or `EMAIL_ETIMEDOUT` indicate an SMTP connection problem. Verify outbound SMTP access on the machine running Next.js. `SMTP_PORT=587` uses required STARTTLS. The default 465 uses TLS from connection start.
- `DATABASE_UNAVAILABLE` means the database request failed. In Codex Cloud, use `NODE_USE_ENV_PROXY=1` with Node 24. On other hosts, check the configured Supabase URL, server key, and network access.

Local development needs its own `.env.local` file. Variables saved in Codex environment settings are supplied to the cloud machine. Restart Next.js after changing variables.
