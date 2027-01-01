> [!definicao]
>
> **`AsyncLocalStorage`** é uma classe do Node.js que guarda um valor **ligado a uma tarefa**. Tudo o que aquela tarefa chamar, mesmo depois de vários `await`, enxerga o mesmo valor. Outra tarefa, rodando ao mesmo tempo, enxerga o dela.

> [!analogia] A pulseira do parque
>
> Na entrada do parque, cada família recebe uma **pulseira** com um número. Na lanchonete, no brinquedo ou nos achados e perdidos, o funcionário só olha o pulso. Ninguém precisa repetir "somos a família 12" a cada balcão. E as famílias se misturam pelo parque inteiro sem que os números se confundam.

```animacao
pulseira-do-parque-js
```

## O problema

Um servidor atende vários pedidos **ao mesmo tempo**. Nos registros, as linhas saem embaralhadas. Uma variável comum não ajuda:

```js errado.js
import { setTimeout as esperar } from 'node:timers/promises'

let pedidoAtual = null

async function atender(cliente, demora) {
  pedidoAtual = cliente
  console.log(`[${pedidoAtual}] chegou`)
  await esperar(demora)
  console.log(`[${pedidoAtual}] pronto (era ${cliente})`)
}

await Promise.all([atender('Léo', 30), atender('Ana', 10)])
```

```text saída
[Léo] chegou
[Ana] chegou
[Ana] pronto (era Ana)
[Ana] pronto (era Léo)
```

Enquanto o Léo esperava, a Ana chegou e **trocou** a variável. O pedido dele foi registrado no nome dela. Em um sistema real, isso é mostrar os dados de uma pessoa para outra.

## Com a pulseira

```js contexto.js
import { AsyncLocalStorage } from 'node:async_hooks'
import { setTimeout as esperar } from 'node:timers/promises'

const pulseira = new AsyncLocalStorage()

const registrar = (texto) => console.log(`[${pulseira.getStore().cliente}] ${texto}`)

async function cobrar() {
  await esperar(5)
  registrar('cobrado')
}

async function atender(demora) {
  registrar('chegou')
  await esperar(demora)
  await cobrar()
  registrar('pronto')
}

await Promise.all([
  pulseira.run({ cliente: 'Léo' }, () => atender(30)),
  pulseira.run({ cliente: 'Ana' }, () => atender(10)),
])
console.log('fora de tudo:', pulseira.getStore())
```

O resultado:

```text saída
[Léo] chegou
[Ana] chegou
[Ana] cobrado
[Ana] pronto
[Léo] cobrado
[Léo] pronto
fora de tudo: undefined
```

`run(valor, função)` põe a pulseira e chama a função. Tudo o que nascer dali para dentro lê o valor com `getStore()`. Repare que `atender` e `cobrar` **não recebem o cliente** como argumento.

## Em um servidor

```js servidor.js
import { AsyncLocalStorage } from 'node:async_hooks'
import http from 'node:http'

const contexto = new AsyncLocalStorage()
const registrar = (t) => console.log(`#${contexto.getStore()?.id ?? '-'} ${t}`)

async function buscarSabores() {
  registrar('consultou o banco')
  return ['uva', 'coco']
}

let n = 0
const servidor = http.createServer((req, res) => {
  contexto.run({ id: ++n }, async () => {
    registrar(`${req.method} ${req.url}`)
    res.end(JSON.stringify(await buscarSabores()))
  })
})

servidor.listen(0, async () => {
  const base = `http://localhost:${servidor.address().port}`
  for (const rota of ['/sabores', '/fila']) await (await fetch(base + rota)).text()
  registrar('fora de uma requisição')
  servidor.close()
})
```

O resultado:

```text saída
#1 GET /sabores
#1 consultou o banco
#2 GET /fila
#2 consultou o banco
#- fora de uma requisição
```

Cada linha do registro traz o número da requisição. Quando algo falhar, você filtra por `#2` e vê a história dela inteira. Frameworks como o Next.js usam isto por dentro para que `cookies()` e `headers()` saibam de qual requisição se trata.

| | Passar por argumento | Variável global | AsyncLocalStorage |
| --- | --- | --- | --- |
| Separa requisições simultâneas | Sim | **Não** | Sim |
| Precisa mexer em todas as funções | Sim | Não | Não |
| Dá para ver de onde vem o valor | Sim | Não | Não |

## O que guardar

```ramos
Este dado vai no contexto?
Número da requisição, usuário logado, idioma -> Sim
Algo que a função precisa para calcular o resultado -> Não, passe como argumento
Uma lista enorme -> Não
```

Regra prática: se a função **mudaria de resposta** conforme o valor, ele merece ser um argumento, à vista de todos.

> [!nao] E no navegador?
>
> Não existe. Há uma proposta para a linguagem, chamada **AsyncContext**, com a mesma ideia. Em janeiro de 2027 ela estava no estágio 2. Vários ambientes de servidor, como o Deno, o Bun e o Cloudflare Workers, já oferecem a versão do Node.js.

> [!atencao] getStore pode devolver undefined
>
> Fora de um `run`, não há pulseira. Código que roda ao iniciar o servidor, ou em um temporizador criado antes, recebe `undefined`. Use `getStore()?.id`, e decida o que escrever quando ele faltar.
