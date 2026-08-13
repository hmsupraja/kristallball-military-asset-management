import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import authRoutes from "./routes/authRoutes.js";
import assetRoutes from "./routes/assetRoutes.js";
import purchaseRoutes from "./routes/purchaseRoutes.js";
import transferRoutes from "./routes/transferRoutes.js";
import activityRoutes from "./routes/activityRoutes.js";
import { authenticateToken, authorizeRoles } from "./middlewares/authMiddleware.js";

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());
app.use(morgan("dev"));

app.get("/", (_req, res) => res.json({ name: "Military Asset Management API", status: "ok" }));
app.get("/api/health", (_req, res) => res.json({ status: "healthy" }));

app.use("/api/auth", authRoutes);

app.use("/api/assets", authenticateToken, assetRoutes);
app.use("/api/purchases", authenticateToken, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), purchaseRoutes);
app.use("/api/transfers", authenticateToken, authorizeRoles("ADMIN", "BASE_COMMANDER", "LOGISTICS_OFFICER"), transferRoutes);
app.use("/api/activity", authenticateToken, authorizeRoles("ADMIN", "BASE_COMMANDER"), activityRoutes);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
