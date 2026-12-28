> [!definicao]
>
> **`View`** é uma caixa retangular que guarda outras peças: tem fundo, borda, espaço e decide como os filhos se arrumam. **`Text`** mostra letras. Quase toda tela é uma pilha dessas duas.

> [!analogia] A caixa de papelão e a etiqueta
>
> Na mudança, você põe as coisas em **caixas**, e caixas dentro de caixas maiores. A caixa não fala nada: quem diz “pratos, frágil” é a **etiqueta** colada nela. Escrever direto no papelão, aqui, é proibido. Precisa de palavra? Cole uma etiqueta.

```animacao
caixa-e-etiqueta-rn
```

## O cartão da barraca

```tsx cartao-da-barraca.tsx
import { StyleSheet, Text, View } from 'react-native';

type Props = { nome: string; oferta: string; aberta: boolean };

export function CartaoDaBarraca({ nome, oferta, aberta }: Props) {
  return (
    <View style={estilos.cartao}>
      <View style={estilos.linha}>
        <Text style={estilos.nome}>{nome}</Text>
        <Text style={estilos.selo}>{aberta ? 'Aberta' : 'Fechada'}</Text>
      </View>
      <Text numberOfLines={2} style={estilos.oferta}>
        {oferta}
      </Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16, gap: 8 },
  linha: { flexDirection: 'row', justifyContent: 'space-between' },
  nome: { fontSize: 18, fontWeight: '700' },
  selo: { fontSize: 14, color: '#2f7d4f' },
  oferta: { fontSize: 15, lineHeight: 22, color: '#55605a' },
});
```

São três caixas: o cartão, a linha de cima e, dentro delas, as etiquetas. A `View` de dentro existe por um motivo só: pôr o nome e o selo **lado a lado**. É para isso que se cria uma caixa a mais.

## A letra não herda da caixa

Na web, você define a cor no `body`, e a página inteira obedece. Aqui, não:

```tsx heranca.tsx
import { Text, View } from 'react-native';

export function Aviso() {
  return (
    <View>
      <Text style={{ fontSize: 16, color: '#1c2b22' }}>
        Retire até as <Text style={{ fontWeight: '700' }}>12h</Text> na barraca 7.
      </Text>
    </View>
  );
}
```

O `12h` está em um `Text` **dentro de outro**. Ele herda o tamanho e a cor do de fora, e só acrescenta o negrito. Essa é a única herança que existe. Uma `View` nem aceita `color`: o TypeScript recusa.

> [!sim] Crie um texto da casa
>
> Um componente `Texto`, com a fonte e a cor padrão do aplicativo, usado em todo lugar no lugar do `Text`. É o seu “body”. Veja [componentes próprios](/conceitos/componentes-proprios-e-props-no-react-native).

## O que o Text sabe fazer

| Prop | Faz |
| --- | --- |
| `numberOfLines={2}` | Corta na segunda linha, com reticências |
| `ellipsizeMode="middle"` | Corta no meio: `fotos-da-…-2026.jpg` |
| `selectable` | Deixa a pessoa selecionar e copiar |
| `onPress` | Responde ao toque, como um link no meio da frase |
| `adjustsFontSizeToFit` | Encolhe a letra para caber |
| `maxFontSizeMultiplier` | Limita o quanto a letra cresce com o ajuste do sistema |

A pessoa pode [aumentar a letra](/conceitos/tamanho-de-fonte-e-contraste-no-react-native) nas configurações do celular, e o `Text` obedece. É por isso que uma caixa com altura fixa de `40` corta o texto de quem mais precisa ler. Use `minHeight` ou só `padding`.

## O que a View sabe fazer

Além do [estilo](/conceitos/stylesheet-no-react-native) e do [layout](/conceitos/flexbox-no-celular-no-react-native):

- **`onLayout`** avisa onde ela ficou e com que tamanho, depois de desenhada.
- **`pointerEvents="none"`** faz o toque **atravessar** a caixa. Serve para um enfeite por cima de um botão.
- **`accessible`** junta tudo o que está dentro em uma leitura só. Sem isso, o leitor de tela para em cada etiqueta: “Barraca da Dona Cida”, desliza, “Aberta”, desliza.

```tsx leitura-unica.tsx
import { Text, View } from 'react-native';

export function LeituraUnica() {
  return (
    <View accessible accessibilityLabel="Barraca da Dona Cida, aberta">
      <Text>Barraca da Dona Cida</Text>
      <Text>Aberta</Text>
    </View>
  );
}
```

## O erro clássico

```tsx errado.tsx
<View>
  Barraca da Dona Cida
</View>
```

A tela vermelha diz `Text strings must be rendered within a <Text> component`. Escrito assim, é fácil de achar. Difícil é quando a letra solta vem de uma conta, como o [zero da lista vazia](/conceitos/ler-as-mensagens-de-erro-no-react-native).

> [!nao] Caixa dentro de caixa sem motivo
>
> Cada `View` vira uma peça que o sistema mede e desenha. Uma a mais não pesa. Dez a mais em cada linha de uma lista de quinhentas, sim. O React Native junta sozinho algumas que só servem para posicionar, mas não conte com isso para arrumar a bagunça.

> [!atencao] Quem vem por último fica por cima
>
> Não é preciso `zIndex` para sobrepor: entre irmãos na mesma caixa, o que está escrito **depois** cobre o anterior. Pôr o selo de “novo” no fim do cartão, com `position: 'absolute'`, resolve quase todos os casos.
