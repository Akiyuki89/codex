> [!definicao]
>
> Código fácil de testar é código que **recebe** o que precisa, em vez de ir buscar. Se a regra lê o relógio e o banco por conta própria, cada teste precisa mexer no relógio e no banco. Se ela recebe os valores, o teste é uma linha.

> [!analogia] O motor na bancada
>
> O mecânico tira o motor do carro e o liga na bancada, com um tanque pequeno e uma chave. Em dez minutos, sabe se o defeito é dele. Se o motor fosse soldado na lataria, cada teste exigiria **dar uma volta no quarteirão**.

```animacao
motor-na-bancada-observabilidade
```

## A regra

```ts agenda/src/nucleo.ts
export type Pedido = { cartao: string; nascimento: string; vacina: string; dia: string; hora: string }
export type Motivo = 'vacina-desconhecida' | 'dia-passado' | 'novo-demais' | 'sem-vaga' | 'ja-marcou'

const IDADE_MINIMA_EM_MESES: Record<string, number> = { gripe: 6, 'febre-amarela': 9, hpv: 9 * 12 }

/** Meses completos entre duas datas no formato 2026-12-31. */
export function meses(de: string, ate: string): number {
  const [a1, m1, d1] = de.split('-').map(Number), [a2, m2, d2] = ate.split('-').map(Number)
  return (a2 - a1) * 12 + (m2 - m1) - (d2 < d1 ? 1 : 0)
}

/** O que dá para recusar sem olhar o banco. */
export function recusar(pedido: Pedido, hoje: string): Motivo | null {
  const minima = IDADE_MINIMA_EM_MESES[pedido.vacina]
  if (minima === undefined) return 'vacina-desconhecida'
  if (pedido.dia < hoje) return 'dia-passado'
  if (meses(pedido.nascimento, pedido.dia) < minima) return 'novo-demais' // a idade conta no dia da vacina
  return null
}
```

`recusar` recebe `hoje` pronto. O teste de “ontem não vale” não precisa esperar a meia-noite. E a idade conta **no dia da vacina**: um bebê de cinco meses e meio pode marcar para daqui a três semanas.

## O banco

```sql agenda/esquema.sql
CREATE TABLE horarios (
  dia date NOT NULL, hora text NOT NULL, livres int NOT NULL,
  PRIMARY KEY (dia, hora)
);
CREATE TABLE marcacoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cartao text NOT NULL, vacina text NOT NULL, dia date NOT NULL, hora text NOT NULL,
  avisada_em timestamptz,
  UNIQUE (cartao, vacina),
  FOREIGN KEY (dia, hora) REFERENCES horarios
);
CREATE INDEX por_avisar ON marcacoes (id) WHERE avisada_em IS NULL;
CREATE INDEX por_dia ON marcacoes (dia);
```

```ts agenda/src/banco.ts
import pg from 'pg'
import type { Motivo, Pedido } from './nucleo.ts'

pg.types.setTypeParser(pg.types.builtins.DATE, (texto) => texto) // dia é texto, sem fuso no meio

export function abrir(url: string) {
  const pool = new pg.Pool({ connectionString: url, max: 10, connectionTimeoutMillis: 2_000 })
  pool.on('error', () => {}) // conexão ociosa que caiu: o pool abre outra

  return {
    pool,
    vagas: async (dia: string) =>
      (await pool.query('SELECT hora, livres FROM horarios WHERE dia = $1 AND livres > 0 ORDER BY hora', [dia])).rows,

    marcacoes: async (dia: string) =>
      (await pool.query('SELECT id, cartao, vacina, hora FROM marcacoes WHERE dia = $1 ORDER BY hora, id LIMIT 500', [dia])).rows,

    async marcar({ cartao, vacina, dia, hora }: Pedido): Promise<{ id: string } | Motivo> {
      const conexao = await pool.connect()
      try {
        await conexao.query('BEGIN')
        const vaga = await conexao.query(
          'UPDATE horarios SET livres = livres - 1 WHERE dia = $1 AND hora = $2 AND livres > 0', [dia, hora])
        if (vaga.rowCount === 0) return await desistir('sem-vaga')
        const { rows } = await conexao.query(
          'INSERT INTO marcacoes (cartao, vacina, dia, hora) VALUES ($1, $2, $3, $4) ON CONFLICT DO NOTHING RETURNING id',
          [cartao, vacina, dia, hora])
        if (!rows[0]) return await desistir('ja-marcou')
        await conexao.query('COMMIT')
        return { id: rows[0].id }
      } catch (erro) {
        await conexao.query('ROLLBACK').catch(() => {})
        throw erro
      } finally {
        conexao.release()
      }
      async function desistir(motivo: Motivo) {
        await conexao.query('ROLLBACK')
        return motivo
      }
    },

    /** Tenta dez avisos pendentes e diz quantos saíram. Fica fora do caminho de quem está marcando. */
    async avisar(mandar: (cartao: string, texto: string) => Promise<void>) {
      const { rows } = await pool.query('SELECT id, cartao, dia, hora FROM marcacoes WHERE avisada_em IS NULL ORDER BY id LIMIT 10')
      const feitos = await Promise.allSettled(rows.map(async (m) => {
        await mandar(m.cartao, `Vacina marcada para ${m.dia} às ${m.hora}`)
        await pool.query('UPDATE marcacoes SET avisada_em = now() WHERE id = $1', [m.id])
      }))
      return feitos.filter((f) => f.status === 'fulfilled').length
    },
  }
}
export type Banco = ReturnType<typeof abrir>
```

- **`livres > 0` dentro do `UPDATE`.** O PostgreSQL deixa um passar por vez naquela linha. Ler a vaga antes e gravar depois abriria espaço para dois.
- **`UNIQUE (cartao, vacina)`** é quem garante que ninguém marca duas vezes, e não um `if`.
- **`avisar` trabalha em outra hora.** Marcar só grava. Um laço separado manda as mensagens que faltam. Esse desenho nasceu do incidente que você vai ver mais adiante.

## A borda

```ts agenda/src/http.ts
import { createServer } from 'node:http'
import type { Banco } from './banco.ts'
import { cronometro, publicar } from './medidas.ts'
import { recusar } from './nucleo.ts'

const STATUS: Record<string, number> = { 'sem-vaga': 409, 'ja-marcou': 409, 'dia-passado': 422, 'novo-demais': 422, 'vacina-desconhecida': 422 }

export function servidor(banco: Banco, hoje = () => new Date().toLocaleDateString('sv', { timeZone: 'America/Sao_Paulo' })) {
  const rotas: Record<string, (url: URL, corpo: any) => Promise<[number, unknown]>> = {
    'GET /vagas': async (url) => [200, await banco.vagas(url.searchParams.get('dia') ?? hoje())],
    'GET /marcacoes': async (url) => [200, { marcacoes: await banco.marcacoes(url.searchParams.get('dia') ?? hoje()) }],
    'POST /marcacoes': async (_, pedido) => {
      const resultado = recusar(pedido, hoje()) ?? (await banco.marcar(pedido))
      return typeof resultado === 'string' ? [STATUS[resultado], { motivo: resultado }] : [201, resultado]
    },
    'GET /metrics': async () => [200, await publicar()],
    'GET /saude': async () => [200, { ok: true }],
  }

  return createServer(async (pedido, resposta) => {
    const url = new URL(pedido.url!, 'http://interno'), nome = `${pedido.method} ${url.pathname}`
    const parar = cronometro(rotas[nome] ? nome : 'desconhecida')
    let status = 404, corpo: unknown = { motivo: 'rota-desconhecida' }
    try {
      let texto = ''
      for await (const parte of pedido) texto += parte
      if (rotas[nome]) [status, corpo] = await rotas[nome](url, texto ? JSON.parse(texto) : undefined)
    } catch (erro) {
      status = 500
      corpo = { motivo: 'erro-nosso' }
      console.error(JSON.stringify({ hora: new Date().toISOString(), rota: nome, erro: (erro as Error).message }))
    }
    parar(status)
    const tipo = typeof corpo === 'string' ? 'text/plain; version=0.0.4' : 'application/json'
    resposta.writeHead(status, { 'content-type': tipo }).end(typeof corpo === 'string' ? corpo : JSON.stringify(corpo))
  })
}
```

Quem chama recebe `erro-nosso`, sem detalhes. O detalhe vai para o log.

## As medidas

```ts agenda/src/medidas.ts
import type { Pool } from 'pg'
import { collectDefaultMetrics, Gauge, Histogram, register } from 'prom-client'

collectDefaultMetrics()
const duracao = new Histogram({
  name: 'http_duracao_segundos', help: 'Tempo de resposta', labelNames: ['rota', 'status'],
  buckets: [0.01, 0.025, 0.05, 0.1, 0.3, 0.5, 1, 2, 5], // 0,3 é a promessa
})

export function cronometro(rota: string) {
  const fim = duracao.startTimer({ rota })
  return (status: number) => fim({ status })
}
export function vigiarPool(pool: Pool) {
  new Gauge({
    name: 'banco_conexoes', help: 'Conexões do pool', labelNames: ['estado'],
    collect() {
      this.set({ estado: 'em-uso' }, pool.totalCount - pool.idleCount)
      this.set({ estado: 'fila' }, pool.waitingCount) // pedidos esperando uma conexão
    },
  })
}
export const publicar = () => register.metrics()
```

O histograma tem um degrau em 0,3 segundo, porque é ali que está a promessa. E `banco_conexoes{estado="fila"}` conta quantos pedidos esperam por uma conexão. Guarde esse nome.

## Quem junta as peças

```ts agenda/src/main.ts
import { setTimeout as dormir } from 'node:timers/promises'
import { abrir } from './banco.ts'
import { servidor } from './http.ts'
import { vigiarPool } from './medidas.ts'

const banco = abrir(process.env.BANCO!)
vigiarPool(banco.pool)
const http = servidor(banco).listen(3000)

async function mandar(cartao: string, texto: string) {
  const r = await fetch(process.env.SMS!, { method: 'POST', body: JSON.stringify({ cartao, texto }), signal: AbortSignal.timeout(5_000) })
  if (!r.ok) throw new Error(`sms respondeu ${r.status}`)
}

let ligado = true
process.once('SIGTERM', () => {
  ligado = false
  http.close(() => banco.pool.end().then(() => process.exit(0)))
})
while (ligado) {
  const sairam = await banco.avisar(mandar).catch(() => 0)
  if (sairam < 10) await dormir(500) // fila vazia ou mensagens falhando: respira antes de tentar de novo
}
```

> [!nao] Banco de mentira no teste
>
> Trocar o PostgreSQL por um objeto em memória deixa o teste rápido e cego. A disputa pela vaga, o `UNIQUE` e a transação **são** o banco. Aqui, a regra se testa sem ele, e o resto, com um de verdade.

> [!atencao] Quanto vale separar
>
> O serviço tem umas 160 linhas em cinco arquivos. Caberia em um. Separamos porque três dos cinco testes encostam em peças diferentes. Se o seu projeto tem um tipo só de teste, a separação ainda pode esperar.
