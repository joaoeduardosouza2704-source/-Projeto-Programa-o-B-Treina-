import type { Request, Response, NextFunction } from "express";
import { MulterError } from "multer";
import { AppError } from "./AppError";

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
    console.error("LOG INTERNO DO SERVER:", err);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            error: {
                code: err.code,
                message: err.message,
            },
        });
    }

    if (err instanceof MulterError) {
        return res.status(400).json({
            error: {
                code: "UPLOAD_ERROR",
                message: err.message,
            },
        });
    }

    if (err instanceof SyntaxError && "body" in err) {
        return res.status(400).json({
            error: {
                code: "INVALID_JSON",
                message: "Corpo da requisição JSON inválido.",
            },
        });
    }

    return res.status(500).json({
        error: {
            code: "INTERNAL_SERVER_ERROR",
            message: "Ocorreu um erro interno inesperado no servidor",
        },
    });
}