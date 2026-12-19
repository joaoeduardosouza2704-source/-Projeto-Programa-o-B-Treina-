import Constants from 'expo-constants';

function descobrirIpMetro(): string | null {
  const expoConfig = Constants.expoConfig as { hostUri?: string } | null;
  const expoGoConfig = (Constants as unknown as { expoGoConfig?: { debuggerHost?: string } }).expoGoConfig;
  const hostUri = expoConfig?.hostUri ?? expoGoConfig?.debuggerHost;
  if (!hostUri) return null;
  return hostUri.split(':')[0] || null;
}

const ipMetro = descobrirIpMetro();

export const URL_API_PADRAO = ipMetro ? `http://${ipMetro}:3000` : 'http://10.25.105.185:3000';

let urlBase = URL_API_PADRAO;
let tokenAtual: string | null = null;
let aoDarNaoAutorizado: (() => void) | null = null;

export function definirUrlBase(url: string) {
  urlBase = url.trim().replace(/\/+$/, '');
}

export function obterUrlBase() {
  return urlBase;
}

export function definirToken(valor: string | null) {
  tokenAtual = valor;
}

export function obterToken() {
  return tokenAtual;
}

export function definirErroNaoAutorizado(funcao: (() => void) | null) {
  aoDarNaoAutorizado = funcao;
}

export type OpcoesApi = {
  metodo?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  corpo?: unknown;
  autenticado?: boolean;
};

export async function requisicaoApi<T>(caminho: string, opcoes: OpcoesApi = {}): Promise<T> {
  const metodo = opcoes.metodo ?? 'GET';
  const cabecalhos: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (opcoes.autenticado !== false && tokenAtual) {
    cabecalhos.Authorization = `Bearer ${tokenAtual}`;
  }

  const body = opcoes.corpo === undefined ? undefined : JSON.stringify(opcoes.corpo);

  let resposta: Response;
  try {
    resposta = await fetch(`${urlBase}${caminho}`, {
      method: metodo,
      headers: cabecalhos,
      body,
    });
  } catch {
    throw new Error(`Não foi possível conectar em ${urlBase}. Verifique o IP do PC e o Wi-Fi.`);
  }

  const texto = await resposta.text();
  let dados: unknown = null;
  if (texto) {
    try {
      dados = JSON.parse(texto);
    } catch {
      dados = texto;
    }
  }

  if (resposta.status === 401 && opcoes.autenticado !== false) {
    aoDarNaoAutorizado?.();
  }

  if (!resposta.ok) {
    const erroDados = dados as { error?: { message?: string }; message?: string } | null;
    const mensagem = erroDados?.error?.message ?? erroDados?.message ?? `Erro ${resposta.status}`;
    throw new Error(mensagem);
  }

  return dados as T;
}
