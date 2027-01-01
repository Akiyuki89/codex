> [!definicao]
>
> Uma **trava** (ou *mutex*) garante que só **uma tarefa por vez** execute um trecho com esperas no meio. Com Promises, ela é uma **fila**: cada tarefa começa quando a anterior termina.

> [!analogia] A chave do banheiro
>
> O posto tem **uma chave** presa a um pedaço de madeira. Quem quer usar pega a chave. Os outros esperam em fila. Devolveu, o próximo pega. Sem a chave, dois abrem a porta ao mesmo tempo.

```animacao
chave-do-banheiro-js
```

## O problema

```js problema.mjs
let saldo = 100
const espera = () => new Promise((ok) => setTimeout(ok, 5))

async function sacar(valor) {
  const lido = saldo        // leu
  await espera()            // falou com o banco
  saldo = lido - valor      // gravou, com um número velho
}

await Promise.all([sacar(30), sacar(50)])
console.log('deveria ser 20, e é', saldo)
```

O resultado:

```text saída
deveria ser 20, e é 50
```

Os dois leram 100. O segundo gravou por cima do primeiro.

## A fila em poucas linhas

```js fila.mjs
function criarFila() {
  let ultima = Promise.resolve()
  return (tarefa) => {
    const minha = ultima.then(tarefa)
    ultima = minha.catch(() => {})   // um erro não trava a fila
    return minha
  }
}

let saldo = 100
const espera = () => new Promise((ok) => setTimeout(ok, 5))
const naFila = criarFila()

const sacar = (valor) =>
  naFila(async () => {
    const lido = saldo
    await espera()
    saldo = lido - valor
  })

await Promise.all([sacar(30), sacar(50)])
console.log('agora é', saldo)
```

O resultado:

```text saída
agora é 20
```

Cada tarefa é pendurada no fim da corrente. O `catch` impede que uma falha pare todas as seguintes, e quem pediu aquela tarefa **ainda recebe** o erro, por `minha`.

## Entre abas do navegador

A fila acima vive na memória de **uma** aba. Para todas as abas do mesmo site:

```js
await navigator.locks.request('renovar-login', async () => {
  // só uma aba por vez entra aqui
  await renovarToken()
})
```

A trava é solta quando a função termina, mesmo com erro, e até se a aba for fechada.

| Alcance | Ferramenta |
| --- | --- |
| Uma aba, um processo | Uma fila de Promises |
| Várias abas | `navigator.locks` |
| Vários servidores | Transação no banco, ou trava no Redis |

> [!atencao] Uma trava que se espera a si mesma
>
> Se, **dentro** de uma tarefa da fila, você pedir outra da **mesma** fila e esperar por ela, as duas ficam paradas para sempre: a de dentro espera a de fora, e a de fora espera a de dentro. Não aninhe.
