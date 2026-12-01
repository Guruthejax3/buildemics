import type { ErrorRequestHandler, RequestHandler } from "express";
import { ZodError } from "zod";
import { ApiError } from "../utils/api-error.js";

export const notFound: RequestHandler = (_request, _response, next) => {
  next(new ApiError(404, "Route not found."));
};

export const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
  const statusCode = error instanceof ApiError ? error.statusCode : error instanceof ZodError ? 400 : 500;
  const message = error instanceof ApiError ? error.message : error instanceof ZodError ? "The request contains invalid or missing fields." : "An unexpected error occurred.";

  if (statusCode >= 500) console.error(error);
  response.status(statusCode).json({ error: { message } });
};
