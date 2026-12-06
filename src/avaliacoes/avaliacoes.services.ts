import * as avaliacoesRepository from "./avaliacoes.repository";
import { AvaliacaoFisica, type AvaliacaoFisicaProps } from "./avaliacoes.entity";
import { AppError } from "../errors/AppError";

function validarPositivo(valor: unknown, campo: string): number {
    const num = Number(valor);
    if (!Number.isFinite(num) || num <= 0) {
        throw new AppError(`${campo} deve ser maior que zero.`, 400, "BAD_REQUEST");
    }
    return num;
}

function validarPercentual(valor: unknown, campo: string): number {
    const num = Number(valor);
    if (!Number.isFinite(num) || num < 0 || num > 100) {
        throw new AppError(`${campo} deve estar entre 0 e 100.`, 400, "BAD_REQUEST");
    }
    return num;
}

export async function listarAvaliacoesUsuario(usuarioID: string) {
    return avaliacoesRepository.findAllByUsuarioId(usuarioID);
}

export async function criarAvaliacao(dados_brutos: Record<string, unknown>, usuarioLogadoId: string) {
    const usuarioID =
        typeof dados_brutos?.usuarioID === "string" && dados_brutos.usuarioID.trim()
            ? dados_brutos.usuarioID.trim()
            : usuarioLogadoId;

    if (usuarioID !== usuarioLogadoId) {
        throw new AppError("Você só pode criar avaliações para o seu próprio usuário.", 403, "FORBIDDEN");
    }

    const peso_corporal = validarPositivo(dados_brutos?.peso_corporal, "Peso corporal");
    const gordura_corporal = validarPercentual(dados_brutos?.gordura_corporal, "Gordura corporal");
    const idade = Math.trunc(validarPositivo(dados_brutos?.idade, "Idade"));
    const peso_desejado = validarPositivo(dados_brutos?.peso_desejado, "Peso desejado");
    const gordura_corporal_desejada = validarPercentual(
        dados_brutos?.gordura_corporal_desejada,
        "Gordura corporal desejada"
    );

    const novaAvaliacao = new AvaliacaoFisica({
        peso_corporal,
        gordura_corporal,
        idade,
        peso_desejado,
        gordura_corporal_desejada,
        usuarioID,
    });

    return avaliacoesRepository.create(novaAvaliacao);
}

export async function atualizarAvaliacao(
    id: string,
    usuarioLogadoId: string,
    dados: Record<string, unknown>
) {
    const existente = await avaliacoesRepository.findById(id);
    if (!existente || existente.usuarioID !== usuarioLogadoId) {
        throw new AppError("Avaliação física não encontrada.", 404, "NOT_FOUND");
    }

    const dataAtualizacao: Partial<Omit<AvaliacaoFisicaProps, "usuarioID">> = {};

    if (dados.peso_corporal !== undefined) {
        dataAtualizacao.peso_corporal = validarPositivo(dados.peso_corporal, "Peso corporal");
    }
    if (dados.gordura_corporal !== undefined) {
        dataAtualizacao.gordura_corporal = validarPercentual(dados.gordura_corporal, "Gordura corporal");
    }
    if (dados.idade !== undefined) {
        dataAtualizacao.idade = Math.trunc(validarPositivo(dados.idade, "Idade"));
    }
    if (dados.peso_desejado !== undefined) {
        dataAtualizacao.peso_desejado = validarPositivo(dados.peso_desejado, "Peso desejado");
    }
    if (dados.gordura_corporal_desejada !== undefined) {
        dataAtualizacao.gordura_corporal_desejada = validarPercentual(
            dados.gordura_corporal_desejada,
            "Gordura corporal desejada"
        );
    }

    if (Object.keys(dataAtualizacao).length === 0) {
        throw new AppError("Nenhum dado informado para atualização.", 400, "BAD_REQUEST");
    }

    return avaliacoesRepository.update(id, dataAtualizacao);
}

export async function deletarAvaliacao(id: string, usuarioLogadoId: string) {
    const existente = await avaliacoesRepository.findById(id);
    if (!existente || existente.usuarioID !== usuarioLogadoId) {
        throw new AppError("Avaliação física não encontrada.", 404, "NOT_FOUND");
    }
    await avaliacoesRepository.deleteById(id);
}
