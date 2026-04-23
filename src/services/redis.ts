import Redis from "ioredis";
import { HotelResult } from "../types";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

let redis: Redis;

export function getRedisClient(): Redis {
  if (!redis) {
    redis = new Redis(REDIS_URL, {
      maxRetriesPerRequest: 3,
      retryStrategy(times) {
        return Math.min(times * 200, 2000);
      },
    });
  }
  return redis;
}

const CACHE_TTL = 300; // 5 minutes

export async function cacheHotels(
  city: string,
  hotels: HotelResult[]
): Promise<void> {
  const client = getRedisClient();
  const key = `hotels:${city.toLowerCase()}`;

  const pipeline = client.pipeline();
  // Clear existing data for this city
  pipeline.del(key);
  pipeline.del(`${key}:data`);

  // Store each hotel as a sorted set member (score = price) and hash for details
  for (const hotel of hotels) {
    const memberKey = hotel.name;
    pipeline.zadd(key, hotel.price, memberKey);
    pipeline.hset(`${key}:data`, memberKey, JSON.stringify(hotel));
  }

  pipeline.expire(key, CACHE_TTL);
  pipeline.expire(`${key}:data`, CACHE_TTL);

  await pipeline.exec();
}

export async function getFilteredHotels(
  city: string,
  minPrice?: number,
  maxPrice?: number
): Promise<HotelResult[] | null> {
  const client = getRedisClient();
  const key = `hotels:${city.toLowerCase()}`;

  // Check if cache exists
  const exists = await client.exists(key);
  if (!exists) return null;

  // Use ZRANGEBYSCORE for price filtering in Redis
  const min = minPrice ?? "-inf";
  const max = maxPrice ?? "+inf";

  const members = await client.zrangebyscore(key, min, max);

  if (members.length === 0) return [];

  // Fetch hotel details from hash
  const pipeline = client.pipeline();
  for (const member of members) {
    pipeline.hget(`${key}:data`, member);
  }

  const results = await pipeline.exec();
  if (!results) return [];

  const hotels: HotelResult[] = [];
  for (const [err, data] of results) {
    if (!err && data) {
      hotels.push(JSON.parse(data as string));
    }
  }

  return hotels;
}
