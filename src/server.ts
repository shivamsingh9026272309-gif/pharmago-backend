
import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

import connectDB from "./config/database.js";

// Customer Routes
import authRoutes from "./routes/authRoutes.js";
import medicineRoutes from "./routes/medicineRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import orderTrackingRoutes from "./routes/orderTrackingRoutes.js";

// Admin Routes
import adminMedicineRoutes from "./routes/adminMedicineRoutes.js";
import adminCategoryRoutes from "./routes/adminCategoryRoutes.js";

// Error Middleware
import {
  notFound,
  errorHandler
} from "./middleware/errorMiddleware.js";

dotenv.config();

const app = express();

// ==========================================
// MIDDLEWARE
// ==========================================

app.use(helmet());
app.use(cors());
app.use(express.json());

// PORT
const PORT: number = Number(process.env.PORT) || 5000;

// ==========================================
// WELCOME API
// ==========================================

app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to PharmaGo Backend API",
    version: "1.0.0"
  });
});

// ==========================================
// HEALTH CHECK API
// ==========================================

app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "PharmaGo Server is running",
    status: "OK"
  });
});

// ==========================================
// CUSTOMER ROUTES
// ==========================================

app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/users", userRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/order-tracking", orderTrackingRoutes);

// ==========================================
// ADMIN ROUTES
// ==========================================

app.use("/api/admin/medicines", adminMedicineRoutes);
app.use("/api/admin/categories", adminCategoryRoutes);

// ==========================================
// ERROR HANDLING
// ==========================================

app.use(notFound);
app.use(errorHandler);

// ==========================================
// START SERVER
// ==========================================

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(PORT, "0.0.0.0", () => {
      console.log(
        `PharmaGo Backend running on port ${PORT}`
      );
    });

  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();

export default app;
