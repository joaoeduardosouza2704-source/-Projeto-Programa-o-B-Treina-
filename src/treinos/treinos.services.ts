import * as treinosRepository from "./treinos.repository";
import { Serie } from "./series.entity";
import { Exercicios } from "./exercicios.entity";
import { Treino } from "./treinos.entity";
import { AppError } from "../errors/AppError";

function validarSeries(seriesBrutas: unknown): Serie[] {
    if (!Array.isArray(seriesBrutas) || seriesBrutas.length === 0) {
        throw new AppError("Cada exercício deve possuir ao menos uma série.", 400, "BAD_REQUEST");
    }

    return seriesBrutas.map((item: unknown, index: number) => {
        const s = (item ?? {}) as { repeticoes?: unknown; carga?: unknown; numero_serie?: unknown };
        const repeticoes = Number(s.repeticoes);
        const carga = Number(s.carga);
        const numeroSerie = s.numero_serie !== undefined ? Number(s.numero_serie) : index + 1;

        if (!Number.isFinite(numeroSerie) || numeroSerie <= 0) {
            throw new AppError("Número da série deve ser maior que zero.", 400, "BAD_REQUEST");
        }
        if (!Number.isFinite(repeticoes) || repeticoes <= 0) {
            throw new AppError("Repetições devem ser maiores que zero.", 400, "BAD_REQUEST");
        }
        if (!Number.isFinite(carga) || carga <= 0) {
            throw new AppError("Carga deve ser maior que zero.", 400, "BAD_REQUEST");
        }

        return new Serie({
            numero_serie: Math.trunc(numeroSerie),
            repeticoes: Math.trunc(repeticoes),
            carga,
        });
    });
}

function montarExercicio(exercicioBruto: unknown, treinoID = ""): Exercicios {
    const ex = (exercicioBruto ?? {}) as { nome?: unknown; descanso?: unknown; series?: unknown };
    if (typeof ex.nome !== "string" || ex.nome.trim().length === 0) {
        throw new AppError("Nome do exercício é obrigatório.", 400, "BAD_REQUEST");
    }

    let descanso = 0;
    if (ex.descanso !== undefined && ex.descanso !== null && ex.descanso !== "") {
        descanso = Number(ex.descanso);
        if (!Number.isFinite(descanso) || descanso < 0) {
            throw new AppError("O tempo de descanso não pode ser negativo.", 400, "BAD_REQUEST");
        }
    }

    const seriesValidas = validarSeries(ex.series);

    return new Exercicios({
        nome: ex.nome.trim(),
        treinoID,
        descanso: Math.trunc(descanso),
        series: seriesValidas,
    });
}

export async function Listar_Treinos_Usuario(usuarioID: string) {
    return treinosRepository.findAllTreinosbyId(usuarioID);
}

export async function criarTreinoCompleto(dados_brutos: Record<string, unknown>, usuarioLogadoId: string) {
    const titulo = dados_brutos?.titulo;
    const duracao = Number(dados_brutos?.duracao_treino);
    const usuarioId = typeof dados_brutos?.usuarioId === "string" && dados_brutos.usuarioId.trim()
        ? dados_brutos.usuarioId.trim()
        : usuarioLogadoId;

    if (usuarioId !== usuarioLogadoId) {
        throw new AppError("Você só pode criar treinos para o seu próprio usuário.", 403, "FORBIDDEN");
    }
    if (typeof titulo !== "string" || titulo.trim().length === 0) {
        throw new AppError("O título do treino é obrigatório.", 400, "BAD_REQUEST");
    }
    if (!Number.isFinite(duracao) || duracao <= 0) {
        throw new AppError("A duração do treino deve ser maior que zero.", 400, "BAD_REQUEST");
    }
    if (!Array.isArray(dados_brutos?.exercicios) || dados_brutos.exercicios.length === 0) {
        throw new AppError("Adicione ao menos um exercício ao treino.", 400, "BAD_REQUEST");
    }

    const exerciciosValidados = dados_brutos.exercicios.map((ex) => montarExercicio(ex));

    const descricao =
        typeof dados_brutos?.descricao === "string" && dados_brutos.descricao.trim()
            ? dados_brutos.descricao.trim()
            : undefined;

    const novoTreino = new Treino({
        titulo: titulo.trim(),
        duracao_treino: Math.trunc(duracao),
        usuarioId,
        exercicios: exerciciosValidados,
        ...(descricao !== undefined ? { descricao } : {}),
    });

    return treinosRepository.create(novoTreino);
}

export async function atualizarTreino(
    id: string,
    usuarioLogadoId: string,
    dados: { titulo?: unknown; duracao_treino?: unknown; descricao?: unknown }
) {
    const treino = await treinosRepository.findTreinoById(id);
    if (!treino || treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Treino não encontrado.", 404, "NOT_FOUND");
    }

    const dataAtualizacao: { titulo?: string; duracao_treino?: number; descricao?: string | null } = {};

    if (dados.titulo !== undefined) {
        if (typeof dados.titulo !== "string" || dados.titulo.trim().length === 0) {
            throw new AppError("O título do treino não pode ser vazio.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.titulo = dados.titulo.trim();
    }

    if (dados.duracao_treino !== undefined) {
        const duracao = Number(dados.duracao_treino);
        if (!Number.isFinite(duracao) || duracao <= 0) {
            throw new AppError("A duração do treino deve ser maior que zero.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.duracao_treino = Math.trunc(duracao);
    }

    if (dados.descricao !== undefined) {
        if (dados.descricao === null || dados.descricao === "") {
            dataAtualizacao.descricao = null;
        } else if (typeof dados.descricao === "string") {
            dataAtualizacao.descricao = dados.descricao.trim();
        } else {
            throw new AppError("Descrição inválida.", 400, "BAD_REQUEST");
        }
    }

    if (Object.keys(dataAtualizacao).length === 0) {
        throw new AppError("Nenhum dado informado para atualização.", 400, "BAD_REQUEST");
    }

    return treinosRepository.updateTreino(id, dataAtualizacao);
}

export async function deletarTreino(id: string, usuarioLogadoId: string) {
    const treino = await treinosRepository.findTreinoById(id);
    if (!treino || treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Treino não encontrado.", 404, "NOT_FOUND");
    }
    await treinosRepository.deleteTreino(id);
}

export async function adicionarExercicio(
    treinoID: string,
    usuarioLogadoId: string,
    dados: Record<string, unknown>
) {
    const treino = await treinosRepository.findTreinoById(treinoID);
    if (!treino || treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Treino não encontrado.", 404, "NOT_FOUND");
    }

    const exercicio = montarExercicio(dados, treinoID);
    return treinosRepository.createExercicio(treinoID, exercicio);
}

export async function atualizarExercicio(
    id: string,
    usuarioLogadoId: string,
    dados: { nome?: unknown; descanso?: unknown }
) {
    const exercicio = await treinosRepository.findExercicioById(id);
    if (!exercicio || exercicio.Treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Exercício não encontrado.", 404, "NOT_FOUND");
    }

    const dataAtualizacao: { nome?: string; descanso?: number | null } = {};

    if (dados.nome !== undefined) {
        if (typeof dados.nome !== "string" || dados.nome.trim().length === 0) {
            throw new AppError("O nome do exercício não pode ser vazio.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.nome = dados.nome.trim();
    }

    if (dados.descanso !== undefined) {
        if (dados.descanso === null || dados.descanso === "") {
            dataAtualizacao.descanso = null;
        } else {
            const descanso = Number(dados.descanso);
            if (!Number.isFinite(descanso) || descanso < 0) {
                throw new AppError("O descanso não pode ser negativo.", 400, "BAD_REQUEST");
            }
            dataAtualizacao.descanso = Math.trunc(descanso);
        }
    }

    if (Object.keys(dataAtualizacao).length === 0) {
        throw new AppError("Nenhum dado informado para atualização.", 400, "BAD_REQUEST");
    }

    return treinosRepository.updateExercicio(id, dataAtualizacao);
}

export async function deletarExercicio(id: string, usuarioLogadoId: string) {
    const exercicio = await treinosRepository.findExercicioById(id);
    if (!exercicio || exercicio.Treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Exercício não encontrado.", 404, "NOT_FOUND");
    }
    await treinosRepository.deleteExercicio(id);
}

export async function adicionarSerie(
    exercicioID: string,
    usuarioLogadoId: string,
    dados: { numero_serie?: unknown; repeticoes?: unknown; carga?: unknown }
) {
    const exercicio = await treinosRepository.findExercicioById(exercicioID);
    if (!exercicio || exercicio.Treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Exercício não encontrado.", 404, "NOT_FOUND");
    }

    const numeroSerie =
        dados.numero_serie !== undefined
            ? Number(dados.numero_serie)
            : exercicio.Serie.length + 1;
    const repeticoes = Number(dados.repeticoes);
    const carga = Number(dados.carga);

    if (!Number.isFinite(numeroSerie) || numeroSerie <= 0) {
        throw new AppError("Número da série deve ser maior que zero.", 400, "BAD_REQUEST");
    }
    if (!Number.isFinite(repeticoes) || repeticoes <= 0) {
        throw new AppError("Repetições devem ser maiores que zero.", 400, "BAD_REQUEST");
    }
    if (!Number.isFinite(carga) || carga <= 0) {
        throw new AppError("Carga deve ser maior que zero.", 400, "BAD_REQUEST");
    }

    const novaSerie = new Serie({
        numero_serie: Math.trunc(numeroSerie),
        repeticoes: Math.trunc(repeticoes),
        carga,
        exercicioID,
    });

    return treinosRepository.createSerie(exercicioID, novaSerie);
}

export async function atualizarSerie(
    id: string,
    usuarioLogadoId: string,
    dados: { numero_serie?: unknown; repeticoes?: unknown; carga?: unknown }
) {
    const serie = await treinosRepository.findSerieById(id);
    if (!serie || serie.Exercicio.Treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Série não encontrada.", 404, "NOT_FOUND");
    }

    const dataAtualizacao: { numero_serie?: number; repeticoes?: number; carga?: number } = {};

    if (dados.numero_serie !== undefined) {
        const numeroSerie = Number(dados.numero_serie);
        if (!Number.isFinite(numeroSerie) || numeroSerie <= 0) {
            throw new AppError("Número da série deve ser maior que zero.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.numero_serie = Math.trunc(numeroSerie);
    }

    if (dados.repeticoes !== undefined) {
        const repeticoes = Number(dados.repeticoes);
        if (!Number.isFinite(repeticoes) || repeticoes <= 0) {
            throw new AppError("Repetições devem ser maiores que zero.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.repeticoes = Math.trunc(repeticoes);
    }

    if (dados.carga !== undefined) {
        const carga = Number(dados.carga);
        if (!Number.isFinite(carga) || carga <= 0) {
            throw new AppError("Carga deve ser maior que zero.", 400, "BAD_REQUEST");
        }
        dataAtualizacao.carga = carga;
    }

    if (Object.keys(dataAtualizacao).length === 0) {
        throw new AppError("Nenhum dado informado para atualização.", 400, "BAD_REQUEST");
    }

    return treinosRepository.updateSerie(id, dataAtualizacao);
}

export async function deletarSerie(id: string, usuarioLogadoId: string) {
    const serie = await treinosRepository.findSerieById(id);
    if (!serie || serie.Exercicio.Treino.usuarioId !== usuarioLogadoId) {
        throw new AppError("Série não encontrada.", 404, "NOT_FOUND");
    }
    await treinosRepository.deleteSerie(id);
} 