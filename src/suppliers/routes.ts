import { Router, Request, Response } from "express";
import { supplierAHotels, supplierBHotels } from "./data";

const router = Router();

router.get("/supplierA/hotels", (req: Request, res: Response) => {
  const city = (req.query.city as string)?.toLowerCase();
  if (!city) {
    return res.status(400).json({ error: "city query parameter is required" });
  }
  const hotels = supplierAHotels.filter((h) => h.city === city);
  res.json(hotels);
});

router.get("/supplierB/hotels", (req: Request, res: Response) => {
  const city = (req.query.city as string)?.toLowerCase();
  if (!city) {
    return res.status(400).json({ error: "city query parameter is required" });
  }
  const hotels = supplierBHotels.filter((h) => h.city === city);
  res.json(hotels);
});

export default router;
