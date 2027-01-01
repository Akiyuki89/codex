> [!definicao]
>
> Dentro de um `if` cabe qualquer valor, não só `true` e `false`. A linguagem o transforma em sim ou não. Os que viram sim são chamados de **truthy**; os que viram não, **falsy**.

> [!analogia] O pote parece vazio?
>
> A Bia pede ao ajudante: "se tiver alguma coisa, sirva". Ele olha: pote **sem nada**, não serve. Pote com uma etiqueta escrita "**vazio**"? Tem um papel ali dentro, então ele serve o papel. Ele não lê o que está escrito. Só vê se **há algo**.

```animacao
pote-parece-vazio-js
```

## Os oito que valem como não

| Valor | O que é |
| --- | --- |
| `false` | O próprio não |
| `0`, `-0`, `0n` | Zeros |
| `''` | Texto sem nenhuma letra |
| `null` | Vazio de propósito |
| `undefined` | Ninguém preencheu |
| `NaN` | Conta sem sentido |

Há um nono, `document.all`, que é uma relíquia dos navegadores. Esqueça que leu isso.

## Todo o resto vale como sim

```js surpresas.js
const casos = { 'texto "0"': '0', 'texto com espaço': ' ', 'lista vazia': [], 'objeto vazio': {}, 'texto "false"': 'false' }

for (const [nome, valor] of Object.entries(casos)) {
  console.log(nome, '→', valor ? 'sim' : 'não')
}
```

O resultado:

```text saída
texto "0" → sim
texto com espaço → sim
lista vazia → sim
objeto vazio → sim
texto "false" → sim
```

Cinco casos que parecem vazios, cinco respostas "sim".

## O erro com listas

```js lista.js
const pedidos = []

if (pedidos) console.log('1: entrou, e não há pedidos')
if (pedidos.length > 0) console.log('2: entrou')
```

O resultado:

```text saída
1: entrou, e não há pedidos
```

A lista **existe**, então vale como sim. O que você queria saber era o **tamanho**.

## O erro com zero

```js zero.js
function mostrar(estoque) {
  if (!estoque) return 'Não informado'
  return `${estoque} unidades`
}

function mostrarCerto(estoque) {
  if (estoque == null) return 'Não informado'
  return `${estoque} unidades`
}

console.log(mostrar(0), '|', mostrarCerto(0))
```

O resultado:

```text saída
Não informado | 0 unidades
```

Zero unidades é uma **informação**: acabou. A primeira função a jogou fora.

| Quero saber | Escrevo |
| --- | --- |
| A lista tem itens? | `lista.length > 0` |
| O texto tem letras? | `texto.trim() !== ''` |
| Veio algum valor, até zero? | `valor != null` |
| A opção está ligada? | `opcao === true` |

> [!atencao] Em React, o zero aparece na tela
>
> `{itens.length && <Lista />}` mostra um `0` solto quando a lista está vazia, porque `&&` devolve o próprio zero. Escreva `{itens.length > 0 && <Lista />}`.
