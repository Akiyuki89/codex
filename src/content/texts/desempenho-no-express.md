> [!definicao]
>
> O Node executa o seu JavaScript em **uma linha só**. Enquanto espera o banco, ele atende outras pessoas. Enquanto **calcula**, não atende ninguém. Desempenho no Express é, antes de tudo, **não prender essa linha**.

> [!analogia] O caixa e as moedas
>
> Uma padaria tem **um caixa** muito rápido. Enquanto o pão de um assa, ele cobra outros dez. Mas chega alguém pagando com **um pote de moedas**, e o caixa conta uma por uma. A fila inteira para, inclusive quem só queria um pãozinho. O problema não é o caixa: é **o que deram para ele fazer**.

```animacao
caixa-e-as-moedas-express
```

## Ver a fila parar

```js app.js
import { pbkdf2, pbkdf2Sync } from 'node:crypto'
import { promisify } from 'node:util'
import express from 'express'

const calcular = promisify(pbkdf2)
const TRABALHO = ['texto', 'sal', 3_000_000, 32, 'sha256']

const app = express()

app.get('/rapida', (req, res) => {
  res.json({ ok: true })
})

app.get('/trava', (req, res) => {
  pbkdf2Sync(...TRABALHO) // conta as moedas no caixa
  res.json({ ok: true })
})

app.get('/nao-trava', async (req, res) => {
  await calcular(...TRABALHO) // manda contar lá atrás
  res.json({ ok: true })
})

app.listen(3000)
```

```js medir.js
const base = 'http://localhost:3000'

for (const caminho of ['/trava', '/nao-trava']) {
  const lenta = fetch(base + caminho)
  await new Promise((ok) => setTimeout(ok, 50))

  const inicio = performance.now()
  await fetch(`${base}/rapida`)
  console.log(`/rapida durante ${caminho}: ${Math.round(performance.now() - inicio)} ms`)
  await lenta
}
```

```bash
node medir.js
```

```text Resposta
/rapida durante /trava: 267 ms
/rapida durante /nao-trava: 1 ms
```

A rota rápida é a mesma. Na primeira vez, ela **esperou** as moedas. Na segunda, o cálculo foi para outra linha, e ela passou na frente.

| Prende | Saída |
| --- | --- |
| Funções com `Sync` no nome, dentro de uma rota | A versão sem `Sync` |
| `JSON.parse` de um corpo enorme | [Limite](/conceitos/corpo-da-requisicao-no-express) no tamanho |
| Montar um PDF, tratar uma imagem | [Worker threads](/conceitos/worker-threads) ou uma [fila](/conceitos/tarefas-em-segundo-plano-no-express) |
| Laço sobre cem mil linhas | Deixe o banco somar e filtrar |

## Medir

O `autocannon` faz muitos pedidos e conta o resultado:

```bash
npx autocannon -c 50 -d 10 http://localhost:3000/livros
```

`-c` é o número de conexões, e `-d`, a duração em segundos. Compare o **antes e o depois** da mesma rota, na mesma máquina. O número sozinho não diz nada. Para saber **onde** o tempo vai, `node --cpu-prof app.js` grava um arquivo que o Chrome abre.

## A ordem que costuma render

**Onde procurar primeiro**

```fluxo
O banco: falta de índice, consulta dentro de um laço
O que se repete: guardar em cache
O tamanho: paginar e comprimir
O que prende a linha: tirar da rota
Por último, trocar de framework
```

O item mais comum é a consulta **dentro do laço**: buscar vinte livros e, para cada um, o autor. São 21 idas ao banco. Um `JOIN` faz em uma.

## NODE_ENV=production

Com ela, o Express guarda os [templates](/conceitos/templates-no-express) já compilados e não mostra a pilha de erros ao cliente. Muitas bibliotecas também ficam mais leves. Defina no ambiente, e não no código:

```bash
NODE_ENV=production node src/server.ts
```

## Mais de um processo

Um processo usa **um núcleo**. Em uma máquina com quatro, três ficam parados.

```js cluster.js
import cluster from 'node:cluster'
import { availableParallelism } from 'node:os'

if (cluster.isPrimary) {
  const quantos = Math.min(availableParallelism(), 4)
  for (let i = 0; i < quantos; i++) cluster.fork()

  cluster.on('exit', (worker, codigo) => {
    console.error(`processo ${worker.process.pid} caiu (${codigo})`)
    setTimeout(() => cluster.fork(), 1000)
  })
} else {
  await import('./app.js')
}
```

Todos dividem a mesma porta. Se você usa contêineres, deixe **um processo por contêiner** e peça mais contêineres: a plataforma já faz esse trabalho.

Com vários processos, nada pode morar na memória: [sessões](/conceitos/sessoes-no-express), [limites](/conceitos/limite-de-requisicoes-no-express) e [avisos ao vivo](/conceitos/sse-no-express) vão para o banco ou o Redis.

> [!nao] Trocar o Express porque outro é mais rápido
>
> Nos testes de “olá, mundo”, outros ganham. Em uma rota que consulta o banco por 20 ms, a diferença do framework é de **fração** de milissegundo.

> [!atencao] Um pool pequeno pode ser melhor
>
> Aumentar as [conexões do banco](/conceitos/postgresql-no-express) além do que ele aguenta deixa tudo mais lento. Quatro processos com vinte conexões são oitenta. Faça essa conta.
