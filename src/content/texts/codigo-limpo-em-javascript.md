> [!definicao]
>
> **Código limpo** é o que outra pessoa entende **lendo uma vez**. Quase tudo vem de dois hábitos: **bons nomes** e **funções pequenas**.

> [!analogia] A gaveta etiquetada
>
> Em uma cozinha, as gavetas dizem "talheres", "panos", "temperos". Qualquer visita acha a colher. Na outra, as etiquetas são "coisas", "coisas 2" e "dados". A comida pode ser a mesma, e **cozinhar lá é um sofrimento**.

```animacao
gaveta-etiquetada-js
```

## O mesmo código, duas vezes

```js antes.js
function calc(d, t) {
  let r = 0
  for (let i = 0; i < d.length; i++) {
    if (d[i].a) {
      if (d[i].q > 0) {
        r = r + d[i].p * d[i].q
      }
    }
  }
  if (t === 2) {
    r = r * 0.9
  }
  return r
}

console.log(calc([{ a: true, p: 8, q: 2 }, { a: false, p: 9, q: 1 }], 2))
```

```js depois.js
const DESCONTO_DE_SOCIO = 0.1

const estaDisponivel = (item) => item.ativo && item.quantidade > 0
const subtotal = (item) => item.preco * item.quantidade

function totalDoPedido(itens, { ehSocio = false } = {}) {
  const total = itens.filter(estaDisponivel).reduce((soma, item) => soma + subtotal(item), 0)
  return ehSocio ? total * (1 - DESCONTO_DE_SOCIO) : total
}

const itens = [
  { ativo: true, preco: 8, quantidade: 2 },
  { ativo: false, preco: 9, quantidade: 1 },
]
console.log(totalDoPedido(itens, { ehSocio: true }))
```

O resultado:

```text saída
14.4
14.4
```

O resultado é igual. Na segunda, você sabe o que `0.1` significa e por que um item foi ignorado.

## Sair cedo

```js
// escada
function pagar(pedido) {
  if (pedido) {
    if (pedido.itens.length > 0) {
      if (!pedido.pago) {
        return cobrar(pedido)
      }
    }
  }
}

// guardas na porta
function pagar(pedido) {
  if (!pedido) return
  if (pedido.itens.length === 0) return
  if (pedido.pago) return

  return cobrar(pedido)
}
```

O caminho principal fica à esquerda, sem recuo.

## Nomes

| Evite | Prefira | Por quê |
| --- | --- | --- |
| `d`, `dados`, `info` | `pedidos`, `cliente` | Diz o que é |
| `processar()` | `enviarRecibo()` | Diz o que faz |
| `flag` | `temCalda` | Lê-se como uma frase |
| `naoInativo` | `ativo` | Sem dupla negação |
| `criar(true, false)` | `criar({ avisar: true })` | Na chamada, `true` não diz nada |

## Comentários

```js
// soma 1 ao índice                          ← repete o código
i++

// O banco conta a partir de 1; a tela, de 0 ← explica o motivo
const pagina = indice + 1
```

## Até onde dividir

Uma função que cabe na tela e faz uma coisa está bem. Dividir em vinte pedaços de uma linha obriga o leitor a **pular** de um lado para o outro. Se você não acha um bom nome para o pedaço, talvez ele não seja um pedaço.

> [!atencao] Limpar o que não entendeu
>
> Aquele `if` esquisito pode estar ali por causa de um cliente que você não conhece. Antes de apagar, veja o histórico (`git blame`) e cubra com um teste. Código feio que funciona vale mais do que código lindo que quebrou.
