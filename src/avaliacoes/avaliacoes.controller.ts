import type { Request, Response, NextFunction } from "express";
import * as avaliacoesServices from "./avaliacoes.services";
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
        const lista = await avaliacoesServices.listarAvaliacoesUsuario(id);
        return res.status(200).json(lista);
    } catch (err) {
        return next(err);
    }
}

export async function create(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const criada = await avaliacoesServices.criarAvaliacao(req.body ?? {}, usuarioId);
        return res.status(201).json(criada);
    } catch (err) {
        return next(err);
    }
}

export async function update(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID da avaliação é obrigatório.", 400, "BAD_REQUEST");
        }
        const atualizada = await avaliacoesServices.atualizarAvaliacao(id, usuarioId, req.body ?? {});
        return res.status(200).json(atualizada);
    } catch (err) {
        return next(err);
    }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID da avaliação é obrigatório.", 400, "BAD_REQUEST");
        }
        await avaliacoesServices.deletarAvaliacao(id, usuarioId);
        return res.status(200).json({ message: "Avaliação física removida com sucesso." });
    } catch (err) {
        return next(err);
    }
}
