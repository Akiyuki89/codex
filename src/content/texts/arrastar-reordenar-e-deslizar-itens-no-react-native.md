> [!definicao]
>
> **Deslizar** é puxar uma linha para o lado e descobrir botões atrás dela. **Reordenar** é segurar um item e **arrastá-lo** para outro lugar da lista. São gestos que a pessoa já conhece do e-mail e da lista de tarefas.

> [!analogia] As cartas na mão do jogador
>
> Você segura sete cartas e as arruma sem pensar: puxa o ás, as outras **abrem espaço**, encaixa entre o rei e a dama. Para descartar, desliza uma para fora do leque. Ninguém ensinou, porque a mão vê o resultado **enquanto** se move. Um gesto na tela só é bom com essa resposta imediata.

```animacao
cartas-na-mao-rn
```

## Deslizar para tirar

O **`react-native-gesture-handler`**, que já vem no projeto do Expo, traz a peça:

```tsx linha-deslizavel.tsx
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Swipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

export function LinhaDeslizavel({ nome, aoTirar }: { nome: string; aoTirar: () => void }) {
  return (
    <Swipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={(_progresso, _deslocamento, linha) => (
        <Pressable
          role="button"
          accessibilityLabel={`Tirar ${nome}`}
          style={estilos.tirar}
          onPress={() => {
            linha.close();
            aoTirar();
          }}
        >
          <Text style={estilos.letra}>Tirar</Text>
        </Pressable>
      )}
    >
      <View
        accessible
        accessibilityLabel={nome}
        accessibilityActions={[{ name: 'tirar', label: 'Tirar da sacola' }]}
        onAccessibilityAction={aoTirar}
        style={estilos.linha}
      >
        <Text>{nome}</Text>
      </View>
    </Swipeable>
  );
}

const estilos = StyleSheet.create({
  linha: { minHeight: 56, padding: 16, backgroundColor: 'white' },
  tirar: { width: 96, alignItems: 'center', justifyContent: 'center', backgroundColor: '#b3261e' },
  letra: { color: 'white', fontWeight: '700' },
});
```

- **`renderRightActions`** desenha o que fica atrás, do lado direito.
- **`friction={2}`** faz a linha andar metade do que o dedo anda, com sensação de peso.
- **`rightThreshold={40}`**: soltou antes de 40 pontos, a linha volta.
- A **cor de fundo** da linha é obrigatória. Sem ela, o vermelho aparece através.

O aplicativo inteiro precisa estar dentro de um `GestureHandlerRootView`, na raiz:

```tsx src/app/_layout.tsx
import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function Moldura() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack />
    </GestureHandlerRootView>
  );
}
```

## Segurar e arrastar

Aqui há muito mais por baixo: abrir espaço, rolar a lista quando o dedo chega à borda, encaixar com suavidade. Use uma biblioteca. A **`react-native-sortables`** acompanha o Reanimated 4:

```bash
npx expo install react-native-sortables react-native-reanimated react-native-gesture-handler
```

```tsx ordem-das-barracas.tsx
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Sortable, { type SortableGridRenderItem } from 'react-native-sortables';

type Barraca = { id: string; nome: string };

export function OrdemDasBarracas({ inicial, aoGravar }: { inicial: Barraca[]; aoGravar: (ids: string[]) => void }) {
  const [barracas, setBarracas] = useState(inicial);

  const desenhar = useCallback<SortableGridRenderItem<Barraca>>(
    ({ item }) => (
      <View style={estilos.linha}>
        <Text style={estilos.nome}>{item.nome}</Text>
        <Text aria-hidden>≡</Text>
      </View>
    ),
    [],
  );

  return (
    <Sortable.Grid
      columns={1}
      rowGap={8}
      data={barracas}
      keyExtractor={({ id }) => id}
      renderItem={desenhar}
      onDragEnd={({ data }) => {
        setBarracas(data);
        aoGravar(data.map(({ id }) => id));
      }}
    />
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', padding: 16, borderRadius: 12, backgroundColor: 'white' },
  nome: { flex: 1 },
});
```

A [chave por identificador](/conceitos/chaves-e-identidade-dos-itens-no-react-native) é o que permite animar: a biblioteca precisa saber **qual** barraca saiu de qual lugar.

Ela desenha **todos** os itens, e por isso combina com listas curtas, que são as que alguém arruma à mão. Para centenas de linhas, veja a `react-native-reorderable-list`.

## Gravar a ordem

A lógica de mover um item não depende de gesto, e assim serve ao botão também:

```ts mover.ts
export function mover<T>(lista: readonly T[], de: number, para: number): T[] {
  const nova = [...lista];
  const [item] = nova.splice(de, 1);
  if (item === undefined) return nova;
  nova.splice(Math.max(0, Math.min(para, nova.length)), 0, item);
  return nova;
}
```

`mover(['a', 'b', 'c'], 0, 2)` dá `['b', 'c', 'a']`. A tela muda na hora, e o servidor recebe depois, no estilo da [atualização otimista](/conceitos/atualizacao-otimista-no-react-native).

## O caminho sem gesto

Um gesto é **invisível**: nada na tela conta que a linha desliza. E há quem use leitor de tela, ou não consiga arrastar.

> [!sim] Dê dois caminhos
>
> Deslizar **e** um botão na tela do item. Arrastar **e** “mover para cima” no menu. No código da linha, o `accessibilityActions` oferece “Tirar da sacola” no menu do leitor de tela.

> [!nao] Tirar assim que desliza até o fim, sem volta
>
> O dedo escorrega. Mostre “Item removido. Desfazer” por alguns segundos.

> [!atencao] Deslizar briga com o voltar
>
> No iPhone, puxar da borda esquerda volta de tela; no Android, as duas bordas fazem isso. Uma ação que se descobre puxando **da esquerda para a direita** começa bem no lugar desse gesto. Prefira as ações da direita, e deixe a linha começar uns pontos longe da borda.
