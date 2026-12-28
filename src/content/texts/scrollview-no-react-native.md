> [!definicao]
>
> **`ScrollView`** é uma janela de tamanho fixo com um conteúdo maior passando por trás. A pessoa arrasta, e outra parte aparece. Na web, a página rola sozinha. No celular, **só rola o que você puser em uma peça que rola**.

> [!analogia] A janela do trem
>
> A janela tem sempre o mesmo tamanho. O que muda é a paisagem que passa: a serra, a ponte, a cidade. Você não vê a ponte ainda, mas ela **já está lá**, inteira, esperando a vez. Na `ScrollView` é assim: tudo o que está para baixo já foi construído, mesmo que ninguém chegue até lá.

```animacao
janela-do-trem-rn
```

## A tela que rola

```tsx detalhe-da-barraca.tsx
import { ScrollView, StyleSheet, Text, View } from 'react-native';

export function DetalheDaBarraca({ historia, avisos }: { historia: string; avisos: string[] }) {
  return (
    <ScrollView style={estilos.janela} contentContainerStyle={estilos.conteudo}>
      <Text style={estilos.titulo}>Barraca da Dona Cida</Text>
      <Text>{historia}</Text>
      {avisos.map((aviso) => (
        <View key={aviso} style={estilos.aviso}>
          <Text>{aviso}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  janela: { flex: 1, backgroundColor: '#f6f4ee' },
  conteudo: { padding: 16, gap: 12 },
  titulo: { fontSize: 24, fontWeight: '700' },
  aviso: { backgroundColor: 'white', borderRadius: 12, padding: 12 },
});
```

São **dois estilos**, e a confusão entre eles é o tropeço mais comum:

- **`style`** veste a **janela**: tamanho e fundo.
- **`contentContainerStyle`** veste a **paisagem**: recheio, espaço entre itens, alinhamento.

O recheio no lugar errado corta o conteúdo na borda, em vez de rolar junto com ele.

## “Não rola!”

| Sintoma | Causa | Conserto |
| --- | --- | --- |
| Nada se move | O conteúdo cabe na tela | Está certo: não há o que rolar |
| O fim fica escondido | Falta espaço para a barra de baixo | `contentInsetAdjustmentBehavior="automatic"` no iPhone, ou somar a [borda segura](/conceitos/area-segura-e-as-bordas-da-tela-no-react-native) no recheio |
| A janela é maior do que a tela | A caixa de fora não tem altura definida | `flex: 1` na `ScrollView` **e em todas as caixas acima** dela |
| O conteúdo curto não centraliza | O conteúdo tem só a altura que precisa | `contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}` |

A penúltima linha merece uma frase a mais. `flex: 1` quer dizer “ocupe o espaço que sobrar”. Se uma caixa no caminho não souber o próprio tamanho, a conta se perde, e a janela cresce até o tamanho do conteúdo. Janela do tamanho da paisagem não tem o que rolar.

## De lado, como vitrine

```tsx destaques.tsx
import { ScrollView, StyleSheet, Text, View } from 'react-native';

const LARGURA = 240;
const ESPACO = 12;

export function Destaques({ ofertas }: { ofertas: string[] }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      snapToInterval={LARGURA + ESPACO}
      decelerationRate="fast"
      contentContainerStyle={estilos.trilho}
    >
      {ofertas.map((oferta) => (
        <View key={oferta} style={estilos.cartao}>
          <Text>{oferta}</Text>
        </View>
      ))}
    </ScrollView>
  );
}

const estilos = StyleSheet.create({
  trilho: { paddingHorizontal: 16, gap: ESPACO },
  cartao: { width: LARGURA, height: 120, borderRadius: 16, padding: 16, backgroundColor: '#e3f1e7' },
});
```

O **`snapToInterval`** faz a rolagem parar sempre no começo de um cartão, e nunca no meio. O cartão tem 240 de largura de propósito: em uma tela de 390, sobra a ponta do próximo, e a pessoa percebe que há mais.

## Mandar rolar

```tsx voltar-ao-topo.tsx
import { useRef, type ReactNode } from 'react';
import { Pressable, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';

export function VoltarAoTopo({ children }: { children: ReactNode }) {
  const janela = useRef<ScrollViewInstance>(null);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={janela}>{children}</ScrollView>
      <Pressable role="button" onPress={() => janela.current?.scrollTo({ y: 0, animated: true })}>
        <Text>Voltar ao topo</Text>
      </Pressable>
    </View>
  );
}
```

## ScrollView ou lista?

A paisagem inteira é construída antes de o trem sair. Com dez blocos, ninguém percebe. Com quinhentos produtos, a tela demora a abrir e come memória, por itens que talvez ninguém veja.

> [!sim] ScrollView
>
> Tela de detalhe, formulário, configurações: conteúdo **variado** e de tamanho conhecido.

> [!nao] ScrollView com .map() de uma lista do servidor
>
> Hoje são 12 produtos. No ano que vem, 400. Para qualquer coisa que cresça, use a [`FlatList`](/conceitos/flatlist-no-react-native), que só constrói o que está perto da janela.

> [!atencao] Uma lista dentro de uma ScrollView do mesmo sentido
>
> O React Native avisa: `VirtualizedLists should never be nested inside plain ScrollViews`. Dentro de uma janela infinita, a lista acha que tudo está visível e constrói tudo. Quer um topo que role junto? Passe-o no `ListHeaderComponent` da própria lista. Sentidos diferentes, como um trilho deitado em uma lista em pé, podem.
