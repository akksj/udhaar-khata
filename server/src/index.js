import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDb } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import catalogRoutes from "./routes/catalog.js";
import billingRoutes from "./routes/billing.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "udhaar-khata" }));
app.use("/api/auth", authRoutes);
app.use("/api", catalogRoutes);
app.use("/api", billingRoutes);

// Connect to DB once (works for both local and Vercel)
let dbReady = null;
function ensureDb() {
  if (!dbReady) {
    dbReady = connectDb(process.env.MONGO_URI).catch((err) => {
      dbReady = null;
      throw err;
    });
  }
  return dbReady;
}

app.use(async (_req, _res, next) => {
  try {
    await ensureDb();
    next();
  } catch (err) {
    next(err);
  }
});

// Local development only
if (!process.env.VERCEL) {
  const port = Number(process.env.PORT || 5001);
  ensureDb()
    .then(() => app.listen(port, () => console.log(`Udhaar Khata API on :${port}`)))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export default app;
