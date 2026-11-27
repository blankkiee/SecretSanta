import { NextResponse } from "next/server";
import { getExchange, saveExchange, withLock } from "@/lib/store";

/** Organizer only: clear every pick so everyone can draw again. */
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);

  const ok = await withLock(id, async () => {
    const exchange = await getExchange(id);
    if (!exchange || exchange.adminKey !== body?.key) return false;
    for (const p of exchange.participants) {
      p.box = null;
      p.receiverId = null;
    }
    await saveExchange(exchange);
    return true;
  });

  if (!ok) return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  return NextResponse.json({ ok: true });
}
