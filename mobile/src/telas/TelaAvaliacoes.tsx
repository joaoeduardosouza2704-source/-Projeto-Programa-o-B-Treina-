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
import type { Avaliacao, Usuario } from '../tipos';
import { formatarNumero } from '../util';

export function TelaAvaliacoes({ usuario }: { usuario: Usuario }) {
  const [itens, setItens] = useState<Avaliacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [modalAberta, setModalAberta] = useState(false);
  const [idEditando, setIdEditando] = useState<string | null>(null);
  const [peso, setPeso] = useState('');
  const [gordura, setGordura] = useState('');
  const [idade, setIdade] = useState('');
  const [pesoDesejado, setPesoDesejado] = useState('');
  const [gorduraDesejada, setGorduraDesejada] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const dados = await requisicaoApi<Avaliacao[]>(`/api/usuarios/${usuario.id}/avaliacoes`);
      setItens(Array.isArray(dados) ? dados : []);
      setErro(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar avaliações.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  useEffect(() => {
    requisicaoApi<Avaliacao[]>(`/api/usuarios/${usuario.id}/avaliacoes`)
      .then((dados) => {
        setItens(Array.isArray(dados) ? dados : []);
        setErro(null);
      })
      .catch((err) => {
        setErro(err instanceof Error ? err.message : 'Erro ao carregar avaliações.');
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [usuario.id]);

  function abrirNovo() {
    setIdEditando(null);
    setPeso('');
    setGordura('');
    setIdade('');
    setPesoDesejado('');
    setGorduraDesejada('');
    setErro(null);
    setModalAberta(true);
  }

  function abrirEdicao(item: Avaliacao) {
    setIdEditando(item.id);
    setPeso(String(item.peso_corporal));
    setGordura(String(item.gordura_corporal));
    setIdade(String(item.idade));
    setPesoDesejado(String(item.peso_desejado));
    setGorduraDesejada(String(item.gordura_corporal_desejada));
    setErro(null);
    setModalAberta(true);
  }

  async function salvar() {
    setErro(null);
    const corpo = {
      peso_corporal: Number(peso),
      gordura_corporal: Number(gordura),
      idade: Number(idade),
      peso_desejado: Number(pesoDesejado),
      gordura_corporal_desejada: Number(gorduraDesejada),
    };

    if (!corpo.peso_corporal || corpo.peso_corporal <= 0 || !corpo.peso_desejado || corpo.peso_desejado <= 0) {
      setErro('Informe pesos válidos maiores que zero.');
      return;
    }
    if (
      !Number.isFinite(corpo.gordura_corporal) ||
      corpo.gordura_corporal < 0 ||
      corpo.gordura_corporal > 100 ||
      !Number.isFinite(corpo.gordura_corporal_desejada) ||
      corpo.gordura_corporal_desejada < 0 ||
      corpo.gordura_corporal_desejada > 100
    ) {
      setErro('A gordura corporal deve ficar entre 0 e 100%.');
      return;
    }
    if (!corpo.idade || corpo.idade <= 0) {
      setErro('Informe uma idade válida.');
      return;
    }

    setSalvando(true);
    try {
      if (idEditando) {
        await requisicaoApi(`/api/avaliacoes/${idEditando}`, { metodo: 'PATCH', corpo });
      } else {
        await requisicaoApi('/api/avaliacoes', { metodo: 'POST', corpo });
      }
      setModalAberta(false);
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar avaliação.');
    } finally {
      setSalvando(false);
    }
  }

  function excluir(item: Avaliacao) {
    Alert.alert('Excluir avaliação', 'Deseja remover esta avaliação?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await requisicaoApi(`/api/avaliacoes/${item.id}`, { metodo: 'DELETE' });
            await carregar();
          } catch (err) {
            setErro(err instanceof Error ? err.message : 'Erro ao excluir.');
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
          <Text style={estilos.titulo}>Avaliações</Text>
          <TouchableOpacity style={estilos.botaoNovo} onPress={abrirNovo}>
            <Text style={estilos.textoBotaoNovo}>+ Nova</Text>
          </TouchableOpacity>
        </View>

        {erro && !modalAberta ? <Text style={estilos.erro}>{erro}</Text> : null}

        {carregando ? <ActivityIndicator color={cores.verde} style={{ marginTop: 30 }} /> : null}

        {!carregando && itens.length === 0 ? (
          <Text style={estilos.vazio}>Nenhuma avaliação registrada.</Text>
        ) : null}

        {itens.map((item) => (
          <View key={item.id} style={estilos.cartao}>
            <View style={estilos.cabecalhoCartao}>
              <Text style={estilos.tituloCartao}>Idade: {item.idade} anos</Text>
              <View style={estilos.acoes}>
                <TouchableOpacity onPress={() => abrirEdicao(item)}>
                  <Text style={estilos.textoEditar}>Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => excluir(item)}>
                  <Text style={estilos.textoExcluir}>Excluir</Text>
                </TouchableOpacity>
              </View>
            </View>

            <Text style={estilos.textoCartao}>
              Peso atual: {formatarNumero(item.peso_corporal)} kg (Meta:{' '}
              {formatarNumero(item.peso_desejado)} kg)
            </Text>
            <Text style={estilos.textoCartao}>
              Gordura atual: {formatarNumero(item.gordura_corporal)}% (Meta:{' '}
              {formatarNumero(item.gordura_corporal_desejada)}%)
            </Text>
          </View>
        ))}
      </ScrollView>

      <Modal visible={modalAberta} animationType="slide" onRequestClose={() => setModalAberta(false)}>
        <View style={estilos.telaModal}>
          <View style={estilos.cabecalhoModal}>
            <Text style={estilos.titulo}>{idEditando ? 'Editar avaliação' : 'Nova avaliação'}</Text>
            <TouchableOpacity onPress={() => !salvando && setModalAberta(false)}>
              <Text style={estilos.textoExcluir}>Fechar</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={estilos.conteudoModal} keyboardShouldPersistTaps="handled">
            {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

            <Text style={estilos.rotulo}>Peso atual (kg)</Text>
            <TextInput
              style={estilos.campo}
              value={peso}
              onChangeText={setPeso}
              keyboardType="numeric"
              placeholder="Ex.: 78"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Gordura atual (%)</Text>
            <TextInput
              style={estilos.campo}
              value={gordura}
              onChangeText={setGordura}
              keyboardType="numeric"
              placeholder="Ex.: 18"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Idade</Text>
            <TextInput
              style={estilos.campo}
              value={idade}
              onChangeText={setIdade}
              keyboardType="numeric"
              placeholder="Ex.: 22"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Peso desejado (kg)</Text>
            <TextInput
              style={estilos.campo}
              value={pesoDesejado}
              onChangeText={setPesoDesejado}
              keyboardType="numeric"
              placeholder="Ex.: 74"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Gordura desejada (%)</Text>
            <TextInput
              style={estilos.campo}
              value={gorduraDesejada}
              onChangeText={setGorduraDesejada}
              keyboardType="numeric"
              placeholder="Ex.: 14"
              placeholderTextColor={cores.textoFraco}
            />

            <TouchableOpacity style={estilos.botaoSalvar} onPress={salvar} disabled={salvando}>
              {salvando ? (
                <ActivityIndicator color={cores.verdeEscuro} />
              ) : (
                <Text style={estilos.textoBotaoSalvar}>Salvar</Text>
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
  cabecalhoCartao: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  tituloCartao: { color: cores.verde, fontSize: 15, fontWeight: 'bold' },
  textoCartao: { color: cores.texto, fontSize: 14, marginTop: 2 },
  acoes: { flexDirection: 'row', gap: 12 },
  textoEditar: { color: cores.verde, fontSize: 14 },
  textoExcluir: { color: cores.vermelho, fontSize: 14 },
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
  conteudoModal: { padding: 16 },
  rotulo: { color: cores.textoFraco, fontSize: 13, marginTop: 12, marginBottom: 4 },
  campo: {
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    padding: 12,
    color: cores.texto,
    fontSize: 15,
  },
  botaoSalvar: {
    backgroundColor: cores.verde,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 22,
  },
  textoBotaoSalvar: { color: cores.verdeEscuro, fontSize: 16, fontWeight: 'bold' },
});
