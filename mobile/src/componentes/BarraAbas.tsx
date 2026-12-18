import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ChartColumn, Dumbbell, House, Pill, User as IconeUsuario } from 'lucide-react-native';
import { cores } from '../cores';
import type { Aba } from '../util';

const ABAS = [
  { chave: 'inicio' as Aba, titulo: 'Início', Icone: House },
  { chave: 'treinos' as Aba, titulo: 'Treinos', Icone: Dumbbell },
  { chave: 'suplementos' as Aba, titulo: 'Suplementos', Icone: Pill },
  { chave: 'avaliacoes' as Aba, titulo: 'Avaliações', Icone: ChartColumn },
  { chave: 'perfil' as Aba, titulo: 'Perfil', Icone: IconeUsuario },
];

export function BarraAbas({ ativa, aoMudar }: { ativa: Aba; aoMudar: (aba: Aba) => void }) {
  return (
    <View style={estilos.barra}>
      {ABAS.map(({ chave, titulo, Icone }) => {
        const selecionada = ativa === chave;
        return (
          <TouchableOpacity key={chave} onPress={() => aoMudar(chave)} style={estilos.item}>
            <Icone size={20} color={selecionada ? cores.verde : cores.textoFraco} />
            <Text style={[estilos.texto, selecionada && estilos.textoAtivo]}>{titulo}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    backgroundColor: cores.cartao,
    borderTopWidth: 1,
    borderTopColor: cores.borda,
    paddingVertical: 8,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  texto: {
    color: cores.textoFraco,
    fontSize: 11,
  },
  textoAtivo: {
    color: cores.verde,
    fontWeight: 'bold',
  },
});
