import * as suplementosRepository from "./suplementos.repository";
import { Suplemento } from "./suplementos.entity";
import { AppError } from "../errors/AppError";

export async function listarSuplementosUsuario(usuarioID: string) {
    return suplementosRepository.findAllByUsuarioId(usuarioID);
}

export async function criarSuplemento(dados_brutos: Record<string, unknown>, usuarioLogadoId: string) {
    const nome = dados_brutos?.nome;
    const dosagem = dados_brutos?.dosagem;
    const horario = dados_brutos?.horario;
    const usuarioID =
        typeof dados_brutos?.usuarioID === "string" && dados_brutos.usuarioID.trim()
            ? dados_brutos.usuarioID.trim()
            : usuarioLogadoId;

    if (usuarioID !== usuarioLogadoId) {
        throw new AppError("Você só pode cadastrar suplementos para o seu próprio usuário.", 403, "FORBIDDEN");
    }
    if (typeof nome !== "string" || nome.trim().length === 0) {
        throw new AppError("O nome do suplemento é obrigatório.", 400, "BAD_REQUEST");
    }
    if (typeof dosagem !== "string" || dosagem.trim().length === 0) {
        throw new AppError("A dosagem do suplemento é obrigatória.", 400, "BAD_REQUEST");
    }

    const horarioLimpo = typeof horario === "string" && horario.trim() ? horario.trim() : undefined;

    const suplemento = new Suplemento({
        nome: nome.trim(),
        dosagem: dosagem.trim(),
        usuarioID,
        ...(horarioLimpo !== undefined ? { horario: horarioLimpo } : {}),
    });

    return suplementosRepository.create(suplemento);
}

export async function atualizarSuplemento(
    id: string,
    usuarioLogadoId: string,
    dados: { nome?: unknown; dosagem?: unknown; horario?: unknown }
) {
    const existente = await suplementosRepository.findById(id);
    if (!existente || existente.usuarioId !== usuarioLogadoId) {
        throw new AppError("Suplemento não encontrado.", 404, "NOT_FOUND");
    }

    const dataAtualizacao: { nome?: string; dosagem?: string; horario?: string | null } = {};

    if (dados.nome !== undefined) {
        if (typeof dados.nome !== "string" || dados.nome.trim().length === 0) {
            throw new AppError("O nome do suplemento não pode ser vazio.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.nome = dados.nome.trim();
    }

    if (dados.dosagem !== undefined) {
        if (typeof dados.dosagem !== "string" || dados.dosagem.trim().length === 0) {
            throw new AppError("A dosagem não pode ser vazia.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.dosagem = dados.dosagem.trim();
    }

    if (dados.horario !== undefined) {
        if (dados.horario === null || dados.horario === "") {
            dataAtualizacao.horario = null;
        } else if (typeof dados.horario === "string") {
            dataAtualizacao.horario = dados.horario.trim() || null;
        } else {
            throw new AppError("Horário inválido.", 400, "BAD_REQUEST");
        }
    }

    if (Object.keys(dataAtualizacao).length === 0) {
        throw new AppError("Nenhum dado informado para atualização.", 400, "BAD_REQUEST");
    }

    return suplementosRepository.update(id, dataAtualizacao);
}

export async function deletarSuplemento(id: string, usuarioLogadoId: string) {
    const existente = await suplementosRepository.findById(id);
    if (!existente || existente.usuarioId !== usuarioLogadoId) {
        throw new AppError("Suplemento não encontrado.", 404, "NOT_FOUND");
    }
    await suplementosRepository.deleteById(id);
}
