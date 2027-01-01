> [!definicao]
>
> **Callback hell** é o nome do código em que cada passo assíncrono fica **dentro** do anterior, formando uma escada que caminha para a direita.

> [!analogia] Recado dentro de recado
>
> "Ligue para a Ana, e quando ela atender diga para ligar ao Rui, e quando ele atender diga para…". Ao quinto recado, ninguém sabe mais quem fala com quem. E, se o Rui não atender, **quem avisa você**? Melhor uma **lista**: 1, 2, 3.

```animacao
recado-dentro-de-recado-js
```

## A escada

```js escada.cjs
const passo = (nome, valor) => (entrada, cb) => setTimeout(() => cb(null, valor), 1)
const acharCliente = passo('cliente', { id: 7, nome: 'Léo' })
const acharPedido = passo('pedido', { numero: 482 })
const acharPreco = passo('preço', 16)

acharCliente('Léo', (erro, cliente) => {
  if (erro) return console.log(erro)
  acharPedido(cliente.id, (erro, pedido) => {
    if (erro) return console.log(erro)
    acharPreco(pedido.numero, (erro, preco) => {
      if (erro) return console.log(erro)
      console.log(`${cliente.nome}, pedido ${pedido.numero}: R$ ${preco}`)
    })
  })
})
```

O resultado:

```text saída
Léo, pedido 482: R$ 16
```

São três passos e três conferências de erro iguais. Com oito, o código sai da tela.

## Saída 1: dar nomes

Tire cada degrau de dentro do outro:

```js
acharCliente('Léo', comCliente)

function comCliente(erro, cliente) {
  if (erro) return falhar(erro)
  acharPedido(cliente.id, comPedido)
}

function comPedido(erro, pedido) { /* … */ }
```

Fica plano, e cada função tem nome. Mas `comPedido` já não enxerga `cliente`.

## Saída 2: Promises

```js promises.mjs
const passo = (valor) => async () => valor
const acharCliente = passo({ id: 7, nome: 'Léo' })
const acharPedido = passo({ numero: 482 })
const acharPreco = passo(16)

acharCliente('Léo')
  .then((cliente) => acharPedido(cliente.id))
  .then((pedido) => acharPreco(pedido.numero))
  .then((preco) => console.log('R$', preco))
  .catch((erro) => console.log('algum passo falhou', erro))
```

O resultado:

```text saída
R$ 16
```

Um `catch` só para todos os passos.

## Saída 3: async e await

```js await.mjs
const passo = (valor) => async () => valor
const acharCliente = passo({ id: 7, nome: 'Léo' })
const acharPedido = passo({ numero: 482 })
const acharPreco = passo(16)

async function resumo(nome) {
  const cliente = await acharCliente(nome)
  const pedido = await acharPedido(cliente.id)
  const preco = await acharPreco(pedido.numero)
  return `${cliente.nome}, pedido ${pedido.numero}: R$ ${preco}`
}

console.log(await resumo('Léo'))
```

O resultado:

```text saída
Léo, pedido 482: R$ 16
```

Lê-se de cima para baixo, e todas as variáveis estão à mão. É a forma que você vai usar.

| | Níveis | Conferências de erro | Enxerga tudo |
| --- | --- | --- | --- |
| Callbacks | Um por passo | Uma por passo | Sim |
| Funções com nome | Um | Uma por passo | Não |
| `.then` | Um | Uma | Não |
| `await` | Um | Uma | Sim |

> [!atencao] Dá para fazer "promise hell" também
>
> `a().then((x) => b(x).then((y) => c(y)...))` é a mesma escada com outra roupa. **Devolva** a Promise dentro do `then`, em vez de abrir outro `then` lá dentro, ou use `await`.
