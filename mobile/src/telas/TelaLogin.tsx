import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { definirUrlBase, requisicaoApi, URL_API_PADRAO } from '../api';
import { cores } from '../cores';
import type { Usuario } from '../tipos';

export function TelaLogin({
  urlInicialApi,
  aoEntrar,
}: {
  urlInicialApi: string;
  aoEntrar: (token: string, usuario: Usuario, url: string) => Promise<void>;
}) {
  const [modoCadastro, setModoCadastro] = useState(false);
  const [nome, setNome] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [servidor, setServidor] = useState(urlInicialApi);
  const [carregando, setCarregando] = useState(false);
  const [testando, setTestando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mensagemStatus, setMensagemStatus] = useState<string | null>(null);

  async function testarConexao() {
    setTestando(true);
    setErro(null);
    setMensagemStatus(null);
    const url = servidor.trim().replace(/\/+$/, '');
    definirUrlBase(url);

    try {
      await requisicaoApi('/api/health', { autenticado: false });
      setMensagemStatus('Conexão com a API funcionando!');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao conectar.');
    } finally {
      setTestando(false);
    }
  }

  async function enviarFormulario() {
    setErro(null);
    setMensagemStatus(null);

    if (modoCadastro && (!nome.trim() || !username.trim())) {
      setErro('Preencha nome e username.');
      return;
    }
    if (!email.trim() || !senha) {
      setErro('Preencha e-mail e senha.');
      return;
    }

    setCarregando(true);
    const url = servidor.trim().replace(/\/+$/, '');
    definirUrlBase(url);

    try {
      if (modoCadastro) {
        await requisicaoApi('/api/users', {
          metodo: 'POST',
          autenticado: false,
          corpo: {
            nome: nome.trim(),
            username: username.trim(),
            email: email.trim(),
            password: senha,
          },
        });
      }

      const dados = await requisicaoApi<{ token: string; user: Usuario }>('/api/login', {
        metodo: 'POST',
        autenticado: false,
        corpo: { email: email.trim(), password: senha },
      });

      await aoEntrar(dados.token, dados.user, url);
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao fazer login.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <SafeAreaView style={estilos.tela}>
      <KeyboardAvoidingView
        style={estilos.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
          <Text style={estilos.logo}>Treina Mais</Text>
          <Text style={estilos.subtitulo}>Seu treino, sua evolução.</Text>

          <View style={estilos.cartao}>
            <Text style={estilos.titulo}>{modoCadastro ? 'Criar conta' : 'Entrar'}</Text>

            <Text style={estilos.rotulo}>Servidor da API</Text>
            <TextInput
              style={estilos.campo}
              value={servidor}
              onChangeText={setServidor}
              placeholder={URL_API_PADRAO}
              placeholderTextColor={cores.textoFraco}
              autoCapitalize="none"
              autoCorrect={false}
            />

            <TouchableOpacity style={estilos.botaoTeste} onPress={testarConexao} disabled={testando}>
              <Text style={estilos.textoBotaoTeste}>
                {testando ? 'Testando...' : 'Testar conexão'}
              </Text>
            </TouchableOpacity>

            {mensagemStatus ? <Text style={estilos.textoSucesso}>{mensagemStatus}</Text> : null}

            {modoCadastro && (
              <>
                <Text style={estilos.rotulo}>Nome</Text>
                <TextInput
                  style={estilos.campo}
                  value={nome}
                  onChangeText={setNome}
                  placeholder="Ex.: João Silva"
                  placeholderTextColor={cores.textoFraco}
                />

                <Text style={estilos.rotulo}>Username</Text>
                <TextInput
                  style={estilos.campo}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Ex.: joaosilva"
                  placeholderTextColor={cores.textoFraco}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </>
            )}

            <Text style={estilos.rotulo}>E-mail</Text>
            <TextInput
              style={estilos.campo}
              value={email}
              onChangeText={setEmail}
              placeholder="seu@email.com"
              placeholderTextColor={cores.textoFraco}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />

            <Text style={estilos.rotulo}>Senha</Text>
            <View style={estilos.linhaSenha}>
              <TextInput
                style={[estilos.campo, estilos.campoSenha]}
                value={senha}
                onChangeText={setSenha}
                placeholder="Digite sua senha"
                placeholderTextColor={cores.textoFraco}
                secureTextEntry={!mostrarSenha}
                autoCapitalize="none"
              />
              <TouchableOpacity
                style={estilos.botaoMostrar}
                onPress={() => setMostrarSenha(!mostrarSenha)}
              >
                <Text style={estilos.textoMostrar}>{mostrarSenha ? 'Ocultar' : 'Mostrar'}</Text>
              </TouchableOpacity>
            </View>

            {erro ? <Text style={estilos.textoErro}>{erro}</Text> : null}

            <TouchableOpacity
              style={estilos.botaoEnviar}
              onPress={enviarFormulario}
              disabled={carregando}
            >
              {carregando ? (
                <ActivityIndicator color={cores.verdeEscuro} />
              ) : (
                <Text style={estilos.textoEnviar}>
                  {modoCadastro ? 'Criar conta e entrar' : 'Entrar'}
                </Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={estilos.botaoTrocar}
              onPress={() => {
                setModoCadastro(!modoCadastro);
                setErro(null);
                setMensagemStatus(null);
              }}
            >
              <Text style={estilos.textoTrocar}>
                {modoCadastro ? 'Já tem conta? Entrar' : 'Não tem conta? Cadastre-se'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  flex: {
    flex: 1,
  },
  conteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  logo: {
    color: cores.verde,
    fontSize: 30,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitulo: {
    color: cores.textoFraco,
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
  },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: 12,
    padding: 18,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  titulo: {
    color: cores.texto,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  rotulo: {
    color: cores.textoFraco,
    fontSize: 13,
    marginBottom: 6,
    marginTop: 10,
  },
  campo: {
    backgroundColor: cores.fundo,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 8,
    padding: 12,
    color: cores.texto,
    fontSize: 15,
  },
  linhaSenha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  campoSenha: {
    flex: 1,
  },
  botaoMostrar: {
    paddingHorizontal: 10,
    paddingVertical: 12,
  },
  textoMostrar: {
    color: cores.verde,
    fontSize: 13,
    fontWeight: 'bold',
  },
  botaoTeste: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: cores.borda,
  },
  textoBotaoTeste: {
    color: cores.texto,
    fontSize: 13,
  },
  botaoEnviar: {
    backgroundColor: cores.verde,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 18,
  },
  textoEnviar: {
    color: cores.verdeEscuro,
    fontSize: 16,
    fontWeight: 'bold',
  },
  botaoTrocar: {
    marginTop: 14,
    alignItems: 'center',
  },
  textoTrocar: {
    color: cores.verde,
    fontSize: 14,
  },
  textoErro: {
    color: cores.vermelho,
    fontSize: 13,
    marginTop: 10,
  },
  textoSucesso: {
    color: cores.verde,
    fontSize: 13,
    marginTop: 8,
  },
});
