> [!definicao]
>
> O seu template não vai para o navegador. No build, ele vira uma **função** que devolve uma **descrição da tela**. Quando um dado muda, o Vue refaz a descrição, **compara** com a anterior e mexe só no que ficou diferente.

> [!analogia] O jogo dos sete erros
>
> Duas ilustrações quase iguais, lado a lado. Comparar cada cantinho cansa. Mas e se a revista viesse com **três setas**: “só pode haver diferença aqui”? O compilador do Vue é quem desenha as setas.

```animacao
sete-erros-com-setas-vuejs
```

## Passo 1: o template vira função

Para este trecho:

```html
<article>
  <h2>Verdejar</h2>
  <p>{{ nome }}</p>
  <a :href="link">Ver</a>
</article>
```

O compilador gera isto, com nomes encurtados aqui para facilitar a leitura:

```js compilado.js
function render(ctx) {
  return bloco('article', null, [
    elemento('h2', null, 'Verdejar'),
    elemento('p', null, texto(ctx.nome), 1 /* TEXT */),
    elemento('a', { href: ctx.link }, 'Ver', 8 /* PROPS */, ['href']),
  ])
}
```

Os números são as **setas**: `1` diz “só o texto pode mudar”, `8` diz “só estas propriedades”. O `h2` não tem número: **nunca** muda.

## Passo 2: a função devolve uma descrição

Chamar a função não toca na página. Ela devolve objetos simples, os *vnodes* (nós virtuais). A árvore deles é o **virtual DOM**.

```ts vnode.ts
import { h } from 'vue'

const no = h('p', { class: 'preco' }, 'R$ 35')

console.log(no.type, no.props, no.children)
```

```text Saída
p { class: 'preco' } R$ 35
```

Criar objetos é barato. Mexer na página de verdade, onde o navegador recalcula posições, custa mais.

## Passo 3: comparar e remendar

Mudou `nome`? O componente roda a função de novo e o Vue compara as duas descrições. Graças às setas, ele vai **direto** ao texto do `p`. Esse remendo se chama *patch*.

**De um clique até a tela**

```fluxo
Um ref muda
O componente entra na fila
A função render roda
O Vue compara as descrições
Só o texto diferente é trocado
```

A fila é o motivo de a tela mudar [um instante depois](/conceitos/nexttick), uma vez só, mesmo com dez mudanças seguidas.

## O tamanho do redesenho é o componente

Quem roda de novo é o componente que **leu** o dado, e não a página inteira. O [rastreamento da reatividade](/conceitos/como-a-reatividade-funciona) sabe quem leu o quê. Os filhos só acompanham se uma prop deles mudou.

## E a key?

Em listas, as setas não bastam: itens mudam de lugar. A [`key`](/conceitos/v-for-e-key) diz quem é quem, para o Vue **mover** a linha em vez de refazê-la.

## Quando saber disso ajuda

> [!sim] Entender um comportamento estranho
>
> Por que um campo perdeu o foco? A `key` mudou, e o Vue criou outro elemento.

> [!nao] Otimizar por intuição
>
> O compilador já faz o trabalho fino. [Meça](/conceitos/desempenho-no-vue) antes de mudar o código por causa disso.

> [!atencao] Veja você mesmo
>
> O site play.vuejs.org tem uma aba que mostra o JavaScript gerado enquanto você escreve o template. É a melhor forma de ver as marcas aparecerem.
