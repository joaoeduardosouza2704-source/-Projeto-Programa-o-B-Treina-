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
import type { Suplemento, Usuario } from '../tipos';

export function TelaSuplementos({ usuario }: { usuario: Usuario }) {
  const [itens, setItens] = useState<Suplemento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const [modalAberta, setModalAberta] = useState(false);
  const [idEditando, setIdEditando] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [dosagem, setDosagem] = useState('');
  const [horario, setHorario] = useState('');
  const [salvando, setSalvando] = useState(false);

  async function carregar() {
    try {
      const dados = await requisicaoApi<Suplemento[]>(`/api/usuarios/${usuario.id}/suplementos`);
      setItens(Array.isArray(dados) ? dados : []);
      setErro(null);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao carregar suplementos.');
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }

  useEffect(() => {
    requisicaoApi<Suplemento[]>(`/api/usuarios/${usuario.id}/suplementos`)
      .then((dados) => {
        setItens(Array.isArray(dados) ? dados : []);
        setErro(null);
      })
      .catch((err) => {
        setErro(err instanceof Error ? err.message : 'Erro ao carregar suplementos.');
      })
      .finally(() => {
        setCarregando(false);
      });
  }, [usuario.id]);

  function abrirNovo() {
    setIdEditando(null);
    setNome('');
    setDosagem('');
    setHorario('');
    setErro(null);
    setModalAberta(true);
  }

  function abrirEdicao(item: Suplemento) {
    setIdEditando(item.id);
    setNome(item.nome);
    setDosagem(item.dosagem);
    setHorario(item.horario ?? '');
    setErro(null);
    setModalAberta(true);
  }

  async function salvar() {
    setErro(null);
    if (!nome.trim() || !dosagem.trim()) {
      setErro('Preencha nome e dosagem.');
      return;
    }

    setSalvando(true);
    try {
      if (idEditando) {
        await requisicaoApi(`/api/suplementos/${idEditando}`, {
          metodo: 'PATCH',
          corpo: {
            nome: nome.trim(),
            dosagem: dosagem.trim(),
            horario: horario.trim() || null,
          },
        });
      } else {
        await requisicaoApi('/api/usuarios/suplementos', {
          metodo: 'POST',
          corpo: {
            nome: nome.trim(),
            dosagem: dosagem.trim(),
            horario: horario.trim() || undefined,
            usuarioID: usuario.id,
          },
        });
      }
      setModalAberta(false);
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar suplemento.');
    } finally {
      setSalvando(false);
    }
  }

  function excluir(item: Suplemento) {
    Alert.alert('Excluir suplemento', `Remover "${item.nome}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await requisicaoApi(`/api/suplementos/${item.id}`, { metodo: 'DELETE' });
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
          <Text style={estilos.titulo}>Suplementos</Text>
          <TouchableOpacity style={estilos.botaoNovo} onPress={abrirNovo}>
            <Text style={estilos.textoBotaoNovo}>+ Novo</Text>
          </TouchableOpacity>
        </View>

        {erro && !modalAberta ? <Text style={estilos.erro}>{erro}</Text> : null}

        {carregando ? <ActivityIndicator color={cores.verde} style={{ marginTop: 30 }} /> : null}

        {!carregando && itens.length === 0 ? (
          <Text style={estilos.vazio}>Nenhum suplemento cadastrado.</Text>
        ) : null}

        {itens.map((item) => (
          <View key={item.id} style={estilos.cartao}>
            <View style={{ flex: 1 }}>
              <Text style={estilos.tituloCartao}>{item.nome}</Text>
              <Text style={estilos.metaCartao}>Dosagem: {item.dosagem}</Text>
              {item.horario ? <Text style={estilos.metaCartao}>Horário: {item.horario}</Text> : null}
            </View>
            <View style={estilos.acoes}>
              <TouchableOpacity onPress={() => abrirEdicao(item)}>
                <Text style={estilos.textoEditar}>Editar</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => excluir(item)}>
                <Text style={estilos.textoExcluir}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <Modal visible={modalAberta} animationType="slide" onRequestClose={() => setModalAberta(false)}>
        <View style={estilos.telaModal}>
          <View style={estilos.cabecalhoModal}>
            <Text style={estilos.titulo}>{idEditando ? 'Editar suplemento' : 'Novo suplemento'}</Text>
            <TouchableOpacity onPress={() => !salvando && setModalAberta(false)}>
              <Text style={estilos.textoExcluir}>Fechar</Text>
            </TouchableOpacity>
          </View>

          <View style={estilos.conteudoModal}>
            {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

            <Text style={estilos.rotulo}>Nome</Text>
            <TextInput
              style={estilos.campo}
              value={nome}
              onChangeText={setNome}
              placeholder="Ex.: Creatina"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Dosagem</Text>
            <TextInput
              style={estilos.campo}
              value={dosagem}
              onChangeText={setDosagem}
              placeholder="Ex.: 5g"
              placeholderTextColor={cores.textoFraco}
            />

            <Text style={estilos.rotulo}>Horário (opcional)</Text>
            <TextInput
              style={estilos.campo}
              value={horario}
              onChangeText={setHorario}
              placeholder="Ex.: Pós-treino"
              placeholderTextColor={cores.textoFraco}
            />

            <TouchableOpacity style={estilos.botaoSalvar} onPress={salvar} disabled={salvando}>
              {salvando ? (
                <ActivityIndicator color={cores.verdeEscuro} />
              ) : (
                <Text style={estilos.textoBotaoSalvar}>Salvar</Text>
              )}
            </TouchableOpacity>
          </View>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tituloCartao: { color: cores.texto, fontSize: 16, fontWeight: 'bold' },
  metaCartao: { color: cores.textoFraco, fontSize: 13, marginTop: 3 },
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
