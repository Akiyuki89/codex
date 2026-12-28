> [!definicao]
>
> **Flexbox** é o jeito de arrumar peças: em **coluna** ou em **linha**, com regras para o espaço que sobra. É [o mesmo da web](/conceitos/flexbox), com outros padrões. No celular, ele é praticamente **o único** jeito, e por isso vale dominá-lo.

> [!analogia] Arrumar gente na foto
>
> O fotógrafo faz três pedidos. “Fiquem **em fila**.” Depois, “**espalhem-se**” ou “juntem no meio”. Por fim, “alinhem **pelos pés**”, porque há altos e baixos. E quando sobra um vazio, ele chama alguém: “**ocupa esse espaço** aí”. São as quatro ordens do flexbox: direção, distribuição, alinhamento e quem cresce.

```animacao
gente-na-foto-rn
```

## Quatro ordens

| Ordem do fotógrafo | Propriedade | Padrão |
| --- | --- | --- |
| Em fila ou em coluna? | `flexDirection` | `'column'` |
| Como espalhar **ao longo** da fila? | `justifyContent` | `'flex-start'` |
| Como alinhar **atravessado**? | `alignItems` | `'stretch'` |
| Quem ocupa a sobra? | `flex` | nada |

Os nomes confundem porque **giram com a direção**. Em uma coluna, `justifyContent` é para cima e para baixo. Em uma linha, é para os lados.

Diferente da web, aqui não se escreve `display: 'flex'`: toda `View` já é. E a direção padrão é a **coluna**, porque um celular é mais alto do que largo.

## Layout 1: a linha da lista

Foto à esquerda, texto no meio, preço à direita. É o layout mais usado de qualquer aplicativo:

```tsx linha-do-produto.tsx
import { StyleSheet, Text, View } from 'react-native';

export function LinhaDoProduto({ nome, preco }: { nome: string; preco: string }) {
  return (
    <View style={estilos.linha}>
      <View testID="foto" style={estilos.foto} />
      <Text testID="nome" style={estilos.nome}>
        {nome}
      </Text>
      <Text testID="preco">{preco}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  linha: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 },
  foto: { width: 56, height: 56, borderRadius: 8, backgroundColor: '#dfe5e1' },
  nome: { flex: 1, fontSize: 16 },
});
```

O **`flex: 1`** no nome diz “fique com a sobra”. Ele empurra o preço para o canto e, quando o texto é comprido, **quebra a linha** no lugar certo.

> [!nao] Esquecer o flex no texto
>
> Um texto comprido dentro de uma linha não encolhe sozinho: ele empurra o preço para **fora da tela**. Na web, os itens encolhem por padrão. Aqui o `flexShrink` começa em zero.

## Layout 2: conteúdo em cima, botão embaixo

```tsx tela-com-rodape.tsx
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

export function TelaComRodape({ children, rodape }: { children: ReactNode; rodape: ReactNode }) {
  return (
    <View style={estilos.tela}>
      <View testID="miolo" style={estilos.miolo}>
        {children}
      </View>
      <View testID="rodape" style={estilos.rodape}>
        {rodape}
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  tela: { flex: 1 },
  miolo: { flex: 1, padding: 16 },
  rodape: { height: 80, padding: 16 },
});
```

O rodapé tem o tamanho dele. O miolo, com `flex: 1`, fica com **todo o resto**, em qualquer celular. Não foi preciso `position: 'absolute'` nem saber a altura da tela.

O `flex: 1` da **tela** é obrigatório. Sem ele, a caixa de fora tem só o tamanho do que está dentro, e não há sobra para dividir. Tela em branco ou conteúdo espremido no topo? Suba de pai em pai e procure quem não tem `flex: 1`.

## Layout 3: o meio exato

```tsx centralizado.tsx
import type { ReactNode } from 'react';
import { View } from 'react-native';

export function Centralizado({ children }: { children: ReactNode }) {
  return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>{children}</View>;
}
```

## Dividir a sobra

Em uma tela de 390 pontos de largura, três caixas em linha:

| Caixas | Larguras |
| --- | --- |
| `flex: 1`, `flex: 1`, `flex: 1` | 130, 130, 130 |
| `flex: 2`, `flex: 1`, `flex: 1` | 195, 97,5 e 97,5 |
| `width: 90`, `flex: 1`, `flex: 1` | 90, 150, 150 |

Primeiro saem os tamanhos fixos. **O que sobra** é dividido na proporção.

## Quebrar a linha

Etiquetas que não cabem descem sozinhas com `flexWrap: 'wrap'`. O `gap` dá o espaço entre elas, nos dois sentidos, sem margem sobrando na ponta:

```tsx etiquetas.tsx
import { Text, View } from 'react-native';

export function Etiquetas({ nomes }: { nomes: string[] }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {nomes.map((nome) => (
        <Text key={nome} style={{ paddingHorizontal: 12, paddingVertical: 6, borderWidth: 1, borderRadius: 16 }}>
          {nome}
        </Text>
      ))}
    </View>
  );
}
```

> [!sim] Pinte para enxergar
>
> Perdido? Ponha `backgroundColor: 'tomato'` na caixa suspeita. Em cinco segundos você vê se ela é menor do que imaginava. O inspetor do [menu de desenvolvimento](/conceitos/fast-refresh-e-o-menu-de-desenvolvimento-no-react-native) mostra o mesmo com números.

> [!nao] Posição absoluta para arrumar a tela
>
> Fica certo no seu celular e errado nos outros. Reserve `position: 'absolute'` para o que **flutua**: um selo no canto da foto, um botão redondo sobre a lista.

> [!atencao] flex 1 dentro de uma ScrollView
>
> O conteúdo de uma [ScrollView](/conceitos/scrollview-no-react-native) não tem altura limite, e por isso não há sobra: `flex: 1` ali dentro resulta em altura zero ou na do conteúdo. Para o conteúdo curto ocupar a tela toda, use `contentContainerStyle={{ flexGrow: 1 }}`.
