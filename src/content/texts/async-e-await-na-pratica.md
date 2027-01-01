> [!definicao]
>
> **`await`** pausa a função até a Promise se decidir e entrega o **valor**. Só vale dentro de uma função marcada com **`async`** (ou no topo de um módulo). Por baixo, continuam sendo Promises.

> [!analogia] Ler enquanto espera
>
> Você está seguindo uma receita. Chega em "**espere a massa crescer**". Deixa um marcador na página, **fecha o livro** e vai fazer outra coisa. Quando a massa cresce, abre no marcador e continua. O livro esperou; **você, não**.

```animacao
marcador-na-receita-js
```

## De then para await

```js
// com then
function resumo() {
  return buscarCliente()
    .then((cliente) => buscarPedido(cliente.id))
    .then((pedido) => `Pedido ${pedido.numero}`)
}

// com await
async function resumo() {
  const cliente = await buscarCliente()
  const pedido = await buscarPedido(cliente.id)
  return `Pedido ${pedido.numero}`
}
```

As duas fazem o mesmo. Na segunda, `cliente` continua à mão até o fim.

## A função pausa; o programa, não

```js pausa.mjs
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

async function receita() {
  console.log('misturo')
  await esperar(20)
  console.log('a massa cresceu, asso')
  return 'pão'
}

const promessa = receita()
console.log('enquanto isso, lavo a louça')
console.log(promessa)
console.log(await promessa)
```

O resultado:

```text saída
misturo
enquanto isso, lavo a louça
Promise { <pending> }
a massa cresceu, asso
pão
```

`receita()` devolveu na hora uma Promise **pendente**. O pão só veio com o `await`.

## Onde pode aparecer

```js onde.mjs
const seta = async (x) => x * 2
const objeto = { async metodo() { return 'método' } }
class Loja { async abrir() { return 'aberta' } }

console.log(await seta(21), await objeto.metodo(), await new Loja().abrir())
console.log(await 'um valor comum também passa')
```

O resultado:

```text saída
42 método aberta
um valor comum também passa
```

## Os quatro tropeços

| O que se vê | Causa |
| --- | --- |
| `[object Promise]` na tela | Faltou `await` |
| `await is only valid in async functions` | Faltou `async` na função de fora |
| `if (temEstoque())` sempre entra | Uma Promise é sempre verdadeira: `if (await temEstoque())` |
| O `forEach` não espera | Ele ignora a Promise; use `for...of` |

O terceiro é o mais perigoso, porque não dá erro nenhum:

```js sempre.mjs
const temEstoque = async () => false

if (temEstoque()) console.log('vendi sem ter!')
if (await temEstoque()) console.log('este não aparece')
```

O resultado:

```text saída
vendi sem ter!
```

> [!atencao] async se espalha
>
> Se uma função espera, quem a chama também precisa esperar, e assim por diante até o começo. É normal. O que não pode é uma delas esquecer: o erro lá de dentro fica sem dono. A regra de lint `no-floating-promises`, do typescript-eslint, encontra esses casos.
