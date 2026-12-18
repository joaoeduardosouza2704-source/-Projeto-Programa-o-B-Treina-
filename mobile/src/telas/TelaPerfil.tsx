import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { requisicaoApi } from '../api';
import { Avatar } from '../componentes/Avatar';
import { cores } from '../cores';
import type { Usuario } from '../tipos';
import { formatarData } from '../util';

export function TelaPerfil({
  usuario,
  aoSair,
}: {
  usuario: Usuario;
  aoSair: () => void;
}) {
  const [perfil, setPerfil] = useState<Usuario>(usuario);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    requisicaoApi<Usuario>(`/api/users/${usuario.id}`)
      .then((dados) => {
        if (dados?.id) {
          setPerfil((anterior) => ({ ...anterior, ...dados }));
        }
      })
      .catch(() => {});
  }, [usuario.id]);

  function excluirConta() {
    Alert.alert(
      'Excluir conta',
      'Tem certeza? Todos os seus treinos, suplementos e avaliações serão apagados.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            setExcluindo(true);
            try {
              await requisicaoApi(`/api/users/${usuario.id}`, { metodo: 'DELETE' });
              aoSair();
            } catch (err) {
              setErro(err instanceof Error ? err.message : 'Erro ao excluir conta.');
              setExcluindo(false);
            }
          },
        },
      ]
    );
  }

  return (
    <ScrollView style={estilos.tela} contentContainerStyle={estilos.conteudo}>
      <Text style={estilos.titulo}>Meu perfil</Text>

      <View style={estilos.caixaAvatar}>
        <Avatar usuario={perfil} tamanho={90} />
      </View>

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <View style={estilos.cartao}>
        <Text style={estilos.rotulo}>Nome</Text>
        <Text style={estilos.valor}>{perfil.nome}</Text>

        {perfil.username ? (
          <>
            <Text style={estilos.rotulo}>Username</Text>
            <Text style={estilos.valor}>@{perfil.username}</Text>
          </>
        ) : null}

        <Text style={estilos.rotulo}>E-mail</Text>
        <Text style={estilos.valor}>{perfil.email}</Text>

        {perfil.criadoEm ? (
          <>
            <Text style={estilos.rotulo}>Membro desde</Text>
            <Text style={estilos.valor}>{formatarData(perfil.criadoEm)}</Text>
          </>
        ) : null}
      </View>

      <TouchableOpacity style={estilos.botaoSair} onPress={aoSair}>
        <Text style={estilos.textoSair}>Sair da conta</Text>
      </TouchableOpacity>

      <TouchableOpacity style={estilos.botaoExcluir} onPress={excluirConta} disabled={excluindo}>
        {excluindo ? (
          <ActivityIndicator color={cores.branco} />
        ) : (
          <Text style={estilos.textoExcluir}>Excluir conta</Text>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 16 },
  titulo: { color: cores.texto, fontSize: 22, fontWeight: 'bold', marginBottom: 20 },
  caixaAvatar: { alignItems: 'center', marginBottom: 20 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 10,
    padding: 16,
    borderWidth: 1,
    borderColor: cores.borda,
    marginBottom: 20,
  },
  rotulo: { color: cores.textoFraco, fontSize: 12, marginTop: 10 },
  valor: { color: cores.texto, fontSize: 15, marginTop: 2 },
  botaoSair: {
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginBottom: 12,
  },
  textoSair: { color: cores.texto, fontSize: 15, fontWeight: 'bold' },
  botaoExcluir: {
    backgroundColor: cores.vermelho,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  textoExcluir: { color: cores.branco, fontSize: 15, fontWeight: 'bold' },
  erro: { color: cores.vermelho, marginBottom: 12, textAlign: 'center' },
});
