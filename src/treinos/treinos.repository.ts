import { randomUUID } from "node:crypto";
import { prisma } from "../db";
import { Treino } from "./treinos.entity";
import { Exercicios } from "./exercicios.entity";
import { Serie } from "./series.entity";

const treinoInclude = {
    Exercicio: {
        include: {
            Serie: {
                orderBy: { numero_serie: "asc" as const },
            },
        },
    },
};

export async function findAllTreinosbyId(usuarioID: string) {
    return prisma.treino.findMany({
        where: { usuarioId: usuarioID },
        orderBy: { data: "desc" },
        include: treinoInclude,
    });
}

export async function findTreinoById(id: string) {
    return prisma.treino.findUnique({
        where: { id },
        include: treinoInclude,
    });
}

export async function create(novoTreino: Treino) {
    const TreinoSalvo = await prisma.treino.create({
        data: {
            id: randomUUID(),
            titulo: novoTreino.titulo,
            descricao: novoTreino.descricao,
            duracao_treino: novoTreino.duracao_treino,
            usuarioId: novoTreino.usuarioId,
            Exercicio: {
                create: novoTreino.exercicios.map((ex) => ({
                    id: randomUUID(),
                    nome: ex.nome,
                    descanso: ex.descanso,
                    Serie: {
                        create: ex.series.map((s) => ({
                            id: randomUUID(),
                            numero_serie: s.numero_serie,
                            repeticoes: s.repeticoes,
                            carga: s.carga,
                        })),
                    },
                })),
            },
        },
        include: treinoInclude,
    });
    return TreinoSalvo;
}

export async function updateTreino(
    id: string,
    dados: { titulo?: string; duracao_treino?: number; descricao?: string | null }
) {
    return prisma.treino.update({
        where: { id },
        data: {
            ...(dados.titulo !== undefined && { titulo: dados.titulo }),
            ...(dados.duracao_treino !== undefined && { duracao_treino: dados.duracao_treino }),
            ...(dados.descricao !== undefined && { descricao: dados.descricao }),
        },
        include: treinoInclude,
    });
}

export async function deleteTreino(id: string) {
    await prisma.$transaction([
        prisma.serie.deleteMany({
            where: { Exercicio: { treinoID: id } },
        }),
        prisma.exercicio.deleteMany({
            where: { treinoID: id },
        }),
        prisma.treino.delete({
            where: { id },
        }),
    ]);
}

export async function findExercicioById(id: string) {
    return prisma.exercicio.findUnique({
        where: { id },
        include: {
            Treino: { select: { usuarioId: true } },
            Serie: { orderBy: { numero_serie: "asc" } },
        },
    });
}

export async function createExercicio(treinoID: string, ex: Exercicios) {
    return prisma.exercicio.create({
        data: {
            id: randomUUID(),
            nome: ex.nome,
            descanso: ex.descanso,
            treinoID,
            Serie: {
                create: ex.series.map((s) => ({
                    id: randomUUID(),
                    numero_serie: s.numero_serie,
                    repeticoes: s.repeticoes,
                    carga: s.carga,
                })),
            },
        },
        include: {
            Serie: { orderBy: { numero_serie: "asc" } },
        },
    });
}

export async function updateExercicio(
    id: string,
    dados: { nome?: string; descanso?: number | null }
) {
    return prisma.exercicio.update({
        where: { id },
        data: {
            ...(dados.nome !== undefined && { nome: dados.nome }),
            ...(dados.descanso !== undefined && { descanso: dados.descanso }),
        },
        include: {
            Serie: { orderBy: { numero_serie: "asc" } },
        },
    });
}

export async function deleteExercicio(id: string) {
    await prisma.$transaction([
        prisma.serie.deleteMany({
            where: { exercicioID: id },
        }),
        prisma.exercicio.delete({
            where: { id },
        }),
    ]);
}

export async function findSerieById(id: string) {
    return prisma.serie.findUnique({
        where: { id },
        include: {
            Exercicio: {
                include: {
                    Treino: { select: { usuarioId: true } },
                },
            },
        },
    });
}

export async function createSerie(exercicioID: string, serie: Serie) {
    return prisma.serie.create({
        data: {
            id: randomUUID(),
            numero_serie: serie.numero_serie,
            repeticoes: serie.repeticoes,
            carga: serie.carga,
            exercicioID,
        },
    });
}

export async function updateSerie(
    id: string,
    dados: { numero_serie?: number; repeticoes?: number; carga?: number }
) {
    return prisma.serie.update({
        where: { id },
        data: {
            ...(dados.numero_serie !== undefined && { numero_serie: dados.numero_serie }),
            ...(dados.repeticoes !== undefined && { repeticoes: dados.repeticoes }),
            ...(dados.carga !== undefined && { carga: dados.carga }),
        },
    });
}

export async function deleteSerie(id: string) {
    await prisma.serie.delete({
        where: { id },
    });
}
    

