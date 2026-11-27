import { NextResponse } from "next/server";
import { randomId } from "@/lib/ids";
import { saveExchange } from "@/lib/store";
import type { Exchange } from "@/lib/types";

const MIN_PEOPLE = 3;
const MAX_PEOPLE = 100;

const clean = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });

  const name = clean(body.name, 80);
  if (!name) return NextResponse.json({ error: "Give your exchange a name." }, { status: 400 });

  const names: string[] = Array.isArray(body.participants)
    ? body.participants.map((n: unknown) => clean(n, 50)).filter(Boolean)
    : [];

  if (names.length < MIN_PEOPLE) {
    return NextResponse.json({ error: `Add at least ${MIN_PEOPLE} people.` }, { status: 400 });
  }
  if (names.length > MAX_PEOPLE) {
    return NextResponse.json({ error: `At most ${MAX_PEOPLE} people.` }, { status: 400 });
  }

  const seen = new Set<string>();
  for (const n of names) {
    const k = n.toLowerCase();
    if (seen.has(k)) {
      return NextResponse.json({ error: `"${n}" is listed twice. Names must be unique.` }, { status: 400 });
    }
    seen.add(k);
  }

  const exchange: Exchange = {
    id: randomId(9),
    name,
    budget: clean(body.budget, 40),
    date: clean(body.date, 40),
    note: clean(body.note, 500),
    adminKey: randomId(18),
    createdAt: Date.now(),
    participants: names.map((n) => ({
      id: randomId(6),
      name: n,
      token: randomId(12),
      box: null,
      receiverId: null,
    })),
  };

  await saveExchange(exchange);
  return NextResponse.json({ id: exchange.id, adminKey: exchange.adminKey });
}
