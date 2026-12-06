
import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// Home API
app.get("/", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "Welcome to PharmaGo Backend API",
    version: "1.0.0"
  });
});

// Health Check API
app.get("/api/health", (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "PharmaGo Server is running",
    status: "OK"
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`PharmaGo Backend running on port ${PORT}`);
});
