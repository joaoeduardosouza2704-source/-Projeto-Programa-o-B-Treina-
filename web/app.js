// URL do backend: usa a mesma origem quando servido pelo Express (evita CORS em outras portas/hosts)
const API_URL =
  (location.protocol === 'http:' || location.protocol === 'https:') &&
  !['5500', '5501', '5173'].includes(location.port)
    ? location.origin
    : 'http://localhost:3000';

const getToken = () => {
  const token = localStorage.getItem('token');
  return token && token !== 'undefined' && token !== 'null' ? token : null;
};

const getUser = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    return user && typeof user === 'object' ? user : null;
  } catch {
    return null;
  }
};

function limparSessao() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
}

function sair() {
  limparSessao();
  location.href = 'login.html';
}

function exigirLogin() {
  if (!getToken() || !getUser()?.id) {
    sair();
    return false;
  }
  return true;
}

function extrairMensagemErro(data, fallback) {
  if (typeof data?.error?.message === 'string' && data.error.message) return data.error.message;
  if (typeof data?.message === 'string' && data.message) return data.message;
  if (typeof data?.error === 'string' && data.error) return data.error;
  return fallback;
}

async function api(path, opts = {}) {
  const { auth = true, headers = {}, ...fetchOpts } = opts;
  const token = getToken();
  const isFormData = fetchOpts.body instanceof FormData;

  const res = await fetch(API_URL + path, {
    ...fetchOpts,
    headers: {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(auth && token ? { Authorization: 'Bearer ' + token } : {}),
      ...headers,
    },
  });

  let data = null;
  try {
    data = await res.json();
  } catch {}

  if (res.status === 401 && auth) {
    sair();
    throw new Error('Sessão expirada');
  }

  if (!res.ok) {
    throw new Error(extrairMensagemErro(data, 'Erro ' + res.status));
  }

  return data;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function montarNav(ativo) {
  const link = (href, txt) => `<a href="${href}" class="${ativo === href ? 'ativo' : ''}">${txt}</a>`;
  document.getElementById('nav').innerHTML =
    `<strong>B Treina</strong>${link('home.html', 'Início')}${link('treinos.html', 'Treinos')}${link('suplementos.html', 'Suplementos')}${link('perfil.html', 'Perfil')}<button type="button" onclick="sair()">Sair</button>`;
}
