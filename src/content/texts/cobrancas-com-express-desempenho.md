> [!definicao]
>
> **Medir desempenho** é repetir a mesma tarefa com as duas versões e anotar o tempo. Aqui a regra é idêntica nas duas. Só mudam as peças atrás das portas, então a diferença é **delas**.

> [!analogia] A balsa
>
> A travessia do rio leva dez minutos, com um carro ou com quarenta. Quem atravessa um carro por vez faz fila até a estrada. A balsa que espera **encher um pouco** leva todos no mesmo tempo. Mas repare: se só existe **um** carro, balsa cheia ou vazia dá no mesmo.

```animacao
balsa-do-commit-express
```

## As peças ingênuas

```ts carga/ingenua.ts
import type { Carteiro, Cofre, Tabelas } from '../src/aplicacao/portas.ts'
import type { Banco } from '../src/infra/banco.ts'

/** Um COMMIT por pedido, que é como quase todo mundo começa. */
export function cofreDireto(banco: Banco, tabelas: Tabelas): Cofre {
  return {
    ler: (consulta) => consulta(tabelas),
    async transacao(trabalho) {
      banco.exec('BEGIN IMMEDIATE')
      try {
        const valor = trabalho(tabelas)
        banco.exec('COMMIT')
        return valor
      } catch (erro) {
        banco.exec('ROLLBACK')
        throw erro
      }
    },
  }
}

/** Soma o livro inteiro da conta a cada pergunta. */
export function livroSomado(banco: Banco, livro: Tabelas['livro']): Tabelas['livro'] {
  const somar = banco.prepare('SELECT sum(centavos) AS total FROM lancamentos WHERE conta = ?')
  return { ...livro, saldo: (conta) => Number(somar.get(conta)?.total ?? 0) }
}

/** Uma entrega de cada vez, na ordem. */
export async function entregarEmFila(cofre: Cofre, carteiro: Carteiro) {
  for (;;) {
    const [m] = await cofre.transacao((t) => t.saida.pegar({ agora: Date.now(), devolverEm: Date.now() + 60_000, limite: 1, menos: [] }))
    if (!m) return
    await carteiro.entregar(m)
    await cofre.transacao((t) => t.saida.apagar(m.id))
  }
}

/** Baixa o extrato inteiro e procura uma cobrança por vez. */
export async function conciliarUmaPorUma(cofre: Cofre, url: string) {
  const texto = await (await fetch(url)).text()
  const linhas = texto.trimEnd().split('\n').map((l) => JSON.parse(l))
  return linhas.filter((l) => cofre.ler((t) => t.cobrancas.buscar(l.cobranca))?.situacao !== l.situacao).length
}
```

Nenhuma está errada. Todas passam nos testes de regra e funcionam bem com dez clientes.

## As quatro provas

Cada versão roda num processo próprio, para o gerador de carga não disputar a mesma *thread*:

```ts carga/versao.ts
import type { AddressInfo } from 'node:net'
import { performance } from 'node:perf_hooks'
import { criarCobrancas } from '../src/aplicacao/cobrancas.ts'
import { comparar } from '../src/dominio/conciliacao.ts'
import { criarApp } from '../src/http/app.ts'
import { carteiroHttp } from '../src/infra/carteiro-http.ts'
import { operadoraHttp } from '../src/infra/operadora-http.ts'
import { criarTabelas } from '../src/infra/tabelas.ts'
import { montar } from '../src/montar.ts'
import { DIA, idDe } from './ids.ts'
import { cofreDireto, conciliarUmaPorUma, entregarEmFila, livroSomado } from './ingenua.ts'

const [, , versao, caminho, fora] = process.argv
const ingenua = versao === 'ingênua'
const sistema = montar({ banco: caminho, operadora: fora, segredoDaOperadora: 'x' })
const { banco, lojistas } = sistema
const tabelas = criarTabelas(banco)
const direto = cofreDireto(banco, { ...tabelas, livro: livroSomado(banco, tabelas.livro) })
const cobrancas = ingenua ? criarCobrancas({ cofre: direto, novoId: () => crypto.randomUUID(), tocarCampainha() {} }) : sistema.cobrancas
const app = ingenua ? criarApp({ cobrancas, dono: lojistas.dono, segredoDaOperadora: 'x', agora: Date.now }) : sistema.app

const provas: Record<string, (n: number) => unknown> = {
  abrir: () => {
    const servidor = app.listen(0, '127.0.0.1')
    return new Promise((ok) => servidor.on('listening', () => ok([(servidor.address() as AddressInfo).port, lojistas.cadastrar('carga', fora).chave])))
  },
  async entregas(n) {
    banco.exec('DELETE FROM saida; BEGIN')
    for (let i = 0; i < 20; i++) lojistas.cadastrar(`loja${i}`, `${fora}/loja`)
    for (let i = 0; i < n; i++) tabelas.saida.por({ destino: `lojista:loja${i % 20}`, tipo: 'avisar', corpo: '{}' })
    banco.exec('COMMIT')
    const inicio = performance.now()
    if (ingenua) await entregarEmFila(direto, carteiroHttp({ operadora: fora, lojistas, agora: Date.now }))
    else {
      sistema.entregador.ligar()
      while (banco.prepare('SELECT 1 FROM saida LIMIT 1').get()) await new Promise((ok) => setTimeout(ok, 5))
      await sistema.entregador.desligar()
    }
    return (n / (performance.now() - inicio)) * 1000
  },
  saldo(n) {
    banco.exec('BEGIN')
    for (let i = 0; i < n; i++) tabelas.livro.lancar(idDe(i), [{ conta: 'operadora', centavos: 100 }, { conta: `lojista:s${i % 20}`, centavos: -100 }])
    banco.exec('COMMIT')
    const inicio = performance.now()
    for (let i = 0; i < 20; i++) cobrancas.saldo(`s${i}`)
    return (performance.now() - inicio) / 20
  },
  async conciliacao(n) {
    lojistas.cadastrar('dia', fora)
    banco.exec('BEGIN')
    for (let i = 0; i < n; i++) tabelas.cobrancas.criar({ id: idDe(i), lojista: 'dia', centavos: 1_000, descricao: 'Bolo', situacao: 'paga' })
    banco.exec('COMMIT')
    const antes = process.resourceUsage().maxRSS
    const inicio = performance.now()
    let diferentes = 0
    if (ingenua) diferentes = await conciliarUmaPorUma(direto, `${fora}/extrato`)
    else for await (const _ of comparar(tabelas.cobrancas.entre(...DIA), operadoraHttp(fora).extrato(...DIA))) diferentes++
    if (diferentes !== 0) throw new Error(`${diferentes} diferenças inesperadas`)
    return [performance.now() - inicio, (process.resourceUsage().maxRSS - antes) / 1024]
  },
}
process.on('message', async ([prova, n]: [string, number]) => process.send!(await provas[prova](n)))
```

```ts carga/ids.ts
import { marcador } from '../src/aplicacao/conciliar.ts'

const INICIO = 1_790_000_000_000
export const DIA = [marcador(INICIO - 1), marcador(INICIO + 86_400_000)] as const

/** Ids previsíveis, em ordem, para o banco e o extrato falarem das mesmas cobranças. */
export const idDe = (i: number) => `${marcador(INICIO + i)}-7000-8000-000000000000`
```

E este é o mundo do lado de fora: cem lojas pedindo sem parar, uma loja que demora 20 ms para receber cada aviso e um extrato com 200 mil linhas.

```ts carga/carga.ts
import { fork } from 'node:child_process'
import { once } from 'node:events'
import { mkdtempSync, rmSync } from 'node:fs'
import { Agent, createServer, request } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { performance } from 'node:perf_hooks'
import { idDe } from './ids.ts'

const PESSOAS = Number(process.env.PESSOAS ?? 100)
const NO_DIA = 200_000
const pasta = mkdtempSync(join(process.argv[2] ?? '.', 'carga-'))

/** O mundo lá fora: uma loja que leva 20 ms para responder e o extrato do dia. */
const mundo = createServer((req, res) => {
  if (req.url!.startsWith('/loja')) return void setTimeout(() => res.writeHead(204).end(), 20)
  let i = 0
  const escrever = () => {
    while (i < NO_DIA) {
      let bloco = ''
      for (const fim = i + 1_000; i < fim; i++) bloco += `{"cobranca":"${idDe(i)}","situacao":"paga","centavos":1000}\n`
      if (!res.write(bloco)) return void res.once('drain', escrever)
    }
    res.end()
  }
  escrever()
}).listen(0, '127.0.0.1')
await once(mundo, 'listening')
const fora = `http://127.0.0.1:${(mundo.address() as AddressInfo).port}`

async function cobrarMuito(porta: number, chave: string, total: number) {
  const agent = new Agent({ keepAlive: true, maxSockets: PESSOAS })
  const tempos: number[] = []
  let n = 0
  const cobrar = () =>
    new Promise<void>((ok, falhou) => {
      const headers = { authorization: `Bearer ${chave}`, 'content-type': 'application/json', 'idempotency-key': `pedido-${++n + 1e6}` }
      const req = request({ host: '127.0.0.1', port: porta, agent, method: 'POST', path: '/cobrancas', headers }, (res) =>
        res.resume().on('end', () => (res.statusCode === 202 ? ok() : falhou(new Error(`Veio ${res.statusCode}`)))),
      )
      req.on('error', falhou).end('{"centavos":1000,"descricao":"Bolo de fubá"}')
    })
  const inicio = performance.now()
  await Promise.all(
    Array.from({ length: PESSOAS }, async () => {
      while (n < total) {
        const antes = performance.now()
        await cobrar()
        tempos.push(performance.now() - antes)
      }
    }),
  )
  const segundos = (performance.now() - inicio) / 1000
  agent.destroy()
  return [tempos.length / segundos, tempos.sort((a, b) => a - b)[Math.floor(tempos.length * 0.99)]]
}

const tabela: Record<string, object> = {}
for (const versao of ['ingênua', 'rápida']) {
  const filho = fork(new URL('./versao.ts', import.meta.url), [versao, join(pasta, `${versao}.db`), fora])
  filho.once('exit', (codigo) => codigo && process.exit(codigo)) // sem isto, um erro lá viraria espera sem fim aqui
  const pedir = async (prova: string, n = 0) => (filho.send([prova, n]), (await once(filho, 'message'))[0])
  const [porta, chave] = await pedir('abrir')
  await cobrarMuito(porta, chave, 500) // aquecimento
  const [porSegundo, p99] = await cobrarMuito(porta, chave, versao === 'ingênua' ? 6_000 : 20_000)
  const entregas = await pedir('entregas', versao === 'ingênua' ? 200 : 5_000)
  const saldo = await pedir('saldo', 150_000)
  const [tempo, memoria] = await pedir('conciliacao', NO_DIA)
  tabela[versao] = {
    'cobranças/s': Math.round(porSegundo),
    'p99 ms': +p99.toFixed(1),
    'avisos/s': Math.round(entregas),
    'saldo ms': +saldo.toFixed(3),
    'conciliação s': +(tempo / 1000).toFixed(2),
    'memória a mais MB': Math.round(memoria),
  }
  filho.kill('SIGKILL')
}
console.table(tabela)
mundo.closeAllConnections()
mundo.close()
rmSync(pasta, { recursive: true })
```

```bash
npm run carga
```

## O resultado

Uma de três rodadas, com Node.js 26.13, Express 5.3 e SQLite em disco, num computador com 16 processadores lógicos. As cobranças por segundo da versão ingênua variaram de 1.300 a 2.300 entre as rodadas, porque dependem do humor do disco. O resto ficou próximo.

```text
┌─────────┬─────────────┬────────┬──────────┬──────────┬───────────────┬───────────────────┐
│ (index) │ cobranças/s │ p99 ms │ avisos/s │ saldo ms │ conciliação s │ memória a mais MB │
├─────────┼─────────────┼────────┼──────────┼──────────┼───────────────┼───────────────────┤
│ ingênua │ 2318        │ 66.2   │ 43       │ 10.492   │ 0.56          │ 120               │
│ rápida  │ 15502       │ 17.7   │ 5445     │ 0.01     │ 0.3           │ 19                │
└─────────┴─────────────┴────────┴──────────┴──────────┴───────────────┴───────────────────┘
```

O `p99` é o tempo de quem teve azar: de cada cem pedidos, 99 foram mais rápidos que ele.

| O que mudou | Efeito | Por quê |
| --- | --- | --- |
| `COMMIT` em grupo | De **7 a 12 vezes** mais cobranças, conforme a rodada | Uma ida ao disco serve a muitos pedidos |
| Entrega em paralelo | Mais de **100 vezes** mais avisos | Eram 20 lojas com 16 entregas cada, no lugar de uma |
| Saldo pronto | De 10 ms para **0,01 ms** | Lê uma linha, e não 300 mil |
| Conciliação em fluxo | Quase metade do tempo e **seis vezes** menos memória | Nenhuma das duas listas fica inteira na memória |

## O que não melhorou

Rodamos de novo com **uma** loja só, que espera cada resposta antes do próximo pedido:

```bash
PESSOAS=1 npm run carga
```

```text
┌─────────┬─────────────┬────────┐
│ (index) │ cobranças/s │ p99 ms │
├─────────┼─────────────┼────────┤
│ ingênua │ 1362        │ 2.1    │
│ rápida  │ 1138        │ 3.1    │
└─────────┴─────────────┴────────┘
```

Empate, com leve vantagem para a ingênua. É a balsa com um carro. O lote não acelera o disco: ele **divide** o custo, e sozinho não há com quem dividir.

A conciliação também ensina. O tempo caiu quase pela metade, e não cem vezes, porque as duas versões gastam quase tudo lendo e interpretando o texto do extrato. O ganho que importa é a memória: na mesma proporção, 20 milhões de linhas pediriam uns dez gigabytes da versão ingênua, e a outra continuaria lendo mil por vez.

> [!nao] Aumentar o paralelismo sem limite
>
> Se 16 entregas por loja são boas, 5.000 seriam melhores? A loja do outro lado também é um servidor. Você a derrubaria, e as suas próprias entregas falhariam. O limite por destino protege os dois.

> [!atencao] O próximo gargalo
>
> Com o disco resolvido, o tempo passa a ser gasto com o próprio Node.js: ler o HTTP, conferir com o Zod, montar JSON. Mais processos ajudariam nisso, mas o SQLite aceita um escritor por vez. Passar daqui pede [PostgreSQL](/tecnologias/postgresql), que troca um adaptador e mantém as regras.
