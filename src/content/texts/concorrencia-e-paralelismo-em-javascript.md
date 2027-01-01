> [!definicao]
>
> **Concorrência** é ter várias tarefas **em andamento**, alternando entre elas. **Paralelismo** é executar várias **no mesmo instante**, com mais de um trabalhador.

> [!analogia] Um cozinheiro ou três
>
> Um cozinheiro põe a água para ferver, e enquanto isso corta a cebola e vigia o forno. Três pratos **andam juntos**, com **duas mãos**: concorrência. Com três cozinheiros, três cebolas são cortadas **ao mesmo tempo**: paralelismo. Se o trabalho é esperar a água, um cozinheiro dá conta. Se é cortar mil cebolas, não.

```animacao
um-cozinheiro-ou-tres-js
```

## Concorrência: esperas que se sobrepõem

```js esperas.js
const esperar = (ms) => new Promise((r) => setTimeout(r, ms))

const t = performance.now()
await Promise.all([esperar(200), esperar(200), esperar(200)])
const total = performance.now() - t

console.log('três esperas de 200 ms levaram menos de 400?', total < 400)
```

```text saída
três esperas de 200 ms levaram menos de 400? true
```

Uma linha de trabalho, três esperas ao mesmo tempo. Quem esperava era o **relógio**, e não o seu código.

## Contas não se sobrepõem

```js contas.js
const cortar = async () => {
  const t = Date.now()
  while (Date.now() - t < 100) {}
}

const t = performance.now()
await Promise.all([cortar(), cortar(), cortar()])
console.log('três contas de 100 ms levaram 300 ou mais?', performance.now() - t >= 299)
```

O resultado:

```text saída
três contas de 100 ms levaram 300 ou mais? true
```

O `Promise.all` não criou mais mãos. Cada conta esperou a anterior, mesmo dentro de `async`.

## Mãos de verdade: workers

```js workers.js
import { Worker } from 'node:worker_threads'

const codigo = `
  const t = Date.now()
  while (Date.now() - t < 300) {}
`
const rodar = () =>
  new Promise((ok) => new Worker(codigo, { eval: true }).on('exit', ok))

const t = performance.now()
await Promise.all([rodar(), rodar(), rodar()])
console.log('três de 300 ms em menos de 800?', performance.now() - t < 800)
```

O resultado:

```text saída
três de 300 ms em menos de 800? true
```

Cada worker tem a sua própria linha de trabalho.

| Trabalho | Gasta tempo | Solução |
| --- | --- | --- |
| Dez pedidos à rede | Esperando | Concorrência: `Promise.all` |
| Ler cem arquivos | Esperando | Concorrência, com um limite |
| Redimensionar fotos | Calculando | Paralelismo: workers |
| Ordenar um milhão de itens | Calculando | Worker |

> [!atencao] Mais mãos, mais coordenação
>
> Abrir um worker custa tempo e memória, e os dados precisam ser copiados até ele. Para uma conta de 5 milésimos, a viagem custa mais do que o trabalho.
