# 🎁 Gift Exchange

A simple Secret Santa app. The organizer enters everyone's names and gets a private link for each person. Each person opens their link, picks a mystery box, and sees who they're giving a gift to. Nobody else can see it, not even the organizer.

- Nobody ever draws themselves, and the draw never gets stuck on the last person.
- Boxes already opened by others show as taken, without names.
- People can reopen their link anytime to check who they got. The name stays hidden until they tap to show it.
- The organizer page shows who has picked, but not who got whom, so the organizer can join in too.
- Two people opening boxes at the same moment can't draw the same person, because each draw holds a lock.

Built with Next.js (App Router) and Upstash Redis.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. With no database configured, data is kept in memory, which is fine for trying it out but is lost on restart.

## Deploy to Vercel

1. Push this folder to a GitHub repo.
2. On [vercel.com/new](https://vercel.com/new), import the repo. You don't need to change any settings.
3. In the project, open **Storage → Create Database → Upstash (Redis)** (from the Marketplace) and connect it to the project. This sets `KV_REST_API_URL` and `KV_REST_API_TOKEN` automatically.
4. **Redeploy** so the new environment variables take effect.

You can also connect any Upstash Redis database yourself by setting `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. See `.env.example`.

> Without a database, the deployed app still runs, but serverless instances don't share memory, so picks will get lost. The organizer page shows a warning when no database is connected.

## How the draw works

Boxes are anonymous. The receiver is chosen on the server when a box is opened, picked at random from the people nobody has drawn yet, excluding the person opening it. The only way a draw can dead-end is if the last person left is also the last name left. So at the second-to-last pick, if the other remaining person hasn't been drawn yet, the current picker gets them. See `lib/draw.ts`.

## Privacy model

Each person's link has a random secret token, and whoever has that link can see that person's result. Send each link **privately** (direct message, not the group chat). The organizer link has its own secret key. Keep it to yourself.

Exchanges expire automatically after about 6 months.
