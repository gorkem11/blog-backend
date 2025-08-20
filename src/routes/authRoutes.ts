import { Router } from "express";
import { register, login, me } from "../controllers/authController";
import { body } from "express-validator";
import { auth } from "../middleware/authMiddleware";
import { validate } from "../middleware/errorHandler";

const router = Router(); // Router örneği oluştur

// POST /auth/register -> yeni kullanıcı kaydı
router.post(
    "/register",
    [
        body("username").isString().isLength({ min: 3 }), // username en az 3 karakterli
        body("email").isEmail(), // geçerli email olmalı 
        body("password").isLength({ min: 6 }) // şifre en az 6 karakterli 
    ],
    validate,
    register
);

// POST /auth/login -> yeni kullanıcı girişi 
router.post(
    "/login",
    [
        body("email").isEmail(),
        body("password").isLength({ min: 6 })
    ],
    validate,
    login
);

// GET /auth/me -> mevcut kullanıcı bilgisi (JWT zorunlu)
router.get("/me", auth, me);

export default router;