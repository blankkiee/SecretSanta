"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

type Person = { id: string; name: string; url: string; picked: boolean };

export default function AdminView({
  id,
  adminKey,
  adminUrl,
  people,
}: {
  id: string;
  adminKey: string;
  adminUrl: string;
  people: Person[];
}) {
  const router = useRouter();
  const [copied, setCopied] = useState<string | null>(null);
  const [canShare, setCanShare] = useState(false);
  const [resetting, setResetting] = useState(false);

  const pickedCount = people.filter((p) => p.picked).length;

  useEffect(() => setCanShare(typeof navigator !== "undefined" && "share" in navigator), []);

  // Keep the status fresh while the organizer has the page open.
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 15000);
    return () => clearInterval(t);
  }, [router]);

  async function copy(text: string, tag: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(tag);
      setTimeout(() => setCopied((c) => (c === tag ? null : c)), 1500);
    } catch {
      window.prompt("Copy this:", text);
    }
  }

  const message = (p: Person) =>
    `Hi ${p.name}! 🎁 Here's your private gift exchange link. Open it, pick a box, and see who you're giving a gift to. Don't share it with anyone: ${p.url}`;

  async function share(p: Person) {
    try {
      await navigator.share({ title: "Your gift exchange link", text: message(p) });
    } catch {
      /* user cancelled */
    }
  }

  async function reset() {
    if (!confirm("Clear everyone's picks? Everyone will need to pick a box again.")) return;
    setResetting(true);
    await fetch(`/api/exchanges/${id}/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: adminKey }),
    });
    setResetting(false);
    router.refresh();
  }

  return (
    <div className="stack">
      <div className="notice">
        <b>Save this page's link.</b> It's the only way back to the organizer page.{" "}
        <button className="btn sm ghost" onClick={() => copy(adminUrl, "admin")}>
          {copied === "admin" ? "Copied!" : "Copy organizer link"}
        </button>
      </div>

      <div className="card">
        <h2>Progress</h2>
        <div className="progress" aria-hidden>
          <span style={{ width: `${(pickedCount / people.length) * 100}%` }} />
        </div>
        <p className="muted small">
          {pickedCount} of {people.length} have picked a box.{" "}
          {pickedCount === people.length && "Everyone's done! 🎉"}
        </p>
      </div>

      <div className="card">
        <h2>Private links</h2>
        <p className="muted small">
          Send each person <b>only their own link</b>, privately. Anyone with a link can see that person&apos;s
          result. You won&apos;t see who got whom here, so you can join in too.
        </p>
        <ul className="people">
          {people.map((p) => (
            <li key={p.id}>
              <div className="who">
                <strong>
                  {p.name}
                  <span className={`status ${p.picked ? "done" : "waiting"}`}>
                    {p.picked ? "Picked" : "Not yet"}
                  </span>
                </strong>
                <span className="link">{p.url}</span>
              </div>
              <div className="actions">
                <button className="btn sm ghost" onClick={() => copy(message(p), p.id)}>
                  {copied === p.id ? "Copied!" : "Copy"}
                </button>
                {canShare && (
                  <button className="btn sm" onClick={() => share(p)}>
                    Share
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="center">
        <button className="btn danger sm" onClick={reset} disabled={resetting || pickedCount === 0}>
          {resetting ? "Resetting…" : "Reset all picks"}
        </button>
      </div>
    </div>
  );
}
