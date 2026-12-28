> [!definicao]
>
> **`StyleSheet`** é o lugar onde você escreve a aparência das peças. Não existe arquivo CSS: cada estilo é um **objeto** com nomes como `padding` e `backgroundColor`, entregue à peça pela prop `style`.

> [!analogia] Roupas separadas no cabide
>
> De manhã, você não costura uma camisa. Pega do cabide a calça, a blusa e, se esfriou, um casaco **por cima**. Os estilos são assim: peças prontas, com nome, penduradas fora do corredor. Você veste uma, duas ou três. Quando duas cobrem o mesmo lugar, aparece **a de cima**.

```animacao
roupas-no-cabide-rn
```

## Criar e usar

```tsx cartao-do-produto.tsx
import { StyleSheet, Text, View } from 'react-native';

type Props = { nome: string; preco: string; acabou: boolean };

export function CartaoDoProduto({ nome, preco, acabou }: Props) {
  return (
    <View style={[estilos.cartao, acabou && estilos.apagado]}>
      <Text style={estilos.nome}>{nome}</Text>
      <Text style={estilos.preco}>{acabou ? 'Acabou' : preco}</Text>
    </View>
  );
}

const estilos = StyleSheet.create({
  cartao: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    gap: 4,
  },
  apagado: { opacity: 0.5 },
  nome: { fontSize: 16, fontWeight: '600' },
  preco: { fontSize: 14, color: '#55605a' },
});
```

- Os nomes são os do CSS, com **letra maiúscula no lugar do hífen**: `background-color` vira `backgroundColor`.
- Números não têm unidade. `padding: 16` são 16 [pontos](/conceitos/unidades-e-densidade-de-pixels-no-react-native).
- O `estilos` fica **depois** do componente, no mesmo arquivo. Quem lê vê primeiro o que a peça é, depois a roupa.

## Juntar com um array

A prop `style` aceita uma **lista**. O React Native lê da esquerda para a direita, e o último ganha:

```ts empate.ts
import { StyleSheet } from 'react-native';

const base = { padding: 16, color: 'black' };
const alerta = { color: 'red' };
const temErro = false;

console.log(StyleSheet.flatten([base, alerta]));
console.log(StyleSheet.flatten([alerta, base]));
console.log(StyleSheet.flatten([base, temErro && alerta]));
```

```text Saída
{ padding: 16, color: 'red' }
{ color: 'black', padding: 16 }
{ padding: 16, color: 'black' }
```

Na segunda linha a **ordem trocou**, e o vermelho perdeu. Na terceira, `false` foi pulado: é por isso que `condicao && estilo` funciona. O `flatten` aqui serve só para espiar o resultado.

## O que não existe

| No CSS | Aqui |
| --- | --- |
| Seletor, `.cartao > p` | Cada peça recebe o seu `style` |
| Herança da cor da letra | Só de um `Text` para outro `Text` dentro dele |
| `:hover`, `:active` | A função de estilo do [Pressable](/conceitos/pressable-e-o-toque-no-react-native) |
| `@media` | [useWindowDimensions](/conceitos/telas-de-tamanhos-diferentes-no-react-native) |
| `padding: 8px 16px` | `paddingVertical: 8, paddingHorizontal: 16` |
| Grid | Flexbox |
| `z-index` em tudo | A ordem na tela; `zIndex` entre irmãos |

Parece perda, e tem um lado bom: um estilo **nunca vaza**. Mudar o cartão não quebra outra tela, e apagar um estilo sem uso não dá medo.

## StyleSheet.create ou objeto solto?

Os dois funcionam. O `create` faz três favores:

1. **Confere os nomes.** `StyleSheet.create({ a: { paddin: 8 } })` não passa pelo TypeScript.
2. **Fica fora do componente.** O objeto nasce uma vez. Um `style={{ padding: 8 }}` cria um novo a cada render, e isso derruba o [memo](/conceitos/memo-usememo-e-usecallback-no-react-native) da peça que o recebe.
3. **Dá nome.** `estilos.apagado` explica mais do que `{ opacity: 0.5 }`.

Ele não deixa o desenho em si mais rápido, ao contrário do que muito texto antigo promete. Para um valor que **depende de uma variável**, misture:

```tsx barra-de-estoque.tsx
import { StyleSheet, View } from 'react-native';

export function BarraDeEstoque({ parte }: { parte: number }) {
  return (
    <View style={estilos.trilho}>
      <View style={[estilos.cheio, { width: `${parte * 100}%` }]} />
    </View>
  );
}

const estilos = StyleSheet.create({
  trilho: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: '#dfe5e1' },
  cheio: { height: '100%', backgroundColor: '#2f7d4f' },
});
```

## Dois prontos que ajudam

- **`StyleSheet.absoluteFill`** estica a peça sobre o pai inteiro. Serve para um fundo escuro ou uma foto atrás do texto.
- **`StyleSheet.hairlineWidth`** é a linha **mais fina** que a tela consegue desenhar. Fica elegante como divisória.

> [!sim] Estilo perto da peça
>
> Um arquivo gigante `estilos.ts` com a aparência de vinte telas vira um lugar que ninguém limpa. O que se divide entre telas são [cores e medidas](/conceitos/tokens-de-design-no-react-native), e não estilos inteiros.

> [!nao] Copiar CSS e esperar igual
>
> `display: 'block'`, `float` e margem automática de texto não existem. Pense em caixas flexíveis desde o começo.

> [!atencao] A borda arredondada e o que vaza
>
> Uma foto dentro de um cartão com `borderRadius` continua com os cantos retos, saindo para fora. Ponha `overflow: 'hidden'` no cartão. Se ele também tem sombra feita com as props antigas do iPhone, o corte a leva junto: use uma `View` por fora para a sombra e outra por dentro para o corte.
