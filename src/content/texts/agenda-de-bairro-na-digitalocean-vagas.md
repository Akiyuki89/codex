> [!definicao]
>
> **Cache** é guardar uma resposta pronta para não refazer a conta. O difícil é saber quando ela **venceu**. Aqui, em vez de adivinhar um prazo, perguntamos ao banco um número: a **versão** daquela agenda.

> [!analogia] O jornalzinho do prédio
>
> O jornalzinho do condomínio traz o **número da edição** no canto. Você passa pela portaria, vê "edição 41", lembra que já leu a 41 e segue para o elevador. Quando estiver "42", você para e lê. Um número no canto economiza a leitura inteira.

```animacao
jornalzinho-do-predio-digitalocean
```

## Três versões da mesma página

A página mostra os horários de três profissionais em 14 dias.

1. **Uma pergunta por dia.** O código mais natural: para cada dia, busca a equipe, e, para cada pessoa, busca os horários. São 58 idas ao banco.
2. **Uma pergunta só.** Busca de uma vez o que está ocupado no período e faz a conta no programa. São 4.
3. **Com a versão.** Busca o negócio, que traz a versão. Se já temos a resposta daquela versão, acabou. É 1.

## As rotas

```ts src/web.ts
import { randomUUID } from 'node:crypto'
import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import { exportar, marcar, PedidoInvalido, verVagas } from './aplicacao/agenda.ts'
import type { Gaveta, Negocios } from './aplicacao/portas.ts'
import { criarLembranca } from './infra/lembranca.ts'
import { criarVez, MuitaGente } from './infra/vez.ts'

const QUINZE_MINUTOS = 15 * 60_000

const texto = (valor: unknown, maximo: number) => {
  if (typeof valor !== 'string' || valor.trim() === '' || valor.length > maximo) throw new PedidoInvalido('campo-invalido')
  return valor.trim()
}

const instante = (valor: unknown) => {
  const ms = Date.parse(texto(valor, 40))
  if (Number.isNaN(ms)) throw new PedidoInvalido('data-invalida')
  return ms
}

export function criarWeb(p: { negocios: Negocios; gaveta: Gaveta; agora?: () => number; naVez?: ReturnType<typeof criarVez> }) {
  const agora = p.agora ?? Date.now
  const naVez = p.naVez ?? criarVez()
  const lembrar = criarLembranca<string>()
  const web = new Hono()
  web.use(bodyLimit({ maxSize: 10 * 1024 }))

  web.get('/saude', (c) => c.text('ok'))

  web.get('/n/:apelido/vagas', async (c) => {
    const negocio = await p.negocios.achar(c.req.param('apelido'))
    if (!negocio) return c.json({ erro: 'negocio-desconhecido' }, 404)
    const servico = texto(c.req.query('servico'), 40)
    const dias = Math.min(Math.max(Number(c.req.query('dias')) || 7, 1), 31)
    // A versão muda a cada marcação, em qualquer cópia do programa. Agenda igual, resposta igual.
    const etiqueta = `"${negocio.versao}-${Math.floor(agora() / QUINZE_MINUTOS)}"`
    c.header('etag', etiqueta)
    c.header('cache-control', 'no-cache') // pode guardar, desde que pergunte antes de usar
    if (c.req.header('if-none-match') === etiqueta) return c.body(null, 304)
    const corpo = await lembrar(`${negocio.id} ${servico} ${dias} ${etiqueta}`, () =>
      naVez(negocio.id, async () =>
        JSON.stringify(await verVagas({ negocio, agenda: p.negocios.agenda(negocio.id), servico, dias, agora: agora() })),
      ),
    )
    return c.body(corpo, 200, { 'content-type': 'application/json' })
  })

  web.post('/n/:apelido/marcacoes', async (c) => {
    const negocio = await p.negocios.achar(c.req.param('apelido'))
    if (!negocio) return c.json({ erro: 'negocio-desconhecido' }, 404)
    const corpo = (await c.req.json<Record<string, unknown> | null>()) ?? {}
    const pedido = {
      chave: texto(c.req.header('idempotency-key'), 80),
      profissional: texto(corpo.profissional, 40),
      servico: texto(corpo.servico, 40),
      cliente: texto(corpo.cliente, 80),
      telefone: texto(corpo.telefone, 20),
      inicio: instante(corpo.inicio),
    }
    const resultado = await naVez(negocio.id, () =>
      marcar({ negocio, agenda: p.negocios.agenda(negocio.id), pedido, agora: agora() }),
    )
    return resultado === 'ocupado' ? c.json({ erro: 'horario-ocupado' }, 409) : c.json(resultado, 201)
  })

  // O número da marcação é sorteado e só o cliente o recebe: ele serve de senha para cancelar.
  web.delete('/n/:apelido/marcacoes/:id{[0-9a-f-]{36}}', async (c) => {
    const negocio = await p.negocios.achar(c.req.param('apelido'))
    const cancelou = negocio && (await p.negocios.agenda(negocio.id).cancelar(c.req.param('id')))
    return cancelou ? c.body(null, 204) : c.json({ erro: 'marcacao-desconhecida' }, 404)
  })

  web.post('/painel/exportar', async (c) => {
    const cracha = c.req.header('authorization')?.replace(/^Bearer /, '')
    const negocio = cracha && (await p.negocios.peloCracha(cracha))
    if (!negocio) return c.json({ erro: 'cracha-invalido' }, 401)
    const link = await naVez(negocio.id, () =>
      exportar({ negocio, agenda: p.negocios.agenda(negocio.id), gaveta: p.gaveta, nome: randomUUID() }),
    )
    return c.json({ link })
  })

  web.onError((erro, c) => {
    if (erro instanceof PedidoInvalido) return c.json({ erro: erro.message }, 422)
    if (erro instanceof SyntaxError) return c.json({ erro: 'json-invalido' }, 400)
    if (erro instanceof MuitaGente) return c.json({ erro: 'tente-de-novo' }, 429, { 'retry-after': '2' })
    console.error(erro)
    return c.json({ erro: 'falha-nossa' }, 500)
  })

  return web
}
```

A parte da versão está em `/vagas`. A **etiqueta** junta duas coisas: a versão da agenda e o quarto de hora do relógio, porque o tempo também muda a lista. Às 10h15, a vaga das 10h já passou.

Ela trabalha em dois lugares:

- **No programa**, como nome da resposta guardada. Dois pedidos iguais ao mesmo tempo dividem o mesmo cálculo.
- **No celular**, como `ETag`. Na volta, ele manda a etiqueta que tem. Se for a mesma, respondemos 304, sem corpo. Numa prova nossa, foram 34.741 letras na primeira resposta e nenhuma na segunda.

```ts src/infra/lembranca.ts
/** Guarda respostas prontas. Dois pedidos iguais ao mesmo tempo dividem o mesmo trabalho. */
export function criarLembranca<T>(maximo = 500) {
  const guardados = new Map<string, Promise<T>>()

  return function lembrar(chave: string, fazer: () => Promise<T>): Promise<T> {
    const pronto = guardados.get(chave)
    if (pronto) return pronto
    const novo = fazer()
    guardados.set(chave, novo)
    novo.catch(() => guardados.delete(chave)) // erro não se guarda
    if (guardados.size > maximo) guardados.delete(guardados.keys().next().value!)
    return novo
  }
}
```

É um arquivo pequeno, com um limite de quinhentas respostas. Quando enche, sai a mais antiga.

## Por que não um servidor de cache

O caminho comum seria contratar um [Valkey](/conceitos/valkey-na-digitalocean) para as duas cópias dividirem as respostas. O menor custa US$ 15 por mês, um terço da nossa conta inteira. E sobraria o problema difícil: lembrar de apagar a resposta em cada lugar que mexe na agenda.

A versão resolve os dois. Ela sobe **dentro da mesma transação** da marcação. Se a marcação valeu, o número mudou. As cópias não precisam conversar entre si, porque as duas perguntam ao mesmo banco. O teste marca numa cópia e lê na outra.

O preço é uma pergunta pequena por visita, que o banco responde pelo índice.

## A medição

Trezentos negócios, um mês de agenda, 40 pessoas navegando sem parar. A cada cinquenta visitas, alguém marca um horário, e a versão daquele negócio muda.

```ts medir/preparar.ts
import { execFileSync } from 'node:child_process'
import { abrirNegocio, ligarBanco } from '../testes/apoio.ts'

/** Trezentos negócios, três profissionais em cada, um mês de agenda meio cheia. */
export async function prepararMedicao() {
  const banco = await ligarBanco(25601)
  for (let i = 0; i < 300; i++) await abrirNegocio(banco.dono, `negocio-${i}`)
  await banco.dono.query(`
    with m as (
      insert into marcacao (negocio, chave, profissional, servico, cliente, telefone, inicio)
      select p.negocio, 'antiga-' || p.id || h, p.id, 'barba', 'Bia', '+5511900000000', h
      from profissional p, generate_series('2027-03-01 09:00-03'::timestamptz, '2027-04-01', '1 hour') h
      where extract(hour from h at time zone 'America/Sao_Paulo') between 9 and 17
      returning negocio, profissional, inicio, id
    )
    insert into ocupado
    select negocio, profissional, inicio + n * interval '15 minutes', id from m, generate_series(0, 1) n`)
  await banco.dono.query('vacuum analyze')
  // O plano de 1 GiB tem um processador. Prendemos o PostgreSQL inteiro num só.
  const { rows } = await banco.dono.query<{ pasta: string }>("select current_setting('data_directory') as pasta")
  const chefe = execFileSync('head', ['-1', `${rows[0]!.pasta}/postmaster.pid`], { encoding: 'utf8' }).trim()
  for (const pid of [chefe, ...execFileSync('pgrep', ['-P', chefe], { encoding: 'utf8' }).trim().split('\n')]) {
    execFileSync('taskset', ['-cp', process.env.PROCESSADOR_DO_BANCO ?? '3', pid])
  }
  return banco
}

export const agora = () => Date.parse('2027-03-01T08:00:00-03:00')

export const p95 = (tempos: number[]) => tempos.toSorted((a, b) => a - b)[Math.floor(tempos.length * 0.95)]!
```

```ts medir/vagas.ts
// A página mais vista do sistema: os horários livres das próximas duas semanas.
import type pg from 'pg'
import type { Agenda, Negocios } from '../src/aplicacao/portas.ts'
import { vagasDoDia } from '../src/dominio/agenda.ts'
import { verVagas } from '../src/aplicacao/agenda.ts'
import { abrirBanco } from '../src/infra/banco.ts'
import { negociosPostgres } from '../src/infra/negocios-postgres.ts'
import { criarWeb } from '../src/web.ts'
import { agora, p95, prepararMedicao } from './preparar.ts'

const SEGUNDOS = 8
const PESSOAS = 40
const banco = await prepararMedicao()

/** O primeiro rascunho: uma pergunta ao banco para cada dia de cada profissional. */
async function rascunho(negocios: Negocios, apelido: string) {
  const negocio = (await negocios.achar(apelido))!
  const agenda: Agenda = negocios.agenda(negocio.id)
  const servico = (await agenda.servico('corte'))!
  const hoje = Temporal.PlainDate.from('2027-03-01')
  const dias = []
  for (let i = 0; i < 14; i++) {
    const dia = hoje.add({ days: i })
    const de = dia.toZonedDateTime(negocio.fuso).epochMilliseconds
    for (const profissional of await agenda.equipe()) {
      const ocupados = (await agenda.ocupados(de, de + 86_400_000)).get(profissional.id) ?? new Set()
      dias.push(vagasDoDia({ dia, profissional, ocupados, fuso: negocio.fuso, minutos: servico.minutos, agora: agora() }))
    }
  }
  return JSON.stringify(dias)
}

async function medir(nome: string, montar: (conexao: pg.Pool) => (apelido: string) => Promise<unknown>) {
  const conexao = abrirBanco(banco.endereco)
  let perguntas = 0
  const original = conexao.query.bind(conexao)
  conexao.query = ((...a: Parameters<typeof original>) => (perguntas++, original(...a))) as typeof conexao.query
  const abrir = montar(conexao)
  const web = criarWeb({ negocios: negociosPostgres(conexao), gaveta: { guardar: async () => '' }, agora })
  const tempos: number[] = []
  let marcacoes = 0
  const fim = performance.now() + SEGUNDOS * 1000
  const pessoa = async () => {
    while (performance.now() < fim) {
      // Poucos negócios são famosos: o quadrado do sorteio puxa para os primeiros.
      const apelido = `negocio-${Math.floor(Math.random() ** 2 * 300)}`
      if (Math.random() < 0.02) {
        // A cada cinquenta visitas, alguém marca, e a agenda daquele negócio muda.
        const dia = String(1 + Math.floor(Math.random() * 27)).padStart(2, '0')
        await web.request(`/n/${apelido}/marcacoes`, {
          method: 'POST',
          headers: { 'idempotency-key': crypto.randomUUID() },
          body: JSON.stringify({ profissional: 'rui', servico: 'barba', cliente: 'Bia', telefone: '0', inicio: `2027-03-${dia}T10:30:00-03:00` }),
        })
        marcacoes++
        continue
      }
      const inicio = performance.now()
      await abrir(apelido)
      tempos.push(performance.now() - inicio)
    }
  }
  perguntas = 0
  await Promise.all(Array.from({ length: PESSOAS }, pessoa))
  await conexao.end()
  console.log(
    `${nome}: ${Math.round(tempos.length / SEGUNDOS)} páginas/s, p95 ${p95(tempos).toFixed(0)} ms, ` +
      `${(perguntas / (tempos.length + marcacoes)).toFixed(1)} perguntas por visita`,
  )
}

await medir('uma pergunta por dia', (c) => (apelido) => rascunho(negociosPostgres(c), apelido))
await medir('uma pergunta só', (c) => async (apelido) => {
  const negocios = negociosPostgres(c)
  const negocio = (await negocios.achar(apelido))!
  return JSON.stringify(await verVagas({ negocio, agenda: negocios.agenda(negocio.id), servico: 'corte', dias: 14, agora: agora() }))
})
await medir('com a versão', (c) => {
  const web = criarWeb({ negocios: negociosPostgres(c), gaveta: { guardar: async () => '' }, agora })
  return async (apelido) => (await web.request(`/n/${apelido}/vagas?servico=corte&dias=14`)).text()
})
await banco.desligar()
```

```bash
PASTA_DO_BANCO=/caminho/com/espaco taskset -c 4 node medir/vagas.ts
```

| Versão | Páginas por segundo | 95% em até | Perguntas por visita |
| --- | --- | --- | --- |
| Uma pergunta por dia | 156 | 395 ms | 57,1 |
| Uma pergunta só | 415 | 144 ms | 4,0 |
| Com a versão | 5.781 | 14 ms | 1,1 |

Numa segunda rodada, os números foram 150, 467 e 6.478. A ordem não muda.

A segunda versão fez **catorze vezes** menos perguntas e só rendeu 2,7 vezes mais. O gargalo passou do banco para a **conta** dos horários, feita no programa. A terceira evita as duas coisas.

São números de laboratório: pedidos feitos dentro do próprio programa, sem rede. Num contêiner de verdade, os três seriam menores. O que se leva daqui é a **proporção**.

> [!nao] Guardar por cinco minutos e pronto
>
> É tentador: uma linha, e o banco descansa. Durante cinco minutos, a página oferece um horário já ocupado. A pessoa escolhe, preenche nome e telefone e recebe "ocupado". Numa agenda, resposta velha irrita mais do que resposta lenta.

> [!atencao] A versão é do negócio inteiro
>
> Uma marcação com a Lia também descarta a lista do Rui. Para um salão com cinquenta marcações por dia, não faz diferença. Para um hospital com uma por segundo, a resposta venceria antes de ser usada, e valeria uma versão por profissional. E atenção: qualquer tela futura que mude equipe ou serviço **precisa** subir o número.
