import jwt from "jsonwebtoken";
import { JwtPayload } from "jsonwebtoken";

// Ortam değişkeninden JWT_SECRET'i alırız, yoksa geliştirme ortamı için "dev-secret" kullanılır
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

// Token üretim fonksiyonu
export function generateToken(payload: JwtPayload): string {
    // jwt.sign -> Verilen payload'u şifreleyip token üretir
    // expires In: Token'in geçerlilik süresi (örn. 7 gün)
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d"});
}