import { Request, Response } from "express"; 
import { registerUser, loginUser, getMe } from "../services/authService"; 
import { AppError } from "../middleware/errorHandler"; 
import { AuthRequest } from "../middleware/authMiddleware"; 

// Not: Girdi doğrulamaları (email/password uzunluğu vb.)
// route dosyalarında express-validator + validate ara katmanıyla yapılıyor.
// Burada tekrar validationResult kontrolü yapmıyoruz.
// Hata oluşursa AppError fırlatılır ve errorHandler JSON yanıt döner.

/**
 * POST /auth/register
 * Yeni kullanıcı kaydı yapar ve **JWT (JSON Web Token)** üretip döner.
 */
export async function register(req: Request, res: Response) {
  // Body: { username, email, password } — validate middleware’de doğrulandı
  const result = await registerUser(req.body); // Servis: kayıt + hash + token üretimi
  return res.status(201).json(result); 
}

/**
 * POST /auth/login
 * Kimlik doğrular, başarılıysa **JWT** döner.
 */
export async function login(req: Request, res: Response) {
  // Body: { email, password } — validate middleware’de doğrulandı
  const result = await loginUser(req.body); // Servis: kullanıcı bul + şifre karşılaştır + token
  return res.json(result); 
}

/**
 * GET /auth/me
 * Oturum sahibinin güvenli (şifresiz) bilgilerini döndürür.
 */
export function me(req: AuthRequest, res: Response) {
  // auth middleware, geçerli token varsa req.user doldurur
  if (!req.user) {
    // **Unauthorized (401)**: Geçerli kimlik bilgisi yok
    throw new AppError("Unauthorized", 401, null, "UNAUTHORIZED");
  }

  // Servisten güvenli kullanıcı görünümü al (id, username, email)
  const safeUser = getMe(req.user.id);
  return res.json(safeUser); 
}
