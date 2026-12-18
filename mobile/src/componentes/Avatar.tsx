import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { obterToken, obterUrlBase } from '../api';
import { cores } from '../cores';
import type { Usuario } from '../tipos';

export function Avatar({
  usuario,
  tamanho = 48,
}: {
  usuario: Usuario;
  tamanho?: number;
}) {
  const [erroImagem, setErroImagem] = useState(false);
  const token = obterToken();
  const temAvatar = usuario.avatarMimeType !== null && Boolean(token);
  const uri = temAvatar ? `${obterUrlBase()}/api/users/${usuario.id}/avatar` : null;

  const iniciais =
    usuario.nome
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((parte) => parte.charAt(0).toUpperCase())
      .join('') || 'U';

  return (
    <View style={[estilos.caixa, { width: tamanho, height: tamanho, borderRadius: tamanho / 2 }]}>
      {uri && !erroImagem ? (
        <Image
          source={{ uri, headers: { Authorization: `Bearer ${token}` } }}
          style={{ width: tamanho - 4, height: tamanho - 4, borderRadius: (tamanho - 4) / 2 }}
          onError={() => setErroImagem(true)}
        />
      ) : (
        <Text style={[estilos.iniciais, { fontSize: tamanho * 0.34 }]}>{iniciais}</Text>
      )}
    </View>
  );
}

const estilos = StyleSheet.create({
  caixa: {
    backgroundColor: cores.borda,
    borderWidth: 2,
    borderColor: cores.verde,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  iniciais: {
    color: cores.verde,
    fontWeight: 'bold',
  },
});
