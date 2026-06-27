import * as dotenv from "dotenv";
dotenv.config();

import cors from "cors";
import path from "path";
import express, { Application, Request, Response, NextFunction } from "express";
import { connectToDatabase } from "./database/connection";

import authRoute from "./routes/auth/auth.route";
import adminRoutes from "./routes/admin/admin.route";
import cartRoute from "./routes/cart/user.route";
import orderRoute from "./routes/order/user.route";
import dashboardRoutes from "./controllers/admin/dashboard.routes";

import adminSeed from "./seed/superadmin.seed";

const app: Application = express();
const port = process.env.PORT || 5050;

app.use(
  cors({
    origin: ['https://naulomart.com', 'https://www.naulomart.com'],
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

app.use("/api", authRoute);
app.use("/api/admin", adminRoutes);
app.use("/api/user", cartRoute);
app.use("/api/user", orderRoute);
app.use("/api/admin", dashboardRoutes);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("💥 Global Error:", err);

  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || "Server error",
  });
});

(async () => {
  try {
    await connectToDatabase();

    await adminSeed();

    app.listen(port, () => {
      console.log(`🚀 Server running on port ${port}`);
    });
  } catch (err) {
    console.error("❌ Startup failed:", err);
    process.exit(1);
  }
})();
