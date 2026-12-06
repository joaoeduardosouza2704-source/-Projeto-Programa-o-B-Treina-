import type { Request, Response, NextFunction } from "express";
import * as usersServices from "./users.services";
import { AppError } from "../errors/AppError";

/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: ID gerado automaticamente (UUID/CUID)
 *         nome:
 *           type: string
 *           description: Nome completo do usuário
 *         username:
 *           type: string
 *           description: Nome de usuário (único)
 *         email:
 *           type: string
 *           description: E-mail do usuário
 *         criadoEm:
 *           type: string
 *           format: date-time
 *           description: Data de criação do usuário
 *         avatarMimeType:
 *           type: string
 *           nullable: true
 *           description: Tipo MIME da foto de perfil
 *       example:
 *         id: "clx123abc456"
 *         nome: "João Silva"
 *         username: "joaosilva"
 *         email: "joao@email.com"
 *         criadoEm: "2026-10-23T12:00:00.000Z"
 *         avatarMimeType: null
 *     CreateUserInput:
 *       type: object
 *       required:
 *         - nome
 *         - username
 *         - email
 *         - password
 *       properties:
 *         nome:
 *           type: string
 *         username:
 *           type: string
 *         email:
 *           type: string
 *         password:
 *           type: string
 *       example:
 *         nome: "João Silva"
 *         username: "joaosilva"
 *         email: "joao@email.com"
 *         password: "senha123_segura"
 */

export async function getAll(_req: Request, res: Response, next: NextFunction) {
  try {
    const users = await usersServices.ListallUsers();
    return res.status(200).json(users);
  } catch (err) {
    return next(err);
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const dadosBody = req.body ?? {};
    const usuarioCriado = await usersServices.New_User(dadosBody);
    return res.status(201).json(usuarioCriado);
  } catch (err) {
    return next(err);
  }
}

export async function findByID(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      throw new AppError("ID do usuário é obrigatório.", 400, "BAD_REQUEST");
    }
    const user = await usersServices.ListaUser(id);
    return res.status(200).json(user);
  } catch (err) {
    return next(err);
  }
}

export async function getAvatar(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      throw new AppError("ID do usuário é obrigatório.", 400, "BAD_REQUEST");
    }
    const avatar = await usersServices.obterAvatar(id);
    res.setHeader("Content-Type", avatar.mimeType);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).send(avatar.buffer);
  } catch (err) {
    return next(err);
  }
}

export async function Delete(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      throw new AppError("ID do usuário é obrigatório.", 400, "BAD_REQUEST");
    }
    await usersServices.deleteUser(id);
    return res.status(200).json({ message: "Usuário removido com sucesso." });
  } catch (err) {
    return next(err);
  }
}

export async function AtualizarUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { id } = req.params;
    if (!id) {
      throw new AppError("ID do usuário é obrigatório.", 400, "BAD_REQUEST");
    }
    const { nome, username, email, password } = req.body ?? {};
    const usuarioAtualizado = await usersServices.atualizaUser(
      { id, nome, username, email, password },
      req.file
    );
    return res.status(200).json(usuarioAtualizado);
  } catch (error) {
    return next(error);
  }
}