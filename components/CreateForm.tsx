"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateForm() {
  const router = useRouter();
  const [names, setNames] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const people = names.split("\n").map((n) => n.trim()).filter(Boolean);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(e.currentTarget);

    try {
      const res = await fetch("/api/exchanges", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          budget: form.get("budget"),
          date: form.get("date"),
          note: form.get("note"),
          participants: people,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not create the exchange.");
      router.push(`/e/${data.id}/admin?key=${encodeURIComponent(data.adminKey)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the exchange.");
      setBusy(false);
    }
  }

  return (
    <form className="card stack" onSubmit={onSubmit}>
      <div>
        <label htmlFor="name">Exchange name</label>
        <input id="name" name="name" placeholder="Office Christmas Party 2026" required maxLength={80} />
      </div>

      <div className="row">
        <div>
          <label htmlFor="budget">Budget <span className="hint">(optional)</span></label>
          <input id="budget" name="budget" placeholder="₱500" maxLength={40} />
        </div>
        <div>
          <label htmlFor="date">Exchange date <span className="hint">(optional)</span></label>
          <input id="date" name="date" placeholder="Dec 20" maxLength={40} />
        </div>
      </div>

      <div>
        <label htmlFor="participants">
          Participants <span className="hint">one name per line ({people.length} added)</span>
        </label>
        <textarea
          id="participants"
          value={names}
          onChange={(e) => setNames(e.target.value)}
          placeholder={"Alice\nBen\nCarla\nDan"}
          required
        />
      </div>

      <div>
        <label htmlFor="note">Note for everyone <span className="hint">(optional)</span></label>
        <input id="note" name="note" placeholder="Wrap it nicely! Bring it to the party." maxLength={500} />
      </div>

      {error && <div className="error">{error}</div>}

      <button className="btn block" disabled={busy || people.length < 3}>
        {busy ? "Creating…" : people.length < 3 ? "Add at least 3 people" : `Create exchange for ${people.length} people`}
      </button>
    </form>
  );
}
