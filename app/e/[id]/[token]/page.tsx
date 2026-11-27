import type { Metadata } from "next";
import BoxPicker from "@/components/BoxPicker";
import EventMeta from "@/components/EventMeta";
import { getExchange } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Pick your box 🎁",
  referrer: "no-referrer",
};

export default async function ParticipantPage({
  params,
}: {
  params: Promise<{ id: string; token: string }>;
}) {
  const { id, token } = await params;
  const exchange = await getExchange(id);
  const me = exchange?.participants.find((p) => p.token === token);

  if (!exchange || !me) {
    return (
      <div className="card center">
        <h1>Link not found</h1>
        <p className="muted">Double-check the link you were sent, or ask the organizer for a new one.</p>
      </div>
    );
  }

  // Only send this person's own result to the browser, never anyone else's.
  const receiver = me.receiverId ? exchange.participants.find((p) => p.id === me.receiverId) : null;
  const taken = exchange.participants.map((p) => p.box).filter((b): b is number => b !== null);

  return (
    <>
      <header className="hero">
        <span className="emoji" aria-hidden>🎅</span>
        <h1>Hi, {me.name}!</h1>
        <p className="muted">{exchange.name}</p>
        <EventMeta budget={exchange.budget} date={exchange.date} />
      </header>

      <BoxPicker
        exchangeId={exchange.id}
        token={me.token}
        total={exchange.participants.length}
        initialTaken={taken}
        initialResult={receiver && me.box !== null ? { box: me.box, receiver: receiver.name } : null}
        note={exchange.note}
      />
    </>
  );
}
