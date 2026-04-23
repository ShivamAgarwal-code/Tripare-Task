export interface Hotel {
  hotelId: string;
  name: string;
  price: number;
  city: string;
  commissionPct: number;
}

export interface HotelResult {
  name: string;
  price: number;
  supplier: string;
  commissionPct: number;
}

export interface SupplierHealth {
  name: string;
  status: "healthy" | "unhealthy";
  responseTimeMs?: number;
  error?: string;
}
