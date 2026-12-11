"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowLeft } from "lucide-react";
const steps = [
  ["First, what should we call you?", "Your name"],
  [
    "What do you bring to the table?",
    "Engineering, design, growth, operations…",
  ],
  ["What gets you excited?", "Industries, problems, and ideas you care about"],
  ["What are you hoping to build?", "Your startup idea or ongoing project"],
  [
    "How big is your ambition?",
    "A sustainable business, venture-scale startup, exploration…",
  ],
  ["How much time can you commit?", "Hours per week and preferred timezone"],
  [
    "How do you like to work?",
    "Remote or in person, async or live collaboration",
  ],
  [
    "A launch is delayed. What do you do?",
    "Describe how you would handle disagreement and uncertainty",
  ],
  ["Where can people see your work?", "GitHub or portfolio URL (optional)"],
];
export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>(
    Array(steps.length).fill(""),
  );
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    fetch("/api/community")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.me?.answers) setAnswers(data.me.answers);
      })
      .catch(() =>
        setError(
          "Could not load your saved answers. Please reload before editing.",
        ),
      );
  }, []);
  async function next() {
    if (step < steps.length - 1) {
      setStep(step + 1);
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: answers[0], answers }),
      });
      if (!r.ok) throw Error((await r.json()).error);
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="overlay" style={{ background: "#f5f6f0" }}>
      <div className="dialog">
        <Link href="/" className="brand">
          buildmate<span className="brandmark">b.</span>
        </Link>
        <p>
          Getting to know you · {step + 1} of {steps.length}
        </p>
        <div className="meter">
          <i style={{ width: ((step + 1) / steps.length) * 100 + "%" }} />
        </div>
        <h2>{steps[step][0]}</h2>
        <p>{steps[step][1]}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            next();
          }}
        >
          <input
            aria-label={steps[step][0]}
            required={step !== 8}
            maxLength={1500}
            value={answers[step]}
            onChange={(e) =>
              setAnswers(
                answers.map((a, i) => (i === step ? e.target.value : a)),
              )
            }
          />
          {error && <p className="error">{error}</p>}
          <button className="connect" disabled={busy}>
            {busy ? "Saving…" : step === 8 ? "Save my profile" : "Continue"}
            <ArrowRight size={18} />
          </button>
        </form>
        {step > 0 && (
          <button onClick={() => setStep(step - 1)}>
            <ArrowLeft size={16} />
            Back
          </button>
        )}
      </div>
    </div>
  );
}
