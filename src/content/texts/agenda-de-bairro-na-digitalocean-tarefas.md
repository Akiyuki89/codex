> [!definicao]
>
> Nem todo trabalho precisa de alguém de plantão. Uma **tarefa agendada** liga, faz e desliga. Para um lembrete de véspera, quinze minutos de atraso não mudam nada, e essa folga vale dinheiro.

> [!analogia] O caminhão do lixo
>
> O caminhão não fica estacionado na sua porta esperando uma casca de banana. Ele **passa** na hora marcada e leva o que estiver na lixeira. Se um dia ele quebra, o lixo continua lá e vai na passagem seguinte. A lixeira é a tabela, e o caminhão é a tarefa.

```animacao
caminhao-do-lixo-digitalocean
```

## Separar sem repetir

```ts src/infra/lembretes-postgres.ts
import type pg from 'pg'
import type { Lembrete, Lembretes } from '../aplicacao/portas.ts'

export const lembretesPostgres = (banco: pg.Pool): Lembretes => ({
  async pegar(quantos) {
    // skip locked: linha que outra cópia já separou é pulada, em vez de esperada.
    // A próxima tentativa fica marcada agora. Se o programa cair, o lembrete volta sozinho.
    const { rows } = await banco.query<Omit<Lembrete, 'inicio'> & { inicio: Date }>(
      `with meus as (
         select negocio, marcacao from lembrete
         where enviado_em is null and tentar_em <= now() and tentativas < 6
         order by tentar_em limit $1 for update skip locked
       ), separados as (
         update lembrete l set tentativas = tentativas + 1, tentar_em = now() + interval '10 minutes' * (tentativas + 1)
         from meus where l.negocio = meus.negocio and l.marcacao = meus.marcacao
         returning l.negocio, l.marcacao
       )
       select s.negocio, s.marcacao, n.nome, n.fuso, m.cliente, m.telefone, m.inicio
       from separados s
       join marcacao m on m.negocio = s.negocio and m.id = s.marcacao
       join negocio n on n.id = s.negocio
       where m.inicio > now()`,
      [quantos],
    )
    return rows.map((l) => ({ ...l, inicio: l.inicio.getTime() }))
  },

  async enviado(l) {
    await banco.query('update lembrete set enviado_em = now() where negocio = $1 and marcacao = $2', [l.negocio, l.marcacao])
  },
})
```

A consulta faz três coisas de uma vez:

1. **Acha** os que estão na hora. O `skip locked` pula os que outra cópia já pegou.
2. **Marca a próxima tentativa agora**, antes de enviar. Se o programa cair no meio, o lembrete volta em dez minutos. Na segunda falha, espera vinte, e assim por diante, até seis vezes.
3. **Traz o texto**, só de quem ainda vai ser atendido.

```ts src/infra/mensageiro-http.ts
import type { Mensageiro } from '../aplicacao/portas.ts'

export const mensageiroHttp = (endereco: string, senha: string): Mensageiro => ({
  async enviar({ chave, para, texto }) {
    const resposta = await fetch(endereco, {
      method: 'POST',
      // Mandar a mesma chave de novo não gera uma segunda mensagem no celular do cliente.
      headers: { authorization: `Bearer ${senha}`, 'content-type': 'application/json', 'idempotency-key': chave },
      body: JSON.stringify({ para, texto }),
      signal: AbortSignal.timeout(5_000),
    })
    if (!resposta.ok) throw new Error(`mensageiro respondeu ${resposta.status}`)
  },
})
```

E se o envio der certo, mas o programa cair antes de anotar? A mensagem irá de novo, com a **mesma chave**. Um bom serviço de mensagens reconhece a chave e não envia a segunda. Confira se o seu faz isso: se não fizer, o cliente recebe duas, e nada do nosso lado consegue impedir.

## A tarefa

```ts src/lembrar.ts
// Tarefa agendada: acorda, envia o que está na hora e vai embora.
import { precisa } from './ambiente.ts'
import { enviarLembretes } from './aplicacao/agenda.ts'
import { abrirBanco } from './infra/banco.ts'
import { lembretesPostgres } from './infra/lembretes-postgres.ts'
import { mensageiroHttp } from './infra/mensageiro-http.ts'

const banco = abrirBanco(precisa('DATABASE_URL'), { max: 1, ca: process.env.CA_DO_BANCO })
const fim = Date.now() + 10 * 60_000 // a próxima vem em quinze minutos
const conta = await enviarLembretes({
  lembretes: lembretesPostgres(banco),
  mensageiro: mensageiroHttp(precisa('MENSAGEIRO_ENDERECO'), precisa('MENSAGEIRO_SENHA')),
  acabouOTempo: () => Date.now() > fim,
})
await banco.end()
console.log(JSON.stringify(conta))
if (conta.falhas > 0) process.exitCode = 1 // aparece como falha no painel
```

O código de saída 1 é um recado: a execução aparece como **falha** no painel. Uma tarefa que falha em silêncio pode passar meses sem ninguém notar.

No computador, com um lembrete para enviar, ela nasceu, enviou e saiu em 0,2 segundo.

```ts testes/lembretes.test.ts
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import type pg from 'pg'
import { enviarLembretes } from '../src/aplicacao/agenda.ts'
import { abrirBanco } from '../src/infra/banco.ts'
import { lembretesPostgres } from '../src/infra/lembretes-postgres.ts'
import { mensageiroHttp } from '../src/infra/mensageiro-http.ts'
import { abrirNegocio, ligarBanco, servidorFalso } from './apoio.ts'

let banco: Awaited<ReturnType<typeof ligarBanco>>
let mensagens: Awaited<ReturnType<typeof servidorFalso>>
let conexao: pg.Pool
let negocio: string
let chaves: string[] = []
let foraDoAr = false

before(async () => {
  banco = await ligarBanco(25601)
  mensagens = await servidorFalso((pedido) => {
    chaves.push(String(pedido.headers['idempotency-key']))
    return { status: foraDoAr ? 503 : 202 }
  })
  conexao = abrirBanco(banco.endereco)
  negocio = await abrirNegocio(banco.dono, 'flor')
})

after(async () => {
  await conexao.end()
  await banco.desligar()
  await mensagens.desligar()
})

beforeEach(async () => {
  chaves = []
  foraDoAr = false
  await banco.dono.query('truncate marcacao cascade')
})

const preparar = (quantos: number) =>
  banco.dono.query(
    `with m as (
       insert into marcacao (negocio, chave, profissional, servico, cliente, telefone, inicio)
       select $1, n::text, 'lia', 'corte', 'Bia', '+5511900000000', now() + interval '1 day' from generate_series(1, $2::int) n
       returning negocio, id
     ) insert into lembrete select negocio, id, now() - interval '1 minute' from m`,
    [negocio, quantos],
  )

const rodar = () =>
  enviarLembretes({
    lembretes: lembretesPostgres(conexao),
    mensageiro: mensageiroHttp(mensagens.endereco, 'lab'),
    acabouOTempo: () => false,
  })

test('duas tarefas ao mesmo tempo dividem o trabalho, sem repetir', async () => {
  await preparar(100)
  const contas = await Promise.all([rodar(), rodar()])
  assert.equal(contas[0].enviados + contas[1].enviados, 100)
  assert.equal(new Set(chaves).size, 100)
  assert.equal(chaves.length, 100)
})

test('mensageiro fora do ar: o lembrete espera e vai depois, com a mesma chave', async () => {
  await preparar(3)
  foraDoAr = true
  assert.deepEqual(await rodar(), { enviados: 0, falhas: 3 })
  foraDoAr = false
  assert.deepEqual(await rodar(), { enviados: 0, falhas: 0 }) // ainda não é hora de insistir
  await banco.dono.query('update lembrete set tentar_em = now()')
  assert.deepEqual(await rodar(), { enviados: 3, falhas: 0 })
  assert.equal(new Set(chaves).size, 3)
})

test('quem já foi atendido não recebe lembrete', async () => {
  await preparar(1)
  await banco.dono.query("update marcacao set inicio = now() - interval '1 hour'")
  assert.deepEqual(await rodar(), { enviados: 0, falhas: 0 })
})
```

## Tarefa ou trabalhador?

| | Tarefa a cada 15 minutos | Trabalhador sempre ligado |
| --- | --- | --- |
| Custo por mês | US$ 0,37 | US$ 5,00 |
| Atraso máximo | 15 minutos | Segundos |
| Se cair | A próxima resolve | Precisa religar |

A conta da tarefa: 96 vezes por dia, 31 dias, com o mínimo de um minuto por vez, no contêiner de US$ 5. A cobrança por segundo só do tempo em que roda está na [página de preços](https://docs.digitalocean.com/products/app-platform/details/pricing/), lida em 28/12/2026. Quinze minutos é também o menor intervalo que o App Platform aceita.

## A planilha do dono

O dono de um negócio pequeno quer a própria lista de clientes. É dele, e poder levá-la embora é o que o deixa confiar.

```ts src/infra/gaveta-spaces.ts
import { Readable } from 'node:stream'
import { createGzip } from 'node:zlib'
import { GetObjectCommand, type S3Client } from '@aws-sdk/client-s3'
import { Upload } from '@aws-sdk/lib-storage'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { Gaveta } from '../aplicacao/portas.ts'

/** O Spaces fala a língua do S3, então a biblioteca da AWS serve. Muda só o endereço. */
export const gavetaSpaces = (spaces: S3Client, balde: string): Gaveta => ({
  async guardar(nome, partes) {
    const Key = `${nome}.gz`
    const compactado = Readable.from(partes).pipe(createGzip())
    await new Upload({ client: spaces, params: { Bucket: balde, Key, Body: compactado, ContentType: 'application/gzip' } }).done()
    return getSignedUrl(spaces, new GetObjectCommand({ Bucket: balde, Key }), { expiresIn: 300 })
  },
})
```

O texto passa pelo compactador e sobe em pedaços. Um salão com cem mil marcações usa a mesma memória que um com cem.

O balde é privado. Quem recebe o link tem **cinco minutos**. O arquivo, com nome e telefone de clientes, é apagado em dois dias por uma regra do próprio Spaces, que está no [Terraform](/conceitos/agenda-de-bairro-na-digitalocean-custo). Se um dia o link vazar numa conversa antiga, não haverá nada atrás dele.

> [!nao] `setInterval` dentro do programa web
>
> Parece a mesma coisa e economiza os trinta e sete centavos. Com duas cópias, são dois relógios. E, a cada publicação, os dois recomeçam do zero: numa semana de muitas mudanças, a tarefa das três da manhã pode nunca rodar.

> [!atencao] O que o servidor falso não provou
>
> O teste da planilha usa um Spaces falso, escrito por nós, que guarda e devolve. Ele não confere assinatura nem prazo. Antes de abrir ao público, peça uma planilha de verdade, espere seis minutos e confirme que o link **deixou** de funcionar.
