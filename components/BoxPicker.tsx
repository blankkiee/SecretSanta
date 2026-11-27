"use client";

import { useMemo, useState } from "react";

type Result = { box: number; receiver: string };
type Phase = "pick" | "shaking" | "opening" | "revealed";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function BoxPicker({
  exchangeId,
  token,
  total,
  initialTaken,
  initialResult,
  note,
}: {
  exchangeId: string;
  token: string;
  total: number;
  initialTaken: number[];
  initialResult: Result | null;
  note: string;
}) {
  const [taken, setTaken] = useState<number[]>(initialTaken);
  const [result, setResult] = useState<Result | null>(initialResult);
  const [phase, setPhase] = useState<Phase>(initialResult ? "revealed" : "pick");
  const [selected, setSelected] = useState<number | null>(null);
  const [error, setError] = useState("");
  // When coming back to the page later, keep the name hidden until tapped.
  const [hidden, setHidden] = useState(initialResult !== null);
  const [fresh, setFresh] = useState(false);

  async function pick(box: number) {
    if (phase !== "pick" || taken.includes(box)) return;
    setError("");
    setSelected(box);
    setPhase("shaking");

    const request = fetch(`/api/exchanges/${exchangeId}/pick`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, box }),
    }).then(async (res) => ({ ok: res.ok, data: await res.json() }));

    const [{ ok, data }] = await Promise.all([request, wait(900)]).catch(() => [
      { ok: false, data: { error: "Network error. Please try again." } },
    ]);

    if (!ok) {
      if (Array.isArray(data.taken)) setTaken(data.taken);
      setError(data.error ?? "Something went wrong.");
      setSelected(null);
      setPhase("pick");
      return;
    }

    setPhase("opening");
    await wait(700);
    setResult({ box: data.box, receiver: data.receiver });
    setTaken((t) => [...t, data.box]);
    setFresh(true);
    setPhase("revealed");
  }

  if (phase === "revealed" && result) {
    return (
      <div className="stack">
        <div className="card reveal">
          {fresh && <Confetti />}
          <div className="label">You&apos;re giving a gift to</div>
          {hidden ? (
            <div style={{ margin: "20px 0" }}>
              <button className="btn" onClick={() => setHidden(false)}>
                Tap to show 👀
              </button>
            </div>
          ) : (
            <div className="name">{result.receiver}</div>
          )}
          <p className="muted">
            You opened box #{result.box + 1}. Keep it a secret! 🤫
            <br />
            You can come back to this link anytime to check.
          </p>
          {!hidden && (
            <button className="btn sm ghost" onClick={() => setHidden(true)}>
              Hide name
            </button>
          )}
        </div>
        {note && (
          <div className="card">
            <h3>Note from the organizer</h3>
            <p className="muted" style={{ margin: 0, whiteSpace: "pre-wrap" }}>{note}</p>
          </div>
        )}
      </div>
    );
  }

  const left = total - taken.length;

  return (
    <div className="stack">
      <div className="card">
        <h2 className="center">Pick a box 🎁</h2>
        <p className="muted center small">
          The name inside is the person you&apos;ll give a gift to. Only you will see it.
          <br />
          {left} of {total} boxes left.
        </p>

        {error && <div className="error" style={{ marginBottom: 16 }}>{error}</div>}

        <div className="boxes">
          {Array.from({ length: total }, (_, i) => {
            const isTaken = taken.includes(i);
            const isSelected = selected === i;
            const cls = [
              "gift",
              `c${(i % 6) + 1}`,
              isTaken && "opened",
              isSelected && phase === "shaking" && "shaking",
              isSelected && phase === "opening" && "opening",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <button
                key={i}
                className={cls}
                disabled={isTaken || phase !== "pick"}
                onClick={() => pick(i)}
                aria-label={isTaken ? `Box ${i + 1}, already opened` : `Open box ${i + 1}`}
              >
                <span className="bow" />
                <span className="lid" />
                <span className="body" />
                <span className="num">{isTaken ? "✓" : i + 1}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Confetti() {
  const pieces = useMemo(() => {
    const colors = ["#b91c1c", "#15803d", "#d4a017", "#1d4ed8", "#7e22ce", "#f97316"];
    return Array.from({ length: 40 }, (_, i) => ({
      left: `${Math.random() * 100}%`,
      delay: `${Math.random() * 0.6}s`,
      color: colors[i % colors.length],
    }));
  }, []);
  return (
    <div className="confetti" aria-hidden>
      {pieces.map((p, i) => (
        <i key={i} style={{ left: p.left, animationDelay: p.delay, background: p.color }} />
      ))}
    </div>
  );
}
