import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import {
  definirErroNaoAutorizado,
  definirToken,
  definirUrlBase,
  URL_API_PADRAO,
} from './src/api';
import {
  carregarSessao,
  carregarUrlApi,
  limparSessao,
  salvarSessao,
  salvarUrlApi,
} from './src/armazenamento';
import { BarraAbas } from './src/componentes/BarraAbas';
import { cores } from './src/cores';
import { TelaAvaliacoes } from './src/telas/TelaAvaliacoes';
import { TelaInicio } from './src/telas/TelaInicio';
import { TelaLogin } from './src/telas/TelaLogin';
import { TelaPerfil } from './src/telas/TelaPerfil';
import { TelaSuplementos } from './src/telas/TelaSuplementos';
import { TelaTreinos } from './src/telas/TelaTreinos';
import type { Usuario } from './src/tipos';
import type { Aba } from './src/util';

export default function App() {
  const [carregando, setCarregando] = useState(true);
  const [sessao, setSessao] = useState<{ token: string; usuario: Usuario } | null>(null);
  const [aba, setAba] = useState<Aba>('inicio');
  const [urlApi, setUrlApi] = useState(URL_API_PADRAO);

  async function sair() {
    setAba('inicio');
    definirToken(null);
    setSessao(null);
    await limparSessao();
  }

  useEffect(() => {
    definirErroNaoAutorizado(() => {
      sair();
    });

    async function iniciar() {
      try {
        const urlSalva = await carregarUrlApi();
        if (urlSalva) {
          setUrlApi(urlSalva);
          definirUrlBase(urlSalva);
        }
        const sessaoSalva = await carregarSessao();
        if (sessaoSalva) {
          definirToken(sessaoSalva.token);
          setSessao(sessaoSalva);
        }
      } finally {
        setCarregando(false);
      }
    }

    iniciar();
  }, []);

  async function aoEntrar(token: string, usuario: Usuario, url: string) {
    const urlLimpa = url.trim().replace(/\/+$/, '');
    definirUrlBase(urlLimpa);
    definirToken(token);
    setSessao({ token, usuario });
    setUrlApi(urlLimpa);
    await salvarUrlApi(urlLimpa);
    await salvarSessao(token, usuario);
  }

  if (carregando) {
    return (
      <SafeAreaProvider>
        <View style={estilos.centro}>
          <StatusBar style="light" />
          <ActivityIndicator size="large" color={cores.verde} />
        </View>
      </SafeAreaProvider>
    );
  }

  if (!sessao) {
    return (
      <SafeAreaProvider>
        <StatusBar style="light" />
        <TelaLogin urlInicialApi={urlApi} aoEntrar={aoEntrar} />
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={estilos.container} edges={['top', 'bottom']}>
        <StatusBar style="light" />

        <View style={estilos.conteudo}>
          {aba === 'inicio' && <TelaInicio usuario={sessao.usuario} aoNavegar={setAba} />}
          {aba === 'treinos' && <TelaTreinos usuario={sessao.usuario} />}
          {aba === 'suplementos' && <TelaSuplementos usuario={sessao.usuario} />}
          {aba === 'avaliacoes' && <TelaAvaliacoes usuario={sessao.usuario} />}
          {aba === 'perfil' && (
            <TelaPerfil usuario={sessao.usuario} aoSair={sair} />
          )}
        </View>

        <BarraAbas ativa={aba} aoMudar={setAba} />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const estilos = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: cores.fundo,
  },
  centro: {
    flex: 1,
    backgroundColor: cores.fundo,
    alignItems: 'center',
    justifyContent: 'center',
  },
  conteudo: {
    flex: 1,
  },
});
