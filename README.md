# Brush

Static app (`public/index.html`) + one serverless function (`api/sessions.js`) that stores sessions in Upstash Redis.

## Deploy
1. Push this folder to a Git repo and import it in Vercel (Framework preset: Other). No build command.
2. In the Vercel project: Storage → Create/Connect → Upstash (Redis). Connect it to this project.
   This adds `KV_REST_API_URL` and `KV_REST_API_TOKEN` (the function also accepts `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN`).
3. Redeploy so the function sees the variables.

## How it works
- Each device gets a random sync code (stored in localStorage). Sessions are saved under `brush:<code>` in Redis, last 200 kept.
- The app also keeps a local copy, so it works offline or if Redis isn't connected.
- To see the same history on another device, open "Use on another device" and paste the code.
