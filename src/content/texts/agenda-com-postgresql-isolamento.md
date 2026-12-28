> [!definicao]
>
> **Segurança por linha** (*row-level security*, RLS) é um filtro que o próprio banco acrescenta a toda consulta. O programa pede “todas as consultas” e recebe **só as da clínica dele**.

> [!analogia] O óculos do escape room
>
> Cada jogador recebe um óculos colorido. Na mesma parede, o de vermelho lê uma pista e o de azul lê outra. Ninguém precisa pedir “não olhe a pista azul”: com aquele óculos, ela **não aparece**. O banco entrega o óculos quando a transação começa.

```animacao
oculos-coloridos-postgresql
```

## O esquecimento que vira notícia

Um sistema com várias clínicas tem centenas de consultas SQL. Todas precisam de `WHERE clinica_id = …`. Basta **uma** sem o filtro para mostrar pacientes de outra clínica. E ninguém percebe no teste, porque o resultado parece normal.

Com RLS, esquecer deixa de ser perigoso.

```sql sql/003-isolamento.sql
-- Quem atende as clínicas não é dono de nada e só enxerga a clínica da vez.
DO $$ BEGIN
  IF to_regrole('agenda_app') IS NULL THEN CREATE ROLE agenda_app; END IF;
  IF to_regrole('agenda_lembretes') IS NULL THEN CREATE ROLE agenda_lembretes; END IF;
END $$;

GRANT SELECT ON clinicas, profissionais, vinculos TO agenda_app;
GRANT SELECT, INSERT, UPDATE ON pacientes TO agenda_app;
GRANT SELECT, INSERT, UPDATE ON consultas TO agenda_app; -- só na mãe: as partições ficam fechadas
GRANT INSERT, UPDATE, DELETE, SELECT (consulta_id) ON lembretes TO agenda_app; -- grava o telefone, mas não lê
GRANT SELECT, UPDATE, DELETE ON lembretes TO agenda_lembretes;

-- Sem clínica definida, a função devolve NULL, e NULL não é igual a nada: ninguém vê linha nenhuma.
CREATE FUNCTION clinica_da_vez() RETURNS int LANGUAGE sql STABLE
  RETURN nullif(current_setting('agenda.clinica', true), '')::int;

ALTER TABLE vinculos ENABLE ROW LEVEL SECURITY;
ALTER TABLE pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE consultas ENABLE ROW LEVEL SECURITY;

-- Com o (SELECT …), a clínica é perguntada uma vez no começo, e a resposta serve para todas as linhas.
CREATE POLICY so_a_minha ON vinculos TO agenda_app USING (clinica_id = (SELECT clinica_da_vez()));
CREATE POLICY so_a_minha ON pacientes TO agenda_app USING (clinica_id = (SELECT clinica_da_vez()));
CREATE POLICY so_a_minha ON consultas TO agenda_app USING (clinica_id = (SELECT clinica_da_vez()));
```

São duas pessoas do banco, com poderes diferentes:

| Papel | Pode | Não pode |
| --- | --- | --- |
| `agenda_app` | Ver e gravar a clínica da vez | Apagar consultas, ler telefones dos lembretes, abrir partições |
| `agenda_lembretes` | Cuidar da fila de lembretes | Ver consultas e pacientes |

O dono das tabelas **escapa** do RLS. Por isso o programa nunca entra como dono. Só a migração entra.

## Dizer qual é a clínica

```ts src/infra/banco.ts
import pg from 'pg'

export const abrirBanco = (url: string, max = 10) =>
  new pg.Pool({
    connectionString: url,
    max,
    connectionTimeoutMillis: 3_000,
    // Consulta esquecida não segura trava para sempre. O JIT só compensa em relatório demorado.
    options: '-c statement_timeout=5s -c idle_in_transaction_session_timeout=10s -c jit=off',
  })
export type Banco = pg.Pool

export const codigoDoErro = (erro: unknown) => (erro instanceof pg.DatabaseError ? erro.code : undefined)
const TENTE_DE_NOVO = new Set(['40001', '40P01']) // conflito de versões e abraço mortal

/** Abre uma transação que só enxerga uma clínica. */
export async function naClinica<T>(banco: Banco, clinica: number, fazer: (c: pg.PoolClient) => Promise<T>): Promise<T> {
  for (let tentativa = 1; ; tentativa++) {
    const conexao = await banco.connect()
    let estragada = false
    try {
      await conexao.query('BEGIN')
      // O true vale por "só nesta transação": a próxima pessoa não herda a clínica desta.
      await conexao.query("SELECT set_config('agenda.clinica', $1, true)", [String(clinica)])
      const resultado = await fazer(conexao)
      await conexao.query('COMMIT')
      return resultado
    } catch (erro) {
      await conexao.query('ROLLBACK').catch(() => (estragada = true))
      if (tentativa === 3 || !TENTE_DE_NOVO.has(codigoDoErro(erro) ?? '')) throw erro
    } finally {
      conexao.release(estragada)
    }
  }
}
```

O terceiro argumento do `set_config`, o `true`, quer dizer “vale até o fim desta transação”. É a parte mais importante do arquivo. As conexões ficam num **grupo** (*pool*) e passam de mão em mão. Sem o `true`, a próxima pessoa receberia a conexão **com o óculos da anterior**.

O laço cuida dos erros `40001` e `40P01`, em que o banco pede para tentar de novo. São até três tentativas.

## A trava que vê mais do que você

A Dra. Lia atende no Centro e na Praia. O Centro marcou 10h. A Praia olha a agenda e **vê 10h livre**, porque não enxerga o Centro. Ao gravar, recebe “esse horário acabou de ser ocupado”.

Isso está certo. A restrição olha todas as linhas, com ou sem óculos. E a mensagem conta só o necessário: há algo ali, e não quem, nem onde.

## Aplicar as mudanças

```ts src/infra/migrar.ts
import { readdir, readFile } from 'node:fs/promises'
import pg from 'pg'

const pasta = new URL('../../sql/', import.meta.url)

/** Aplica os arquivos que faltam, em ordem, uma vez cada. */
export async function migrar(url: string, senhas: { app: string; lembretes: string }) {
  const banco = new pg.Client(url)
  await banco.connect()
  try {
    await banco.query('BEGIN')
    // Dois servidores ligando juntos: o segundo espera o primeiro terminar.
    await banco.query("SELECT pg_advisory_xact_lock(hashtext('migracoes'))")
    await banco.query('CREATE TABLE IF NOT EXISTS migracoes (arquivo text PRIMARY KEY, em timestamptz DEFAULT now())')
    const { rows } = await banco.query('SELECT arquivo FROM migracoes')
    const feitas = new Set(rows.map((r) => r.arquivo))
    for (const arquivo of (await readdir(pasta)).sort()) {
      if (feitas.has(arquivo)) continue
      await banco.query(await readFile(new URL(arquivo, pasta), 'utf8'))
      await banco.query('INSERT INTO migracoes (arquivo) VALUES ($1)', [arquivo])
      console.log(`Aplicado: ${arquivo}`)
    }
    for (const [papel, senha] of [['agenda_app', senhas.app], ['agenda_lembretes', senhas.lembretes]])
      await banco.query(`ALTER ROLE ${papel} LOGIN PASSWORD ${pg.escapeLiteral(senha)}`)
    await banco.query("SELECT criar_particoes(current_date, (current_date + interval '6 months')::date)")
    await banco.query('COMMIT')
  } finally {
    await banco.end()
  }
}
```

```ts src/migrar.ts
import { migrar } from './infra/migrar.ts'

const { DONO_URL, SENHA_APP, SENHA_LEMBRETES } = process.env
if (!DONO_URL || !SENHA_APP || !SENHA_LEMBRETES) throw new Error('Defina DONO_URL, SENHA_APP e SENHA_LEMBRETES')
await migrar(DONO_URL, { app: SENHA_APP, lembretes: SENHA_LEMBRETES })
console.log('Banco em dia')
```

Se dois servidores ligarem juntos, a trava faz o segundo esperar. Ele acorda, vê que está tudo aplicado e segue. E como tudo roda numa transação, um arquivo com erro não deixa o banco pela metade.

## A prova

```ts testes/agenda.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { naParede } from '../src/dominio/consulta.ts'
import { app, dono, hora, pedido, rede } from './base.ts'

const centro = rede.recepcao(1)
const praia = rede.recepcao(2)
const { dia } = naParede(hora('10:00'))

test('100 pessoas no mesmo horário: uma consegue', async () => {
  const respostas = await Promise.allSettled(Array.from({ length: 100 }, (_, i) => centro.marcar(pedido('10:00', { minutos: 10 + (i % 5) * 5 }))))
  assert.equal(respostas.filter((r) => r.status === 'fulfilled').length, 1)
  assert.ok(respostas.every((r) => r.status === 'fulfilled' || r.reason.motivo === 'ocupado'))
  assert.equal((await dono.query('SELECT count(*)::int AS n FROM lembretes')).rows[0].n, 1)
})

test('encostar pode, sobrepor não', async () => {
  await centro.marcar(pedido('10:00'))
  await centro.marcar(pedido('10:30')) // começa no minuto em que a outra termina
  await assert.rejects(centro.marcar(pedido('10:55')), { motivo: 'ocupado' })
})

test('o mesmo pedido, repetido, marca uma vez', async () => {
  const repetido = pedido('10:00')
  await centro.marcar(repetido)
  await centro.marcar(repetido)
  assert.equal((await centro.doDia(dia)).length, 1)
})

test('cancelar libera o horário, e remarcar leva o lembrete junto', async () => {
  const primeira = pedido('10:00')
  await centro.marcar(primeira)
  await centro.cancelar(primeira.id)
  const segunda = pedido('10:00')
  await centro.marcar(segunda)
  await centro.remarcar({ ...segunda, inicio: hora('15:00') })
  const { rows } = await dono.query('SELECT texto FROM lembretes')
  assert.equal(rows.length, 1)
  assert.match(rows[0].texto, /às 15:00/)
})

test('uma clínica não vê a outra, mas a médica não se divide em duas', async () => {
  await centro.marcar(pedido('10:00'))
  assert.equal((await praia.doDia(dia)).length, 0)
  // A Dra. Lia atende nas duas. A trava enxerga o que a clínica da praia não enxerga.
  await assert.rejects(praia.marcar(pedido('10:00', { paciente: 200 })), { motivo: 'ocupado' })
  await assert.rejects(centro.marcar(pedido('14:00', { paciente: 200 })), { motivo: 'desconhecido' })
})

test('esquecer de dizer a clínica devolve nada, e a partição não abre pela porta dos fundos', async () => {
  await centro.marcar(pedido('10:00'))
  assert.equal((await app.query('SELECT * FROM consultas')).rowCount, 0)
  const particao = `consultas_${dia.slice(0, 7).replace('-', '_')}`
  await assert.rejects(app.query(`SELECT * FROM ${particao}`), /permission denied/)
})

test('os buracos da agenda', async () => {
  await centro.marcar(pedido('08:00', { minutos: 120 }))
  await centro.marcar(pedido('10:20', { minutos: 40 }))
  await centro.marcar(pedido('08:00', { profissional: 11, minutos: 240 }))
  const vagas = await centro.livres({ especialidade: 'cardiologia', de: dia, ate: dia, minutos: 30 })
  assert.deepEqual(
    vagas.map((v) => `${v.nome} ${naParede(v.inicio).hora}-${naParede(v.fim).hora}`),
    ['Dra. Lia 11:00-18:00', 'Dr. Rui 12:00-18:00'], // o buraco de 20 minutos não serve
  )
})
```

> [!nao] Dar permissão nas partições
>
> `GRANT … ON ALL TABLES` parece prático e abre a porta dos fundos. A regra de RLS está na tabela mãe. Quem consulta `consultas_2027_01` **direto** passa por fora dela. Dê permissão só na mãe.

> [!atencao] RLS não substitui o login
>
> O banco acredita no número que o programa informa. Se o programa ler a clínica de um campo que a pessoa digita, o óculos vai para o rosto errado. O número precisa vir da sessão autenticada.
