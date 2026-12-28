> [!definicao]
>
> A **pirâmide de testes** é um jeito de gastar bem o tempo. Muitos testes de unidade, que levam milésimos. Alguns de integração, com o banco de verdade. Poucos de ponta a ponta, que sobem tudo. Quanto mais alto, mais caro cada teste, e mais parecido com a vida.

> [!analogia] As peneiras da obra
>
> A areia passa por uma peneira grossa, depois pela média, depois pela fina. Cada uma segura um tamanho de pedra. Usar três peneiras iguais dá trabalho em triplo, e a pedrinha que passou pela primeira **passa pelas outras duas**.

```animacao
peneiras-da-obra-observabilidade
```

## A base: unidade

```ts agenda/testes/unidade.test.ts
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { meses, recusar } from '../src/nucleo.ts'

const pedido = { cartao: '700', nascimento: '2026-06-15', vacina: 'gripe', dia: '2026-12-15', hora: '09:00' }

test('seis meses se completam no dia, e não na véspera', () => {
  assert.equal(meses('2026-06-15', '2026-12-15'), 6)
  assert.equal(meses('2026-06-15', '2026-12-14'), 5)
})
test('a idade conta no dia da vacina, e não no dia do pedido', () => {
  assert.equal(recusar(pedido, '2026-11-01'), null)
  assert.equal(recusar({ ...pedido, dia: '2026-12-14' }, '2026-11-01'), 'novo-demais')
})
test('hoje ainda vale, ontem não', () => {
  assert.equal(recusar(pedido, '2026-12-15'), null)
  assert.equal(recusar(pedido, '2026-12-16'), 'dia-passado')
})
test('vacina que não existe é recusada', () => {
  assert.equal(recusar({ ...pedido, vacina: 'gripee' }, '2026-11-01'), 'vacina-desconhecida')
})
```

Repare nas datas: sempre **o limite e o vizinho** dele. O bebê que completa seis meses no dia, e o que completa no dia seguinte. É na fronteira que `<` e `<=` são diferentes.

## O meio: integração

```ts agenda/testes/banco-de-teste.ts
import { readFileSync } from 'node:fs'
import { abrir } from '../src/banco.ts'

/** Banco vazio, com o esquema de verdade e um dia de vagas. */
export async function bancoLimpo() {
  const banco = abrir(process.env.BANCO_TESTE ?? 'postgres://postgres:treino@127.0.0.1:5432/postgres')
  await banco.pool.query('DROP SCHEMA public CASCADE; CREATE SCHEMA public')
  await banco.pool.query(readFileSync(new URL('../esquema.sql', import.meta.url), 'utf8'))
  await banco.pool.query("INSERT INTO horarios VALUES ('2030-01-10', '09:00', 3), ('2030-01-10', '10:00', 0)")
  return banco
}
```

```ts agenda/testes/integracao.test.ts
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import type { Banco } from '../src/banco.ts'
import { bancoLimpo } from './banco-de-teste.ts'

let banco: Banco
before(async () => { banco = await bancoLimpo() })
after(() => banco.pool.end())
const pedido = (cartao: string) => ({ cartao, nascimento: '1990-01-01', vacina: 'gripe', dia: '2030-01-10', hora: '09:00' })

test('vinte pessoas disputam três vagas, e só três conseguem', async () => {
  const respostas = await Promise.all(Array.from({ length: 20 }, (_, i) => banco.marcar(pedido(`c${i}`))))
  assert.equal(respostas.filter((r) => typeof r === 'object').length, 3)
  assert.equal(respostas.filter((r) => r === 'sem-vaga').length, 17)
  assert.equal((await banco.marcacoes('2030-01-10')).length, 3)
})
test('marcar de novo não gasta outra vaga', async () => {
  await banco.pool.query("UPDATE horarios SET livres = 2 WHERE hora = '10:00'")
  const repetido = { ...pedido('x'), hora: '10:00' }
  assert.equal(typeof (await banco.marcar(repetido)), 'object')
  assert.equal(await banco.marcar(repetido), 'ja-marcou')
  assert.deepEqual(await banco.vagas('2030-01-10'), [{ hora: '10:00', livres: 1 }])
})
test('aviso que falha continua na lista', async () => {
  await banco.avisar(async (cartao) => { if (cartao === 'x') throw new Error('fora do ar') })
  const { rows } = await banco.pool.query('SELECT cartao FROM marcacoes WHERE avisada_em IS NULL')
  assert.deepEqual(rows, [{ cartao: 'x' }])
})
```

Vinte pedidos ao mesmo tempo para três vagas. Nenhum banco de mentira mostraria se o `UPDATE` segura a disputa.

## O topo: ponta a ponta

```js testes/ponta.mjs
// Com o conjunto no ar: uma pessoa consulta, marca e recebe o aviso.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { setTimeout as dormir } from 'node:timers/promises'

const base = process.env.AGENDA ?? 'http://127.0.0.1:8080'
const dia = new Date(Date.now() + 5 * 86400_000).toISOString().slice(0, 10), cartao = `ponta-${Date.now()}`
const mandadas = () => JSON.parse(execFileSync('docker', ['compose', 'exec', '-T', 'sms', 'wget', '-qO-', 'http://127.0.0.1:3000'])).mandadas
const marcar = () => fetch(`${base}/marcacoes`, {
  method: 'POST', body: JSON.stringify({ cartao, nascimento: '1990-01-01', vacina: 'gripe', dia, hora: '09:00' }),
})

const antes = mandadas()
const vagas = await (await fetch(`${base}/vagas?dia=${dia}`)).json()
assert.ok(vagas.some((v) => v.hora === '09:00'), 'há vaga às nove')
assert.equal((await marcar()).status, 201, 'a primeira marcação entra')
assert.equal((await marcar()).status, 409, 'a segunda é recusada')
for (let i = 0; i < 20 && mandadas() === antes; i++) await dormir(500)
assert.ok(mandadas() > antes, 'o aviso saiu')
console.log('ok: consultou, marcou, não repetiu e foi avisada')
```

Um só caminho, o mais importante. Ele não repete as regras de idade: isso já foi perguntado lá embaixo, mil vezes mais barato.

## Quem pega o quê

Testes também precisam de teste. O programa abaixo estraga o código de um jeito por vez, roda as cinco camadas e desfaz o estrago:

```js medir/defeitos.mjs
// Planta um defeito por vez e pergunta a cada camada de testes se ela percebeu.
import { spawnSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const src = 'agenda/src/'
const defeitos = [
  ['nada (tudo certo)', 'nucleo.ts', '', ''],
  ['idade: < virou <=', 'nucleo.ts', '< minima', '<= minima'],
  ['dia: < virou <=', 'nucleo.ts', 'pedido.dia < hoje', 'pedido.dia <= hoje'],
  ['vaga sem conferir se há', 'banco.ts', 'AND hora = $2 AND livres > 0', 'AND hora = $2'],
  ['esqueceu o COMMIT', 'banco.ts', "await conexao.query('COMMIT')", ''],
  ['campo hora virou horario', 'banco.ts', 'vacina, hora FROM', 'vacina, hora AS horario FROM'],
  ['repetida responde 200', 'http.ts', "'ja-marcou': 409", "'ja-marcou': 200"],
  ['variável SMS com nome errado', 'main.ts', 'process.env.SMS!', 'process.env.SMS_URL!'],
  ['lista sem LIMIT', 'banco.ts', ' LIMIT 500', ''],
  ['SMS dentro da transação', 'banco.ts', "await conexao.query('COMMIT')", `if (process.env.SMS) {
          await fetch(process.env.SMS, { method: 'POST', body: JSON.stringify({ cartao }), signal: AbortSignal.timeout(5_000) })
          await conexao.query('UPDATE marcacoes SET avisada_em = now() WHERE id = $1', [rows[0].id])
        }
        await conexao.query('COMMIT')`],
]
const subir = 'docker compose up -d --build --wait --force-recreate -V agenda banco sms >/dev/null 2>&1'
const camadas = {
  unidade: 'cd agenda && npm run -s unidade',
  integração: 'cd agenda && npm run -s integracao',
  contrato: 'cd agenda && npm run -s contrato',
  ponta: `${subir}; node testes/ponta.mjs`,
  carga: `k6 run -q -e BASE=${process.env.AGENDA ?? 'http://127.0.0.1:8080'} medir/carga.js`,
}

const tempos = {}
console.log(''.padEnd(32) + Object.keys(camadas).map((c) => c.padStart(11)).join(''))
for (const [nome, arquivo, de, para] of defeitos.filter(([n]) => n.includes(process.argv[2] ?? ''))) {
  const certo = readFileSync(src + arquivo, 'utf8')
  if (!certo.includes(de)) throw new Error(`não achei "${de}" em ${arquivo}`)
  writeFileSync(src + arquivo, certo.replace(de, () => para))
  try {
    const linha = Object.entries(camadas).map(([camada, comando]) => {
      const inicio = Date.now(), { status } = spawnSync('bash', ['-c', comando], { stdio: 'ignore', timeout: 90_000 })
      ;(tempos[camada] ??= []).push(Date.now() - inicio)
      return (status === 0 ? '·' : 'PEGOU').padStart(11)
    })
    console.log(nome.padEnd(32) + linha.join(''))
  } finally {
    writeFileSync(src + arquivo, certo)
  }
}
console.log('tempo médio'.padEnd(32) + Object.values(tempos).map((t) => `${(t.reduce((a, b) => a + b) / t.length / 1000).toFixed(1)} s`.padStart(11)).join(''))
```

| Defeito plantado | Unidade | Integração | Contrato | Ponta | Carga |
| --- | --- | --- | --- | --- | --- |
| Idade: `<` virou `<=` | **pegou** | | | | |
| Dia: `<` virou `<=` | **pegou** | | | | |
| Vaga sem conferir se há | | **pegou** | | | |
| Esqueceu o `COMMIT` | | **pegou** | | **pegou** | |
| Campo `hora` virou `horario` | | | **pegou** | | |
| Marcação repetida responde 200 | | | | **pegou** | |
| Variável do SMS com nome errado | | | | **pegou** | |
| Lista sem `LIMIT` | | | | | **pegou** |
| SMS dentro da transação | | | | | |
| Tempo da camada | 0,2 s | 0,3 s | 0,3 s | 18 s | 20 s |

- **Cada camada tem um defeito que só ela viu.** Tirar qualquer uma deixa um buraco.
- **O preço sobe cem vezes** da base ao topo. Por isso as datas são testadas lá embaixo.
- **A última linha passou por todas.** Guarde-a: ela vai derrubar a agenda.

## Dois avisos que os testes nos deram

O teste de carga acusou a variável errada na primeira rodada, e o motivo era um defeito **nosso**. Quando o SMS falhava, o laço de avisos tentava de novo sem respirar e ocupava o banco. Agora ele conta quantos avisos **saíram**, e descansa se foram poucos.

O outro aviso foi sobre o próprio teste. No começo, a carga marcava todo mundo no **mesmo horário**, e então a última linha era pega: a vaga ficava trancada enquanto o SMS respondia. Espalhamos as pessoas pela agenda, como na vida real, e o defeito passou em quatro de cinco voltas. A quinta falhou, e não sabemos se foi por ele ou por ruído da máquina. **O formato da carga decide o que ela enxerga.**

> [!nao] Cobertura de 100%
>
> Cobertura diz que a linha **foi executada**, e não que alguém conferiu o resultado. O defeito “esqueceu o COMMIT” passa por todas as linhas do teste de unidade sem nenhuma reclamação. Plantar defeitos mede o que a cobertura não mede.

> [!atencao] Ferramentas fazem isso sozinhas
>
> O nome da técnica é **teste de mutação**. O Stryker, para JavaScript e TypeScript, troca operadores e apaga linhas aos milhares. Comece à mão, com dez defeitos que já aconteceram na sua equipe: eles dizem mais sobre você.
