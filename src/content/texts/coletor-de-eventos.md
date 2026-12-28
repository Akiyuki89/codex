> [!definicao]
>
> O **coletor** é o **endereço do seu sistema que recebe eventos**. Ele confere cada um, grava e devolve a resposta. A entrega às plataformas fica para [depois](/conceitos/outbox-de-conversoes).

> [!analogia] A portaria do prédio
>
> O porteiro recebe a encomenda, confere o apartamento, **anota no livro** e libera o entregador. Ele não sobe para entregar na hora: se subisse, a fila dobrava a esquina. Se o mesmo pacote aparece duas vezes, o livro mostra. E ninguém entrega cofre dizendo só “é para o 42”.

```animacao
portaria-do-predio-trafego
```

## O caminho do evento

**Dentro do coletor**

```fluxo
Chega um pedido com o evento.
Quem mandou pode mandar isso?
Os campos estão certos?
Grava, e o banco recusa repetidos.
Responde 202: recebido, a entrega vem depois.
```

## O código

```ts coletor.ts
import { createServer } from 'node:http'
import { timingSafeEqual } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'

const segredo = process.env.COLETOR_TOKEN ?? 'segredo-de-teste'
const banco = new DatabaseSync(':memory:')
banco.exec(`CREATE TABLE eventos (
  event_id TEXT PRIMARY KEY, nome TEXT, ocorrido_em TEXT, centavos INTEGER, corpo TEXT
)`)

function autorizado(cabecalho = '') {
  const a = Buffer.from(cabecalho), b = Buffer.from(`Bearer ${segredo}`)
  return a.length === b.length && timingSafeEqual(a, b)
}

function conferir(e: any): string | null {
  if (typeof e?.eventId !== 'string') return 'falta eventId'
  if (!['lead', 'purchase', 'refund'].includes(e.eventName)) return 'eventName desconhecido'
  if (Number.isNaN(Date.parse(e.occurredAt))) return 'occurredAt inválido'
  if (!Number.isInteger(e.valueMinorUnits)) return 'valor deve ser em centavos'
  return null
}

export const servidor = createServer(async (req, res) => {
  const responder = (status: number, corpo: object) => res.writeHead(status).end(JSON.stringify(corpo))
  if (!autorizado(req.headers.authorization)) return responder(401, { erro: 'não autorizado' })

  let texto = ''
  for await (const parte of req) {
    texto += parte
    if (texto.length > 16_384) return responder(413, { erro: 'evento grande demais' })
  }
  let evento: any
  try { evento = JSON.parse(texto) } catch { return responder(400, { erro: 'JSON inválido' }) }

  const erro = conferir(evento)
  if (erro) return responder(422, { erro })

  const { changes } = banco.prepare(
    'INSERT INTO eventos VALUES (?, ?, ?, ?, ?) ON CONFLICT (event_id) DO NOTHING',
  ).run(evento.eventId, evento.eventName, evento.occurredAt, evento.valueMinorUnits, texto)
  responder(202, { repetido: changes === 0 })
})
```

## Testar os casos ruins

```ts testar.ts
import type { AddressInfo } from 'node:net'
import { servidor } from './coletor.ts'

const compra = { eventId: 'purchase:P-1001', eventName: 'purchase', occurredAt: '2026-12-27T15:04:05Z', valueMinorUnits: 20_000 }
const casos: [string, object, string?][] = [
  ['compra nova', compra],
  ['mesma compra', compra],
  ['valor quebrado', { ...compra, valueMinorUnits: 199.9 }],
  ['sem senha', compra, 'nenhuma'],
]

servidor.listen(0, '127.0.0.1', async () => {
  const { port } = servidor.address() as AddressInfo
  for (const [nome, corpo, senha] of casos) {
    const r = await fetch(`http://127.0.0.1:${port}/eventos`, {
      method: 'POST',
      headers: { authorization: senha ?? 'Bearer segredo-de-teste' },
      body: JSON.stringify(corpo),
    })
    console.log(nome.padEnd(15), r.status, await r.text())
  }
  servidor.close()
})
```

```bash
node testar.ts
```

```text
compra nova     202 {"repetido":false}
mesma compra    202 {"repetido":true}
valor quebrado  422 {"erro":"valor deve ser em centavos"}
sem senha       401 {"erro":"não autorizado"}
```

A repetição responde **202**, e não erro. Quem enviou só quer saber se pode parar de tentar.

## Dois tipos de porta

O navegador não guarda segredo: tudo o que está na página é público. Por isso, separe:

| Porta | Quem chama | O que aceita |
| --- | --- | --- |
| Pública | A página | Visita, carrinho. Com limite de pedidos por pessoa |
| Privada | O seu servidor | Compra e reembolso, com senha |

Se a porta pública aceitasse compras, qualquer curioso criaria vendas de mentira e estragaria o aprendizado das campanhas.

## Quando usar

> [!sim] Mais de um destino
>
> Meta, Google, análise e armazém de dados recebem do mesmo lugar, com o mesmo formato.

> [!nao] Uma loja pronta com um canal
>
> As plataformas de loja já têm integrações oficiais. Use-as antes de construir.

## O erro mais comum

Chamar a Meta **dentro** do coletor e esperar a resposta. Quando ela fica lenta, o seu pagamento fica lento também. Grave, responda e entregue depois.

> [!atencao] Guarde o corpo original
>
> A coluna `corpo` mantém o evento como chegou. Quando descobrirem um erro na conversão de campos, dá para **reprocessar** sem pedir nada a ninguém. Defina também quando esse registro será apagado.
