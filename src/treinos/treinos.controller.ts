import * as treinosService from "./treinos.services";
import type { Response, Request, NextFunction } from "express";
import { AppError } from "../errors/AppError";

function exigirUsuarioId(req: Request): string {
    const id = req.user?.id;
    if (!id) {
        throw new AppError("Usuário não autenticado.", 401, "UNAUTHORIZED");
    }
    return id;
}

export async function GetAllTreinosbyID(req: Request, res: Response, next: NextFunction) {
    try {
        const id = req.params.id;
        if (!id) {
            throw new AppError("ID do usuário é obrigatório.", 400, "BAD_REQUEST");
        }
        const treinos = await treinosService.Listar_Treinos_Usuario(id);
        return res.status(200).json(treinos);
    } catch (err) {
        return next(err);
    }
}

export async function create(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const dados_brutos = req.body ?? {};
        const treino_salvo = await treinosService.criarTreinoCompleto(dados_brutos, usuarioId);
        return res.status(201).json(treino_salvo);
    } catch (err) {
        return next(err);
    }
}

export async function updateTreino(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID do treino é obrigatório.", 400, "BAD_REQUEST");
        }
        const atualizado = await treinosService.atualizarTreino(id, usuarioId, req.body ?? {});
        return res.status(200).json(atualizado);
    } catch (err) {
        return next(err);
    }
}

export async function deleteTreino(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID do treino é obrigatório.", 400, "BAD_REQUEST");
        }
        await treinosService.deletarTreino(id, usuarioId);
        return res.status(200).json({ message: "Treino removido com sucesso." });
    } catch (err) {
        return next(err);
    }
}

export async function addExercicio(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { treinoId } = req.params;
        if (!treinoId) {
            throw new AppError("ID do treino é obrigatório.", 400, "BAD_REQUEST");
        }
        const criado = await treinosService.adicionarExercicio(treinoId, usuarioId, req.body ?? {});
        return res.status(201).json(criado);
    } catch (err) {
        return next(err);
    }
}

export async function updateExercicio(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID do exercício é obrigatório.", 400, "BAD_REQUEST");
        }
        const atualizado = await treinosService.atualizarExercicio(id, usuarioId, req.body ?? {});
        return res.status(200).json(atualizado);
    } catch (err) {
        return next(err);
    }
}

export async function deleteExercicio(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID do exercício é obrigatório.", 400, "BAD_REQUEST");
        }
        await treinosService.deletarExercicio(id, usuarioId);
        return res.status(200).json({ message: "Exercício removido com sucesso." });
    } catch (err) {
        return next(err);
    }
}

export async function addSerie(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { exercicioId } = req.params;
        if (!exercicioId) {
            throw new AppError("ID do exercício é obrigatório.", 400, "BAD_REQUEST");
        }
        const criada = await treinosService.adicionarSerie(exercicioId, usuarioId, req.body ?? {});
        return res.status(201).json(criada);
    } catch (err) {
        return next(err);
    }
}

export async function updateSerie(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID da série é obrigatório.", 400, "BAD_REQUEST");
        }
        const atualizada = await treinosService.atualizarSerie(id, usuarioId, req.body ?? {});
        return res.status(200).json(atualizada);
    } catch (err) {
        return next(err);
    }
}

export async function deleteSerie(req: Request, res: Response, next: NextFunction) {
    try {
        const usuarioId = exigirUsuarioId(req);
        const { id } = req.params;
        if (!id) {
            throw new AppError("ID da série é obrigatório.", 400, "BAD_REQUEST");
        }
        await treinosService.deletarSerie(id, usuarioId);
        return res.status(200).json({ message: "Série removida com sucesso." });
    } catch (err) {
        return next(err);
    }
}



