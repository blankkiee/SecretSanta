import { NextResponse } from "next/server";
import { chooseReceiver } from "@/lib/draw";
import { getExchange, saveExchange, withLock } from "@/lib/store";

type Result = { status: number; body: Record<string, unknown> };

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = await req.json().catch(() => null);
  const token = typeof body?.token === "string" ? body.token : "";
  const box = Number(body?.box);

  try {
    const result = await withLock<Result>(id, async () => {
      const exchange = await getExchange(id);
      const me = exchange?.participants.find((p) => p.token === token);
      if (!exchange || !me) return { status: 404, body: { error: "This link isn't valid." } };

      const nameOf = (pid: string) => exchange.participants.find((p) => p.id === pid)?.name;

      // Already picked: just show the same result again.
      if (me.receiverId) {
        return { status: 200, body: { box: me.box, receiver: nameOf(me.receiverId) } };
      }

      const total = exchange.participants.length;
      if (!Number.isInteger(box) || box < 0 || box >= total) {
        return { status: 400, body: { error: "Pick one of the boxes." } };
      }

      const taken = exchange.participants.map((p) => p.box).filter((b) => b !== null);
      if (taken.includes(box)) {
        return {
          status: 409,
          body: { error: "Someone just opened that box. Pick another one!", taken },
        };
      }

      const receiver = chooseReceiver(exchange, me);
      me.box = box;
      me.receiverId = receiver.id;
      await saveExchange(exchange);

      return { status: 200, body: { box, receiver: receiver.name } };
    });

    return NextResponse.json(result.body, { status: result.status });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 503 });
  }
}
