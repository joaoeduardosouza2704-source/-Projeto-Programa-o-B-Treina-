import type { Request, Response, NextFunction } from "express";
import * as authService from "./auth.services";
import { AppError } from "../errors/AppError";

export async function login(req: Request, res: Response, next: NextFunction) {
    try {
        const { email, password } = req.body ?? {};
        if (typeof email !== "string" || typeof password !== "string" || !email.trim() || !password) {
            throw new AppError("E-mail e senha são obrigatórios.", 400, "BAD_REQUEST");
        }
        const result = await authService.login(email, password);
        return res.status(200).json(result);
    } catch (error) {
        return next(error);
    }
}
