> [!definicao]
>
> Cada vez que você publica, o processo antigo recebe um **SIGTERM**: “pode encerrar”. O **encerramento limpo** termina os pedidos que já entraram antes de sair. O **health check** é um endereço que responde se o servidor está **vivo** e **pronto**.

> [!analogia] A hora de fechar a loja
>
> Às seis, o lojista vira a placa para “**fechado**”. Ninguém mais entra. Mas quem **já está dentro** termina a compra. Só depois ele fecha o caixa e **apaga a luz**. Quem apaga a luz primeiro deixa gente no escuro com o carrinho na mão.

```animacao
hora-de-fechar-express
```

## O código

```ts server.ts
import express from 'express'
import { setTimeout as esperar } from 'node:timers/promises'

const banco = {
  consultar: async () => 1, // o seu pool.query('SELECT 1')
  fechar: async () => console.log('banco fechado'), // o seu pool.end()
}

let encerrando = false
const app = express()

app.get('/vivo', (req, res) => {
  res.sendStatus(200)
})

app.get('/pronto', async (req, res) => {
  if (encerrando) {
    res.sendStatus(503)
    return
  }
  await banco.consultar()
  res.sendStatus(200)
})

app.get('/demorada', async (req, res) => {
  await esperar(1500)
  res.send('terminei')
})

const servidor = app.listen(3000)

async function encerrar(sinal: string) {
  if (encerrando) return
  encerrando = true
  console.log(`${sinal}: parando de receber`)

  // se algo travar, sai assim mesmo
  setTimeout(() => process.exit(1), 10_000).unref()

  // dá tempo de o balanceador ver o 503 e parar de mandar gente
  await esperar(Number(process.env.ESPERA_MS ?? 5000))

  await new Promise((pronto) => servidor.close(pronto))
  await banco.fechar()
  console.log('até logo')
  process.exit(0)
}

process.on('SIGTERM', encerrar)
process.on('SIGINT', encerrar)
```

Peça a rota demorada e, com ela no meio, mande o sinal:

```text O cliente, e depois o servidor
terminei
SIGTERM: parando de receber
banco fechado
até logo
```

A resposta **chegou**, e só então o banco fechou.

- **O `server.close`** para de aceitar conexões novas, fecha as paradas e espera as que têm pedido em andamento.
- **O prazo de dez segundos** é a rede de proteção. As plataformas também esperam um tempo, em geral de dez a trinta segundos, e depois matam sem perguntar.
- **[SSE](/conceitos/sse-no-express) e [WebSocket](/conceitos/websocket-no-express)** nunca terminam sozinhos. Feche-os você.

## Vivo não é o mesmo que pronto

| | `/vivo` (*liveness*) | `/pronto` (*readiness*) |
| --- | --- | --- |
| Pergunta | O processo travou? | Posso mandar gente? |
| Se falhar | **Reinicia** | Só tira da fila |
| Consulta o banco? | **Não** | Sim, com [prazo curto](/conceitos/tempo-limite-no-express) |

Se o `/vivo` consultar o banco, uma queda do banco faz a plataforma **reiniciar todos** os seus processos. Eles voltam, o banco segue fora, e reiniciam de novo. Um problema virou dois.

Coloque essas rotas **antes** do login, do limite de requisições e do log.

## Quando o erro não é de um pedido

Um erro fora das rotas, sem ninguém para tratar, derruba o Node. Isso está **certo**: o programa pode estar em um estado estranho. Registre e deixe cair. Quem levanta outro é o [ambiente](/conceitos/deploy-do-express).

```ts No fim do server.ts
process.on('uncaughtExceptionMonitor', (erro) => {
  console.error('erro sem tratamento, encerrando', erro)
})
```

Este evento só **observa**. Diferente do `uncaughtException`, ele não impede a saída.

> [!nao] Rodar com npm start no contêiner
>
> O `npm` fica no meio do caminho e pode não repassar o sinal como você espera. Use `CMD ["node", "src/server.ts"]`, para o Node recebê-lo direto.

> [!atencao] Teste no seu computador
>
> Abra a rota demorada, aperte Ctrl+C no servidor e veja se a resposta chega. São dez segundos de teste, que evitam erros 502 em cada publicação.
