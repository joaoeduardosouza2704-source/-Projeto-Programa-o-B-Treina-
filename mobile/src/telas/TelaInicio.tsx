import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { requisicaoApi } from '../api';
import { cores } from '../cores';
import type { Avaliacao, Suplemento, Treino, Usuario } from '../tipos';
import { formatarData } from '../util';
import type { Aba } from '../util';

export function TelaInicio({
  usuario,
  aoNavegar,
}: {
  usuario: Usuario;
  aoNavegar: (aba: Aba) => void;
}) {
  const [qtdTreinos, setQtdTreinos] = useState(0);
  const [qtdSuplementos, setQtdSuplementos] = useState(0);
  const [qtdAvaliacoes, setQtdAvaliacoes] = useState(0);
  const [ultimoTreino, setUltimoTreino] = useState<Treino | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    try {
      const [treinos, suplementos, avaliacoes] = await Promise.all([
        requisicaoApi<Treino[]>(`/api/treinos/${usuario.id}`),
        requisicaoApi<Suplemento[]>(`/api/usuarios/${usuario.id}/suplementos`),
        requisicaoApi<Avaliacao[]>(`/api/usuarios/${usuario.id}/avaliacoes`),
      ]);
      setQtdTreinos(treinos.length);
      setQtdSuplementos(suplementos.length);
      setQtdAvaliacoes(avaliacoes.length);
      setUltimoTreino(treinos[0] ?? null);
      setErro(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar dados.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  useEffect(() => {
    Promise.all([
      requisicaoApi<Treino[]>(`/api/treinos/${usuario.id}`),
      requisicaoApi<Suplemento[]>(`/api/usuarios/${usuario.id}/suplementos`),
      requisicaoApi<Avaliacao[]>(`/api/usuarios/${usuario.id}/avaliacoes`),
    ])
      .then(([treinos, suplementos, avaliacoes]) => {
        setQtdTreinos(treinos.length);
        setQtdSuplementos(suplementos.length);
        setQtdAvaliacoes(avaliacoes.length);
        setUltimoTreino(treinos[0] ?? null);
        setErro(null);
      })
      .catch((err) => {
        setErro(err instanceof Error ? err.message : 'Erro ao carregar dados.');
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [usuario.id]);

  const exercicios = ultimoTreino ? ultimoTreino.Exercicio ?? ultimoTreino.exercicios ?? [] : [];

  return (
    <ScrollView
      style={estilos.tela}
      contentContainerStyle={estilos.conteudo}
      refreshControl={
        <RefreshControl
          refreshing={atualizando}
          onRefresh={() => {
            setAtualizando(true);
            carregar();
          }}
          tintColor={cores.verde}
        />
      }
    >
      <Text style={estilos.saudacao}>Olá, {usuario.nome}</Text>
      <Text style={estilos.subtitulo}>Resumo da sua rotina</Text>

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <View style={estilos.linha}>
        <TouchableOpacity style={estilos.cartaoResumo} onPress={() => aoNavegar('treinos')}>
          <Text style={estilos.numeroResumo}>{carregando ? '-' : qtdTreinos}</Text>
          <Text style={estilos.rotuloResumo}>Treinos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={estilos.cartaoResumo} onPress={() => aoNavegar('suplementos')}>
          <Text style={estilos.numeroResumo}>{carregando ? '-' : qtdSuplementos}</Text>
          <Text style={estilos.rotuloResumo}>Suplementos</Text>
        </TouchableOpacity>

        <TouchableOpacity style={estilos.cartaoResumo} onPress={() => aoNavegar('avaliacoes')}>
          <Text style={estilos.numeroResumo}>{carregando ? '-' : qtdAvaliacoes}</Text>
          <Text style={estilos.rotuloResumo}>Avaliações</Text>
        </TouchableOpacity>
      </View>

      <View style={estilos.cabecalhoSecao}>
        <Text style={estilos.tituloSecao}>Último treino</Text>
        <TouchableOpacity onPress={() => aoNavegar('treinos')}>
          <Text style={estilos.link}>Ver todos</Text>
        </TouchableOpacity>
      </View>

      <View style={estilos.cartao}>
        {carregando ? (
          <ActivityIndicator color={cores.verde} />
        ) : ultimoTreino ? (
          <>
            <Text style={estilos.tituloCartao}>{ultimoTreino.titulo}</Text>
            {ultimoTreino.descricao ? (
              <Text style={estilos.descCartao}>{ultimoTreino.descricao}</Text>
            ) : null}
            <Text style={estilos.metaCartao}>
              Duração: {ultimoTreino.duracao_treino} min · {exercicios.length} exercício(s)
              {ultimoTreino.data ? ` · ${formatarData(ultimoTreino.data)}` : ''}
            </Text>
          </>
        ) : (
          <Text style={estilos.vazio}>Nenhum treino cadastrado ainda.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  conteudo: {
    padding: 16,
  },
  saudacao: {
    color: cores.texto,
    fontSize: 22,
    fontWeight: 'bold',
  },
  subtitulo: {
    color: cores.textoFraco,
    fontSize: 14,
    marginBottom: 18,
  },
  linha: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
  },
  cartaoResumo: {
    flex: 1,
    backgroundColor: cores.cartao,
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: cores.borda,
  },
  numeroResumo: {
    color: cores.verde,
    fontSize: 22,
    fontWeight: 'bold',
  },
  rotuloResumo: {
    color: cores.texto,
    fontSize: 12,
    marginTop: 4,
  },
  cabecalhoSecao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  tituloSecao: {
    color: cores.texto,
    fontSize: 16,
    fontWeight: 'bold',
  },
  link: {
    color: cores.verde,
    fontSize: 14,
  },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  tituloCartao: {
    color: cores.texto,
    fontSize: 17,
    fontWeight: 'bold',
  },
  descCartao: {
    color: cores.textoFraco,
    fontSize: 14,
    marginTop: 4,
  },
  metaCartao: {
    color: cores.verde,
    fontSize: 13,
    marginTop: 10,
  },
  vazio: {
    color: cores.textoFraco,
    fontSize: 14,
    textAlign: 'center',
  },
  erro: {
    color: cores.vermelho,
    marginBottom: 12,
  },
});
