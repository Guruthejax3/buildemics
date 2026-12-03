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
app.use((_request, response, next) => {
  response.setHeader("X-Content-Type-Options", "nosniff");
  response.setHeader("X-Frame-Options", "DENY");
  response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (process.env.NODE_ENV === "production" && env.WEB_ORIGIN.every((origin) => origin.startsWith("https://"))) {
    response.setHeader("Strict-Transport-Security", "max-age=63072000; includeSubDomains; preload");
  }
  next();
});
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
