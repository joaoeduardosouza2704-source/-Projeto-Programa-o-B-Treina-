import type { Treino } from "@prisma/client";
import { prisma } from "../db";
import { User, type UsersProps } from "./users.entity";

export async function findAll() {
    const usuariosPrisma = await prisma.usuario.findMany({
        include: {
            Treino: true,
        },
    });

    const usuarios = usuariosPrisma.map((dadosprisma) => {
        const usuario = new User(
            {
                nome: dadosprisma.nome,
                username: dadosprisma.username,
                email: dadosprisma.email,
                avatarMimeType: dadosprisma.avatarMimeType,
            },
            dadosprisma.id,
            dadosprisma.criadoEm
        );
        const treinos =
            (dadosprisma as { Treino?: Treino[]; treinos?: Treino[] }).Treino ??
            (dadosprisma as { treinos?: Treino[] }).treinos;
        if (treinos) {
            usuario.treinos = treinos;
        }
        return usuario;
    });
    return usuarios;
}

export async function getbyID(usuarioID: string) {
    const usuarioPrisma = await prisma.usuario.findUnique({
        where: {
            id: usuarioID,
        },
    });

    if (!usuarioPrisma) return null;

    return new User(
        {
            nome: usuarioPrisma.nome,
            username: usuarioPrisma.username,
            email: usuarioPrisma.email,
            avatarMimeType: usuarioPrisma.avatarMimeType,
        },
        usuarioPrisma.id,
        usuarioPrisma.criadoEm
    );
}

export async function getAvatarById(usuarioID: string) {
    return prisma.usuario.findUnique({
        where: { id: usuarioID },
        select: {
            id: true,
            avatar: true,
            avatarMimeType: true,
        },
    });
}

export async function createUser(novoUsuario: User) {
    if (!novoUsuario.password) {
        throw new Error("Senha obrigatória para criar usuário.");
    }
    const newUser = await prisma.usuario.create({
        data: {
            nome: novoUsuario.nome,
            username: novoUsuario.username,
            email: novoUsuario.email,
            password: novoUsuario.password,
            avatar: novoUsuario.avatar ?? null,
            avatarMimeType: novoUsuario.avatarMimeType ?? null,
        },
    });
    return new User(
        {
            username: newUser.username,
            nome: newUser.nome,
            email: newUser.email,
            password: newUser.password,
            avatar: newUser.avatar,
            avatarMimeType: newUser.avatarMimeType,
        },
        newUser.id,
        newUser.criadoEm
    );
}

export async function findbyEmail(user_email: string) {
    const usuarioPrisma = await prisma.usuario.findUnique({
        where: {
            email: user_email,
        },
    });

    if (!usuarioPrisma) return null;

    return new User(
        {
            nome: usuarioPrisma.nome,
            username: usuarioPrisma.username,
            email: usuarioPrisma.email,
            password: usuarioPrisma.password,
        },
        usuarioPrisma.id,
        usuarioPrisma.criadoEm
    );
}

export async function deleteById(id: string) {
    await prisma.$transaction([
        prisma.serie.deleteMany({
            where: { Exercicio: { Treino: { usuarioId: id } } },
        }),
        prisma.exercicio.deleteMany({
            where: { Treino: { usuarioId: id } },
        }),
        prisma.treino.deleteMany({
            where: { usuarioId: id },
        }),
        prisma.suplemento.deleteMany({
            where: { usuarioID: id },
        }),
        prisma.avaliacaoFisica.deleteMany({
            where: { usuarioID: id },
        }),
        prisma.usuario.delete({
            where: { id },
        }),
    ]);
}

export async function updateUser(id: string, Usuario: Partial<UsersProps>) {
    const atualizado = await prisma.usuario.update({
        where: { id },
        data: {
            ...(Usuario.nome !== undefined && { nome: Usuario.nome }),
            ...(Usuario.username !== undefined && { username: Usuario.username }),
            ...(Usuario.email !== undefined && { email: Usuario.email }),
            ...(Usuario.password !== undefined && { password: Usuario.password }),
            ...(Usuario.avatar !== undefined && { avatar: Usuario.avatar }),
            ...(Usuario.avatarMimeType !== undefined && { avatarMimeType: Usuario.avatarMimeType }),
        },
    });
    return new User(
        {
            nome: atualizado.nome,
            username: atualizado.username,
            email: atualizado.email,
            password: atualizado.password,
            avatar: atualizado.avatar,
            avatarMimeType: atualizado.avatarMimeType,
        },
        atualizado.id,
        atualizado.criadoEm
    );
}

export async function findUsername(username: string) {
    const usuarioPrisma = await prisma.usuario.findUnique({
        where: {
            username: username,
        },
    });

    if (!usuarioPrisma) return null;

    return new User(
        {
            nome: usuarioPrisma.nome,
            username: usuarioPrisma.username,
            email: usuarioPrisma.email,
            password: usuarioPrisma.password,
        },
        usuarioPrisma.id,
        usuarioPrisma.criadoEm
    );
}