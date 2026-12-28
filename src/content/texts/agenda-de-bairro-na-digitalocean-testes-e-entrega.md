> [!definicao]
>
> Um teste com **banco falso** prova que o programa chamou o banco. Um teste com **banco de verdade** prova que o horário não se repete. Neste projeto, a regra mais importante mora no banco, então só o segundo serve.

> [!analogia] A água na laje
>
> Antes de pôr o piso, o pedreiro tampa os ralos e **enche a laje de água**. Deixa três dias. Se houver um furo, a mancha aparece no teto de baixo, enquanto consertar custa um balde de massa. Ninguém olha a laje seca e diz que ela não vaza.

```animacao
agua-na-laje-digitalocean
```

## Um banco que nasce com o teste

```ts testes/apoio.ts
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtemp } from 'node:fs/promises'
import { createServer, type IncomingMessage } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import EmbeddedPostgres from 'embedded-postgres'
import type pg from 'pg'
import { abrirBanco } from '../src/infra/banco.ts'

/** Um PostgreSQL de verdade, com o aperto do plano de 1 GiB: 25 conexões, 3 delas reservadas. */
export async function ligarBanco(porta: number) {
  const servidor = new EmbeddedPostgres({
    databaseDir: await mkdtemp(join(process.env.PASTA_DO_BANCO ?? tmpdir(), 'encaixe-')),
    port: porta,
    user: 'doadmin',
    password: 'lab',
    persistent: false,
    autoRehydrateSymlinks: true,
    initdbFlags: ['--encoding=UTF8', '--locale=C'],
    postgresFlags: ['-c', 'max_connections=25', '-c', 'listen_addresses=127.0.0.1', '-c', 'unix_socket_directories='],
    onLog() {},
    onError() {},
  })
  await servidor.initialise()
  await servidor.start()
  const direto = `postgresql://doadmin:lab@127.0.0.1:${porta}/postgres`
  const dono = abrirBanco(direto, { max: 2 })
  await dono.query("create role web login password 'lab'")
  execFileSync('node', ['src/migrar.ts'], { env: { ...process.env, DATABASE_URL_DIRETA: direto } })
  return {
    dono,
    // Com o PgBouncer na frente, os mesmos testes passam por ele.
    endereco: `postgresql://web:lab@127.0.0.1:${process.env.PORTA_DO_POOL ?? porta}/postgres`,
    async desligar() {
      await dono.end()
      await servidor.stop()
    },
  }
}

export async function abrirNegocio(dono: pg.Pool, apelido: string, fuso = 'America/Sao_Paulo') {
  const { rows } = await dono.query<{ id: string }>('insert into negocio (apelido, nome, fuso) values ($1, $2, $3) returning id', [
    apelido,
    `Salão ${apelido}`,
    fuso,
  ])
  const { id } = rows[0]!
  await dono.query('insert into acesso values ($1, $2)', [createHash('sha256').update(`cracha-${apelido}`).digest(), id])
  await dono.query("insert into servico values ($1, 'corte', 'Corte', 45), ($1, 'barba', 'Barba', 30)", [id])
  for (const [quem, nome] of [['lia', 'Lia'], ['rui', 'Rui'], ['ivo', 'Ivo']]) {
    await dono.query("insert into profissional values ($1, $2, $3, '09:00', '18:00', '{1,2,3,4,5,6}')", [id, quem, nome])
  }
  return id
}

/** Um servidor falso: anota o que chega e responde o que o teste mandar. */
export async function servidorFalso(responder: (pedido: IncomingMessage, corpo: Buffer) => { status: number; corpo?: Buffer }) {
  const servidor = createServer(async (pedido, resposta) => {
    const { status, corpo } = responder(pedido, Buffer.concat(await pedido.toArray()))
    resposta.writeHead(status).end(corpo)
  })
  await new Promise<void>((pronto) => servidor.listen(0, '127.0.0.1', pronto))
  return {
    endereco: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`,
    desligar: () => new Promise((fim) => servidor.close(fim)),
  }
}
```

O pacote `embedded-postgres` traz o programa oficial do PostgreSQL. Cada arquivo de teste cria uma pasta, liga o banco, roda as **mesmas migrações** da produção e apaga tudo no fim. Não precisa de Docker nem de instalar nada no sistema. Os dezesseis testes levam menos de cinco segundos.

O limite de 25 conexões é de propósito. Três ficam reservadas, e sobram as **22** do plano de 1 GiB. Um programa que abre conexões demais falha aqui, e não na nuvem.

## Os testes

```ts testes/dominio.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pedacos, vagasDoDia } from '../src/dominio/agenda.ts'
import { criarVez, MuitaGente } from '../src/infra/vez.ts'

const lia = { id: 'lia', nome: 'Lia', abre: '09:00', fecha: '11:00', dias: [1, 2, 3, 4, 5] }
const base = { profissional: lia, fuso: 'America/Sao_Paulo', minutos: 45, ocupados: new Set<number>(), agora: 0 }
const segunda = Temporal.PlainDate.from('2027-03-01')
const horas = (vagas: number[], fuso = base.fuso) =>
  vagas.map((v) => Temporal.Instant.fromEpochMilliseconds(v).toZonedDateTimeISO(fuso).toPlainTime().toString().slice(0, 5))

test('o último horário é o que ainda termina antes de fechar', () => {
  assert.deepEqual(horas(vagasDoDia({ ...base, dia: segunda })), ['09:00', '09:15', '09:30', '09:45', '10:00', '10:15'])
})

test('um atendimento às 10h tira também os horários que esbarram nele', () => {
  const dezHoras = Date.parse('2027-03-01T10:00:00-03:00')
  const vagas = vagasDoDia({ ...base, dia: segunda, ocupados: new Set(pedacos(dezHoras, 30)) })
  assert.deepEqual(horas(vagas), ['09:00', '09:15'])
})

test('folga não tem vaga, e hora que já passou também não', () => {
  assert.deepEqual(vagasDoDia({ ...base, dia: segunda.add({ days: 5 }) }), [])
  const agora = Date.parse('2027-03-01T09:50:00-03:00')
  assert.deepEqual(horas(vagasDoDia({ ...base, dia: segunda, agora })), ['10:00', '10:15'])
})

test('nove horas em Manaus não são nove horas em São Paulo', () => {
  const [emManaus] = vagasDoDia({ ...base, dia: segunda, fuso: 'America/Manaus' })
  assert.equal(new Date(emManaus!).toISOString(), '2027-03-01T13:00:00.000Z')
})

test('cada negócio usa no máximo dois lugares, e a espera tem fim', async () => {
  const naVez = criarVez(2, 3)
  let juntos = 0
  let pico = 0
  const trabalho = async () => {
    pico = Math.max(pico, ++juntos)
    await new Promise((r) => setTimeout(r, 5))
    juntos--
  }
  const respostas = await Promise.allSettled(Array.from({ length: 8 }, () => naVez('salao', trabalho)))
  assert.equal(pico, 2)
  assert.equal(respostas.filter((r) => r.status === 'rejected' && r.reason instanceof MuitaGente).length, 3)
  await naVez('salao', trabalho) // a fila esvaziou e voltou a aceitar
})
```

```ts testes/agenda.test.ts
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { gunzipSync } from 'node:zlib'
import { S3Client } from '@aws-sdk/client-s3'
import type pg from 'pg'
import { abrirBanco } from '../src/infra/banco.ts'
import { gavetaSpaces } from '../src/infra/gaveta-spaces.ts'
import { negociosPostgres } from '../src/infra/negocios-postgres.ts'
import { criarWeb } from '../src/web.ts'
import { abrirNegocio, ligarBanco, servidorFalso } from './apoio.ts'

const agora = () => Date.parse('2027-03-01T08:00:00-03:00') // segunda-feira
const arquivos = new Map<string, Buffer>()
let banco: Awaited<ReturnType<typeof ligarBanco>>
let spaces: Awaited<ReturnType<typeof servidorFalso>>
let web: ReturnType<typeof criarWeb>
let outraCopia: ReturnType<typeof criarWeb>
let conexoes: pg.Pool[]

before(async () => {
  banco = await ligarBanco(25601)
  spaces = await servidorFalso((pedido, corpo) => {
    const nome = pedido.url!.split('?')[0]!
    if (pedido.method === 'PUT') arquivos.set(nome, corpo)
    return { status: 200, corpo: arquivos.get(nome) }
  })
  const s3 = new S3Client({
    endpoint: spaces.endereco,
    region: 'us-east-1',
    forcePathStyle: true,
    credentials: { accessKeyId: 'lab', secretAccessKey: 'lab' },
  })
  conexoes = [abrirBanco(banco.endereco), abrirBanco(banco.endereco)]
  const copias = conexoes.map((c) => criarWeb({ negocios: negociosPostgres(c), gaveta: gavetaSpaces(s3, 'encaixe'), agora }))
  web = copias[0]!
  outraCopia = copias[1]!
  await abrirNegocio(banco.dono, 'flor')
  await abrirNegocio(banco.dono, 'navalha')
})

after(async () => {
  await Promise.all(conexoes.map((c) => c.end()))
  await banco.desligar()
  await spaces.desligar()
})

let numero = 0
const marcar = (hora: string, extra: Record<string, string> = {}, onde = web, chave = `chave-${++numero}`) =>
  onde.request(`/n/${extra.negocio ?? 'flor'}/marcacoes`, {
    method: 'POST',
    headers: { 'idempotency-key': chave, 'content-type': 'application/json' },
    body: JSON.stringify({
      profissional: 'lia',
      servico: 'corte',
      cliente: 'Bia',
      telefone: '+5511900000000',
      inicio: `2027-03-02T${hora}:00-03:00`,
      ...extra,
    }),
  })
const contar = async (tabela: string) => (await banco.dono.query(`select count(*)::int as n from ${tabela}`)).rows[0].n

test('trinta pessoas no mesmo horário, em duas cópias do programa: uma fica com ele', async () => {
  const respostas = await Promise.all(Array.from({ length: 30 }, (_, i) => marcar('10:00', {}, i % 2 ? web : outraCopia)))
  const estados = respostas.map((r) => r.status)
  assert.equal(estados.filter((s) => s === 201).length, 1)
  assert.equal(estados.filter((s) => s === 409).length, 29)
  assert.equal(await contar('ocupado'), 3) // 45 minutos, três quartos de hora
})

test('horário que esbarra em outro é recusado, e o que encosta passa', async () => {
  assert.equal((await marcar('10:30', { servico: 'barba' })).status, 409)
  assert.equal((await marcar('10:45', { servico: 'barba' })).status, 201)
})

test('o celular perdeu a resposta e mandou de novo: é a mesma marcação', async () => {
  const [a, b] = await Promise.all([marcar('14:00', {}, web, 'repetida'), marcar('14:00', {}, outraCopia, 'repetida')])
  assert.deepEqual([a.status, b.status], [201, 201])
  assert.deepEqual(await a.json(), await b.json())
})

test('cancelar devolve o horário', async () => {
  const { id } = (await (await marcar('16:00')).json()) as { id: string }
  assert.equal((await web.request(`/n/navalha/marcacoes/${id}`, { method: 'DELETE' })).status, 404) // outro negócio
  assert.equal((await web.request(`/n/flor/marcacoes/${id}`, { method: 'DELETE' })).status, 204)
  assert.equal((await marcar('16:00')).status, 201)
})

test('fora do expediente, no passado ou no domingo: não', async () => {
  for (const inicio of ['2027-03-02T17:30:00-03:00', '2026-01-05T10:00:00-03:00', '2027-03-07T10:00:00-03:00', 'amanhã']) {
    assert.equal((await marcar('10:00', { inicio })).status, 422, inicio)
  }
})

test('marcar numa cópia muda a resposta guardada na outra', async () => {
  const ver = (etag = '') => outraCopia.request('/n/flor/vagas?servico=corte&dias=7', { headers: { 'if-none-match': etag } })
  const etag = (await ver()).headers.get('etag')!
  assert.equal((await ver(etag)).status, 304)
  assert.equal((await marcar('09:00', { profissional: 'rui' })).status, 201)
  const nova = await ver(etag)
  assert.equal(nova.status, 200)
  const { dias } = (await nova.json()) as { dias: { equipe: { id: string; vagas: string[] }[] }[] }
  assert.equal(dias[1]!.equipe.find((e) => e.id === 'rui')!.vagas[0], '2027-03-02T12:45:00.000Z')
})

test('a planilha do dono traz só o que é dele, e nome não vira fórmula', async () => {
  await marcar('11:00', { negocio: 'navalha', cliente: '=HYPERLINK("http://golpe.example")' })
  const pedir = (cracha: string) => web.request('/painel/exportar', { method: 'POST', headers: { authorization: `Bearer ${cracha}` } })
  assert.equal((await pedir('inventado')).status, 401)
  const { link } = (await (await pedir('cracha-navalha')).json()) as { link: string }
  assert.match(link, /X-Amz-Expires=300/)
  const linhas = gunzipSync(Buffer.from(await (await fetch(link)).arrayBuffer())).toString().trim().split('\n')
  assert.equal(linhas.length, 2)
  assert.ok(linhas[1]!.startsWith('"2027-03-02T11:00:00";"lia";"corte";"\'=HYPERLINK(""http'))
})

test('o usuário do programa não apaga marcação nem mexe em tabela', async () => {
  for (const comando of ['delete from marcacao', 'drop table ocupado', "update negocio set nome = 'x'"]) {
    await assert.rejects(conexoes[0]!.query(comando), /permission denied|must be owner/)
  }
})
```

Um deles nos pegou. O teste do horário inválido manda a palavra "amanhã" no lugar da data. O programa respondia 500, "falha nossa", quando devia dizer 422, "pedido errado". Parece pouco, mas cada 500 falso é um alarme às três da manhã.

A infraestrutura também tem os seus:

```hcl infra/tests/base.tftest.hcl
# O provedor é de mentira: nada é criado e nada é cobrado.
mock_provider "digitalocean" {}

run "o_banco_fica_no_plano_barato_e_na_rede_privada" {
  assert {
    condition     = digitalocean_database_cluster.banco.size == "db-s-1vcpu-1gb" && digitalocean_database_cluster.banco.node_count == 1
    error_message = "Mudar o plano muda a conta do mês. Faça isso de propósito, e atualize este teste."
  }
  assert {
    condition     = digitalocean_database_cluster.banco.region == digitalocean_vpc.privada.region
    error_message = "Banco e rede privada precisam estar no mesmo datacenter."
  }
}

run "sobra_conexao_para_a_migracao" {
  assert {
    condition     = digitalocean_database_connection_pool.web.size <= 18 && digitalocean_database_connection_pool.web.mode == "transaction"
    error_message = "O pool não pode ficar com todas as conexões."
  }
}

run "pool_guloso_e_barrado" {
  command = plan
  variables {
    tamanho_do_pool = 22
  }
  expect_failures = [var.tamanho_do_pool]
}

run "planilha_e_privada_e_some_sozinha" {
  assert {
    condition     = digitalocean_spaces_bucket.planilhas.acl == "private"
    error_message = "A planilha tem nome e telefone de clientes."
  }
  assert {
    condition     = one(one(digitalocean_spaces_bucket.planilhas.lifecycle_rule).expiration).days <= 7
    error_message = "Exportação antiga precisa sumir."
  }
  assert {
    condition     = one(digitalocean_spaces_key.web.grant).permission == "readwrite" && one(digitalocean_spaces_key.web.grant).bucket == "encaixe-planilhas"
    error_message = "A chave do programa vale para um balde só."
  }
}

run "depois_da_primeira_publicacao_so_o_app_entra" {
  variables {
    enderecos_do_app = ["10.60.0.5"]
  }
  assert {
    condition     = [for r in digitalocean_database_firewall.so_o_app[0].rule : r.value] == ["10.60.0.5"]
    error_message = "A lista do banco precisa ter só o app."
  }
}
```

O primeiro teste é sobre **dinheiro**. Quem trocar o plano do banco precisa mudar o teste junto, e a mudança aparece na revisão.

## Ligar e desligar

```ts src/ambiente.ts
export function precisa(nome: string): string {
  const valor = process.env[nome]
  if (!valor) throw new Error(`falta a variável ${nome}`)
  return valor
}
```

```ts src/servidor.ts
import { S3Client } from '@aws-sdk/client-s3'
import { serve } from '@hono/node-server'
import { precisa } from './ambiente.ts'
import { abrirBanco } from './infra/banco.ts'
import { gavetaSpaces } from './infra/gaveta-spaces.ts'
import { negociosPostgres } from './infra/negocios-postgres.ts'
import { criarWeb } from './web.ts'

const banco = abrirBanco(precisa('DATABASE_URL'), { ca: process.env.CA_DO_BANCO })
const spaces = new S3Client({
  endpoint: precisa('SPACES_ENDERECO'),
  region: 'us-east-1', // o Spaces ignora, mas a biblioteca exige uma região
  credentials: { accessKeyId: precisa('SPACES_CHAVE'), secretAccessKey: precisa('SPACES_SEGREDO') },
})
const web = criarWeb({ negocios: negociosPostgres(banco), gaveta: gavetaSpaces(spaces, precisa('SPACES_BALDE')) })
const servidor = serve({ fetch: web.fetch, port: Number(process.env.PORT ?? 8080) })

// Na troca de versão, o App Platform manda SIGTERM. Terminamos o que começou e só então saímos.
process.once('SIGTERM', () => {
  servidor.close(async () => {
    await banco.end()
    process.exit(0)
  })
})
```

```ts src/migrar.ts
// Roda antes de cada versão nova. Usa o banco direto, e não o pool, por causa da trava.
import { readdir, readFile } from 'node:fs/promises'
import { precisa } from './ambiente.ts'
import { abrirBanco, transacao } from './infra/banco.ts'

const banco = abrirBanco(precisa('DATABASE_URL_DIRETA'), { max: 1, ca: process.env.CA_DO_BANCO })
const pasta = new URL('../sql/', import.meta.url)

await transacao(banco, async (c) => {
  await c.query('select pg_advisory_xact_lock(42)') // duas publicações juntas: a segunda espera
  await c.query('create table if not exists migracao (nome text primary key, feita_em timestamptz default now())')
  const { rows } = await c.query<{ nome: string }>('select nome from migracao')
  const feitas = new Set(rows.map((r) => r.nome))
  for (const nome of (await readdir(pasta)).sort()) {
    if (feitas.has(nome)) continue
    await c.query(await readFile(new URL(nome, pasta), 'utf8'))
    await c.query('insert into migracao (nome) values ($1)', [nome])
    console.log('feita:', nome)
  }
})
await banco.end()
```

Ao receber `SIGTERM`, o programa para de aceitar pedidos, termina os que começou e fecha o banco. Provamos com o processo de verdade: ele saiu com código 0.

A migração roda como tarefa `PRE_DEPLOY`. Se falhar, a versão nova não entra. Lembre que a versão **antiga** ainda está no ar nessa hora: acrescente colunas primeiro e apague as velhas só na publicação seguinte.

## Publicar pela primeira vez

```bash
npm ci && npm run tipos && npm test

cd infra
terraform init && terraform validate && terraform test
terraform apply
cd ..

doctl apps spec validate .do/app.yaml
doctl apps create --spec .do/app.yaml --wait
```

Antes do `create`, troque o número da rede no `app.yaml` pela saída `rede`. Os três valores do tipo `SECRET` são preenchidos no painel, como mostra o artigo de [variáveis](/conceitos/variaveis-no-app-platform). O programa se recusa a ligar sem eles, então a primeira tentativa pode falhar até você preencher.

Depois, feche a porta do banco:

```bash
doctl apps get ID_DO_APP --output json | grep -A2 egress_ips
terraform -chdir=infra apply \
  -var 'enderecos_do_app=["10.60.0.5"]' \
  -var endereco_publico=https://encaixe.example/saude \
  -var 'avisar=["plantao@encaixe.example"]'
```

A partir daí, só o app entra. O seu computador também fica de fora, e isso é bom.

Executamos os testes, o `validate` e o `terraform test`. O `doctl apps spec validate` rodou com `--schema-only`, que confere só o formato. O `apply` e o `create` pedem conta e **não foram executados**.

## Antes de abrir ao público

- [ ] De fora, tentei conectar no banco com a senha certa e fui recusado.
- [ ] Entrei com o crachá de um negócio e não achei nada de outro.
- [ ] Duas pessoas marcaram o mesmo horário juntas, em dois celulares.
- [ ] O link de uma planilha parou de abrir depois de cinco minutos.
- [ ] Derrubei uma cópia do programa, e a página continuou no ar.
- [ ] Recebi o aviso de "fora do ar" no e-mail do plantão.
- [ ] [Restaurei a cópia do banco](/conceitos/backup-de-banco-na-digitalocean) num cluster novo e contei as marcações.
- [ ] Liguei o alerta de gasto, com 50%, 80% e 100% do orçamento.
- [ ] A primeira fatura bateu com a tabela, inclusive a linha da tarefa agendada.

## Para ir além

1. **Segunda tranca.** Ligue a [segurança por linha](/conceitos/multi-tenant-no-postgresql) no PostgreSQL. Atenção ao pool: a identidade do negócio precisa ser dita **dentro** de cada transação.
2. **Remarcar.** Trocar de horário sem o risco de perder o antigo e não ganhar o novo. As duas coisas cabem numa transação só? Em que ordem?
3. **Mudança de casa.** Mova um negócio grande para um banco próprio, com a agenda no ar. O que fazer com as marcações que chegam durante a cópia?

## O que ficou de fora

A tela, o login do dono, a cobrança da mensalidade, os feriados, a proteção contra robôs que marcam por diversão e o cadastro de equipe e serviços. O último precisa subir a versão da agenda, como avisa o [artigo dos horários](/conceitos/agenda-de-bairro-na-digitalocean-vagas).

> [!nao] Testar com outro banco porque é mais fácil
>
> SQLite na memória é rápido e não tem o mesmo jeito de esperar por uma linha ocupada. O teste passa, e a produção falha justamente na disputa. Se a regra depende do banco, o teste usa **aquele** banco.

> [!atencao] Quando este desenho não serve
>
> Dados de saúde, exigência de guardar tudo no Brasil ou clientes que pedem auditoria própria mudam as contas. Aí o preço deixa de ser o primeiro critério. Este projeto é para quem precisa **começar** pequeno sem se arrepender depois.
