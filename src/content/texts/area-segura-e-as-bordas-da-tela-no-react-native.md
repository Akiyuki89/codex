> [!definicao]
>
> A **área segura** é a parte da tela onde nada cobre o conteúdo. Fora dela estão o recorte da câmera, os cantos arredondados, a hora e a faixa de gestos. Os **insets** (recuos) são quatro números que dizem **quanto** desviar em cima, embaixo e nos lados.

> [!analogia] A margem da folha de caderno
>
> A folha vai até a beirada, mas você não escreve em cima dos furos. A margem existe para isso. A **cor do papel**, porém, ocupa a folha toda: ninguém deixa uma tira branca ao lado dos furos. Na tela é igual. O fundo vai até o fim. As **letras** respeitam a margem.

```animacao
margem-do-caderno-rn
```

## Por que agora é obrigatório

O Android 15 passou a desenhar os aplicativos **de borda a borda** (*edge-to-edge*), como o iPhone já fazia. O seu conteúdo começa no canto zero, **atrás da hora**, e termina atrás da faixa de gestos. Não é defeito: é o novo ponto de partida.

## O jeito direto

```tsx tela-segura.tsx
import type { ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export function TelaSegura({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={estilos.tela} edges={['top', 'left', 'right']}>
      {children}
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1, backgroundColor: '#f6f4ee' },
});
```

O **`SafeAreaView`** é uma `View` com um recheio que ele mesmo calcula. O fundo pinta a tela toda. O **`edges`** escolhe as bordas: aqui, a de baixo ficou de fora, porque uma barra de abas já cuida dela.

> [!nao] Importar SafeAreaView de react-native
>
> Há um com o mesmo nome lá, **obsoleto**, que não faz nada no Android. O certo vem de `react-native-safe-area-context`. O editor sugere os dois, e é fácil aceitar o errado.

## O jeito preciso

Quando só **um pedaço** precisa desviar, peça os números:

```tsx barra-de-compra.tsx
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function BarraDeCompra({ total, aoFechar }: { total: string; aoFechar: () => void }) {
  const { bottom } = useSafeAreaInsets();

  return (
    <View testID="barra" style={[estilos.barra, { paddingBottom: Math.max(bottom, 16) }]}>
      <Text style={estilos.total}>{total}</Text>
      <Pressable role="button" onPress={aoFechar}>
        <Text style={estilos.total}>Fechar pedido</Text>
      </Pressable>
    </View>
  );
}

const estilos = StyleSheet.create({
  barra: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 16,
    paddingHorizontal: 16,
    backgroundColor: '#2f7d4f',
  },
  total: { color: 'white', fontSize: 16, fontWeight: '700' },
});
```

O verde vai até o fim da tela, e o texto fica acima da faixa de gestos. O **`Math.max`** garante um respiro mínimo em celulares com botão físico, onde `bottom` é zero.

## Quem já cuida

Desviar duas vezes deixa um buraco. Antes de acrescentar, veja quem já fez:

| Na tela há | Topo | Base |
| --- | --- | --- |
| Cabeçalho do Expo Router | Já cuidado | Você |
| Abas do Expo Router | Você, se não há cabeçalho | Já cuidado |
| Nada disso | Você | Você |

Em uma tela que rola, não embrulhe a lista: o conteúdo deve **passar por trás** das bordas enquanto rola. Some o recuo no fim do conteúdo:

```tsx lista-ate-a-borda.tsx
import { FlatList, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function ListaAteABorda({ produtos }: { produtos: string[] }) {
  const { bottom } = useSafeAreaInsets();

  return (
    <FlatList
      data={produtos}
      keyExtractor={(produto) => produto}
      renderItem={({ item }) => <Text>{item}</Text>}
      contentContainerStyle={{ paddingBottom: bottom + 16 }}
    />
  );
}
```

## Testar sem ter o aparelho

Nos testes, dê as medidas você mesmo:

```tsx barra-de-compra.test.tsx
import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BarraDeCompra } from './barra-de-compra';

const medidas = (bottom: number) => ({
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 47, left: 0, right: 0, bottom },
});

test.each([
  ['com faixa de gestos', 34, 34],
  ['com botão físico', 0, 16],
])('%s', async (_nome, bottom, esperado) => {
  await render(
    <SafeAreaProvider initialMetrics={medidas(bottom)}>
      <BarraDeCompra total="R$ 42,00" aoFechar={() => {}} />
    </SafeAreaProvider>,
  );
  expect(screen.getByTestId('barra')).toHaveStyle({ paddingBottom: esperado });
});
```

> [!sim] Olhe também deitado
>
> Com o celular na horizontal, o recorte da câmera vai para o **lado**. É aí que `left` e `right` deixam de ser zero. O mesmo vale para o iPhone dobrável, que põe as barras em um trilho lateral.

> [!nao] Escrever 44 ou 34 à mão
>
> São as medidas de alguns iPhones. Em outros aparelhos, elas mudam, e mudam de novo quando a pessoa gira o celular.

> [!atencao] Meio segundo de tela torta
>
> O `SafeAreaView` nativo já nasce com o recuo certo. Com o `useSafeAreaInsets`, em alguns casos a tela aparece sem recuo e pula em seguida. O Expo Router já entrega as medidas iniciais. Se você montou o `SafeAreaProvider` por conta própria, passe `initialMetrics={initialWindowMetrics}`.
