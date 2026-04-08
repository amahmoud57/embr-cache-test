const express = require("express");
const Redis = require("ioredis");

const app = express();
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || "redis://127.0.0.1:6379";

const redis = new Redis(REDIS_URL, { lazyConnect: true, retryStrategy: () => 2000 });

redis.on("connect", () => console.log("Connected to Redis/Valkey"));
redis.on("error", (err) => console.error("Redis error:", err.message));
redis.connect().catch(() => {});

app.get("/", async (req, res) => {
  let cacheStatus = "disconnected";
  try {
    await redis.ping();
    cacheStatus = "connected";
    await redis.incr("visits");
    const visits = await redis.get("visits");
    res.json({ status: "ok", cache: cacheStatus, visits: Number(visits) });
  } catch {
    res.json({ status: "ok", cache: cacheStatus, visits: null });
  }
});

app.get("/health", (req, res) => res.json({ status: "healthy" }));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
