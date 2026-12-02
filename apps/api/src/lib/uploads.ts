import multer from "multer";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const uploadDir = path.join(here, "../../uploads");

mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    callback(null, uploadDir);
  },
  filename: (_req, file, callback) => {
    const ext = path.extname(file.originalname).slice(0, 12);
    callback(null, `${randomUUID()}${ext}`);
  },
});

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    const allowed = /^(image\/|application\/pdf|text\/plain|application\/msword|application\/vnd)/;
    if (!allowed.test(file.mimetype)) {
      callback(new Error("That file type is not allowed in Dada Circle."));
      return;
    }
    callback(null, true);
  },
});
