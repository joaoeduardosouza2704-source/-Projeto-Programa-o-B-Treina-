import { randomUUID } from "node:crypto";
import { prisma } from "../db";
import { AvaliacaoFisica, type AvaliacaoFisicaProps } from "./avaliacoes.entity";

function mapearAvaliacao(registro: {
    id: string;
    peso_corporal: number;
    gordura_corporal: number;
    idade: number;
    peso_desejado: number;
    gordura_corporal_desejada: number;
    usuarioID: string;
}) {
    return new AvaliacaoFisica(
        {
            peso_corporal: registro.peso_corporal,
            gordura_corporal: registro.gordura_corporal,
            idade: registro.idade,
            peso_desejado: registro.peso_desejado,
            gordura_corporal_desejada: registro.gordura_corporal_desejada,
            usuarioID: registro.usuarioID,
        },
        registro.id
    );
}

export async function findAllByUsuarioId(usuarioID: string) {
    const lista = await prisma.avaliacaoFisica.findMany({
        where: { usuarioID },
    });
    return lista.map(mapearAvaliacao);
}

export async function findById(id: string) {
    const registro = await prisma.avaliacaoFisica.findUnique({
        where: { id },
    });
    return registro ? mapearAvaliacao(registro) : null;
}

export async function create(avaliacao: AvaliacaoFisica) {
    const criada = await prisma.avaliacaoFisica.create({
        data: {
            id: randomUUID(),
            peso_corporal: avaliacao.peso_corporal,
            gordura_corporal: avaliacao.gordura_corporal,
            idade: avaliacao.idade,
            peso_desejado: avaliacao.peso_desejado,
            gordura_corporal_desejada: avaliacao.gordura_corporal_desejada,
            usuarioID: avaliacao.usuarioID,
        },
    });
    return mapearAvaliacao(criada);
}

export async function update(
    id: string,
    dados: Partial<Omit<AvaliacaoFisicaProps, "usuarioID">>
) {
    const atualizada = await prisma.avaliacaoFisica.update({
        where: { id },
        data: {
            ...(dados.peso_corporal !== undefined && { peso_corporal: dados.peso_corporal }),
            ...(dados.gordura_corporal !== undefined && { gordura_corporal: dados.gordura_corporal }),
            ...(dados.idade !== undefined && { idade: dados.idade }),
            ...(dados.peso_desejado !== undefined && { peso_desejado: dados.peso_desejado }),
            ...(dados.gordura_corporal_desejada !== undefined && {
                gordura_corporal_desejada: dados.gordura_corporal_desejada,
            }),
        },
    });
    return mapearAvaliacao(atualizada);
}

export async function deleteById(id: string) {
    await prisma.avaliacaoFisica.delete({
        where: { id },
    });
}
