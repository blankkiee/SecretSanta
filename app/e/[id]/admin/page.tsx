import Link from "next/link";
import AdminView from "@/components/AdminView";
import EventMeta from "@/components/EventMeta";
import { getOrigin } from "@/lib/origin";
import { getExchange, usingMemoryStore } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ key?: string }>;
}) {
  const { id } = await params;
  const { key } = await searchParams;
  const exchange = await getExchange(id);

  if (!exchange || exchange.adminKey !== key) {
    return (
      <div className="card center">
        <h1>Not found</h1>
        <p className="muted">This organizer link isn't valid, or the exchange has expired.</p>
        <Link className="btn" href="/">Start a new exchange</Link>
      </div>
    );
  }

  const origin = await getOrigin();

  return (
    <>
      <header className="hero">
        <span className="emoji" aria-hidden>🎄</span>
        <h1>{exchange.name}</h1>
        <p className="muted">Organizer page</p>
        <EventMeta budget={exchange.budget} date={exchange.date} />
      </header>

      {usingMemoryStore && (
        <p className="notice" style={{ marginBottom: 16 }}>
          <b>Demo storage:</b> no database is connected, so data is kept in memory and will be lost on restart.
          Connect Upstash Redis in Vercel (see README) before sharing links.
        </p>
      )}

      <AdminView
        id={exchange.id}
        adminKey={exchange.adminKey}
        adminUrl={`${origin}/e/${exchange.id}/admin?key=${encodeURIComponent(exchange.adminKey)}`}
        people={exchange.participants.map((p) => ({
          id: p.id,
          name: p.name,
          url: `${origin}/e/${exchange.id}/${p.token}`,
          picked: p.receiverId !== null,
        }))}
      />
    </>
  );
}
