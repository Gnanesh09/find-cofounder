"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Check,
  X,
  Compass,
  Heart,
  Bell,
  User,
  Layers,
  MoveUpRight,
  Sparkles,
  Shield,
  Mail,
} from "lucide-react";
const people = [
  {
    name: "Alex Morgan",
    role: "Full-stack engineer",
    place: "San Francisco, CA",
    initial: "AM",
    color: "#dce8dd",
    score: 94,
    skills: ["Engineering", "AI / ML", "Product thinking"],
    bio: "Turning complex problems into simple products. Looking for a design-minded cofounder to make something people genuinely love.",
    idea: "Making everyday work feel a little less like work.",
    style: "Build, learn, repeat",
    hours: "20–30 hours / week",
  },
  {
    name: "Jamie Chen",
    role: "Product designer",
    place: "Austin, TX",
    initial: "JC",
    color: "#e8ded5",
    score: 89,
    skills: ["UX design", "Research", "Brand strategy"],
    bio: "A designer with a builder’s mindset. I care about the details, talk to users early, and believe the best ideas start with a good conversation.",
    idea: "Better tools for independent creative businesses.",
    style: "Thoughtful experimentation",
    hours: "15–20 hours / week",
  },
  {
    name: "Sam Rivera",
    role: "Growth & strategy",
    place: "London, UK",
    initial: "SR",
    color: "#dde1ee",
    score: 86,
    skills: ["Growth", "Strategy", "Community"],
    bio: "Finding the first ten customers is my favorite part. Ready to partner with someone who loves shipping as much as I love talking to people.",
    idea: "Helping small communities do big things.",
    style: "People first",
    hours: "Full-time",
  },
];
export default function Home() {
  const router = useRouter();
  const [tab, setTab] = useState("Discover");
  const [index, setIndex] = useState(0);
  const [modal, setModal] = useState(false);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState(false);
  const p = people[index % people.length];
  async function auth() {
    setBusy(true);
    setError("");
    try {
      const r = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: sent ? code : undefined }),
      });
      const d = await r.json();
      if (!r.ok) throw Error(d.error);
      if (sent) {
        router.push("/onboarding");
      } else setSent(true);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="shell">
      <aside>
        <Link className="brand" href="/">
          {" "}
          <span className="brandmark">b.</span> buildmate
          <span className="branddot">✳</span>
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
              className={tab === label ? "active" : ""}
              key={String(label)}
              onClick={() => setTab(String(label))}
            >
              {typeof Icon !== "string" && <Icon size={20} />}
              <span>{String(label)}</span>
              {label === "Discover" && <span className="smallDot" />}
            </button>
          ))}
        </nav>
        <div className="sidebottom">
          <div className="tinyflower">✳</div>
          <h3>
            Great things start
            <br />
            with the right people.
          </h3>
          <p>
            Your next cofounder could
            <br />
            be one hello away.
          </p>
          <div className="line" />
          <button className="account" onClick={() => setModal(true)}>
            <span className="avatar small">You</span>
            <span>
              Make yourself at home<small>Create your free profile</small>
            </span>
            <ArrowUpRight size={16} />
          </button>
        </div>
      </aside>
      <main>
        <header>
          <span>A little chemistry. A lot of possibility.</span>
          <button onClick={() => setModal(true)}>
            Join the community <ArrowUpRight size={15} />
          </button>
        </header>
        <section className="content">
          <div className="eyebrow">
            <span /> BUILT FOR PEOPLE WHO BUILD
          </div>
          <div className="heading">
            <div>
              <h1>
                {tab === "Discover" ? (
                  <>
                    Your next big thing
                    <br />
                    starts with <span>a person.</span>
                  </>
                ) : (
                  tab
                )}
              </h1>
              <p>
                {tab === "Discover"
                  ? "Find your complementary skills. Share your ambition. Build together."
                  : "A good connection is the beginning of something great."}
              </p>
            </div>
            <div className="tagline">
              Swipe.
              <br />
              Match.
              <br />
              <strong>Build.</strong>
              <MoveUpRight size={28} />
            </div>
          </div>
          {tab === "Discover" ? (
            <>
              <div className="sectionbar">
                <div>
                  <strong>Discover your people</strong>
                  <span className="pill">A glimpse of the community</span>
                </div>
                <button onClick={() => setModal(true)}>
                  Personalize my matches <ArrowRight size={16} />
                </button>
              </div>
              <div className="discovery">
                <article className="profile">
                  <div className="portrait" style={{ background: p.color }}>
                    <div className="portraitshape">{p.initial}</div>
                    <span className="sample">Illustrative profile</span>
                    <span className="available">
                      <span /> Open to building
                    </span>
                    <div className="portraitcaption">
                      Different skills.
                      <br />
                      Shared ambition.
                    </div>
                    <div className="portraitstar">✳</div>
                  </div>
                  <div className="profilebody">
                    <div className="nameRow">
                      <div>
                        <h2>
                          {p.name}
                          <span className="verified">
                            <Check size={13} />
                          </span>
                        </h2>
                        <p>
                          {p.role} <span>·</span> {p.place}
                        </p>
                      </div>
                      <button
                        className="iconbutton"
                        aria-label="View profile details"
                        onClick={() => setDetail(!detail)}
                      >
                        <ArrowUpRight />
                      </button>
                    </div>
                    <div className="chips">
                      {p.skills.map((s) => (
                        <span key={s}>{s}</span>
                      ))}
                    </div>
                    <p className="bio">{p.bio}</p>
                    {detail && (
                      <div className="details">
                        <b>What I’d love to build</b>
                        <p>{p.idea}</p>
                        <b>Working style</b>
                        <p>
                          {p.style} · {p.hours}
                        </p>
                      </div>
                    )}
                    <div className="profilefoot">
                      <span>
                        <Layers size={16} /> Exploring ideas
                      </span>
                      <span>
                        Remote friendly <span className="greenDot" />
                      </span>
                    </div>
                  </div>
                </article>
                <div className="rightcol">
                  <article className="compat">
                    <div className="eyebrow dark">
                      <Sparkles size={15} /> THE POTENTIAL IS THERE
                    </div>
                    <div className="score">
                      {p.score}
                      <span>%</span>
                      <span className="matchlabel">
                        Example
                        <br />
                        compatibility
                      </span>
                    </div>
                    <div className="meter">
                      <i style={{ width: p.score + "%" }} />
                    </div>
                    <h3>
                      A different skill set.
                      <br />
                      The same kind of drive.
                    </h3>
                    <p>
                      Your real compatibility scores will reflect your skills,
                      goals, and how you like to work.
                    </p>
                    <div className="reason">
                      <span>
                        <Check size={14} />
                      </span>
                      <div>
                        <b>Skills that fit together</b>
                        <small>Find someone who brings what you need.</small>
                      </div>
                    </div>
                    <div className="reason">
                      <span>
                        <Check size={14} />
                      </span>
                      <div>
                        <b>Ambition on the same wavelength</b>
                        <small>Align on the work and the bigger picture.</small>
                      </div>
                    </div>
                    <div className="reason">
                      <span>
                        <Check size={14} />
                      </span>
                      <div>
                        <b>A working style that works</b>
                        <small>From first conversation to first launch.</small>
                      </div>
                    </div>
                    <div className="privacy">
                      <Shield size={16} />
                      <span>
                        Your email stays private until you both agree to share
                        it.
                      </span>
                    </div>
                  </article>
                  <div className="quote">
                    “The right cofounder doesn’t just
                    <br />
                    share your vision. They make it better.”
                    <span>BETTER, TOGETHER.</span>
                  </div>
                </div>
              </div>
              <div className="actions">
                <button
                  className="skip"
                  onClick={() => {
                    setIndex(index + 1);
                    setDetail(false);
                  }}
                >
                  <X size={22} /> Next example
                </button>
                <button className="connect" onClick={() => setModal(true)}>
                  Find my cofounder <ArrowRight size={20} />
                </button>
              </div>
              <p className="free">
                Good people. Big possibilities. Always free.
              </p>
            </>
          ) : (
            <div className="empty">
              <span className="emptyicon">
                {tab === "Notifications" ? (
                  <Bell />
                ) : tab === "Connections" ? (
                  <Heart />
                ) : (
                  <User />
                )}
              </span>
              <h2>
                {tab === "Connections"
                  ? "Your first hello starts here"
                  : tab === "Notifications"
                    ? "Something good is on the way"
                    : "Let people meet the real you"}
              </h2>
              <p>
                Create your profile to discover compatible builders and keep
                your connections in one place.
              </p>
              <button className="connect" onClick={() => setModal(true)}>
                Get started <ArrowRight size={18} />
              </button>
            </div>
          )}
          <footer>
            <span>Built for the beginning of something.</span>
            <span>
              Swipe. Match. Build. <span className="footerstar">✳</span>
            </span>
          </footer>
        </section>
      </main>
      {modal && (
        <div className="overlay" onClick={() => setModal(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <button
              className="close"
              aria-label="Close"
              onClick={() => setModal(false)}
            >
              <X />
            </button>
            <span className="brandmark">b.</span>
            <h2>{sent ? "Check your inbox." : "Your people are out there."}</h2>
            <p>
              {sent
                ? "Enter the six-digit code we sent to your email."
                : "Sign up or log in with your email. Your next chapter starts here."}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                auth();
              }}
            >
              <label>{sent ? "Verification code" : "Email address"}</label>
              <input
                type={sent ? "text" : "email"}
                required
                value={sent ? code : email}
                onChange={(e) =>
                  sent ? setCode(e.target.value) : setEmail(e.target.value)
                }
                placeholder={sent ? "123456" : "you@example.com"}
                maxLength={sent ? 6 : 254}
                autoComplete={sent ? "one-time-code" : "email"}
              />
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button className="connect" disabled={busy}>
                {busy
                  ? "Please wait…"
                  : sent
                    ? "Verify and continue"
                    : "Send me a code"}
                <Mail size={18} />
              </button>
            </form>
            <small>No passwords. No paywalls. Just possibilities.</small>
          </div>
        </div>
      )}
    </div>
  );
}
