import type { Request, Response } from "express";

export function notFound(_req: Request, res: Response): void {
  res.status(404).json({
    error: {
      status: 404,
      message: "That resource was not found.",
    },
  });
}
