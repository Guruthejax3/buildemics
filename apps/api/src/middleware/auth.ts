import { createClient } from "@supabase/supabase-js";
import type { NextFunction, Request, RequestHandler, Response } from "express";
import { env } from "../config/env.js";
import { ApiError } from "../utils/api-error.js";

export type ApplicationRole = "student" | "admin";

declare global {
  namespace Express {
    interface Request {
      auth?: {
        userId: string;
        email: string | null;
        role: ApplicationRole;
      };
    }
  }
}

export async function requireAuth(request: Request, _response: Response, next: NextFunction) {
  const authorization = request.header("authorization");
  const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];

  if (!token) return next(new ApiError(401, "A bearer token is required."));
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) {
    return next(new ApiError(503, "Authentication is not configured."));
  }

  const supabase = createClient(env.SUPABASE_URL, env.SUPABASE_PUBLISHABLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data, error } = await supabase.auth.getUser(token);

  if (error || !data.user) return next(new ApiError(401, "The bearer token is invalid or expired."));

  request.auth = {
    userId: data.user.id,
    email: data.user.email ?? null,
    role: data.user.app_metadata?.role === "admin" ? "admin" : "student",
  };

  return next();
}

export function requireRole(...roles: ApplicationRole[]): RequestHandler {
  return (request, _response, next) => {
    if (!request.auth) return next(new ApiError(401, "Authentication is required."));
    if (!roles.includes(request.auth.role)) return next(new ApiError(403, "You do not have access to this resource."));
    return next();
  };
}
