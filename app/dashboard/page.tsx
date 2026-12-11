"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  Heart,
  ArrowRight,
  X,
  Bell,
  User,
  Compass,
  Shield,
} from "lucide-react";
type Profile = { id: string; name: string; answers: string[] };
type Connection = {
  id: string;
  target: string;
  name: string;
  email: string | null;
  consent: boolean;
};
type Notification = { id: string; message: string; seen: boolean };
type Community = {
  me: Profile | null;
  candidates: Profile[];
  connections: Connection[];
  notifications: Notification[];
};
export default function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState<Community | null>(null);
  const [tab, setTab] = useState("Discover");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [rating, setRating] = useState<{
    score: number;
    reasons: string[];
  } | null>(null);
  async function rate(target: string) {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/compatibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.error);
      setRating(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "AI unavailable");
    } finally {
      setBusy(false);
    }
  }
  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/community");
      if (!r.ok) throw Error((await r.json()).error);
      setData(await r.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to load.");
    }
  }, []);
  useEffect(() => {
    void load();
    const timer = setInterval(() => void load(), 30000);
    return () => clearInterval(timer);
  }, [load]);
  async function action(action: string, target: string, reason?: string) {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/community", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, target, reason }),
      });
      const result = await r.json();
      if (!r.ok) throw Error(result.error);
      setRating(null);
      setNotice(
        result.matched
          ? "It’s a match! You can both choose to share your email."
          : action === "report"
            ? "Report submitted. Thank you."
            : "",
      );
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      setBusy(false);
    }
  }
  const p = data?.candidates[0];
  return (
    <div className="shell">
      <aside>
        <Link className="brand" href="/dashboard">
          <span className="brandmark">b.</span>buildmate
        </Link>
        <div className="navlabel">YOUR NEXT CHAPTER</div>
        <nav>
          {[
            [Compass, "Discover"],
            [Heart, "Connections"],
            [Bell, "Notifications"],
            [User, "My profile"],
          ].map(([Icon, label]) => (
            <button
              key={String(label)}
              className={tab === label ? "active" : ""}
              onClick={() => setTab(String(label))}
            >
              {typeof Icon !== "string" && <Icon size={19} />} {String(label)}
            </button>
          ))}
        </nav>
        <div className="sidebottom">
          <button
            onClick={async () => {
              await fetch("/api/auth", { method: "DELETE" });
              router.push("/");
            }}
          >
            Sign out
          </button>
        </div>
      </aside>
      <main>
        <header>
          <span>Swipe. Match. Build.</span>
          <span>{data?.me?.name}</span>
        </header>
        <section className="content">
          <h1>{tab === "Discover" ? "Find your kind of builder." : tab}</h1>
          {error && (
            <div role="alert" className="error">
              {error}{" "}
              <button
                onClick={() => {
                  setError("");
                  void load();
                }}
              >
                Retry
              </button>
              <Link href="/">Sign in</Link>
            </div>
          )}
          {notice && <p role="status">{notice}</p>}
          {!data && !error && <p role="status">Finding your people…</p>}
          {data && !data.me && (
            <div className="empty">
              <h2>Let’s get to know you.</h2>
              <Link className="connect" href="/onboarding">
                Complete your profile
              </Link>
            </div>
          )}
          {data?.me &&
            tab === "Discover" &&
            (p ? (
              <article
                className="profile"
                style={{ maxWidth: 600, margin: "30px auto" }}
              >
                <div className="portrait" style={{ background: "#e4eadb" }}>
                  <div className="portraitshape">
                    {p.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="portraitcaption">
                    Meet your next
                    <br />
                    collaborator.
                  </div>
                </div>
                <div className="profilebody">
                  <h2>{p.name}</h2>
                  <button
                    className="connect"
                    disabled={busy}
                    onClick={() => rate(p.id)}
                  >
                    {busy ? "Working…" : "Explain our compatibility"}
                  </button>
                  {rating && (
                    <div className="compat">
                      <h3
                        style={{
                          color:
                            rating.score >= 75
                              ? "#4c7939"
                              : rating.score >= 45
                                ? "#9c7621"
                                : "#a44238",
                        }}
                      >
                        {rating.score}% compatibility{" "}
                        {rating.score >= 80 && "· Recommended"}
                      </h3>
                      {rating.reasons.map((reason) => (
                        <p key={reason}>{reason}</p>
                      ))}
                      <small>AI estimate based on your profiles.</small>
                    </div>
                  )}
                  {[
                    "",
                    "Skills",
                    "Interests",
                    "Building",
                    "Ambition",
                    "Availability",
                    "Working preferences",
                    "Handling challenges",
                    "Portfolio",
                  ]
                    .slice(1)
                    .map((label, i) => (
                      <div className="details" key={label}>
                        <b>{label}</b>
                        <p>{p.answers[i + 1] || "Not added yet"}</p>
                      </div>
                    ))}
                  <div className="actions">
                    <button
                      className="skip"
                      disabled={busy}
                      onClick={() => action("skip", p.id)}
                    >
                      <X />
                      Skip
                    </button>
                    <button
                      className="connect"
                      disabled={busy}
                      onClick={() => action("accept", p.id)}
                    >
                      <Heart />
                      Connect
                    </button>
                  </div>
                  <div className="actions">
                    <button
                      disabled={busy}
                      onClick={() => action("block", p.id)}
                    >
                      <Shield size={15} />
                      Block
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        const reason = prompt(
                          "What would you like to report? Please include at least 5 characters.",
                        );
                        if (reason) void action("report", p.id, reason);
                      }}
                    >
                      Report
                    </button>
                  </div>
                </div>
              </article>
            ) : (
              <div className="empty">
                <span className="emptyicon">
                  <Compass />
                </span>
                <h2>Hey builder, good things take a little time.</h2>
                <p>
                  There are no new people to show right now. Check back as the
                  community grows.
                </p>
              </div>
            ))}
          {data &&
            tab === "Connections" &&
            (data.connections.length ? (
              data.connections.map((m) => (
                <article
                  className="compat"
                  key={m.id}
                  style={{ marginTop: 20 }}
                >
                  <h2>{m.name}</h2>
                  {m.email ? (
                    <Link className="connect" href={"mailto:" + m.email}>
                      {m.email}
                      <ArrowRight size={16} />
                    </Link>
                  ) : (
                    <>
                      <p>
                        Your emails become visible only when you both explicitly
                        agree.
                      </p>
                      <button
                        className="connect"
                        disabled={busy || m.consent}
                        onClick={() => action("consent", m.id)}
                      >
                        {m.consent
                          ? "Your consent is saved. Waiting for theirs."
                          : "I agree to share my email with this person"}
                      </button>
                    </>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => action("block", m.target)}
                  >
                    Block
                  </button>
                </article>
              ))
            ) : (
              <div className="empty">
                <Heart />
                <h2>Your next hello is ahead.</h2>
                <p>
                  When you both choose to connect, your match will appear here.
                </p>
              </div>
            ))}
          {data &&
            tab === "Notifications" &&
            (data.notifications.length ? (
              data.notifications.map((n) => (
                <article
                  className="compat"
                  style={{ marginTop: 15 }}
                  key={n.id}
                >
                  <p>{n.message}</p>
                  {!n.seen && (
                    <button onClick={() => action("read", n.id)}>
                      Mark as read
                    </button>
                  )}
                </article>
              ))
            ) : (
              <div className="empty">
                <Bell />
                <h2>You’re all caught up.</h2>
              </div>
            ))}
          {data && tab === "My profile" && (
            <div className="empty">
              <h2>{data.me?.name}</h2>
              <p>Keep your ambitions, availability, and skills up to date.</p>
              <Link className="connect" href="/onboarding">
                Edit profile
                <ArrowRight size={18} />
              </Link>
              <label className="skip">
                Upload résumé (PDF, up to 5 MB)
                <input
                  type="file"
                  accept="application/pdf"
                  disabled={busy}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setBusy(true);
                    setError("");
                    try {
                      const form = new FormData();
                      form.set("file", file);
                      const r = await fetch("/api/resume", {
                        method: "POST",
                        body: form,
                      });
                      if (!r.ok) throw Error((await r.json()).error);
                      setNotice("Résumé uploaded securely.");
                    } catch (e) {
                      setError(
                        e instanceof Error ? e.message : "Upload failed",
                      );
                    } finally {
                      setBusy(false);
                    }
                  }}
                />
              </label>
              <button
                onClick={async () => {
                  const r = await fetch("/api/resume");
                  const result = await r.json();
                  if (r.ok)
                    window.open(result.url, "_blank", "noopener,noreferrer");
                  else setError(result.error);
                }}
              >
                View my résumé
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
