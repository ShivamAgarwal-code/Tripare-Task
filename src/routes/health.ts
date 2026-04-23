import { Router, Request, Response } from "express";
import axios from "axios";
import { SupplierHealth } from "../types";
import { getRedisClient } from "../services/redis";

const router = Router();

const BASE_URL = process.env.SUPPLIER_BASE_URL || "http://localhost:3000";

async function checkSupplier(
  name: string,
  url: string
): Promise<SupplierHealth> {
  const start = Date.now();
  try {
    await axios.get(url, { timeout: 3000, params: { city: "delhi" } });
    return {
      name,
      status: "healthy",
      responseTimeMs: Date.now() - start,
    };
  } catch (error: any) {
    return {
      name,
      status: "unhealthy",
      responseTimeMs: Date.now() - start,
      error: error.message,
    };
  }
}

router.get("/health", async (_req: Request, res: Response) => {
  const [supplierA, supplierB] = await Promise.all([
    checkSupplier("Supplier A", `${BASE_URL}/supplierA/hotels`),
    checkSupplier("Supplier B", `${BASE_URL}/supplierB/hotels`),
  ]);

  let redisStatus: "healthy" | "unhealthy" = "unhealthy";
  try {
    const client = getRedisClient();
    await client.ping();
    redisStatus = "healthy";
  } catch {
    redisStatus = "unhealthy";
  }

  const allHealthy =
    supplierA.status === "healthy" &&
    supplierB.status === "healthy" &&
    redisStatus === "healthy";

  const statusCode = allHealthy ? 200 : 503;

  res.status(statusCode).json({
    status: allHealthy ? "healthy" : "degraded",
    suppliers: [supplierA, supplierB],
    redis: redisStatus,
    timestamp: new Date().toISOString(),
  });
});

export default router;
