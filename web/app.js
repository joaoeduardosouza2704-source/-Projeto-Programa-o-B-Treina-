// AJUSTE: URL do backend (um único lugar para todas as telas)
const API_URL = 'http://localhost:3000';

const getToken = () => localStorage.getItem('token');
const getUser = () => { try { return JSON.parse(localStorage.getItem('user')); } catch { return null; } };

function sair() { localStorage.clear(); location.href = 'login.html'; }
function exigirLogin() { if (!getToken() || !getUser()) { sair(); } }

async function api(path, opts = {}) {
  const res = await fetch(API_URL + path, {
    ...opts,
    headers: {
      ...(opts.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      Authorization: 'Bearer ' + getToken(),
      ...(opts.headers || {}),
    },
  });
  let data = null;
  try { data = await res.json(); } catch {}
  if (res.status === 401) { sair(); throw new Error('Sessão expirada'); }
  if (!res.ok) throw new Error(data?.message || data?.error?.message || data?.error || 'Erro ' + res.status);
  return data;
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function montarNav(ativo) {
  const link = (href, txt) => `<a href="${href}" class="${ativo === href ? 'ativo' : ''}">${txt}</a>`;
  document.getElementById('nav').innerHTML =
    `<strong>B Treina</strong>${link('home.html', 'Início')}${link('treinos.html', 'Treinos')}${link('suplementos.html', 'Suplementos')}${link('perfil.html', 'Perfil')}<button onclick="sair()">Sair</button>`;
}
