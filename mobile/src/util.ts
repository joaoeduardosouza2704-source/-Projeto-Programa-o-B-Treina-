export type Aba = 'inicio' | 'treinos' | 'suplementos' | 'avaliacoes' | 'perfil';

export function formatarData(valor?: string) {
  if (!valor) return '';
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? '' : data.toLocaleDateString('pt-BR');
}

export function formatarNumero(valor: number) {
  if (!Number.isFinite(valor)) return '0';
  return Number.isInteger(valor) ? String(valor) : valor.toFixed(1).replace('.', ',');
}
