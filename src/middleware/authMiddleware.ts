import { Request, Response, NextFunction, RequestHandler } from "express";
import jwt, { JwtPayload as JwtLibPayload } from "jsonwebtoken";

// Ortam değişkeni string | undefined olabilir; burada string'e sabitliyoruz
const JWT_SECRET: string = process.env.JWT_SECRET ?? "dev-secret";

// DIŞA AKTARILAN ARAYÜZ: Controller'larda kullanılıyor
// Türkçe: Request tipini genişletiyoruz; auth sonrası eklenecek user alanını içerir.
// Generic P: route parametre tipleri için (örn. AuthRequest<{ id: string }>)
export interface AuthRequest<P = Record<string, string>> extends Request<P> {
  user?: { id: string; email: string };
}

// Beklenen payload (iat/exp + id/email)
type AppJwtPayload = JwtLibPayload & { id: string; email: string };

// Type guard: verify dönüşünü güvenle daralt
function isAppJwtPayload(v: unknown): v is AppJwtPayload {
  if (typeof v !== "object" || v === null) return false;
  const o = v as Record<string, unknown>;
  return typeof o.id === "string" && typeof o.email === "string";
}

// Orijinal middleware: RequestHandler imzası ile export
export const auth: RequestHandler = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization; // "Authorization: Bearer <token>"

  if (typeof header !== "string" || !header.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const token = header.slice(7).trim(); // "Bearer " 7 karakter

  if (!token) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const decodedUnknown = jwt.verify(token, JWT_SECRET) as unknown;

    if (!isAppJwtPayload(decodedUnknown)) {
      return res.status(401).json({ error: "Invalid token" });
    }

    // Not: Eğer global augment (express.d.ts) eklediysen req.user zaten tanımlıdır.
    // Ekli değilse de bu atama çalışma zamanı için yeterli.
    (req as AuthRequest).user = { id: decodedUnknown.id, email: decodedUnknown.email };

    return next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
};
