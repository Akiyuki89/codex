> [!definicao]
>
> O **`Pressable`** é uma área que percebe o dedo. Ele avisa quando o toque começa, quando termina e quando demora, e deixa você mudar a aparência em cada momento.

> [!analogia] A campainha da porta
>
> Você aperta, o botão **afunda**, e a campainha **toca**. Se ele não afunda, você aperta de novo, e de novo, sem saber se funcionou. Uma boa campainha também é **maior do que o dedo**: acerta quem chega com as mãos cheias de sacolas. E quem segura por muito tempo está querendo outra coisa.

```animacao
campainha-da-porta-rn
```

## Um botão completo

```tsx botao.tsx
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

type Props = { texto: string; aoTocar: () => void; ocupado?: boolean };

export function Botao({ texto, aoTocar, ocupado = false }: Props) {
  return (
    <Pressable
      role="button"
      aria-busy={ocupado}
      disabled={ocupado}
      onPress={aoTocar}
      style={({ pressed }) => [estilos.botao, pressed && estilos.afundado, ocupado && estilos.ocupado]}
    >
      {ocupado ? <ActivityIndicator color="white" /> : <Text style={estilos.texto}>{texto}</Text>}
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  botao: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#2f7d4f',
  },
  afundado: { opacity: 0.75 },
  ocupado: { opacity: 0.6 },
  texto: { color: 'white', fontSize: 16, fontWeight: '600' },
});
```

- **`style` como função**: recebe `pressed`, e a cara muda enquanto o dedo está lá. É o botão afundando.
- **`disabled`**: enquanto o pedido viaja, o segundo toque não vira uma segunda encomenda.
- **`role="button"`**: o leitor de tela diz “Encomendar, botão”. Sem isso, diz só “Encomendar”.

## A ordem dos avisos

**Um toque comum**

```fluxo
onPressIn: o dedo encostou
onPressOut: o dedo saiu
onPress: valeu como toque
```

Se o dedo ficar mais de **meio segundo**, vem o `onLongPress`, e o `onPress` não acontece. Se o dedo escorregar para longe antes de soltar, nada acontece: é o jeito de a pessoa desistir.

Use `onPress` para a ação. O `onPressIn` serve para o que precisa ser imediato, como tocar um som. Pôr uma compra nele tira da pessoa o direito de desistir.

Dentro de uma área que rola, o `onPressIn` espera **130 milésimos** de segundo. O sistema quer ter certeza de que você está tocando, e não começando a rolar.

## O dedo não é uma seta

O polegar cobre cerca de um centímetro. O Google recomenda alvos de pelo menos **48** pontos de lado; a Apple, **44**. Um ícone costuma ter 24. Aumente a área sem mudar o desenho:

```tsx favoritar.tsx
import { useState } from 'react';
import { Pressable, Text } from 'react-native';

export function Favoritar({ barraca }: { barraca: string }) {
  const [favorita, setFavorita] = useState(false);

  return (
    <Pressable
      role="button"
      aria-selected={favorita}
      accessibilityLabel={`Favoritar ${barraca}`}
      hitSlop={12}
      onPress={() => setFavorita(!favorita)}
    >
      <Text style={{ fontSize: 24 }}>{favorita ? '♥' : '♡'}</Text>
    </Pressable>
  );
}
```

O **`hitSlop`** estica a área de toque 12 pontos para cada lado. O desenho continua com 24, e o alvo passa a ter 48. O **`accessibilityLabel`** é obrigatório aqui: um coração, para o leitor de tela, não quer dizer nada.

> [!nao] Contar com o hitSlop fora da caixa
>
> A área extra **não passa da caixa de fora**. Se o pai tem o mesmo tamanho do ícone, esticar não adianta. Dê espaço ao pai.

## O jeito de cada sistema

No Android, o costume é uma **onda** que se espalha a partir do dedo. No iPhone, a peça escurece ou fica transparente. Dá para ter os dois:

```tsx linha-tocavel.tsx
import { Platform, Pressable, Text } from 'react-native';

export function LinhaTocavel({ titulo, aoTocar }: { titulo: string; aoTocar: () => void }) {
  return (
    <Pressable
      role="button"
      onPress={aoTocar}
      android_ripple={{ color: '#cfe5d6' }}
      style={({ pressed }) => ({ padding: 16, opacity: pressed && Platform.OS === 'ios' ? 0.6 : 1 })}
    >
      <Text>{titulo}</Text>
    </Pressable>
  );
}
```

## E o TouchableOpacity?

Você vai encontrá-lo em muito código. Ele ainda funciona, e faz uma coisa só: ficar transparente ao toque. Para código novo, prefira o `Pressable`, que cobre todos os casos. O `Button` do React Native também existe, mas mal aceita estilo: serve para teste.

> [!sim] Responda em até um décimo de segundo
>
> Mesmo que o servidor demore, algo precisa mudar na hora: a cor, o texto, uma [vibração curta](/conceitos/resposta-tatil-no-react-native).

> [!nao] Um Pressable dentro de outro
>
> O de dentro ganha o toque, e a pessoa que errou por pouco abre a tela em vez de favoritar. Separe os alvos ou deixe distância.

> [!atencao] onPress={comprar()}
>
> Com os parênteses, a função roda **ao desenhar a tela**, sem toque nenhum. Se ela mudar o estado, vira um laço sem fim. Passe a função, `onPress={comprar}`, ou embrulhe: `onPress={() => comprar(item)}`.
