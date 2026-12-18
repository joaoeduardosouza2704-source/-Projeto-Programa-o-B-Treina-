export type Usuario = {
  id: string;
  nome: string;
  email: string;
  username?: string;
  criadoEm?: string;
  avatarMimeType?: string | null;
};

export type Serie = {
  id: string;
  numero_serie: number;
  repeticoes: number;
  carga: number;
};

export type Exercicio = {
  id: string;
  nome: string;
  descanso?: number | null;
  Serie?: Serie[];
  series?: Serie[];
};

export type Treino = {
  id: string;
  titulo: string;
  descricao?: string | null;
  duracao_treino: number;
  data?: string;
  Exercicio?: Exercicio[];
  exercicios?: Exercicio[];
};

export type Suplemento = {
  id: string;
  nome: string;
  dosagem: string;
  horario?: string | null;
};

export type Avaliacao = {
  id: string;
  peso_corporal: number;
  gordura_corporal: number;
  idade: number;
  peso_desejado: number;
  gordura_corporal_desejada: number;
};
