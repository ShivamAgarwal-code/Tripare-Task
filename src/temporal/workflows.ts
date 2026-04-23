import { proxyActivities } from "@temporalio/workflow";
import type * as activities from "./activities";
import { HotelResult } from "../types";

const { fetchSupplierA, fetchSupplierB, deduplicateHotels } = proxyActivities<
  typeof activities
>({
  startToCloseTimeout: "10 seconds",
  retry: {
    maximumAttempts: 3,
  },
});

export async function hotelComparisonWorkflow(
  city: string
): Promise<HotelResult[]> {
  // Call both suppliers in parallel
  const [hotelsA, hotelsB] = await Promise.all([
    fetchSupplierA(city),
    fetchSupplierB(city),
  ]);

  // Deduplicate and pick cheapest
  const deduplicated = await deduplicateHotels(hotelsA, hotelsB);

  return deduplicated;
}
