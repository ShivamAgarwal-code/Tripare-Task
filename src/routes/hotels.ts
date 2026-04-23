import { Router, Request, Response } from "express";
import { Connection, Client } from "@temporalio/client";
import { hotelComparisonWorkflow } from "../temporal/workflows";
import { cacheHotels, getFilteredHotels } from "../services/redis";
import { HotelResult } from "../types";
import { v4 as uuidv4 } from "uuid";

const router = Router();

let temporalClient: Client | null = null;

async function getTemporalClient(): Promise<Client> {
  if (!temporalClient) {
    const temporalAddress =
      process.env.TEMPORAL_ADDRESS || "localhost:7233";
    const connection = await Connection.connect({
      address: temporalAddress,
    });
    temporalClient = new Client({ connection });
  }
  return temporalClient;
}

router.get("/api/hotels", async (req: Request, res: Response) => {
  const city = (req.query.city as string)?.toLowerCase();
  if (!city) {
    return res.status(400).json({ error: "city query parameter is required" });
  }

  const minPrice = req.query.minPrice
    ? parseFloat(req.query.minPrice as string)
    : undefined;
  const maxPrice = req.query.maxPrice
    ? parseFloat(req.query.maxPrice as string)
    : undefined;

  try {
    // If price filters are provided, try Redis cache first
    if (minPrice !== undefined || maxPrice !== undefined) {
      const cached = await getFilteredHotels(city, minPrice, maxPrice);
      if (cached !== null) {
        console.log(`Serving filtered results from Redis cache for city: ${city}`);
        return res.json(cached);
      }
    }

    // Run Temporal workflow
    const client = await getTemporalClient();
    const handle = await client.workflow.start(hotelComparisonWorkflow, {
      args: [city],
      taskQueue: "hotel-comparison",
      workflowId: `hotel-comparison-${city}-${uuidv4()}`,
    });

    console.log(`Started workflow ${handle.workflowId} for city: ${city}`);
    const results: HotelResult[] = await handle.result();

    // Cache results in Redis
    await cacheHotels(city, results);
    console.log(`Cached ${results.length} hotels in Redis for city: ${city}`);

    // Apply price filter if needed
    if (minPrice !== undefined || maxPrice !== undefined) {
      const filtered = await getFilteredHotels(city, minPrice, maxPrice);
      return res.json(filtered ?? []);
    }

    return res.json(results);
  } catch (error: any) {
    console.error(`Error fetching hotels for city ${city}:`, error.message);
    return res.status(500).json({
      error: "Failed to fetch hotels",
      details: error.message,
    });
  }
});

export default router;
