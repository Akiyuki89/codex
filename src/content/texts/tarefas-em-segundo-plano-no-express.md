> [!definicao]
>
> Uma **tarefa em segundo plano** é um trabalho que começa por causa de um pedido, mas **não segura a resposta**: enviar um e-mail, montar um relatório. O pedido só **anota** a tarefa em uma fila. Outro programa, o **worker**, faz.

> [!analogia] O recibo da lavanderia
>
> Você deixa a roupa e recebe um **recibo**. Ninguém espera no balcão até secar. Lá atrás, alguém lava uma trouxa de cada vez. Você volta, mostra o número e pergunta: “ficou pronta?”. E a roupa está **etiquetada no cesto**, não na lembrança do atendente.

```animacao
recibo-da-lavanderia-express
```

## O atalho que perde tarefas

```ts Parece funcionar
app.post('/relatorios', (req, res) => {
  montarRelatorio() // sem await
  res.sendStatus(202)
})
```

- Se o programa **reinicia** no meio, a tarefa some, e ninguém fica sabendo.
- Se ela **falha**, o erro não chega ao [tratador do Express](/conceitos/erros-assincronos-no-express). Uma promessa rejeitada que ninguém trata **derruba o processo**.
- Se chegam **mil** pedidos, as mil rodam juntas.

## Uma fila no banco

Para começar, a tabela que você já tem basta:

```ts fila.ts
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync('fila.db', { timeout: 5000 })
banco.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY,
    leitor_id INTEGER NOT NULL,
    estado TEXT NOT NULL DEFAULT 'esperando',
    tentativas INTEGER NOT NULL DEFAULT 0,
    resultado TEXT
  ) STRICT
`)

export interface Tarefa { id: number; leitor_id: number; tentativas: number }

const nova = banco.prepare('INSERT INTO tarefas (leitor_id) VALUES (?)')
const ver = banco.prepare('SELECT id, estado, resultado FROM tarefas WHERE id = ?')
const pegar = banco.prepare(`
  UPDATE tarefas SET estado = 'fazendo', tentativas = tentativas + 1
  WHERE id = (SELECT id FROM tarefas WHERE estado = 'esperando' ORDER BY id LIMIT 1)
  RETURNING id, leitor_id, tentativas
`)
const mudar = banco.prepare('UPDATE tarefas SET estado = ?, resultado = ? WHERE id = ?')

export const enfileirar = (leitorId: number) => Number(nova.run(leitorId).lastInsertRowid)
export const consultar = (id: number) => ver.get(id)
export const pegarProxima = () => pegar.get() as Tarefa | undefined
export const concluir = (id: number, resultado: string) => mudar.run('pronta', resultado, id)
export const falhou = ({ id, tentativas }: Tarefa) =>
  mudar.run(tentativas < 3 ? 'esperando' : 'falhou', null, id)
```

O `pegar` escolhe e marca em **uma instrução só**. Dois workers nunca levam a mesma tarefa.

```ts app.ts
import express from 'express'
import { consultar, enfileirar } from './fila.ts'

const app = express()

app.post('/relatorios', (req, res) => {
  const id = enfileirar(7) // o leitor viria da sessão
  res.status(202).location(`/relatorios/${id}`).json({ id, estado: 'esperando' })
})

app.get('/relatorios/:id', (req, res) => {
  const tarefa = consultar(Number(req.params.id))
  if (!tarefa) {
    res.sendStatus(404)
    return
  }
  res.json(tarefa)
})

app.listen(3000)
```

```ts worker.ts
import { setTimeout as esperar } from 'node:timers/promises'
import { concluir, falhou, pegarProxima } from './fila.ts'

let ligado = true
process.once('SIGTERM', () => { ligado = false }) // termina a atual e sai

while (ligado) {
  const tarefa = pegarProxima()
  if (!tarefa) {
    await esperar(500)
    continue
  }
  try {
    await esperar(1000) // aqui entra o trabalho de verdade
    concluir(tarefa.id, `Relatório do leitor ${tarefa.leitor_id}`)
  } catch (erro) {
    console.error(erro)
    falhou(tarefa)
  }
}
```

São **dois programas**, em dois terminais: `node app.ts` e `node worker.ts`.

```bash
curl http://localhost:3000/relatorios -X POST
sleep 3
curl http://localhost:3000/relatorios/1
```

```json Resposta
{"id":1,"estado":"esperando"}
{"id":1,"estado":"pronta","resultado":"Relatório do leitor 7"}
```

## Os cuidados

- **Uma tarefa pode rodar duas vezes.** O worker pode cair depois de enviar o e-mail e antes de marcar “pronta”. Torne o trabalho [idempotente](/conceitos/consumidor-idempotente).
- **Tarefas presas.** Se o worker cai no meio, a linha fica em “fazendo”. Guarde a hora em que começou e devolva para a fila as que passaram do tempo.
- **Desligar com calma.** O worker também precisa de um [encerramento limpo](/conceitos/encerramento-limpo-no-express).
- **O dono.** Confira se o relatório é de quem pergunta, como em toda [autorização](/conceitos/autorizacao-no-express).

## Ferramentas prontas

| Ferramenta | Precisa de | Quando |
| --- | --- | --- |
| Tabela própria | O seu banco | Poucas tarefas, regras simples |
| **pg-boss** | PostgreSQL | Você já usa PostgreSQL e quer agendamento e novas tentativas |
| **BullMQ** | [Redis](/conceitos/redis-com-nodejs) | Muitas tarefas, prioridade, painel |

No PostgreSQL, a consulta de pegar leva `FOR UPDATE SKIP LOCKED`, para um worker não esperar pelo outro.

> [!nao] Um setInterval dentro do servidor
>
> Com quatro processos, a tarefa da meia-noite roda **quatro vezes**. Deixe o agendamento em um lugar só.

> [!atencao] Anotar junto com o dado
>
> Com a fila no **mesmo banco**, a tarefa entra na [transação](/conceitos/transacoes-no-express) do cadastro. Ou ficam os dois, ou nenhum. Em uma fila separada, essa garantia não existe.
