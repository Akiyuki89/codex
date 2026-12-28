> [!definicao]
>
> Um **teste de integração** liga as peças de verdade e olha o resultado de fora. Numa rede de serviços, ele responde ao que nenhum teste de função responde: "e se este aqui não estiver ligado?".

> [!analogia] O simulado de incêndio
>
> Ler o cartaz com a rota de fuga leva um minuto. Fazer o **simulado** mostra que a porta do terceiro andar abre para dentro. O melhor momento de descobrir é numa terça-feira, sem fogo.

```animacao
simulado-de-incendio-rabbitmq
```

## Uma rede para cada teste

```ts testes/base.ts
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import amqp from 'amqplib'
import { ligarCaixa, ligarCentral, ligarLoja } from '../src/montar.ts'
import { criarBanco } from './vizinhos.ts'

export const url = process.env.RABBIT_URL ?? 'amqp://127.0.0.1:5672'
const prazos = { curto: 1_000, longo: 6_000 }
const FILAS = ['central', 'caixa', 'mortas', 'prazo.curto', 'prazo.longo', 'loja.centro.balcao', 'loja.centro.forno', 'loja.praia.balcao', 'loja.praia.forno']

export async function comCanal<T>(fazer: (canal: amqp.ConfirmChannel) => Promise<T>) {
  const conexao = await amqp.connect(url)
  const canal = await conexao.createConfirmChannel()
  try {
    return await fazer(canal)
  } finally {
    await conexao.close()
  }
}
/** Os testes usam prazos curtos, e uma fila não aceita mudar de prazo: cada arquivo começa do zero. */
export const apagarFilas = () => comCanal(async (canal) => { for (const fila of FILAS) await canal.deleteQueue(fila) })

export async function ate(condicao: () => unknown, ms = 20_000) {
  const limite = Date.now() + ms
  while (!(await condicao())) {
    if (Date.now() > limite) throw new Error('Não aconteceu a tempo')
    await esperar(30)
  }
}

/** A rede inteira num programa só: central, caixa e duas lojas. Cada peça pode cair sozinha. */
export async function criarRede(aoFim: (limpar: () => Promise<void>) => unknown = after) {
  await apagarFilas()
  const pasta = mkdtempSync(join(tmpdir(), 'pizza-'))
  const { servidor, estado: banco } = criarBanco()
  await once(servidor.listen(0, '127.0.0.1'), 'listening')
  const comum = (nome: string) => ({ url, arquivo: join(pasta, `${nome}.db`), prazos })
  async function limpar() {
    servidor.close()
    servidor.closeAllConnections()
    await apagarFilas()
    rmSync(pasta, { recursive: true })
  }
  aoFim(limpar)

  const { central, desligar } = await ligarCentral(comum('central'), { centro: ['centro', 'praia'] })
  const loja = (nome: string, ajustes = {}) => ligarLoja(comum(nome), nome, { vagas: 5, fornos: 2, assarMs: 50, ...ajustes })
  const caixa = () => ligarCaixa(comum('caixa'), `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`)
  return {
    central, banco, loja, caixa,
    pedir: (id: string, centavos = 5_000) => central.receber(id, { cliente: 'ana', bairro: 'centro', centavos }),
    chegou: (id: string, situacao: string) => ate(() => central.ver(id)?.situacao === situacao),
    async desligar(...pecas: { desligar(): Promise<unknown> }[]) {
      for (const peca of pecas) await peca.desligar()
      await desligar()
    },
  }
}
```

A diferença para a produção são os prazos: 1 e 6 segundos, no lugar de 10 segundos e 5 minutos. As filas são apagadas antes e depois. Uma fila não aceita ser declarada com outro prazo, e o RabbitMQ devolveria erro.

Por isso, rode os testes num RabbitMQ **só para eles**. Os nomes das filas são os mesmos da rede de verdade.

## O banco de mentira

```ts testes/vizinhos.ts
import { createServer } from 'node:http'
import { json } from 'node:stream/consumers'

/** Faz de conta que é o banco. Centavos 666 são recusados; `falhas` faz as próximas cobranças darem erro. */
export function criarBanco() {
  const estado = { cobradas: new Map<string, number>(), estornadas: new Set<string>(), repetidas: 0, falhas: 0 }
  const servidor = createServer(async (req, res) => {
    const chave = String(req.headers['idempotency-key'])
    const { centavos } = (await json(req)) as { centavos?: number }
    const responder = (status: number) => void res.writeHead(status).end()
    if (req.url === '/estornos') {
      estado.estornadas.add(chave)
      return responder(200)
    }
    if (estado.falhas > 0) {
      estado.falhas--
      return responder(500)
    }
    if (centavos === 666) return responder(402)
    if (estado.cobradas.has(chave)) estado.repetidas++
    estado.cobradas.set(chave, centavos!)
    responder(200)
  })
  return { servidor, estado }
}

if (import.meta.main) {
  criarBanco().servidor.listen(4_000, () => console.log('Banco na porta 4000'))
  process.once('SIGTERM', () => process.exit())
}
```

## Os perigos, um por um

```ts testes/rede.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { ate, comCanal, criarRede } from './base.ts'

test('do pedido à pizza pronta, passando para a outra loja quando a primeira lota', async () => {
  const rede = await criarRede()
  const pecas = await Promise.all([rede.caixa(), rede.loja('centro', { vagas: 2, assarMs: 300 }), rede.loja('praia')])
  for (let i = 0; i < 6; i++) rede.pedir(`p${i}`)
  await ate(() => [0, 1, 2, 3, 4, 5].every((i) => rede.central.ver(`p${i}`)?.situacao === 'pronto'))
  const praia = [0, 1, 2, 3, 4, 5].filter((i) => rede.central.ver(`p${i}`)!.vez === 1)
  assert.ok(praia.length >= 1, 'a praia ajudou')
  assert.equal(rede.banco.cobradas.size, 6)
  await rede.desligar(...pecas)
})

test('a loja do centro está fechada: o prazo vence, e a praia assume', async () => {
  const rede = await criarRede()
  const centro = await rede.loja('centro')
  await centro.desligar() // a fila dela existe, e ninguém lê
  const pecas = await Promise.all([rede.caixa(), rede.loja('praia')])
  rede.pedir('p1')
  await rede.chegou('p1', 'pronto')
  assert.equal(rede.central.ver('p1')!.vez, 1)
  await rede.desligar(...pecas)
})

test('pagamento recusado devolve a vaga; loja que some depois do pagamento gera estorno', async () => {
  const rede = await criarRede()
  const caixa = await rede.caixa()
  const lenta = await rede.loja('centro', { vagas: 1, assarMs: 8_000 }) // mais que o prazo longo
  rede.pedir('p1', 666)
  await rede.chegou('p1', 'cancelado')
  assert.equal(rede.central.ver('p1')!.motivo, 'Pagamento recusado')

  rede.pedir('p2') // só cabe porque a vaga de p1 voltou
  await rede.chegou('p2', 'cancelado')
  assert.equal(rede.central.ver('p2')!.motivo, 'A loja não terminou')
  assert.deepEqual([...rede.banco.estornadas], ['p2'])
  await rede.desligar(caixa, lenta)
})

test('o banco falha duas vezes: a cobrança espera, tenta de novo e entra uma vez', async () => {
  const rede = await criarRede()
  rede.banco.falhas = 2
  const pecas = await Promise.all([rede.caixa(), rede.loja('centro')])
  rede.pedir('p1')
  await rede.chegou('p1', 'pronto')
  assert.deepEqual([rede.banco.cobradas.size, rede.banco.repetidas], [1, 0])
  await rede.desligar(...pecas)
})

test('a mesma mensagem, entregue dez vezes, conta uma', async () => {
  const rede = await criarRede()
  const pecas = await Promise.all([rede.caixa(), rede.loja('centro', { vagas: 2 })])
  const ordem = Buffer.from(JSON.stringify({ tipo: 'caixa.cobrar', pedido: 'p9', centavos: 100 }))
  await comCanal(async (canal) => {
    for (let i = 0; i < 10; i++) canal.publish('pizzaria', 'ordem.caixa.cobrar', ordem, { messageId: 'm1' })
    canal.publish('pizzaria', 'ordem.caixa.cobrar', Buffer.from('{isto não é json'), { messageId: 'm2' })
    await canal.waitForConfirms()
  })
  await ate(() => comCanal(async (canal) => (await canal.checkQueue('mortas')).messageCount === 1)) // a quebrada
  await esperar(200)
  assert.equal(rede.banco.cobradas.size, 1)
  await rede.desligar(...pecas)
})

test('a caixa de saída segura as mensagens enquanto a loja não existe', async () => {
  const rede = await criarRede()
  const caixa = await rede.caixa()
  rede.pedir('p1') // nenhuma fila de loja foi criada ainda: a ordem não tem para onde ir
  await esperar(300)
  const centro = await rede.loja('centro')
  await rede.chegou('p1', 'pronto')
  await rede.desligar(caixa, centro)
})
```

```bash
npm test
```

```text
✔ do pedido à pizza pronta, passando para a outra loja quando a primeira lota
✔ a loja do centro está fechada: o prazo vence, e a praia assume
✔ pagamento recusado devolve a vaga; loja que some depois do pagamento gera estorno
✔ o banco falha duas vezes: a cobrança espera, tenta de novo e entra uma vez
✔ a mesma mensagem, entregue dez vezes, conta uma
✔ a caixa de saída segura as mensagens enquanto a loja não existe
✔ caminho feliz: reserva, cobra, assa
✔ loja cheia passa a vez; acabaram as lojas, o pedido é cancelado sem cobrar
✔ loja muda: o prazo passa a vez, e a resposta atrasada não atrapalha
✔ pago e a loja não terminou: libera, estorna e só então cancela
✔ prazo de uma etapa que já passou não faz nada
✔ a desistência chega antes do pedido: a vaga não fica presa
```

O terceiro teste tem um detalhe bonito. A loja tem **uma** vaga. O segundo pedido só cabe porque o primeiro, recusado pelo banco, devolveu a dele. Se a compensação falhasse, o teste não passaria.

## Subir a rede

O `compose.yaml` está no [artigo do cluster](/conceitos/pizzarias-com-rabbitmq-cluster).

```bash
docker rm -f pizza-coelho   # o RabbitMQ avulso do primeiro artigo não é mais preciso
docker compose up -d --build
curl -X PUT localhost:3000/pedidos/p1 -d '{"cliente":"ana","bairro":"centro","centavos":5000}'
curl localhost:3000/pedidos/p1
```

A primeira resposta vem na hora, e a segunda, uns segundos depois:

```text
{"id":"p1","cliente":"ana","centavos":5000,"lojas":["centro","praia"],"vez":0,"situacao":"procurando"}
{"id":"p1","cliente":"ana","centavos":5000,"lojas":["centro","praia"],"vez":0,"situacao":"pronto"}
```

Experimente `docker compose stop loja-centro` um segundo depois de pedir. A loja tira a pizza do forno, avisa a central e só então sai. Fizemos isso, e o pedido terminou `pronto`. No fim, `docker compose stop` encerrou tudo com código 0.

## Antes de abrir as lojas

- [ ] Senhas trocadas e fora dos arquivos, com TLS entre as máquinas
- [ ] Um usuário por serviço, que só escreve e lê onde precisa
- [ ] Login na central: hoje qualquer um pede em nome de outro
- [ ] Três servidores em máquinas diferentes
- [ ] Alerta para **qualquer** mensagem em `mortas`
- [ ] Alerta para pedido parado em `estornando` por mais de dez minutos
- [ ] Alerta para a caixa de saída crescendo, que indica correio fora do ar
- [ ] Cópia de segurança dos cadernos testada, incluindo a **volta**

## Para ir além

1. **Entregador**: um passo a mais depois do forno. Decida o que acontece se a moto quebrar com a pizza pronta. Só a saga e um serviço novo devem mudar.
2. **Painel ao vivo**: uma tela que mostra os pedidos de todas as lojas, ouvindo `fato.#` numa fila própria, sem que ninguém precise saber dela.
3. **Duas centrais**: troque o SQLite por PostgreSQL, ligue duas e prove que dois fatos do mesmo pedido, ao mesmo tempo, não se atropelam.

> [!nao] Só testar o caminho feliz
>
> Num sistema de mensagens, o caminho feliz é a parte fácil. Ao escrever cada passo, pergunte três coisas: e se chegar **duas vezes**, e se chegar **tarde**, e se **não chegar**? Cada resposta é um teste.

> [!atencao] O que ficou de fora
>
> A lista de lojas por bairro é fixa. As mensagens não têm número de versão, e mudar o formato exigirá cuidado para lojas antigas e novas conviverem. E cada serviço roda em uma cópia só: se a central parar, os pedidos esperam por ela, sem se perder.
