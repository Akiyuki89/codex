> [!definicao]
>
> Um bom teste **provoca o perigo**. Em vez de conferir que a compra funciona num dia calmo, ele põe 300 pessoas na mesma cadeira e derruba o banco no meio.

> [!analogia] O treino de incêndio
>
> Ninguém espera o fogo para descobrir se a saída abre. O prédio **toca o alarme num dia comum**, cronometra a descida e conserta o que travou. Os testes a seguir são o alarme da bilheteria.

```animacao
treino-de-incendio-node
```

## A regra, sem esperar cinco minutos

```ts testes/assento.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { reservar, segurar, vender, VALIDADE_DA_RESERVA, type Assento } from '../src/dominio/assento.ts'

const livre: Assento = { id: 'F1-1', situacao: 'livre' }

test('reserva vencida volta para a fila', () => {
  const daAna = reservar(livre, 'ana', 0)
  assert.throws(() => reservar(daAna, 'bia', 1), { motivo: 'ocupado' })

  const daBia = reservar(daAna, 'bia', VALIDADE_DA_RESERVA)
  assert.equal(daBia.situacao === 'reservado' && daBia.cliente, 'bia')
  assert.throws(() => vender(daBia, 'ana', VALIDADE_DA_RESERVA), { motivo: 'expirada' })
})

test('segurar nunca encurta o prazo', () => {
  const nova = reservar(livre, 'ana', 0)
  assert.deepEqual(segurar(nova, 'ana', 10), nova)
  const noFim = segurar(nova, 'ana', VALIDADE_DA_RESERVA - 1)
  assert.equal(noFim.situacao === 'reservado' && noFim.expiraEm, VALIDADE_DA_RESERVA - 1 + 60_000)
})
```

## O sistema inteiro, com o alarme tocando

```ts testes/bilheteria.test.ts
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { test, type TestContext } from 'node:test'
import type { Pagamentos } from '../src/aplicacao/portas.ts'
import { pagamentoPorHttp } from '../src/infra/pagamento-http.ts'
import { montar } from '../src/montar.ts'

const aprova: Pagamentos = { cobrar: async () => 'aprovado' }

async function abrir(t: TestContext, pagamentos = aprova) {
  const { servidor, fechar } = montar({ banco: ':memory:', segredo: 'teste', pagamentos })
  await once(servidor.listen(0, '127.0.0.1'), 'listening')
  t.after(fechar)
  const base = `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`
  const enviar = async (acao: string, cliente: string) => {
    const res = await fetch(`${base}/assentos/${acao}`, { method: 'POST', body: JSON.stringify({ cliente }) })
    return { status: res.status, corpo: await res.json() }
  }
  return { base, enviar }
}

test('300 pessoas no mesmo assento: uma consegue', async (t) => {
  const { enviar } = await abrir(t)
  const respostas = await Promise.all(Array.from({ length: 300 }, (_, i) => enviar('F1-1/reserva', `p${i}`)))
  const contagem = Object.groupBy(respostas, (r) => r.status)
  assert.equal(contagem[201]?.length, 1)
  assert.equal(contagem[409]?.length, 299)
})

test('o banco falha duas vezes e cobra uma vez só', async (t) => {
  const cobradas = new Set<string>()
  let pedidos = 0
  const banco = createServer((req, res) => {
    cobradas.add(String(req.headers['idempotency-key']))
    res.writeHead(++pedidos <= 2 ? 503 : 200).end() // cobrou, mas a resposta se perdeu
  }).listen(0, '127.0.0.1')
  await once(banco, 'listening')
  t.after(() => banco.close())

  const url = `http://127.0.0.1:${(banco.address() as AddressInfo).port}`
  const { enviar } = await abrir(t, pagamentoPorHttp(url))
  await enviar('F1-1/reserva', 'ana')
  const primeira = await enviar('F1-1/compra', 'ana')
  const repetida = await enviar('F1-1/compra', 'ana')

  assert.equal(primeira.status, 201)
  assert.equal(repetida.corpo.ingresso, primeira.corpo.ingresso)
  assert.deepEqual([pedidos, cobradas.size], [3, 1])
})

test('com o banco fora do ar, o disjuntor para de insistir', async () => {
  const pagamentos = pagamentoPorHttp('http://127.0.0.1:1', { falhasParaAbrir: 3 })
  const pedido = { chave: 'x', cliente: 'ana', centavos: 1 }
  await assert.rejects(pagamentos.cobrar(pedido), /não respondeu/)
  await assert.rejects(pagamentos.cobrar(pedido), /em pausa/)
})

test('cartão recusado libera o assento', async (t) => {
  const { enviar } = await abrir(t, { cobrar: async () => 'recusado' })
  await enviar('F1-1/reserva', 'ana')
  assert.equal((await enviar('F1-1/compra', 'ana')).status, 402)
  assert.equal((await enviar('F1-1/reserva', 'bia')).status, 201)
})

test('quem está com o mapa aberto vê a reserva na hora', async (t) => {
  const { base, enviar } = await abrir(t)
  const leitor = (await fetch(`${base}/ao-vivo`)).body!.pipeThrough(new TextDecoderStream()).getReader()
  await leitor.read() // o "retry" inicial
  await enviar('F2-7/reserva', 'ana')
  assert.equal((await leitor.read()).value, 'data: {"id":"F2-7","situacao":"reservado"}\n\n')
  await leitor.cancel()
})

test('mapa que não mudou responde 304', async (t) => {
  const { base } = await abrir(t)
  const etiqueta = (await fetch(`${base}/mapa`)).headers.get('etag')!
  assert.equal((await fetch(`${base}/mapa`, { headers: { 'if-none-match': etiqueta } })).status, 304)
})
```

```bash
npm test
```

```text
✔ reserva vencida volta para a fila
✔ segurar nunca encurta o prazo
✔ 300 pessoas no mesmo assento: uma consegue
✔ o banco falha duas vezes e cobra uma vez só
✔ com o banco fora do ar, o disjuntor para de insistir
✔ cartão recusado libera o assento
✔ quem está com o mapa aberto vê a reserva na hora
✔ mapa que não mudou responde 304
```

No teste do pagamento, o banco falso **anota a cobrança e finge que caiu**. Chegam três pedidos, e a chave é a mesma nos três. É o cenário que mais dói na vida real, reproduzido em meio segundo.

## O contêiner

```dockerfile Dockerfile
FROM node:24-alpine
ENV NODE_ENV=production BANCO=/dados/bilheteria.db
WORKDIR /app
COPY package.json ./
COPY src ./src
RUN mkdir /dados && chown node /dados
USER node
VOLUME /dados
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=2s CMD wget -qO- http://127.0.0.1:3000/saude || exit 1
CMD ["node", "src/main.ts"]
```

```bash
docker build -t bilheteria .
docker run -p 3000:3000 -v bilheteria:/dados \
  -e SEGREDO=troque-por-um-segredo-longo \
  -e PAGAMENTO_URL=https://pagamentos.exemplo/cobrancas \
  bilheteria
```

- **Sem `npm install`**: não há dependências, então a imagem é o Node.js mais a pasta `src`.
- **`USER node`**: se alguém invadir o programa, não ganha o computador.
- **Volume em `/dados`**: trocar a versão do contêiner não apaga as vendas.

No nosso teste, `docker stop` levou menos de um segundo, com código de saída 0:

```text
Bilheteria aberta na porta 3000
Fechando: ninguém novo entra, quem está dentro termina
```

## Antes de abrir as vendas

- [ ] `SEGREDO` longo, sorteado e guardado fora do repositório
- [ ] Cópia de segurança do volume testada, incluindo a **volta**
- [ ] HTTPS e limite de pedidos por pessoa num servidor na frente
- [ ] Alerta para `503` do pagamento e para o atraso do event loop
- [ ] Conciliação diária entre o extrato do banco e os assentos vendidos
- [ ] `npm run carga` rodado numa máquina igual à de produção

## Para ir além

1. Crie uma **fila de espera**: só mil pessoas entram no mapa por vez.
2. Troque o SQLite pelo [PostgreSQL](/tecnologias/postgresql) escrevendo outro adaptador. Se precisar mexer no domínio, algo vazou.
3. Rode duas cópias do servidor e descubra o que quebra no mapa ao vivo. Depois conserte com [Pub/Sub no Redis](/tecnologias/redis).

> [!atencao] Falta login
>
> O nome do cliente vem no corpo do pedido, e qualquer um pode se passar por outra pessoa. Deixamos assim para o projeto caber na leitura. Antes de vender de verdade, tire o cliente de uma sessão autenticada, como em [segurança e autenticação](/conceitos/seguranca-e-autenticacao-no-node).
