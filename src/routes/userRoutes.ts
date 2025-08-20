import { Router } from "express";
import { auth } from "../middleware/authMiddleware";
import { follow } from "../controllers/userController";
import { validate } from "../middleware/errorHandler";
import { param } from "express-validator";

const router = Router();

// POST /users/:id/follow
router.post("/:id/follow",
    auth,
    follow,
    [param("id").isString().notEmpty()],
    validate,
    follow
);

export default router;