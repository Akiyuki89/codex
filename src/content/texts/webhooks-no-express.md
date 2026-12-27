> [!definicao]
>
> Um **webhook** é um pedido que **outro sistema** faz ao seu para avisar de algo: “o pagamento caiu”. Para provar quem é, ele manda junto uma **assinatura**, um código calculado com o corpo e um segredo que só vocês dois conhecem.

> [!analogia] O lacre de cera
>
> Um mensageiro traz uma carta “do rei”. Qualquer um pode escrever isso. O que vale é o **lacre**, feito com um anel que só o rei tem. E você confere **antes de abrir**: papel dobrado de outro jeito já quebra o lacre. Por isso a conferência usa a carta **como chegou**.

```animacao
lacre-de-cera-express
```

## Por que os bytes exatos

A assinatura é feita sobre o texto **como foi enviado**. O `express.json()` já o transformou em objeto. Refazer o texto com `JSON.stringify` pode mudar um espaço, e a conta não bate mais. O `express.raw()` entrega o corpo **cru**, num `Buffer`.

```ts assinatura.ts
import { createHmac, timingSafeEqual } from 'node:crypto'

export function assinar(corpo: Buffer, segredo: string): string {
  return createHmac('sha256', segredo).update(corpo).digest('hex')
}

export function assinaturaConfere(corpo: Buffer, recebida: string, segredo: string) {
  const esperada = Buffer.from(assinar(corpo, segredo))
  const veio = Buffer.from(recebida)
  return esperada.length === veio.length && timingSafeEqual(esperada, veio)
}
```

- **`createHmac`** mistura o corpo e o segredo e devolve um código. Sem o segredo, ninguém chega ao mesmo código.
- **`timingSafeEqual`** compara sem dar pistas. Um `===` para na primeira letra diferente, e medir esse tempo ajuda quem tenta adivinhar.

## A rota

```ts app.ts
import express from 'express'
import { assinaturaConfere } from './assinatura.ts'

const segredo = process.env.WEBHOOK_SEGREDO
if (!segredo) throw new Error('Defina WEBHOOK_SEGREDO')

const app = express()
const jaRecebidos = new Set<string>() // em produção, uma tabela no banco

app.post('/webhooks/pagamentos', express.raw({ type: 'application/json' }), (req, res) => {
  const recebida = req.get('X-Assinatura') ?? ''

  if (!Buffer.isBuffer(req.body) || !assinaturaConfere(req.body, recebida, segredo)) {
    res.status(401).json({ erro: 'Assinatura inválida' })
    return
  }

  const evento = JSON.parse(req.body.toString('utf8'))
  if (!jaRecebidos.has(evento.id)) {
    jaRecebidos.add(evento.id)
    console.log('novo evento:', evento.tipo)
  }
  res.sendStatus(204)
})

app.use(express.json()) // as outras rotas continuam lendo JSON

app.listen(3000)
```

Para testar, calcule a assinatura no terminal, como o outro sistema faria:

```bash
CORPO='{"id":"ev_1","tipo":"multa.paga"}'
ASSINATURA=$(printf '%s' "$CORPO" | openssl dgst -sha256 -hmac 'segredo-de-teste' -r | cut -d' ' -f1)

curl -i http://localhost:3000/webhooks/pagamentos \
  -H 'Content-Type: application/json' -H "X-Assinatura: $ASSINATURA" -d "$CORPO"
```

```http Resposta resumida
HTTP/1.1 204 No Content
```

Mude uma letra do corpo e a assinatura já não serve:

```bash
curl http://localhost:3000/webhooks/pagamentos \
  -H 'Content-Type: application/json' -H "X-Assinatura: $ASSINATURA" \
  -d '{"id":"ev_1","tipo":"multa.PAGA"}'
```

```json Resposta
{"erro":"Assinatura inválida"}
```

Cada serviço tem o seu cabeçalho e a sua receita. O Stripe e o GitHub, por exemplo, têm biblioteca que faz essa conferência. Quando houver, **use a deles**.

## Três regras

- **Responda logo.** Quem avisa espera poucos segundos. Guarde o evento, responda `2xx` e faça o trabalho numa [tarefa em segundo plano](/conceitos/tarefas-em-segundo-plano-no-express).
- **Espere repetição.** Se a sua resposta se perde, o aviso vem **de novo**. Guarde o `id` do evento e ignore o que já viu. O nome disso é [idempotência](/conceitos/idempotencia).
- **Não conte com a ordem.** “Pago” pode chegar antes de “criado”.

> [!nao] Conferir só o endereço de origem
>
> “Só o serviço conhece essa URL” não protege: endereço vaza em log, em print e em histórico.

> [!atencao] Assinatura velha
>
> Quem gravou um aviso verdadeiro pode reenviá-lo amanhã. Muitos serviços põem a **hora** dentro do que é assinado. Recuse o que tiver mais de alguns minutos.
