import { NextRequest, NextResponse } from "next/server";
import { db, user } from "@/lib/server";
import { z } from "zod";
export async function GET() {
  try {
    const id = await user();
    const c = db();
    const [
      { data: me, error: meError },
      { data: profiles, error: profileError },
      { data: swipes },
      { data: blocks, error: blocksError },
      { data: matches },
      { data: notifications },
    ] = await Promise.all([
      c.from("profiles").select("*").eq("id", id).maybeSingle(),
      c.rpc("candidate_profiles", { p_actor: id }),
      c.from("swipes").select("target").eq("actor", id),
      c.from("blocks").select("*").or(`actor.eq.${id},target.eq.${id}`),
      c
        .from("matches")
        .select("*")
        .or(`first_user.eq.${id},second_user.eq.${id}`),
      c
        .from("notifications")
        .select("*")
        .eq("member", id)
        .order("created_at", { ascending: false })
        .limit(50),
    ]);
    if (meError || profileError || blocksError)
      throw Error("Database unavailable");
    const blocked = new Set(
      (blocks || []).map((b) => (b.actor === id ? b.target : b.actor)),
    );
    const excluded = new Set([
      ...(swipes || []).map((s) => s.target),
      ...blocked,
    ]);
    const candidates = (
      (profiles as { id: string; name: string; answers: string[] }[]) || []
    ).filter((p) => !excluded.has(p.id));
    const connections = await Promise.all(
      (matches || []).map(async (m) => {
        const other = m.first_user === id ? m.second_user : m.first_user;
        if (blocked.has(other)) return null;
        const { data: profile } = await c
          .from("profiles")
          .select("name,answers")
          .eq("id", other)
          .single();
        let email = null;
        if (m.first_consent && m.second_consent) {
          const { data: member } = await c
            .from("members")
            .select("email")
            .eq("id", other)
            .single();
          email = member?.email;
        }
        return {
          id: m.id,
          target: other,
          name: profile?.name,
          email,
          consent: m.first_user === id ? m.first_consent : m.second_consent,
        };
      }),
    );
    return NextResponse.json({
      me,
      candidates,
      connections: connections.filter(Boolean),
      notifications,
    });
  } catch {
    return NextResponse.json(
      { error: "Please sign in to load your community." },
      { status: 401 },
    );
  }
}
export async function POST(req: NextRequest) {
  try {
    if (req.headers.get("origin") !== `${req.nextUrl.protocol}//${req.headers.get("host")}`)
      return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
    const id = await user();
    const c = db();
    const action = z
      .object({
        action: z.enum([
          "accept",
          "skip",
          "consent",
          "block",
          "report",
          "read",
        ]),
        target: z.uuid(),
        reason: z.string().min(5).max(2000).optional(),
      })
      .parse(await req.json());
    if (action.action === "accept" || action.action === "skip") {
      const { data, error } = await c.rpc("connect_members", {
        p_actor: id,
        p_target: action.target,
        p_accept: action.action === "accept",
      });
      if (error) throw error;
      return NextResponse.json({ matched: data });
    }
    if (action.action === "consent") {
      const { data: m, error } = await c
        .from("matches")
        .select("*")
        .eq("id", action.target)
        .or(`first_user.eq.${id},second_user.eq.${id}`)
        .single();
      if (error || !m) throw Error("Match unavailable");
      const { error: update } = await c
        .from("matches")
        .update(
          m.first_user === id
            ? { first_consent: true }
            : { second_consent: true },
        )
        .eq("id", m.id);
      if (update) throw update;
    }
    if (action.action === "block") {
      const { error } = await c
        .from("blocks")
        .upsert({ actor: id, target: action.target });
      if (error) throw error;
    }
    if (action.action === "report") {
      if (!action.reason) throw Error("A reason is required");
      const { error } = await c
        .from("reports")
        .insert({ actor: id, target: action.target, reason: action.reason });
      if (error) throw error;
    }
    if (action.action === "read") {
      const { error } = await c
        .from("notifications")
        .update({ seen: true })
        .eq("id", action.target)
        .eq("member", id);
      if (error) throw error;
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to complete that action. Please try again." },
      { status: 400 },
    );
  }
}
