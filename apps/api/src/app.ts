import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler, notFound } from "./middleware/errors.js";
import { healthRouter } from "./routes/health.js";
import { directoryRouter } from "./routes/directory.js";
import { profileRouter } from "./routes/profile.js";
import { adminRouter } from "./routes/admin.js";

export const app = express();

app.disable("x-powered-by");
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || env.WEB_ORIGIN.includes(origin));
  },
  credentials: true,
}));
app.use(express.json({ limit: "8mb" }));
app.use("/health", healthRouter);
app.use("/directory", directoryRouter);
app.use("/me/profile", profileRouter);
app.use("/admin", adminRouter);
app.use(notFound);
app.use(errorHandler);
