import { randomUUID } from "node:crypto";
import { prisma } from "../db";
import { Suplemento } from "./suplementos.entity";

function mapearSuplemento(registro: {
    id: string;
    nome: string;
    dosagem: string;
    horario: string | null;
    usuarioID: string;
}) {
    return new Suplemento(
        {
            nome: registro.nome,
            dosagem: registro.dosagem,
            ...(registro.horario ? { horario: registro.horario } : {}),
            usuarioID: registro.usuarioID,
        },
        registro.id
    );
}

export async function findAllByUsuarioId(usuarioID: string) {
    const lista = await prisma.suplemento.findMany({
        where: { usuarioID },
        orderBy: { nome: "asc" },
    });
    return lista.map(mapearSuplemento);
}

export async function findById(id: string) {
    const registro = await prisma.suplemento.findUnique({
        where: { id },
    });
    return registro ? mapearSuplemento(registro) : null;
}

export async function create(suplemento: Suplemento) {
    const NovoSuplemento = await prisma.suplemento.create({
        data: {
            id: randomUUID(),
            nome: suplemento.nome,
            dosagem: suplemento.dosagem,
            horario: suplemento.horario || null,
            usuarioID: suplemento.usuarioId,
        },
    });
    return mapearSuplemento(NovoSuplemento);
}

export async function update(
    id: string,
    dados: { nome?: string; dosagem?: string; horario?: string | null }
) {
    const atualizado = await prisma.suplemento.update({
        where: { id },
        data: {
            ...(dados.nome !== undefined && { nome: dados.nome }),
            ...(dados.dosagem !== undefined && { dosagem: dados.dosagem }),
            ...(dados.horario !== undefined && { horario: dados.horario }),
        },
    });
    return mapearSuplemento(atualizado);
}

export async function deleteById(id: string) {
    await prisma.suplemento.delete({
        where: { id },
    });
}