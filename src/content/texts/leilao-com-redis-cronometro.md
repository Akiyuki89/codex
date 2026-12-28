> [!definicao]
>
> O **cronômetro do leilão** tem duas regras. O prazo se estica quando há lance no fim. E o martelo bate **uma vez**, não importa quantos servidores estejam olhando a hora.

> [!analogia] A dança das cadeiras
>
> A música pode parar a qualquer momento, mas **uma pessoa** controla o som. Se cada criança tivesse o próprio rádio, uma pararia antes da outra, e começaria a briga. O Redis é quem segura o botão. Os servidores só perguntam: “já parou?”.

```animacao
danca-das-cadeiras-redis
```

## Por que esticar o prazo

Sem essa regra, aparece o atirador: um programa que espera e dá o lance faltando um décimo de segundo. Ninguém consegue responder, e o vendedor perde.

```lua src/dominio/regras.lua
  return 'aceito', {
    valor = centavos,
    lider = pessoa,
    lances = lote.lances + 1,
    fecha = math.max(lote.fecha, agora + lote.prorroga),
  }
end
```

O `math.max` faz o trabalho. Falta uma hora? O prazo não muda. Faltam dois segundos? Passa a faltar trinta.

| Faltava | Alguém dá um lance | Passa a faltar |
| --- | --- | --- |
| 1 hora | Aceito | 1 hora |
| 31 segundos | Aceito | 31 segundos |
| 2 segundos | Aceito | 30 segundos |
| Nada | Recusado | O martelo já bateu |

## De quem é a hora

Dois servidores têm relógios diferentes, às vezes por meio segundo. Num leilão, meio segundo decide. Por isso a função pergunta a hora **ao Redis**:

```lua src/infra/leilao.lua
local function agora()
  local t = redis.call('TIME')
  return t[1] * 1000 + math.floor(t[2] / 1000)
end
```

## A agenda

Como saber quais lotes venceram sem olhar um por um? Um *sorted set* guarda nomes com uma nota e mantém tudo em ordem. Usamos o **horário de fechar** como nota:

```redis
ZRANGE agenda 0 1798427221425 BYSCORE LIMIT 0 100
```

A pergunta é “quem tem horário até agora?”. Com cem mil lotes abertos, o Redis vai direto ao começo da lista, sem varrer o resto.

## O martelo

A cada 200 milésimos, **todo** servidor consulta a agenda e tenta fechar o que venceu. Parece confusão, e é seguro, porque quem decide é a função:

```lua src/infra/leilao.lua
local function encerrar(chaves, args)
  local lote, agenda, vendas = unpack(chaves)
  local atual = ler(lote)
  if not atual or not regras.venceu(atual, agora()) then return 0 end

  redis.call('HSET', lote, 'situacao', 'encerrado')
  redis.call('ZREM', agenda, args[1])
  if atual.lider ~= '' then
    redis.call('XADD', vendas, '*', 'lote', args[1], 'pessoa', atual.lider, 'centavos', atual.valor)
  end
  atual.situacao = 'encerrado'
  avisar(args[1], atual)
  return 1
```

Ela confere tudo de novo. Se o lote ganhou mais prazo entre a consulta e a chamada, responde 0. Se outro servidor já fechou, também. A mudança de situação e a entrada da venda na fila acontecem **juntas**: não existe lote disputado que fechou sem venda, nem venda de lote aberto.

> [!nao] Usar a expiração de chave como despertador
>
> O Redis avisa quando uma chave vence, e parece feito para isso. Só que o aviso sai quando ele **apaga** a chave, o que pode demorar, e quem estiver desconectado naquele instante nunca fica sabendo.

## O robô

O limite de lances cabe em **um comando**:

```redis
INCREX limite:ana UBOUND 5 EX 1 ENX
```

Em português: some 1, não passe de 5 e apague em um segundo, começando a contar no primeiro lance. O Redis devolve o total e **quanto somou**. Se somou zero, a pessoa estourou o limite.

## As peças ligadas

```ts src/montar.ts
import { hostname } from 'node:os'
import { criarCasa, cobrarVenda } from './aplicacao/casa.ts'
import type { Catalogo, Cobrancas } from './aplicacao/portas.ts'
import { criarServidor } from './http/servidor.ts'
import { criarAoVivo } from './infra/ao-vivo.ts'
import { catalogoComCache } from './infra/catalogo-com-cache.ts'
import { conectar } from './infra/conexao.ts'
import { leiloesNoRedis } from './infra/leiloes-no-redis.ts'
import { vendasEmStream } from './infra/vendas-em-stream.ts'

/** O site: recebe lances, mostra lotes e bate o martelo na hora certa. */
export async function montarSite(config: { redis: string; catalogo: Catalogo }) {
  const redis = await conectar(config.redis)
  const aoVivo = await criarAoVivo(redis)
  const casa = criarCasa({ leiloes: leiloesNoRedis(redis), catalogo: catalogoComCache(redis, config.catalogo) })
  const servidor = criarServidor(casa, aoVivo)
  const relogio = setInterval(() => casa.baterMartelos().catch((erro) => console.error('Martelo:', erro.message)), 200)

  return {
    servidor,
    async fechar() {
      clearInterval(relogio)
      await aoVivo.fechar()
      await new Promise((pronto) => servidor.close(pronto))
      await redis.close()
    },
  }
}

/** O caixa: cobra quem ganhou. Pode haver vários ao mesmo tempo. */
export async function montarCaixa(config: { redis: string; cobrancas: Cobrancas; consumidor?: string }) {
  const redis = await conectar(config.redis)
  const vendas = vendasEmStream(redis, { consumidor: config.consumidor ?? `${hostname()}-${process.pid}` })
  return {
    async atender(parar: AbortSignal) {
      await vendas.atender(cobrarVenda(config.cobrancas), parar)
      await redis.close()
    },
  }
}
```

```ts src/site.ts
import { catalogoPorHttp } from './infra/servicos-http.ts'
import { montarSite } from './montar.ts'

const { PORT = '3000', REDIS_URL = 'redis://127.0.0.1:6379', CATALOGO_URL } = process.env
if (!CATALOGO_URL) throw new Error('Defina CATALOGO_URL')

const { servidor, fechar } = await montarSite({ redis: REDIS_URL, catalogo: catalogoPorHttp(CATALOGO_URL) })
servidor.listen(Number(PORT), () => console.log(`Leilão aberto na porta ${PORT}`))

for (const sinal of ['SIGTERM', 'SIGINT'] as const) process.once(sinal, fechar)
```

O `montar.ts` é o único arquivo que conhece todo mundo. O site e o caixa são dois programas separados: dá para ter um site e dez caixas, ou o contrário.

## A prova

```ts testes/disputa.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { VENDAS } from '../src/infra/leiloes-no-redis.ts'
import { abrir, leiloes, redis } from './base.ts'

test('300 pessoas com o mesmo lance: uma lidera, 299 ficam sabendo quanto falta', async () => {
  await abrir('relogio')
  const respostas = await Promise.all(Array.from({ length: 300 }, (_, i) => leiloes.darLance('relogio', `p${i}`, 1_000)))
  assert.equal(respostas.filter((r) => r.veredito === 'aceito').length, 1)
  assert.equal(respostas.filter((r) => r.veredito === 'baixo' && r.minimo === 1_100).length, 299)
  assert.equal((await leiloes.ler('relogio'))?.lances, 1)
})

test('um robô com 50 lances no mesmo instante só passa 5', async () => {
  await abrir('relogio')
  const respostas = await Promise.all(Array.from({ length: 50 }, () => leiloes.darLance('relogio', 'robo', 1_000)))
  assert.equal(respostas.filter((r) => r.veredito !== 'devagar').length, 5)
})

test('lance no último instante adia o martelo, e dez relógios vendem uma vez só', async () => {
  await abrir('relogio', 200, 400)
  await esperar(120)
  await leiloes.darLance('relogio', 'ana', 1_000)
  await esperar(150) // o prazo antigo já passou
  assert.equal(await leiloes.encerrar('relogio'), false)
  await esperar(300)
  const batidas = await Promise.all(Array.from({ length: 10 }, () => leiloes.encerrar('relogio')))
  assert.equal(batidas.filter(Boolean).length, 1)
  assert.equal(await redis.xLen(VENDAS), 1)
  assert.equal((await leiloes.darLance('relogio', 'bia', 9_000)).veredito, 'encerrado')
})
```

> [!atencao] A janela de um segundo tem uma fresta
>
> Cinco lances no fim de um segundo e cinco no começo do seguinte somam dez quase juntos. Para um leilão, tudo bem. Se precisar de um limite rígido, conte numa janela deslizante, guardando a hora de cada pedido num *sorted set*, que gasta mais memória.
