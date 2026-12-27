> [!definicao]
>
> Uma operação é **idempotente** quando fazer duas vezes dá no **mesmo** que fazer uma. Apagar o livro 7 é assim. **Cobrar** não é. A **chave de idempotência** é um código que o cliente manda junto e que transforma a cobrança em algo seguro de repetir.

> [!analogia] A pizza e a ligação que caiu
>
> Você pediu a pizza, e a ligação **caiu** antes do “ok”. Pediu ou não pediu? Se ligar e pedir de novo, podem chegar **duas**. Mas se o atendente anotou “**pedido 48**”, você liga e diz o número. Ele olha: “já está no forno”. Uma pizza só.

```animacao
pizza-e-a-ligacao-express
```

## O caminho

**Com a chave**

```fluxo
O cliente sorteia uma chave antes de enviar
O servidor procura a chave
Não achou: faz o trabalho e guarda a resposta
Achou: devolve a resposta guardada, sem refazer
```

A chave representa **uma intenção**, e não um envio. A pessoa tocou em “pagar”: nasce uma chave, e toda repetição usa **a mesma**. O nome costuma ser `Idempotency-Key`.

## No servidor

O exemplo recebe doações para a biblioteca:

```ts doacoes.ts
import { createHash, randomUUID } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'

const banco = new DatabaseSync(':memory:')
banco.exec(`
  CREATE TABLE doacoes (id TEXT PRIMARY KEY, leitor INTEGER, centavos INTEGER) STRICT;
  CREATE TABLE chaves (
    leitor INTEGER, chave TEXT, conteudo TEXT NOT NULL, resposta TEXT NOT NULL,
    criada_em INTEGER NOT NULL DEFAULT (unixepoch()),
    PRIMARY KEY (leitor, chave)
  ) STRICT;
`)

const buscar = banco.prepare(
  'SELECT conteudo, resposta FROM chaves WHERE leitor = ? AND chave = ?',
)
const guardar = banco.prepare(
  'INSERT INTO chaves (leitor, chave, conteudo, resposta) VALUES (?, ?, ?, ?)',
)
const inserir = banco.prepare('INSERT INTO doacoes VALUES (?, ?, ?)')

export class ChaveReaproveitada extends Error {}

export function doar(leitor: number, chave: string, centavos: number) {
  const conteudo = createHash('sha256').update(JSON.stringify({ centavos })).digest('hex')

  banco.exec('BEGIN IMMEDIATE')
  try {
    const antiga = buscar.get(leitor, chave)
    if (antiga && antiga.conteudo !== conteudo) throw new ChaveReaproveitada()

    const corpo = antiga ? String(antiga.resposta) : JSON.stringify({ id: randomUUID(), centavos })
    if (!antiga) {
      inserir.run(JSON.parse(corpo).id, leitor, centavos)
      guardar.run(leitor, chave, conteudo, corpo)
    }
    banco.exec('COMMIT')
    return { corpo, repetida: Boolean(antiga) }
  } catch (erro) {
    banco.exec('ROLLBACK')
    throw erro
  }
}
```

A doação e a chave entram na **mesma [transação](/conceitos/transacoes-no-express)**. Se o programa cair no meio, os dois somem juntos, e a repetição refaz tudo.

```ts app.ts
import express from 'express'
import { z } from 'zod'
import { ChaveReaproveitada, doar } from './doacoes.ts'

const Doacao = z.object({ centavos: z.int().positive().max(1_000_000) })

const app = express()
app.use(express.json())

app.post('/doacoes', (req, res) => {
  const chave = req.get('Idempotency-Key')
  if (!chave || chave.length > 100) {
    res.status(400).json({ erro: 'Envie o cabeçalho Idempotency-Key' })
    return
  }
  const { centavos } = Doacao.parse(req.body)
  const leitor = 7 // viria da sessão
  try {
    const { corpo, repetida } = doar(leitor, chave, centavos)
    res.status(201).set('Repetida', String(repetida)).type('json').send(corpo)
  } catch (erro) {
    if (!(erro instanceof ChaveReaproveitada)) throw erro
    res.status(422).json({ erro: 'Esta chave já foi usada com outros dados' })
  }
})

app.listen(3000)
```

O mesmo pedido, duas vezes, e depois a mesma chave com outro valor:

```bash
for valor in 500 500 900; do
  curl -i http://localhost:3000/doacoes \
    -H 'Idempotency-Key: 7c1e-a93b' -H 'Content-Type: application/json' \
    -d "{\"centavos\":$valor}"
done
```

```http Resposta
HTTP/1.1 201 Created
Repetida: false
{"id":"97c9fb6f-81e4-4c27-b2c3-3df7820cf417","centavos":500}
HTTP/1.1 201 Created
Repetida: true
{"id":"97c9fb6f-81e4-4c27-b2c3-3df7820cf417","centavos":500}
HTTP/1.1 422 Unprocessable Entity
{"erro":"Esta chave já foi usada com outros dados"}
```

O **mesmo `id`** nas duas primeiras: houve uma doação só. O cabeçalho `Repetida` é um nome nosso, para você ver o que aconteceu.

## Os detalhes que pegam

- **A chave é por pessoa.** Senão, a chave de um leitor devolveria a resposta de outro.
- **Compare o conteúdo.** Mesma chave com outros dados é defeito do cliente. Responda `422`.
- **Apague as antigas**, depois de um dia ou mais. O prazo precisa ser maior do que o tempo em que o cliente ainda tenta.
- **No PostgreSQL**, dois pedidos iguais podem chegar **juntos**. Grave a chave **primeiro**, com `ON CONFLICT DO NOTHING`. O segundo espera o primeiro terminar e vê que a chave já existe.

## Quando há um serviço de fora

A transação só cobre o **seu** banco. Se a cobrança acontece em outra empresa, envie a ela uma chave também. As APIs de pagamento aceitam uma, justamente por isso.

> [!nao] Desligar o botão e achar que resolveu
>
> Ajuda no clique duplo. Não ajuda quando a rede cai e o aplicativo tenta de novo sozinho. A garantia mora no servidor.

> [!atencao] Antes da chave, tente a regra do banco
>
> Se o leitor só pode ter **uma** reserva por livro, um `UNIQUE (leitor_id, livro_id)` já impede a duplicata, sem tabela extra.
