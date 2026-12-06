import * as usersRepository from "./users.repository";
import { User, type UsersProps } from "./users.entity";
import { AppError } from "../errors/AppError";
import bcrypt from "bcryptjs";
import type { Express } from "express";
import "multer";

export async function ListallUsers() {
    return usersRepository.findAll();
}

export async function New_User(dadosUsuario: Partial<UsersProps>) {
    if (
        typeof dadosUsuario.nome !== "string" ||
        typeof dadosUsuario.username !== "string" ||
        typeof dadosUsuario.email !== "string" ||
        typeof dadosUsuario.password !== "string" ||
        !dadosUsuario.nome.trim() ||
        !dadosUsuario.username.trim() ||
        !dadosUsuario.email.trim() ||
        !dadosUsuario.password
    ) {
        throw new AppError("Nome, username, e-mail e senha são obrigatórios.", 400, "BAD_REQUEST");
    }

    const emailExistente = await usersRepository.findbyEmail(dadosUsuario.email.trim());
    if (emailExistente) {
        throw new AppError("E-mail já cadastrado.", 409, "CONFLICT");
    }

    const usernameExistente = await usersRepository.findUsername(dadosUsuario.username.trim());
    if (usernameExistente) {
        throw new AppError("Username já em uso.", 409, "CONFLICT");
    }

    const senhaHash = await bcrypt.hash(dadosUsuario.password, 10);
    const novoUsuario = new User({
        nome: dadosUsuario.nome.trim(),
        username: dadosUsuario.username.trim(),
        email: dadosUsuario.email.trim(),
        password: senhaHash,
    });

    return usersRepository.createUser(novoUsuario);
}

export async function ListaUser(usuarioID: string) {
    const usuario = await usersRepository.getbyID(usuarioID);
    if (!usuario) {
        throw new AppError("Usuário não encontrado.", 404, "NOT_FOUND");
    }
    return usuario;
}

export async function obterAvatar(usuarioID: string) {
    const usuario = await usersRepository.getAvatarById(usuarioID);
    if (!usuario) {
        throw new AppError("Usuário não encontrado.", 404, "NOT_FOUND");
    }
    if (!usuario.avatar || !usuario.avatarMimeType) {
        throw new AppError("Avatar não encontrado.", 404, "NOT_FOUND");
    }
    return {
        buffer: Buffer.from(usuario.avatar),
        mimeType: usuario.avatarMimeType,
    };
}

export async function deleteUser(usuarioID: string) {
    await ListaUser(usuarioID);
    return usersRepository.deleteById(usuarioID);
}

export async function findbyUsername(username: string) {
    return usersRepository.findUsername(username);
}

export async function atualizaUser(
    dadosUsuario: { id: string } & Partial<UsersProps>,
    file?: Express.Multer.File | undefined
) {
    const usuario = await ListaUser(dadosUsuario.id);

    if (dadosUsuario.nome !== undefined && (typeof dadosUsuario.nome !== "string" || dadosUsuario.nome.trim().length === 0)) {
        throw new AppError("O nome não pode ser vazio.", 400, "BAD_REQUEST");
    }
    if (dadosUsuario.username !== undefined && (typeof dadosUsuario.username !== "string" || dadosUsuario.username.trim().length === 0)) {
        throw new AppError("O username não pode ser vazio.", 400, "BAD_REQUEST");
    }
    if (dadosUsuario.email !== undefined && (typeof dadosUsuario.email !== "string" || dadosUsuario.email.trim().length === 0)) {
        throw new AppError("O e-mail não pode ser vazio.", 400, "BAD_REQUEST");
    }

    const emailTrimmed = dadosUsuario.email?.trim();
    if (emailTrimmed && emailTrimmed !== usuario.email) {
        const usuarioEmail = await usersRepository.findbyEmail(emailTrimmed);
        if (usuarioEmail) {
            throw new AppError("Email já em uso", 409, "CONFLICT");
        }
    }

    const usernameTrimmed = dadosUsuario.username?.trim();
    if (usernameTrimmed && usernameTrimmed !== usuario.username) {
        const usuarioUser = await usersRepository.findUsername(usernameTrimmed);
        if (usuarioUser) {
            throw new AppError("Username já em uso", 409, "CONFLICT");
        }
    }

    let senhaHash: string | undefined;
    if (dadosUsuario.password !== undefined) {
        if (dadosUsuario.password.length === 0) {
            throw new AppError("A senha não pode ser vazia.", 400, "BAD_REQUEST");
        }
        senhaHash = await bcrypt.hash(dadosUsuario.password, 10);
    }

    let avatar: Buffer | undefined;
    let avatarMimeType: string | undefined;

    if (file && file.size > 0) {
        if (!file.mimetype.startsWith("image/")) {
            throw new AppError("O arquivo enviado deve ser uma imagem", 400, "BAD_REQUEST");
        }
        avatar = file.buffer;
        avatarMimeType = file.mimetype;
    }

    const dadosAtualizacao: Partial<UsersProps> = {};
    if (dadosUsuario.nome !== undefined) dadosAtualizacao.nome = dadosUsuario.nome.trim();
    if (dadosUsuario.username !== undefined) dadosAtualizacao.username = dadosUsuario.username.trim();
    if (dadosUsuario.email !== undefined) dadosAtualizacao.email = dadosUsuario.email.trim();
    if (senhaHash !== undefined) dadosAtualizacao.password = senhaHash;
    if (avatar !== undefined) dadosAtualizacao.avatar = avatar;
    if (avatarMimeType !== undefined) dadosAtualizacao.avatarMimeType = avatarMimeType;

    if (Object.keys(dadosAtualizacao).length === 0) {
        throw new AppError("Nenhum dado informado para atualização.", 400, "BAD_REQUEST");
    }

    const usuarioAtualizado = await usersRepository.updateUser(dadosUsuario.id, dadosAtualizacao);

    return {
        id: usuarioAtualizado.id,
        nome: usuarioAtualizado.nome,
        username: usuarioAtualizado.username,
        email: usuarioAtualizado.email,
        avatarMimeType: usuarioAtualizado.avatarMimeType,
    };
}