> [!definicao]
>
> **Mutar** é alterar um objeto ou uma lista no lugar. **Atualizar sem mutar** é deixar o original intacto e criar **outro**, igual em tudo, menos no que mudou. Dados tratados assim são chamados de **imutáveis**.

> [!analogia] O caderno de pedidos
>
> A Bia pode corrigir um pedido com **borracha**: some o que estava escrito, e ninguém sabe o que mudou. Ou pode virar a página e escrever a **versão nova**, só com a linha corrigida. A página de ontem continua lá. Se der problema, ela volta uma página. Se alguém pergunta "mudou alguma coisa?", a resposta é olhar se estamos na mesma página.

```animacao
caderno-de-pedidos-js
```

## Objetos

```js objeto.js
const pedido = { cliente: 'Léo', sabor: 'uva', bolas: 1 }

const maior = { ...pedido, bolas: 2 }
const comCalda = { ...pedido, calda: true }
const { bolas, ...semBolas } = pedido

console.log(maior)
console.log(comCalda)
console.log(semBolas)
console.log('original:', pedido)
```

O resultado:

```text saída
{ cliente: 'Léo', sabor: 'uva', bolas: 2 }
{ cliente: 'Léo', sabor: 'uva', bolas: 1, calda: true }
{ cliente: 'Léo', sabor: 'uva' }
original: { cliente: 'Léo', sabor: 'uva', bolas: 1 }
```

O `...pedido` derrama tudo no objeto novo. A mudança vem **depois**, e por isso vence. Com a ordem invertida, `{ bolas: 2, ...pedido }`, o valor antigo cobriria o novo.

Para **tirar** uma propriedade, separe-a e fique com o resto.

## Listas

```js lista.js
const fila = [
  { id: 1, cliente: 'Ana', pago: false },
  { id: 2, cliente: 'Rui', pago: false },
]

const comEva = [...fila, { id: 3, cliente: 'Eva', pago: false }]
const ruiPagou = fila.map((p) => (p.id === 2 ? { ...p, pago: true } : p))
const semAna = fila.filter((p) => p.id !== 1)

console.log(comEva.length, ruiPagou[1], semAna)
console.log('original:', fila)
```

O resultado:

```text saída
3 { id: 2, cliente: 'Rui', pago: true } [ { id: 2, cliente: 'Rui', pago: false } ]
original: [
  { id: 1, cliente: 'Ana', pago: false },
  { id: 2, cliente: 'Rui', pago: false }
]
```

Leia o `map` com calma: "para cada pedido, se for o 2, devolva uma cópia com `pago: true`; se não for, devolva **ele mesmo**".

| Quero | Com mutação | Sem mutação |
| --- | --- | --- |
| Trocar um campo | `o.x = 1` | `{ ...o, x: 1 }` |
| Tirar um campo | `delete o.x` | `const { x, ...resto } = o` |
| Acrescentar no fim | `l.push(v)` | `[...l, v]` |
| Remover um item | `l.splice(i, 1)` | `l.filter((v) => ...)` |
| Trocar um item | `l[i] = v` | `l.with(i, v)` ou `l.map(...)` |
| Ordenar | `l.sort(f)` | `l.toSorted(f)` |

## O que se ganha: saber se mudou

Comparar dois objetos campo por campo é demorado. Comparar **endereços** é imediato:

```js comparar.js
const antes = { itens: ['uva'], cliente: { nome: 'Léo' } }

const depois = { ...antes, itens: [...antes.itens, 'coco'] }

console.log('mudou algo?', antes !== depois)
console.log('mudaram os itens?', antes.itens !== depois.itens)
console.log('mudou o cliente?', antes.cliente !== depois.cliente)
```

O resultado:

```text saída
mudou algo? true
mudaram os itens? true
mudou o cliente? false
```

O cliente não mudou, e as duas versões apontam para **o mesmo** objeto. É assim que o React decide o que precisa desenhar de novo. Se você mutar, o endereço continua igual, e ele conclui que nada aconteceu.

## Voltar atrás de graça

```js voltar.js
let versoes = [{ sabor: 'uva', bolas: 1 }]
const mudar = (m) => versoes.push({ ...versoes.at(-1), ...m })

mudar({ bolas: 2 })
mudar({ sabor: 'coco' })
console.log(versoes.at(-1))

versoes.pop()
console.log('desfez:', versoes.at(-1))
```

O resultado:

```text saída
{ sabor: 'coco', bolas: 2 }
desfez: { sabor: 'uva', bolas: 2 }
```

## Custa caro copiar?

Menos do que parece. O spread copia só o **primeiro andar**: os objetos de dentro são compartilhados. Para um objeto com dez campos ou uma lista com centenas de itens, você não vai notar.

Onde pesa é copiar uma lista inteira a cada volta de um laço:

```js custo.js
const medir = (f) => {
  const t = performance.now()
  f()
  return performance.now() - t
}
const n = 20_000

const comSpread = medir(() => {
  let l = []
  for (let i = 0; i < n; i++) l = [...l, i]
})
const comPush = medir(() => {
  const l = []
  for (let i = 0; i < n; i++) l.push(i)
})

console.log('push foi mais de 20 vezes mais rápido?', comSpread > comPush * 20)
```

O resultado:

```text saída
push foi mais de 20 vezes mais rápido? true
```

Dentro de uma função, monte a lista com `push` e devolva-a pronta. Ninguém de fora viu a mutação.

> [!atencao] Spread é raso
>
> `const b = { ...a }` e depois `b.endereco.rua = 'X'` altera **os dois**: `endereco` é o mesmo objeto. Para mudar algo lá dentro, é preciso copiar cada andar do caminho. É o assunto do artigo sobre [dados aninhados](/conceitos/dados-aninhados-e-immer).
