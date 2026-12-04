import type { Request, Response, NextFunction } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";
import { AppError } from "../errors/AppError";

export interface TokenPayload extends JwtPayload {
    id: string;
    email: string;
}

declare global {
    namespace Express {
        interface Request {
            user?: TokenPayload;
        }
    }
}

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error("FATAL: JWT_SECRET não foi definido no ambiente.");
}

export function middlewareAutorizarJwT(req: Request, _res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    const token = authHeader?.startsWith("Bearer ") ? authHeader.split(" ")[1] : undefined;

    if (!token) {
        return next(new AppError("Token não fornecido.", 401, "UNAUTHORIZED"));
    }

    try {
        req.user = jwt.verify(token, JWT_SECRET) as TokenPayload;
        return next();
    } catch {
        return next(new AppError("Token inválido ou expirado.", 401, "UNAUTHORIZED"));
    }
}