> [!definicao]
>
> **`Atomics`** reúne operações sobre memória compartilhada que acontecem **inteiras**: nenhum outro worker entra no meio.

> [!analogia] O placar com dois juízes
>
> O placar marca 10. Dois juízes olham ao mesmo tempo, os dois pensam "onze" e os dois escrevem **11**. Houve dois gols, e o placar ganhou um. O `Atomics.add` é uma **catraca**: um de cada vez, e cada giro conta.

```animacao
placar-de-dois-juizes-js
```

## Perder contas

```js placar.js
import { Worker } from 'node:worker_threads'

const placar = new Int32Array(new SharedArrayBuffer(8))
const VEZES = 300_000

const juiz = `
  const { workerData: { placar, VEZES } } = require('node:worker_threads')
  for (let i = 0; i < VEZES; i++) {
    placar[0]++                     // três passos, sem proteção
    Atomics.add(placar, 1, 1)       // um passo só
  }
`
const rodar = () => new Promise((ok) => {
  new Worker(juiz, { eval: true, workerData: { placar, VEZES } }).on('exit', ok)
})
await Promise.all([rodar(), rodar(), rodar(), rodar()])

const certo = VEZES * 4
console.log('com ++ perdeu contas?      ', placar[0] < certo)
console.log('com Atomics.add está certo?', placar[1] === certo)
```

```text saída
com ++ perdeu contas?       true
com Atomics.add está certo? true
```

## Esperar sem gastar

```js esperar.js
import { Worker } from 'node:worker_threads'

const sinal = new Int32Array(new SharedArrayBuffer(4))

const w = new Worker(`
  const { workerData: sinal } = require('node:worker_threads')
  console.log('worker: esperando')
  Atomics.wait(sinal, 0, 0)          // dorme enquanto valer 0
  console.log('worker: acordei, vale', Atomics.load(sinal, 0))
`, { eval: true, workerData: sinal })

w.on('online', () => setTimeout(() => {
  Atomics.store(sinal, 0, 42)
  Atomics.notify(sinal, 0)
}, 100))
```

O resultado:

```text saída
worker: esperando
worker: acordei, vale 42
```

Na página, `Atomics.wait` é **proibido**, porque travaria a tela. Use `Atomics.waitAsync`, que devolve uma Promise.

## As operações

| Operação | Faz |
| --- | --- |
| `load`, `store` | Lê e grava com garantia de ordem |
| `add`, `sub` | Soma e subtrai; devolve o valor **anterior** |
| `exchange` | Troca e devolve o antigo |
| `compareExchange(a, i, esperado, novo)` | Troca **só se** ainda valer o esperado |
| `wait`, `notify` | Dorme e acorda |

Com `compareExchange` se constrói uma **trava**: "se está livre (0), marque ocupado (1)".

> [!nao] Vou usar isso algum dia?
>
> Provavelmente só dentro de uma biblioteca: motores de jogo, editores de vídeo, WebAssembly com várias linhas. Para quase tudo, mensagens bastam, e não têm esse tipo de defeito.

> [!atencao] O defeito que aparece uma vez por semana
>
> Com memória compartilhada, um código errado pode passar mil vezes no teste e falhar na milésima primeira, conforme o acaso. Se puder resolver **sem** compartilhar, resolva.
