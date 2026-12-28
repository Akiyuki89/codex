> [!definicao]
>
> A **orientação** é o jeito como a tela está: em pé (**retrato**) ou deitada (**paisagem**). Um **tablet** é, para o layout, uma janela larga. Os dois casos pedem a mesma coisa: um arranjo que muda quando a **largura** muda.

> [!analogia] O jornal dobrado e aberto
>
> No ônibus, você lê o jornal **dobrado**, uma coluna por vez. Em casa, abre na mesa e vê a manchete de um lado e a notícia do outro. O texto é o mesmo. Ninguém lê o jornal aberto com a **letra do dobrado esticada**, nem perde a página ao abrir. É o que se espera de um aplicativo.

```animacao
jornal-aberto-rn
```

## Posso travar em pé?

Sim, no celular. No `app.json`:

```json app.json
{
  "expo": {
    "orientation": "portrait",
    "ios": { "supportsTablet": true }
  }
}
```

A trava, porém, vale cada vez menos:

- No **Android 16** e mais novos, telas com 600 pontos ou mais no lado menor (tablet, dobrável aberto) **ignoram** a trava. O aplicativo ocupa a janela inteira, do jeito que ela estiver.
- No **iOS 27**, a janela do aplicativo pode mudar de tamanho, e a orientação virou uma **preferência**.

Então, trave para não ter de desenhar o celular deitado, mas não conte com a trava em tela grande.

## Uma tela que pede para deitar

O vídeo da colheita fica melhor deitado. No Expo Router, a opção é da tela:

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';

export default function Moldura() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ orientation: 'portrait' }} />
      <Stack.Screen name="video" options={{ orientation: 'landscape' }} />
    </Stack>
  );
}
```

Para isso, deixe `"orientation": "default"` no `app.json`. Com `portrait` ali, a permissão nem entra no aplicativo do iPhone. Para travar no meio de uma ação, existe o pacote `expo-screen-orientation`.

## Lista e detalhe

É **o** arranjo de tablet. No celular, tocar em uma barraca abre outra tela. Na janela larga, o detalhe aparece **ao lado**:

```tsx barracas.tsx
import { useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

type Barraca = { id: string; nome: string; sobre: string };
type Props = { barracas: Barraca[]; abrirTela: (id: string) => void };

export function Barracas({ barracas, abrirTela }: Props) {
  const larga = useWindowDimensions().width >= 700;
  const [escolhida, setEscolhida] = useState(barracas[0]?.id);
  const barraca = barracas.find(({ id }) => id === escolhida);

  const tocar = (id: string) => {
    setEscolhida(id);
    if (!larga) abrirTela(id);
  };

  return (
    <View style={estilos.tela}>
      <View style={larga ? estilos.lateral : estilos.inteira}>
        {barracas.map(({ id, nome }) => (
          <Pressable
            key={id}
            role="button"
            aria-selected={larga && id === escolhida}
            onPress={() => tocar(id)}
            style={estilos.item}
          >
            <Text>{nome}</Text>
          </Pressable>
        ))}
      </View>
      {larga && barraca ? (
        <View testID="detalhe" style={estilos.inteira}>
          <Text>{barraca.sobre}</Text>
        </View>
      ) : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, flexDirection: 'row' },
  lateral: { width: 280 },
  inteira: { flex: 1 },
  item: { minHeight: 56, padding: 16 },
});
```

- A pergunta é **a largura**, e não “é um tablet?”. Um tablet com a tela dividida ao meio é estreito, e cai no arranjo do celular sozinho.
- A **escolha fica guardada** mesmo na janela estreita. Abriu o dobrável? O detalhe já é o da última barraca tocada.

O limite de 700 veio de uma conta: 280 da lista mais uns 420 para ler com conforto.

## Girar não pode apagar

Ao girar, o seu componente **renderiza de novo** com a largura nova, e o estado continua. Só se perde quando o arranjo troca uma peça por outra. Este código apaga o que foi digitado:

```tsx perde-o-texto.tsx
import { TextInput, useWindowDimensions, View } from 'react-native';

export function PerdeOTexto() {
  const larga = useWindowDimensions().width >= 700;
  return larga ? (
    <View>
      <TextInput placeholder="Observação" />
    </View>
  ) : (
    <TextInput placeholder="Observação" />
  );
}
```

O campo muda de lugar na árvore, e o React [cria outro](/conceitos/chaves-e-identidade-dos-itens-no-react-native). Mantenha **a mesma estrutura** e troque só o estilo. Ou guarde o texto em um estado, acima dos dois.

> [!sim] Aproveite o que só o tablet tem
>
> Teclado físico, caneta e ponteiro. Um campo que aceita a tecla Enter e itens que respondem ao passar do mouse já fazem diferença.

> [!nao] Esticar a tela do celular
>
> Um botão de 900 pontos de largura e uma linha de texto que atravessa a mesa. Se você ainda não vai desenhar para tablet, ao menos [limite a largura](/conceitos/telas-de-tamanhos-diferentes-no-react-native).

> [!atencao] No celular deitado, falta altura
>
> A largura passa de 700, e o arranjo de duas colunas entra em um celular com **390 de altura**. Com o teclado aberto, sobra uma tirinha. Se o seu aplicativo deita, teste esse caso, e faça os dois lados rolarem.
