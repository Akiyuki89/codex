> [!definicao]
>
> Uma **função do Redis** (*Redis Function*) é um pedaço de código Lua guardado no servidor. Você a chama pelo nome, e ela roda do começo ao fim **sem que nenhum outro comando entre no meio**.

> [!analogia] O confessionário
>
> Há uma fila grande, mas entra **um de cada vez**, e a porta só abre quando o de dentro termina. Quem está fora não ouve pela metade nem interrompe. A função é a cabine: o lance entra, é julgado, é anotado, e só depois a porta abre para o próximo.

```animacao
cabine-de-um-redis
```

## O erro que parece certo

A primeira versão que quase todo mundo escreve lê o preço, confere no programa e grava:

```ts carga/ingenua.ts
export const lerEGravar = (redis: Redis): SoLance => ({
  async darLance(id, pessoa, centavos) {
    const atual = await redis.hGetAll(`lote:${id}`)
    if (centavos < minimo(atual)) return { veredito: 'baixo', minimo: minimo(atual) }
    await redis.hSet(`lote:${id}`, { valor: centavos, lider: pessoa })
```

Pusemos **300 pessoas** oferecendo o mesmo valor ao mesmo tempo. As 300 ouviram “você lidera”. Todas leram o preço antigo antes que a primeira gravasse.

## A função

Este arquivo é a ponte entre a regra e as chaves:

```lua src/infra/leilao.lua
local function agora()
  local t = redis.call('TIME')
  return t[1] * 1000 + math.floor(t[2] / 1000)
end

local function ler(chave)
  local c = redis.call('HMGET', chave, 'valor', 'passo', 'fecha', 'prorroga', 'lances', 'lider', 'situacao')
  if not c[1] then return nil end
  return {
    valor = tonumber(c[1]), passo = tonumber(c[2]), fecha = tonumber(c[3]),
    prorroga = tonumber(c[4]), lances = tonumber(c[5]), lider = c[6], situacao = c[7],
  }
end

local function avisar(id, lote)
  redis.call('PUBLISH', 'ao-vivo', cjson.encode({
    id = id, valor = lote.valor, lider = lote.lider, lances = lote.lances,
    fecha = lote.fecha, situacao = lote.situacao,
  }))
end

local function dar_lance(chaves, args)
  local lote, ranking, historia, limite, agenda = unpack(chaves)
  local id, pessoa, centavos, por_segundo = args[1], args[2], tonumber(args[3]), args[4]

  local contou = redis.call('INCREX', limite, 'UBOUND', por_segundo, 'EX', 1, 'ENX')
  if contou[2] == 0 then return { 'devagar', 0 } end

  local atual = ler(lote)
  local veredito, novo = regras.julgar(atual, pessoa, centavos, agora())
  if not novo then return { veredito, atual and regras.minimo(atual) or 0 } end

  redis.call('HSET', lote, 'valor', novo.valor, 'lider', novo.lider, 'lances', novo.lances, 'fecha', novo.fecha)
  redis.call('ZADD', ranking, novo.valor, pessoa)
  redis.call('XADD', historia, 'MAXLEN', '~', 1000, '*', 'pessoa', pessoa, 'centavos', centavos)
  if novo.fecha ~= atual.fecha then redis.call('ZADD', agenda, novo.fecha, id) end
  novo.passo, novo.situacao = atual.passo, 'aberto'
  avisar(id, novo)
  return { 'aceito', regras.minimo(novo) }
end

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
end

redis.register_function('dar_lance', dar_lance)
redis.register_function('encerrar', encerrar)
```

Leia o `dar_lance` como uma lista de tarefas:

1. **Conta** o lance no contador da pessoa. Passou de cinco no segundo, vai embora.
2. **Lê** o lote e a hora.
3. **Pergunta** à regra.
4. Se foi aceito, **grava** líder, ranking e histórico, e **avisa** as telas.

O `XADD … MAXLEN ~ 1000` guarda por volta dos últimos mil lances. O til dá licença para o Redis cortar em blocos, o que custa menos do que contar um a um.

## Instalar

O Redis recebe **um texto só** por biblioteca. Juntamos a regra pura com a ponte na hora de instalar:

```ts src/infra/conexao.ts
import { readFile } from 'node:fs/promises'
import { createClient } from 'redis'

export async function conectar(url: string) {
  const redis = createClient({ url, commandsQueueMaxLength: 50_000 })
  redis.on('error', (erro) => console.error('Redis:', erro.message))
  await redis.connect()
  return redis
}
export type Redis = Awaited<ReturnType<typeof conectar>>

/** Junta a regra pura com o código que fala com o Redis e instala como biblioteca. */
export async function instalarFuncoes(redis: Redis) {
  const ler = (arquivo: string) => readFile(new URL(arquivo, import.meta.url), 'utf8')
  const partes = await Promise.all([ler('../dominio/regras.lua'), ler('./leilao.lua')])
  await redis.functionLoad(`#!lua name=leilao\n${partes.join('\n')}`, { REPLACE: true })
}
```

A primeira linha, `#!lua name=leilao`, dá nome à biblioteca. O `REPLACE` troca a versão anterior de uma vez, sem um instante em que ela não exista.

```ts src/instalar.ts
import { conectar, instalarFuncoes } from './infra/conexao.ts'
import { leiloesNoRedis } from './infra/leiloes-no-redis.ts'

const redis = await conectar(process.env.REDIS_URL ?? 'redis://127.0.0.1:6379')
await instalarFuncoes(redis)
console.log('Biblioteca de funções instalada')

// Um lote de exemplo, para ter o que disputar: npm run instalar -- relogio 5000
const [id, inicial] = process.argv.slice(2)
if (id) {
  await leiloesNoRedis(redis).abrir({ id, inicial: Number(inicial ?? 1_000), passo: 100, duracao: 10 * 60_000 })
  console.log(`Lote ${id} aberto por dez minutos`)
}
await redis.close()
```

```bash
npm run instalar -- relogio 5000
```

A instalação é um passo da entrega, como uma migração de banco. O site não instala nada ao ligar: se duas versões do site estivessem no ar, a antiga poderia desfazer a nova.

## O adaptador

Esta peça atende a porta `Leiloes`. É a única que sabe o nome das chaves.

```ts src/infra/leiloes-no-redis.ts
import type { Leiloes } from '../aplicacao/portas.ts'
import type { Lote, Veredito } from '../dominio/leilao.ts'
import type { Redis } from './conexao.ts'

const AGENDA = 'agenda'
export const VENDAS = 'vendas'
const chaves = (id: string) => ({ lote: `lote:${id}`, ranking: `lote:${id}:ranking`, historia: `lote:${id}:lances` })

export function leiloesNoRedis(redis: Redis, lancesPorSegundo = 5): Leiloes {
  return {
    async abrir({ id, inicial, passo, duracao, prorroga = 30_000 }) {
      const fecha = Date.now() + duracao
      const campos = { valor: inicial, passo, prorroga, fecha, lider: '', lances: 0, situacao: 'aberto' }
      await redis.multi().hSet(chaves(id).lote, campos).zAdd(AGENDA, { score: fecha, value: id }).exec()
    },

    async ler(id) {
      const c = await redis.hGetAll(chaves(id).lote)
      if (!c.valor) return undefined
      const { lider, situacao } = c as Pick<Lote, 'lider' | 'situacao'>
      return { id, lider, situacao, valor: Number(c.valor), lances: Number(c.lances), fecha: Number(c.fecha) }
    },

    async ranking(id, quantos) {
      const linhas = await redis.zRangeWithScores(chaves(id).ranking, 0, quantos - 1, { REV: true })
      return linhas.map(({ value, score }) => ({ pessoa: value, centavos: score }))
    },

    async darLance(id, pessoa, centavos) {
      const { lote, ranking, historia } = chaves(id)
      const [veredito, minimo] = (await redis.fCall('dar_lance', {
        keys: [lote, ranking, historia, `limite:${pessoa}`, AGENDA],
        arguments: [id, pessoa, String(centavos), String(lancesPorSegundo)],
      })) as unknown as [Veredito, number]
      return { veredito, minimo }
    },

    vencidos: () => redis.zRange(AGENDA, 0, Date.now(), { BY: 'SCORE', LIMIT: { offset: 0, count: 100 } }),

    async encerrar(id) {
      return (await redis.fCall('encerrar', { keys: [chaves(id).lote, AGENDA, VENDAS], arguments: [id] })) as unknown === 1
    },
  }
}
```

O `keys` lista **todas** as chaves que a função toca. Isso não é enfeite: num [cluster](/tecnologias/redis), o Redis usa essa lista para saber se consegue executar a função, e montar nome de chave escondido dentro do Lua quebra nesse dia.

> [!sim] Devolva o que a pessoa precisa saber
>
> Além do “não”, a função devolve o **próximo valor mínimo**. A tela já oferece o lance certo, sem mais uma ida ao servidor.

> [!nao] Trava em volta do lance
>
> Outra ideia comum é pegar uma trava com `SET NX`, ler, gravar e soltar. Funciona, e custa quatro viagens pela rede por lance. Enquanto isso, a fila cresce. Quando a decisão cabe dentro do Redis, ela já é a trava.

> [!atencao] E o WATCH?
>
> `WATCH` é a trava otimista: “grave, desde que ninguém tenha mexido”. Está correta e serve bem quando a disputa é rara. No leilão a disputa é a regra, e as tentativas perdidas viram fila. Os números estão no [artigo de desempenho](/conceitos/leilao-com-redis-desempenho).
