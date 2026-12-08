import { Redis } from "@upstash/redis";

// Works with the Upstash integration's KV_* variables or Upstash's own UPSTASH_* names.
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN,
});

const ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX = 200;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  try {
    if (req.method === "GET") {
      const id = String(req.query.id || "");
      if (!ID.test(id)) return res.status(400).json({ error: "bad id" });
      const sessions = await redis.lrange(`brush:${id}`, -MAX, -1);
      return res.status(200).json({ sessions });
    }

    if (req.method === "POST") {
      const { id, session } = req.body || {};
      if (!ID.test(String(id || ""))) return res.status(400).json({ error: "bad id" });
      const t = Number(session?.t), score = Number(session?.score), secs = Number(session?.secs);
      if (![t, score, secs].every(Number.isFinite) || score < 0 || score > 100 || secs < 0 || secs > 600 || t > Date.now() + 864e5) {
        return res.status(400).json({ error: "bad session" });
      }
      const key = `brush:${id}`;
      await redis.rpush(key, { t: Math.trunc(t), score: Math.round(score), secs });
      await redis.ltrim(key, -MAX, -1);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "method not allowed" });
  } catch (e) {
    return res.status(500).json({ error: "storage error" });
  }
}
