import { Request, Response } from "express";
import { validationResult} from "express-validator";
import { createPost, listPosts, getFeedForUser } from "../services/postService";
import { AuthRequest } from "../middleware/authMiddleware";
import { PaginatedResult, Post } from "../models/types";

export function create(req: AuthRequest, res: Response) {
    const errors = validationResult(req);
    if(!errors.isEmpty()) return res.status(400).json({errors: errors.array()});

    if(!req.user) return res.status(401).json({error: "Unauthorized"});
    const { content } = req.body;
    const post = createPost(req.user.id, content);
    return res.status(201).json(post);
}

export function index(req: Request, res: Response) {
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const result: PaginatedResult<Post> = listPosts(page, limit);
    return res.json(result);
}

export function feed(req: AuthRequest, res: Response) {
    if(!req.user) return res.status(401).jsonp({ error: "Unauthorized"});
    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 10);
    const result: PaginatedResult<Post> = getFeedForUser(req.user.id, page, limit);
    return res.json(result);
}

