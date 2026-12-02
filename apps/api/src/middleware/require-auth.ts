import { getAuth } from "@clerk/express";
import type { NextFunction, Request, Response } from "express";

import { HttpError } from "../lib/http-error.js";

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  try {
    const auth = getAuth(req);
    if (!auth.userId) {
      next(new HttpError(401, "Sign in to continue."));
      return;
    }
    req.clerkUserId = auth.userId;
    next();
  } catch {
    next(new HttpError(401, "Sign in to continue."));
  }
}
