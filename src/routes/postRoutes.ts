import { Router } from "express"; // Express Router modülü
import { body, query } from "express-validator"; // Girdi doğrulama kuralları
import { auth } from "../middleware/authMiddleware"; // Kimlik doğrulama middleware'i
import { create, index, feed } from "../controllers/postController"; // Post controller fonksiyonları
import { validate } from "../middleware/errorHandler";

const router = Router(); // Yeni bir router örneği oluştur

// POST /posts -> Yeni gönderi oluşturma (kimlik doğrulama gerekli)
router.post(
  "/",
  auth, // Önce kimlik doğrulama yapılır
  [body("content").isString().isLength({ min: 1, max: 500 })], // "content" alanı string ve 1-500 karakter arası olmalı
  validate,
  create // Doğrulama ve auth başarılı olursa create controller çalışır
);

// GET /posts -> Tüm gönderileri listeleme (pagination destekli, herkese açık)
router.get(
  "/",
  [
    query("page").optional().isInt({ min: 1 }), // "page" parametresi opsiyonel, varsa en az 1 olmalı
    query("limit").optional().isInt({ min: 1, max: 100 }) // "limit" parametresi opsiyonel, varsa 1-100 arası olmalı
  ],
  validate,
  index // Listeleme controller'ı çalışır
);

// GET /posts/feed -> Takip edilen kişilerin gönderilerini listeleme (kimlik doğrulama gerekli)
router.get(
  "/feed",
  auth, // Kimlik doğrulama yapılır
  [
    query("page").optional().isInt({ min: 1 }), // Pagination kuralları
    query("limit").optional().isInt({ min: 1, max: 100 })
  ],
  validate,
  feed // Feed controller çalışır
);

export default router; // Bu router dışa aktarılır
