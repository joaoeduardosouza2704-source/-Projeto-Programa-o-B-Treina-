import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { requisicaoApi } from '../api';
import { cores } from '../cores';
import type { Exercicio, Treino, Usuario } from '../tipos';
import { formatarData, formatarNumero } from '../util';

type SerieForm = { id?: string; repeticoes: string; carga: string };
type ExercicioForm = { id?: string; nome: string; descanso: string; series: SerieForm[] };

function novaSerie(): SerieForm {
  return { repeticoes: '10', carga: '20' };
}

function novoExercicio(): ExercicioForm {
  return { nome: '', descanso: '60', series: [novaSerie()] };
}

export function TelaTreinos({ usuario }: { usuario: Usuario }) {
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [modalAberta, setModalAberta] = useState(false);
  const [editando, setEditando] = useState<Treino | null>(null);
  const [titulo, setTitulo] = useState('');
  const [duracao, setDuracao] = useState('60');
  const [descricao, setDescricao] = useState('');
  const [exercicios, setExercicios] = useState<ExercicioForm[]>([novoExercicio()]);
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const dados = await requisicaoApi<Treino[]>(`/api/treinos/${usuario.id}`);
      setTreinos(Array.isArray(dados) ? dados : []);
      setErro(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar treinos.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  useEffect(() => {
    requisicaoApi<Treino[]>(`/api/treinos/${usuario.id}`)
      .then((dados) => {
        setTreinos(Array.isArray(dados) ? dados : []);
        setErro(null);
      })
      .catch((err) => {
        setErro(err instanceof Error ? err.message : 'Erro ao carregar treinos.');
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [usuario.id]);

  function abrirNovo() {
    setEditando(null);
    setTitulo('');
    setDuracao('60');
    setDescricao('');
    setExercicios([novoExercicio()]);
    setErro(null);
    setModalAberta(true);
  }

  function abrirEdicao(treino: Treino) {
    const lista = treino.Exercicio ?? treino.exercicios ?? [];
    setEditando(treino);
    setTitulo(treino.titulo);
    setDuracao(String(treino.duracao_treino));
    setDescricao(treino.descricao ?? '');
    setExercicios(
      lista.length > 0
        ? lista.map((ex: Exercicio) => {
            const listaSeries = ex.Serie ?? ex.series ?? [];
            return {
              id: ex.id,
              nome: ex.nome,
              descanso: String(ex.descanso ?? 0),
              series:
                listaSeries.length > 0
                  ? listaSeries.map((s) => ({
                      id: s.id,
                      repeticoes: String(s.repeticoes),
                      carga: String(s.carga),
                    }))
                  : [novaSerie()],
            };
          })
        : [novoExercicio()]
    );
    setErro(null);
    setModalAberta(true);
  }

  async function salvarEdicao(
    treino: Treino,
    tituloLimpo: string,
    duracaoNum: number,
    descLimpa: string
  ) {
    await requisicaoApi(`/api/treinos/${treino.id}`, {
      metodo: 'PATCH',
      corpo: {
        titulo: tituloLimpo,
        duracao_treino: duracaoNum,
        descricao: descLimpa || null,
      },
    });

    const originais = treino.Exercicio ?? treino.exercicios ?? [];
    const mantidos = new Set(exercicios.map((e) => e.id).filter(Boolean));

    for (const ex of originais) {
      if (!mantidos.has(ex.id)) {
        await requisicaoApi(`/api/exercicios/${ex.id}`, { metodo: 'DELETE' });
      }
    }

    for (const ex of exercicios) {
      const descansoNum = Number(ex.descanso) || 0;
      const dadosSeries = ex.series.map((s, idx) => ({
        id: s.id,
        numero_serie: idx + 1,
        repeticoes: Number(s.repeticoes),
        carga: Number(s.carga),
      }));

      if (!ex.id) {
        await requisicaoApi(`/api/treinos/${treino.id}/exercicios`, {
          metodo: 'POST',
          corpo: { nome: ex.nome.trim(), descanso: descansoNum, series: dadosSeries },
        });
      } else {
        const exOriginal = originais.find((item) => item.id === ex.id);
        const seriesOriginais = exOriginal?.Serie ?? exOriginal?.series ?? [];
        const seriesMantidas = new Set(dadosSeries.map((s) => s.id).filter(Boolean));

        for (const s of seriesOriginais) {
          if (!seriesMantidas.has(s.id)) {
            await requisicaoApi(`/api/series/${s.id}`, { metodo: 'DELETE' });
          }
        }

        await requisicaoApi(`/api/exercicios/${ex.id}`, {
          metodo: 'PATCH',
          corpo: { nome: ex.nome.trim(), descanso: descansoNum },
        });

        for (const s of dadosSeries) {
          if (s.id) {
            await requisicaoApi(`/api/series/${s.id}`, {
              metodo: 'PATCH',
              corpo: { numero_serie: s.numero_serie, repeticoes: s.repeticoes, carga: s.carga },
            });
          } else {
            await requisicaoApi(`/api/exercicios/${ex.id}/series`, {
              metodo: 'POST',
              corpo: { numero_serie: s.numero_serie, repeticoes: s.repeticoes, carga: s.carga },
            });
          }
        }
      }
    }
  }

  async function salvar() {
    setErro(null);
    if (!titulo.trim()) {
      setErro('Informe o título do treino.');
      return;
    }
    const duracaoNum = Number(duracao);
    if (!duracaoNum || duracaoNum <= 0) {
      setErro('Informe uma duração válida.');
      return;
    }

    for (const ex of exercicios) {
      if (!ex.nome.trim()) {
        setErro('Informe o nome de todos os exercícios.');
        return;
      }
      for (const s of ex.series) {
        if (!Number(s.repeticoes) || Number(s.repeticoes) <= 0 || !Number(s.carga) || Number(s.carga) <= 0) {
          setErro(`Preencha repetições e carga válidas em "${ex.nome}".`);
          return;
        }
      }
    }

    setSalvando(true);
    try {
      if (editando) {
        await salvarEdicao(editando, titulo.trim(), duracaoNum, descricao.trim());
      } else {
        await requisicaoApi('/api/treinos', {
          metodo: 'POST',
          corpo: {
            titulo: titulo.trim(),
            duracao_treino: duracaoNum,
            descricao: descricao.trim() || undefined,
            usuarioId: usuario.id,
            exercicios: exercicios.map((ex) => ({
              nome: ex.nome.trim(),
              descanso: Number(ex.descanso) || 0,
              series: ex.series.map((s) => ({
                repeticoes: Number(s.repeticoes),
                carga: Number(s.carga),
              })),
            })),
          },
        });
      }
      setModalAberta(false);
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar treino.');
    } finally {
      setSalvando(false);
    }
  }

  function excluir(treino: Treino) {
    Alert.alert('Excluir treino', `Deseja excluir "${treino.titulo}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await requisicaoApi(`/api/treinos/${treino.id}`, { metodo: 'DELETE' });
            await carregar();
          } catch (err) {
            setErro(err instanceof Error ? err.message : 'Erro ao excluir treino.');
          }
        },
      },
    ]);
  }

  return (
    <View style={estilos.tela}>
      <ScrollView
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
        <View style={estilos.cabecalho}>
          <Text style={estilos.titulo}>Treinos</Text>
          <TouchableOpacity style={estilos.botaoNovo} onPress={abrirNovo}>
            <Text style={estilos.textoBotaoNovo}>+ Novo</Text>
          </TouchableOpacity>
        </View>

        {erro && !modalAberta ? <Text style={estilos.erro}>{erro}</Text> : null}

        {carregando ? <ActivityIndicator color={cores.verde} style={{ marginTop: 30 }} /> : null}

        {!carregando && treinos.length === 0 ? (
          <Text style={estilos.vazio}>Nenhum treino cadastrado.</Text>
        ) : null}

        {treinos.map((treino) => {
          const exs = treino.Exercicio ?? treino.exercicios ?? [];
          return (
            <View key={treino.id} style={estilos.cartao}>
              <View style={estilos.cabecalhoCartao}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.tituloCartao}>{treino.titulo}</Text>
                  {treino.descricao ? <Text style={estilos.descCartao}>{treino.descricao}</Text> : null}
                  <Text style={estilos.metaCartao}>
                    {treino.duracao_treino} min
                    {treino.data ? ` · ${formatarData(treino.data)}` : ''}
                  </Text>
                </View>

                <View style={estilos.acoes}>
                  <TouchableOpacity onPress={() => abrirEdicao(treino)}>
                    <Text style={estilos.textoEditar}>Editar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => excluir(treino)}>
                    <Text style={estilos.textoExcluir}>Excluir</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {exs.map((ex) => {
                const listaSeries = ex.Serie ?? ex.series ?? [];
                return (
                  <View key={ex.id} style={estilos.caixaExercicio}>
                    <Text style={estilos.nomeExercicio}>
                      {ex.nome} {ex.descanso != null ? `(${ex.descanso}s descanso)` : ''}
                    </Text>
                    <View style={estilos.listaSeries}>
                      {listaSeries.map((s) => (
                        <Text key={s.id} style={estilos.etiquetaSerie}>
                          {s.numero_serie}ª: {s.repeticoes}x {formatarNumero(s.carga)}kg
                        </Text>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={modalAberta} animationType="slide" onRequestClose={() => setModalAberta(false)}>
        <View style={estilos.telaModal}>
          <View style={estilos.cabecalhoModal}>
            <Text style={estilos.titulo}>{editando ? 'Editar treino' : 'Novo treino'}</Text>
            <TouchableOpacity onPress={() => !salvando && setModalAberta(false)}>
              <Text style={estilos.textoExcluir}>Fechar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={estilos.conteudoModal} keyboardShouldPersistTaps="handled">
            {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

            <Text style={estilos.rotulo}>Título</Text>
            <TextInput
              style={estilos.campo}
              value={titulo}
              onChangeText={setTitulo}
              placeholder="Ex.: Treino A - Peito"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Duração (min)</Text>
            <TextInput
              style={estilos.campo}
              value={duracao}
              onChangeText={setDuracao}
              keyboardType="numeric"
              placeholder="60"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Descrição (opcional)</Text>
            <TextInput
              style={estilos.campo}
              value={descricao}
              onChangeText={setDescricao}
              placeholder="Observações do treino"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotuloSecao}>Exercícios</Text>

            {exercicios.map((ex, exIndice) => (
              <View key={exIndice} style={estilos.caixaForm}>
                <View style={estilos.cabecalhoCartao}>
                  <Text style={estilos.tituloCaixaForm}>Exercício {exIndice + 1}</Text>
                  {exercicios.length > 1 && (
                    <TouchableOpacity
                      onPress={() => setExercicios(exercicios.filter((_, i) => i !== exIndice))}
                    >
                      <Text style={estilos.textoExcluir}>Remover</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <Text style={estilos.rotulo}>Nome</Text>
                <TextInput
                  style={estilos.campo}
                  value={ex.nome}
                  onChangeText={(valor) =>
                    setExercicios(
                      exercicios.map((item, i) => (i === exIndice ? { ...item, nome: valor } : item))
                    )
                  }
                  placeholder="Ex.: Supino reto"
                  placeholderTextColor={cores.textoFraco}
                />

                <Text style={estilos.rotulo}>Descanso (segundos)</Text>
                <TextInput
                  style={estilos.campo}
                  value={ex.descanso}
                  onChangeText={(valor) =>
                    setExercicios(
                      exercicios.map((item, i) =>
                        i === exIndice ? { ...item, descanso: valor } : item
                      )
                    )
                  }
                  keyboardType="numeric"
                  placeholder="60"
                  placeholderTextColor={cores.textoFraco}
                />

                <Text style={estilos.rotulo}>Séries</Text>
                {ex.series.map((s, sIndice) => (
                  <View key={sIndice} style={estilos.linhaSerie}>
                    <Text style={estilos.numSerie}>{sIndice + 1}ª</Text>
                    <TextInput
                      style={[estilos.campo, estilos.campoSerie]}
                      value={s.repeticoes}
                      onChangeText={(valor) =>
                        setExercicios(
                          exercicios.map((item, i) =>
                            i === exIndice
                              ? {
                                  ...item,
                                  series: item.series.map((sr, j) =>
                                    j === sIndice ? { ...sr, repeticoes: valor } : sr
                                  ),
                                }
                              : item
                          )
                        )
                      }
                      keyboardType="numeric"
                      placeholder="Reps"
                      placeholderTextColor={cores.textoFraco}
                    />
                    <TextInput
                      style={[estilos.campo, estilos.campoSerie]}
                      value={s.carga}
                      onChangeText={(valor) =>
                        setExercicios(
                          exercicios.map((item, i) =>
                            i === exIndice
                              ? {
                                  ...item,
                                  series: item.series.map((sr, j) =>
                                    j === sIndice ? { ...sr, carga: valor } : sr
                                  ),
                                }
                              : item
                          )
                        )
                      }
                      keyboardType="numeric"
                      placeholder="Carga (kg)"
                      placeholderTextColor={cores.textoFraco}
                    />
                    {ex.series.length > 1 && (
                      <TouchableOpacity
                        onPress={() =>
                          setExercicios(
                            exercicios.map((item, i) =>
                              i === exIndice
                                ? { ...item, series: item.series.filter((_, j) => j !== sIndice) }
                                : item
                            )
                          )
                        }
                      >
                        <Text style={estilos.textoExcluir}>X</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                ))}

                <TouchableOpacity
                  style={estilos.botaoPequeno}
                  onPress={() =>
                    setExercicios(
                      exercicios.map((item, i) =>
                        i === exIndice ? { ...item, series: [...item.series, novaSerie()] } : item
                      )
                    )
                  }
                >
                  <Text style={estilos.textoBotaoPequeno}>+ Adicionar série</Text>
                </TouchableOpacity>
              </View>
            ))}

            <TouchableOpacity
              style={estilos.botaoSecundario}
              onPress={() => setExercicios([...exercicios, novoExercicio()])}
            >
              <Text style={estilos.textoBotaoSecundario}>+ Adicionar exercício</Text>
            </TouchableOpacity>

            <TouchableOpacity style={estilos.botaoSalvar} onPress={salvar} disabled={salvando}>
              {salvando ? (
                <ActivityIndicator color={cores.verdeEscuro} />
              ) : (
                <Text style={estilos.textoBotaoSalvar}>Salvar treino</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16 },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titulo: { color: cores.texto, fontSize: 22, fontWeight: 'bold' },
  botaoNovo: {
    backgroundColor: cores.verde,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  textoBotaoNovo: { color: cores.verdeEscuro, fontWeight: 'bold' },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 10,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  cabecalhoCartao: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  tituloCartao: { color: cores.texto, fontSize: 17, fontWeight: 'bold' },
  descCartao: { color: cores.textoFraco, fontSize: 13, marginTop: 2 },
  metaCartao: { color: cores.verde, fontSize: 12, marginTop: 4 },
  acoes: { flexDirection: 'row', gap: 12 },
  textoEditar: { color: cores.verde, fontSize: 14 },
  textoExcluir: { color: cores.vermelho, fontSize: 14 },
  caixaExercicio: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
  },
  nomeExercicio: { color: cores.texto, fontSize: 14, fontWeight: 'bold' },
  listaSeries: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 },
  etiquetaSerie: {
    color: cores.texto,
    backgroundColor: cores.fundo,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    fontSize: 12,
  },
  vazio: { color: cores.textoFraco, textAlign: 'center', marginTop: 40 },
  erro: { color: cores.vermelho, marginBottom: 10 },
  telaModal: { flex: 1, backgroundColor: cores.fundo, paddingTop: 40 },
  cabecalhoModal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: cores.borda,
  },
  conteudoModal: { padding: 16, paddingBottom: 40 },
  rotulo: { color: cores.textoFraco, fontSize: 13, marginTop: 10, marginBottom: 4 },
  rotuloSecao: { color: cores.texto, fontSize: 16, fontWeight: 'bold', marginTop: 18, marginBottom: 8 },
  campo: {
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    padding: 10,
    color: cores.texto,
    fontSize: 14,
  },
  caixaForm: {
    backgroundColor: cores.cartao,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.borda,
    marginBottom: 12,
  },
  tituloCaixaForm: { color: cores.verde, fontWeight: 'bold', fontSize: 14 },
  linhaSerie: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  numSerie: { color: cores.textoFraco, width: 22 },
  campoSerie: { flex: 1, backgroundColor: cores.fundo },
  botaoPequeno: { marginTop: 10, alignSelf: 'flex-start' },
  textoBotaoPequeno: { color: cores.verde, fontSize: 13, fontWeight: 'bold' },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: cores.verde,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoBotaoSecundario: { color: cores.verde, fontWeight: 'bold' },
  botaoSalvar: {
    backgroundColor: cores.verde,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  textoBotaoSalvar: { color: cores.verdeEscuro, fontSize: 16, fontWeight: 'bold' },
});
