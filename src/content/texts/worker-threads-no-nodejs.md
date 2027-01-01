> [!definicao]
>
> O Node.js atende tudo em **uma** linha de trabalho. O módulo **`node:worker_threads`** cria outras, para contas pesadas não segurarem os demais pedidos.

> [!analogia] A lanchonete com uma chapa
>
> Uma pessoa atende cem clientes, porque quase sempre está **esperando** algo ficar pronto. Mas se alguém pede para **moer carne por cinco minutos**, todos param. Contrata-se um ajudante para a moagem. Abrir **outra lanchonete igual** ao lado é diferente: serve para atender mais gente.

```animacao
lanchonete-e-moedor-js
```

## Um grupo de ajudantes

```js conta.js
import { parentPort } from 'node:worker_threads'

const contarPrimos = (ate) => {
  let n = 0
  for (let i = 2; i <= ate; i++) {
    let p = true
    for (let d = 2; d * d <= i; d++) if (i % d === 0) { p = false; break }
    if (p) n++
  }
  return n
}
parentPort.on('message', (ate) => parentPort.postMessage(contarPrimos(ate)))
```

```js grupo.js
import { once } from 'node:events'
import { Worker } from 'node:worker_threads'

const novo = () => new Worker(new URL('./conta.js', import.meta.url))

async function rodar(tarefas, quantos) {
  const grupo = Array.from({ length: quantos }, novo)
  await Promise.all(grupo.map((w) => once(w, 'online')))

  const respostas = []
  const t = performance.now()
  let proxima = 0
  await Promise.all(grupo.map(async (w) => {
    while (proxima < tarefas.length) {
      const i = proxima++
      w.postMessage(tarefas[i])
      ;[respostas[i]] = await once(w, 'message')
    }
  }))
  const ms = performance.now() - t
  for (const w of grupo) w.terminate()
  return { respostas, ms }
}

const tarefas = [600_000, 600_000, 600_000]
const um = await rodar(tarefas, 1)
const tres = await rodar(tarefas, 3)

console.log(tres.respostas)
console.log('com três foi mais rápido?', tres.ms < um.ms)
```

```text saída
[ 49098, 49098, 49098 ]
com três foi mais rápido? true
```

Os ajudantes ficam prontos e pegam a próxima tarefa quando terminam. Em projetos, o pacote **piscina** faz isso com mais cuidados.

## Três ferramentas parecidas

| | O que é | Use para |
| --- | --- | --- |
| `worker_threads` | Linhas no mesmo processo, que podem dividir memória | Contas em JavaScript |
| `cluster`, ou várias cópias do processo | Programas iguais dividindo a porta | Atender mais pedidos |
| `child_process` | Outro programa qualquer | Chamar `ffmpeg`, `git` |

Em containers, costuma-se deixar o **Kubernetes** ou o balanceador cuidar das cópias, com um processo por container.

## Quantos workers

```js nucleos.js
import { availableParallelism } from 'node:os'
console.log('pelo menos um núcleo?', availableParallelism() >= 1)
```

O resultado:

```text saída
pelo menos um núcleo? true
```

Comece com `availableParallelism() - 1`, deixando um para atender. Mais ajudantes que núcleos só fazem fila por dentro. E em um container com limite de CPU, confira o número: pode não refletir o limite.

> [!atencao] Não é para pedidos à rede
>
> Consultar o banco ou chamar uma API já não trava o Node.js. Um worker para isso só gasta memória: cada um traz uma cópia do motor, com alguns megabytes.
