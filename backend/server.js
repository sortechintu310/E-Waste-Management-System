import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Import DB (triggers connection + model loading)
import db from "./src/models/index.js";

import routes from "./src/routes/index.js";

const app = express();
const PORT = process.env.PORT || 5005;

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));
app.use(cookieParser());

const allowedOrigins = process.env.CORS_ORIGINS
  ? process.env.CORS_ORIGINS.split(",")
  : [];

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
  })
);

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API routes
app.use("/api/v1", routes);

app.get("/", (req, res) => {
  res.send("Api is running....");
});

// Sync DB & start server
db.sequelize.sync({ alter: false }).then(() => {
  console.log("Database synced");
  app.listen(PORT, () => {
    console.log(`Server Running on http://localhost:${PORT}`);
  });
});