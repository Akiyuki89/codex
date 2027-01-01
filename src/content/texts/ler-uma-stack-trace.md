> [!definicao]
>
> A **stack trace** é o texto que vem com o erro: **o que** aconteceu e **por onde** o programa passou até lá.

> [!analogia] As pegadas
>
> O relato começa no **local do acidente** e volta pegada por pegada até a porta de casa. Algumas pegadas são de **outras pessoas** (bibliotecas). As que interessam primeiro são as **suas**.

```animacao
pegadas-ate-o-acidente-js
```

## Uma de verdade

```js loja.js
function precoDe(item) {
  return item.sabor.preco * item.bolas
}
function somar(itens) {
  return itens.reduce((t, i) => t + precoDe(i), 0)
}
function fecharConta(pedido) {
  return somar(pedido.itens)
}

fecharConta({ itens: [{ sabor: { preco: 8 }, bolas: 1 }, { bolas: 2 }] })
```

O resultado:

```text saída
TypeError: Cannot read properties of undefined (reading 'preco')
    at precoDe (loja.js:2:21)
    at loja.js:5:37
    at Array.reduce (<anonymous>)
    at somar (loja.js:5:16)
    at fecharConta (loja.js:8:10)
```

Leia assim:

| Trecho | Quer dizer |
| --- | --- |
| `TypeError` | O tipo: algo não serve para aquilo |
| `reading 'preco'` | Tentei ler `preco`… |
| `of undefined` | … de algo que era `undefined` |
| `at precoDe (loja.js:2:21)` | Na linha 2, coluna 21 |
| As linhas de baixo | Quem chamou quem |

Conclusão sem abrir o depurador: **um item veio sem `sabor`**.

## Atravessando await

```js async.mjs
const buscar = async () => { await null; throw new Error('caiu') }
async function carregarTela() { await buscar() }

await carregarTela().catch((e) => {
  console.log(e.stack.split('\n').slice(0, 3).join('\n').replace(/\(?file:.*\//g, '('))
})
```

O resultado:

```text saída
Error: caiu
    at buscar (async.mjs:1:48)
    at async carregarTela (async.mjs:2:33)
```

O **`async`** antes do nome mostra que houve uma espera no meio. O motor costura os dois lados para você, quando há `await`. Com `setTimeout` e callbacks, a pilha começa do zero.

## Quando só há linhas estranhas

- **`at <anonymous>`**: uma função sem nome. Dê nome às suas funções.
- **Só `node_modules`**: a biblioteca reclamou do que **você** passou. Procure a primeira linha sua.
- **`app.3f2a.js:1:48213`**: código compactado. Falta o source map.
- **Pilha curta demais**: o padrão do V8 é 10 linhas. `Error.stackTraceLimit = 50` mostra mais.

No DevTools, clique no nome do arquivo ao lado da linha para ir direto a ela. Em **Ignore list**, você esconde as bibliotecas.

> [!atencao] A linha do erro não é a linha do defeito
>
> O programa tropeçou em `precoDe`, e o problema nasceu onde alguém montou o pedido **sem o sabor**. A pilha mostra por onde a função foi chamada, e não por onde o **dado** passou. Siga o dado de volta.
