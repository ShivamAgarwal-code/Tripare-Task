import axios from "axios";
import { Hotel, HotelResult } from "../types";

const BASE_URL = process.env.SUPPLIER_BASE_URL || "http://localhost:3000";

export async function fetchSupplierA(city: string): Promise<HotelResult[]> {
  const response = await axios.get<Hotel[]>(`${BASE_URL}/supplierA/hotels`, {
    params: { city },
    timeout: 5000,
  });
  return response.data.map((h) => ({
    name: h.name,
    price: h.price,
    supplier: "Supplier A",
    commissionPct: h.commissionPct,
  }));
}

export async function fetchSupplierB(city: string): Promise<HotelResult[]> {
  const response = await axios.get<Hotel[]>(`${BASE_URL}/supplierB/hotels`, {
    params: { city },
    timeout: 5000,
  });
  return response.data.map((h) => ({
    name: h.name,
    price: h.price,
    supplier: "Supplier B",
    commissionPct: h.commissionPct,
  }));
}

export async function deduplicateHotels(
  hotelsA: HotelResult[],
  hotelsB: HotelResult[]
): Promise<HotelResult[]> {
  const hotelMap = new Map<string, HotelResult>();

  for (const hotel of hotelsA) {
    hotelMap.set(hotel.name, hotel);
  }

  for (const hotel of hotelsB) {
    const existing = hotelMap.get(hotel.name);
    if (!existing || hotel.price < existing.price) {
      hotelMap.set(hotel.name, hotel);
    }
  }

  return Array.from(hotelMap.values());
}
