import express from "express";
import supplierRoutes from "./suppliers/routes";
import hotelRoutes from "./routes/hotels";
import healthRoutes from "./routes/health";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Supplier mock endpoints
app.use(supplierRoutes);

// API endpoints
app.use(hotelRoutes);

// Health check
app.use(healthRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export default app;
