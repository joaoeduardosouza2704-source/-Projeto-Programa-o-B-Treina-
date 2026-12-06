
import type { Response, Request, NextFunction } from "express";
import * as suplementosServices from "./suplementos.services";
import { AppError } from "../errors/AppError";

function exigirUsuarioId(req: Request): string {
    const id = req.user?.id;
    if (!id) {
        throw new AppError("Usuário não autenticado.", 401, "UNAUTHORIZED");
    }
    return id;
}

export async function listarPorUsuario(req: Request, res: Response, next: NextFunction) {
    try {
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID do usuário é obrigatório.", 400, "BAD_REQUEST");
        }
        const lista = await suplementosServices.listarSuplementosUsuario(id);
        return res.status(200).json(lista);
    } catch (err) {
        return next(err);
    }
}

export async function new_Suplemento(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const novoSuplemento = await suplementosServices.criarSuplemento(req.body ?? {}, usuarioId);
        return res.status(201).json(novoSuplemento);
    } catch (err) {
        return next(err);
    }
}

export async function atualizarSuplemento(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID do suplemento é obrigatório.", 400, "BAD_REQUEST");
        }
        const atualizado = await suplementosServices.atualizarSuplemento(id, usuarioId, req.body ?? {});
        return res.status(200).json(atualizado);
    } catch (err) {
        return next(err);
    }
}

export async function deletarSuplemento(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID do suplemento é obrigatório.", 400, "BAD_REQUEST");
        }
        await suplementosServices.deletarSuplemento(id, usuarioId);
        return res.status(200).json({ message: "Suplemento removido com sucesso." });
    } catch (err) {
        return next(err);
    }
}