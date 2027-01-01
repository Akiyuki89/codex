> [!definicao]
>
> **`Promise.race`** termina com a **primeira que se decidir**, dando certo ou errado. **`Promise.any`** termina com a **primeira que der certo**, ignorando as que falharem.

> [!analogia] Chamar um táxi
>
> Você liga para três. Com `race`, vale a **primeira resposta**, mesmo que seja "não temos carro". Com `any`, vale o **primeiro que disser "estou indo"**; quem recusou não conta. Só se os três recusarem você fica a pé.

```animacao
tres-taxis-js
```

## Lado a lado

```js taxis.mjs
const vai = (nome, ms) => new Promise((ok) => setTimeout(ok, ms, `${nome} está indo`))
const recusa = (nome, ms) => new Promise((_, r) => setTimeout(r, ms, new Error(`${nome} recusou`)))

const ligar = () => [recusa('Azul', 5), vai('Verde', 20), vai('Preto', 40)]

await Promise.race(ligar()).then(console.log, (e) => console.log('race:', e.message))
await Promise.any(ligar()).then((v) => console.log('any:', v))
```

O resultado:

```text saída
race: Azul recusou
any: Verde está indo
```

## Todos recusaram

```js ninguem.mjs
const recusa = (nome) => Promise.reject(new Error(`${nome} recusou`))

try {
  await Promise.any([recusa('Azul'), recusa('Verde')])
} catch (erro) {
  console.log(erro.name)
  console.log(erro.errors.map((e) => e.message))
}
```

O resultado:

```text saída
AggregateError
[ 'Azul recusou', 'Verde recusou' ]
```

O **`AggregateError`** é um erro que carrega uma lista: um motivo de cada.

## Um limite de tempo com race

```js limite.mjs
const esperar = (ms) => new Promise((ok) => setTimeout(ok, ms))

function comLimite(promessa, ms) {
  const { promise, reject } = Promise.withResolvers()
  const id = setTimeout(() => reject(new Error(`passou de ${ms} ms`)), ms)
  return Promise.race([promessa, promise]).finally(() => clearTimeout(id))
}

const lento = esperar(80).then(() => 'chegou')
await comLimite(lento, 20).catch((e) => console.log(e.message))
console.log('o lento ainda terminou:', await lento)
```

O resultado:

```text saída
passou de 20 ms
o lento ainda terminou: chegou
```

O `finally` desliga o relógio, senão ele seguraria o programa. E a última linha mostra o ponto fraco: o trabalho lento **não parou**. Para o `fetch`, prefira `AbortSignal.timeout(ms)`, que cancela de verdade.

## As quatro juntas

| | Termina quando | Falha quando |
| --- | --- | --- |
| `all` | Todas se cumprem | A primeira falha |
| `allSettled` | Todas terminam | Nunca |
| `race` | A primeira termina | Se essa primeira falhou |
| `any` | A primeira se cumpre | Todas falham |

> [!atencao] race com lista vazia nunca termina
>
> `Promise.race([])` fica pendente **para sempre**: ninguém está correndo. Já `Promise.any([])` falha na hora. Se a lista vem de fora, confira se tem alguém nela.
