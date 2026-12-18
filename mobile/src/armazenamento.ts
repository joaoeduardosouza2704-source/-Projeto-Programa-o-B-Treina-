import * as SecureStore from 'expo-secure-store';
import type { Usuario } from './tipos';

const CHAVE_TOKEN = 'treina_token';
const CHAVE_USUARIO = 'treina_user';
const CHAVE_URL = 'treina_api_url';

export async function salvarSessao(token: string, usuario: Usuario) {
  await SecureStore.setItemAsync(CHAVE_TOKEN, token);
  await SecureStore.setItemAsync(CHAVE_USUARIO, JSON.stringify(usuario));
}

export async function carregarSessao(): Promise<{ token: string; usuario: Usuario } | null> {
  const token = await SecureStore.getItemAsync(CHAVE_TOKEN);
  const usuarioTexto = await SecureStore.getItemAsync(CHAVE_USUARIO);
  if (!token || !usuarioTexto) return null;
  try {
    return { token, usuario: JSON.parse(usuarioTexto) as Usuario };
  } catch {
    return null;
  }
}

export async function limparSessao() {
  await SecureStore.deleteItemAsync(CHAVE_TOKEN);
  await SecureStore.deleteItemAsync(CHAVE_USUARIO);
}

export async function salvarUrlApi(url: string) {
  await SecureStore.setItemAsync(CHAVE_URL, url);
}

export async function carregarUrlApi() {
  return SecureStore.getItemAsync(CHAVE_URL);
}
