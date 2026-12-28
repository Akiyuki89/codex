> [!definicao]
>
> Telemetria quebra **em silêncio**. O programa funciona, os testes passam, e a trilha termina na fila. Você só descobre no dia em que precisa dela. Por isso a trilha merece teste próprio, com a mesma seriedade do pagamento.

> [!analogia] A carta para si mesmo
>
> Quer saber se o correio da cidade nova funciona? Mande uma carta para a sua casa, com um número que só você conhece. Depois confira **os carimbos do envelope**. Faltou o de uma agência? Você já sabe onde perguntar.

```animacao
carta-para-si-opentelemetry
```

## A regra, sem nada em volta

```ts servicos/testes/pedido.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { orcar } from '../src/nucleo/orcamento.ts'
import { fazerPedido, type Portas } from '../src/nucleo/pedido.ts'

const pedido = { id: 'p1', bairro: 'Centro', flores: [{ tipo: 'rosa', quantidade: 2 }] }

function portas(trocas: Partial<Portas> = {}) {
  const feito: string[] = []
  const base: Portas = {
    orcar: async () => 1800,
    reservar: async () => (feito.push('reservou'), true),
    soltar: async () => void feito.push('soltou'),
    cobrar: async () => (feito.push('cobrou'), true),
    mandarMontar: async () => void feito.push('mandou montar'),
  }
  return { feito, portas: { ...base, ...trocas } }
}

test('pedido pago vai para a montagem', async () => {
  const { feito, portas: p } = portas()
  assert.deepEqual(await fazerPedido(pedido, p), { situacao: 'aceito', centavos: 1800 })
  assert.deepEqual(feito, ['reservou', 'cobrou', 'mandou montar'])
})

test('cartão recusado devolve a flor ao estoque', async () => {
  const { feito, portas: p } = portas({ cobrar: async () => false })
  assert.equal((await fazerPedido(pedido, p)).situacao, 'recusado')
  assert.deepEqual(feito, ['reservou', 'soltou'])
})

test('cobrança quebrada também devolve, e o erro continua subindo', async () => {
  const { feito, portas: p } = portas({ cobrar: async () => { throw new Error('caiu') } })
  await assert.rejects(fazerPedido(pedido, p), /caiu/)
  assert.deepEqual(feito, ['reservou', 'soltou'])
})

test('flor colhida há dois dias sai pela metade', () => {
  assert.equal(orcar([{ tipo: 'rosa', quantidade: 2 }, { tipo: 'lirio', quantidade: 1 }], { rosa: 2, lirio: 0 }), 2100)
})
```

São quatro testes em milissegundos. Nenhum precisa desligar o OpenTelemetry, porque o núcleo não o conhece.

## A trilha, com tudo em volta

```js testes/rastro.mjs
// Com o conjunto no ar: node testes/rastro.mjs. Faz pedidos de verdade e procura as pegadas deles.
import { execFileSync } from 'node:child_process'
import { setTimeout as dormir } from 'node:timers/promises'
import { buscar } from '../medir/arvore.mjs'

const balcao = process.env.BALCAO ?? 'http://127.0.0.1:8080', loki = process.env.LOKI ?? 'http://127.0.0.1:3100'
const docker = (...args) => execFileSync('docker', ['compose', ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
let falhas = 0
const confere = (nome, veio, esperado) => {
  const ok = JSON.stringify(veio) === JSON.stringify(esperado)
  if (!ok) falhas++
  console.log(`${ok ? 'ok   ' : 'ERRO '} ${nome}${ok ? '' : `: esperava ${JSON.stringify(esperado)}, veio ${JSON.stringify(veio)}`}`)
}

async function pedir(extra = {}) {
  // Quem chama escolhe o identificador do rastro, e assim sabe o que procurar.
  const id = crypto.randomUUID().replaceAll('-', '')
  const resposta = await fetch(`${balcao}/pedidos`, {
    method: 'POST',
    headers: { traceparent: `00-${id}-${id.slice(0, 16)}-01` },
    body: JSON.stringify({ flores: [{ tipo: 'rosa', quantidade: 3 }], bairro: 'Centro', cliente: 'ana@exemplo.com', ...extra }),
  })
  return { id, status: resposta.status }
}
async function esperar(id, pronto) {
  for (let i = 0; i < 40; i++) {
    const trechos = await buscar(id)
    if (pronto(trechos)) return trechos
    await dormir(1_000)
  }
  return buscar(id)
}
const servicos = (trechos) => [...new Set(trechos.map((t) => t.servico))].sort()
const TODOS = ['balcao', 'entrega', 'estoque', 'montagem', 'pagamento', 'precos']

const sonda = await pedir({ sonda: true })
const trechos = await esperar(sonda.id, (t) => servicos(t).length === 6)
confere('um pedido deixa pegada nos seis serviços', servicos(trechos), TODOS)
const ids = new Set(trechos.map((t) => t.id))
confere('nenhum trecho ficou solto', trechos.filter((t) => !ids.has(t.pai)).length, 1) // só a entrada tem o pai fora
confere('o e-mail do cliente não passou do coletor', JSON.stringify(trechos).includes('ana@exemplo.com'), false)

const busca = new URLSearchParams({ query: `{service_name=~".+"} | trace_id = \`${sonda.id}\`` })
const logs = await (await fetch(`${loki}/loki/api/v1/query_range?${busca}`)).json()
confere('os logs do pedido saem pelo mesmo identificador', logs.data.result.map((r) => r.stream.service_name).sort(), ['balcao', 'entrega'])

docker('stop', 'montagem')
const atrasado = await pedir({ sonda: true })
await dormir(20_000) // o coletor já decidiu, e a montagem ainda nem começou
docker('start', 'montagem')
confere('pedido que esperou 20 s na fila continua inteiro', servicos(await esperar(atrasado.id, (t) => servicos(t).length === 6)), TODOS)

docker('stop', 'pagamento')
const quebrado = await pedir()
docker('start', 'pagamento')
confere('com o pagamento fora, o pedido falha', quebrado.status, 500)
confere('e o rastro com erro é guardado sem sonda', (await esperar(quebrado.id, (t) => t.length > 0)).some((t) => t.erro), true)
process.exit(falhas ? 1 : 0)
```

O truque está em `pedir`: quem chama **escolhe** o número da história. Assim, o teste sabe o que procurar, sem ler log de ninguém.

```text
ok    um pedido deixa pegada nos seis serviços
ok    nenhum trecho ficou solto
ok    o e-mail do cliente não passou do coletor
ok    os logs do pedido saem pelo mesmo identificador
ok    pedido que esperou 20 s na fila continua inteiro
ok    com o pagamento fora, o pedido falha
ok    e o rastro com erro é guardado sem sonda
```

Leva pouco mais de um minuto. Quase tudo é espera: a do coletor, de dez segundos, e a da montagem parada.

## A sonda em produção

O mesmo pedido de teste pode rodar a cada cinco minutos no ar. O campo `sonda: true` faz o coletor guardá-lo sempre. Se algum dia vierem cinco serviços no lugar de seis, alguém publicou uma versão que **deixou o fio cair**.

A sonda precisa de um cliente e de um estoque de mentira, para ninguém montar o buquê dela.

## Antes de ir ao ar

- [ ] `traceparent` vindo da internet descartado na borda
- [ ] Coletor sem porta aberta para fora, e com TLS se atravessar redes
- [ ] Lista dos dados pessoais que cada serviço põe nos trechos, e `delete` neles
- [ ] Prazo de guarda no Tempo e no Loki, escolhido com quem paga a conta
- [ ] Alerta quando `otelcol_exporter_queue_size` crescer
- [ ] Versões do SDK fixas, e a trilha testada a cada atualização
- [ ] Grafana com login

```bash
docker compose up -d --build --wait
node testes/rastro.mjs
```

## Para ir além

1. **Outra linguagem.** Reescreva a entrega em Python ou Go. O fio deve continuar inteiro, porque o cabeçalho é um padrão.
2. **Dois coletores.** Ponha a camada com `load_balancing` e prove que nenhuma história foi decidida pela metade.
3. **Alerta com rastro.** Junte este projeto ao de [Prometheus e Grafana](/tecnologias/prometheus-grafana): a ligação da madrugada já leva o endereço de um pedido que falhou.

> [!atencao] O que ficou de fora
>
> Um coletor só, sem TLS, com tudo na mesma máquina. Tempo e Loki guardam em disco local, e não num armazenamento de objetos. O coletor é o 0.163, e já existe versão mais nova. E a floricultura não avisa o cliente se a montagem desistir do buquê.
