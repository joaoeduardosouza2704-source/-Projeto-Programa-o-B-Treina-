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

function inicialUsuario(user = getUser()) {
  const base = (user?.nome || user?.username || 'U').trim();
  return base ? base.charAt(0).toUpperCase() : 'U';
}

function htmlBolinhaAvatar(idAttr = '', extraClass = '') {
  const idPart = idAttr ? `id="${idAttr}" ` : '';
  return `<span ${idPart}class="avatar-bolinha ${extraClass}" data-avatar-user><span class="avatar-inicial">${esc(inicialUsuario())}</span><img alt="Foto de perfil"></span>`;
}

let avatarObjectUrl = null;

function aplicarAvatarNosElementos(url) {
  const inicial = inicialUsuario();
  document.querySelectorAll('[data-avatar-user]').forEach((el) => {
    const span = el.querySelector('.avatar-inicial');
    const img = el.querySelector('img');
    if (span) span.textContent = inicial;
    if (!img) return;
    if (url) {
      img.src = url;
      el.classList.add('com-foto');
    } else {
      img.removeAttribute('src');
      el.classList.remove('com-foto');
    }
  });
}

async function carregarAvatarUsuario(forcar = false) {
  const user = getUser();
  const token = getToken();
  if (!user?.id || !token) return;
  if (!forcar && user.avatarMimeType === null) {
    aplicarAvatarNosElementos(null);
    return;
  }

  try {
    const res = await fetch(`${API_URL}/api/users/${user.id}/avatar?t=${Date.now()}`, {
      headers: { Authorization: 'Bearer ' + token },
    });
    if (res.status === 401) {
      sair();
      return;
    }
    if (!res.ok) {
      if (res.status === 404) {
        localStorage.setItem('user', JSON.stringify({ ...user, avatarMimeType: null }));
        aplicarAvatarNosElementos(null);
      }
      return;
    }
    const blob = await res.blob();
    if (avatarObjectUrl) URL.revokeObjectURL(avatarObjectUrl);
    avatarObjectUrl = URL.createObjectURL(blob);
    aplicarAvatarNosElementos(avatarObjectUrl);
  } catch {}
}

function montarNav(ativo) {
  const link = (href, txt) => `<a href="${href}" class="${ativo === href ? 'ativo' : ''}">${txt}</a>`;
  document.getElementById('nav').innerHTML =
    `<strong>B Treina</strong>${link('home.html', 'Início')}${link('treinos.html', 'Treinos')}${link('suplementos.html', 'Suplementos')}${link('avaliacoes.html', 'Avaliações')}${link('perfil.html', 'Perfil')}<a href="perfil.html" class="nav-avatar ${ativo === 'perfil.html' ? 'ativo' : ''}" title="Meu perfil">${htmlBolinhaAvatar('nav-avatar')}</a><button type="button" onclick="sair()">Sair</button>`;
  carregarAvatarUsuario();
}
