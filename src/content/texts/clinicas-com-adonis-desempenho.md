> [!definicao]
>
> Medir só o relatório daria a resposta errada. O que interessa é o que acontece com **os outros** enquanto ele roda. Por isso medimos a **maior parada**: o tempo mais longo em que o servidor não respondeu a ninguém.

> [!analogia] O troco em moedas
>
> Uma pessoa paga a conta com mil moedas. O caixa é rápido e conta tudo em cinco minutos. Só que a padaria tem **um caixa**, e a fila inteira espera. Se alguém levar as moedas para a sala ao lado, contar pode levar dez. Ninguém na fila reclama.

```animacao
troco-em-moedas-adonisjs
```

## O jeito direto

```ts carga/ingenuo.ts
import router from '@adonisjs/core/services/router'
import Consulta from '#models/consulta'
import { CABECALHO, linhaDoCsv, ResumoDoAno, type LinhaDoAno } from '#dominio/resumo_do_ano'
import { middleware } from '#start/kernel'

/** O jeito direto: busca tudo, soma tudo e responde na mesma rota. */
router
  .get('/ingenuo/relatorios/:ano', async ({ params, response }) => {
    const linhas: LinhaDoAno[] = await Consulta.query()
      .join('pets', 'pets.id', 'consultas.pet_id')
      .join('veterinarios', 'veterinarios.id', 'consultas.veterinario_id')
      .whereBetween('dia', [`${params.ano}-01-01`, `${params.ano}-12-31`])
      .orderBy(['dia', 'hora'])
      .select('dia', 'hora', 'centavos', 'estado')
      .select('pets.nome as pet', 'pets.tutor', 'veterinarios.nome as veterinario')
      .pojo()
    const resumo = new ResumoDoAno()
    for (const linha of linhas) resumo.somar(linha)
    response.header('x-consultas', resumo.fechar().consultas)
    return CABECALHO + linhas.map(linhaDoCsv).join('')
  })
  .use([middleware.auth(), middleware.clinica()])
```

Não é código ruim. Usa uma consulta só, com junção, sem criar models à toa. É o que muita gente experiente escreveria.

## O cenário

São 21 clínicas. A primeira é uma rede, com 40 veterinários. As outras têm dois cada:

```ts carga/semear.ts
import { DatabaseSync } from 'node:sqlite'

export type Clinica = { id: number; token: string }

const DIAS = Array.from({ length: 365 }, (_, i) =>
  new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10)
)

/** Um ano de história: a primeira clínica tem 40 veterinários, e cada uma das outras tem 2. */
export function semear(arquivo: string, clinicas: Clinica[]) {
  const banco = new DatabaseSync(arquivo)
  const vet = banco.prepare('insert into veterinarios (clinica_id, nome) values (?, ?)')
  const pet = banco.prepare(
    'insert into pets (clinica_id, nome, tutor, telefone) values (?, ?, ?, ?)'
  )
  const consulta = banco.prepare(
    `insert into consultas
       (clinica_id, pet_id, veterinario_id, dia, hora, minutos, centavos, estado)
     values (?, ?, ?, ?, ?, 30, ?, ?)`
  )
  banco.exec('begin')
  let total = 0
  for (const clinica of clinicas) {
    const vets = Array.from({ length: clinica === clinicas[0] ? 40 : 2 }, (_, i) =>
      Number(vet.run(clinica.id, `Dra. ${i + 1}`).lastInsertRowid)
    )
    const pets = Array.from({ length: vets.length * 100 }, (_, i) =>
      Number(pet.run(clinica.id, `Pet ${i}`, `Tutor ${i}`, '+554199990000').lastInsertRowid)
    )
    for (const dia of DIAS) {
      for (const veterinario of vets) {
        for (let i = 0; i < 20; i++) {
          const hora = `${String(8 + (i >> 1)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`
          const valor = 8_000 + ((total * 7_919) % 40_000)
          const estado = total % 12 === 0 ? 'cancelada' : 'marcada'
          const petDaVez = pets[(total * 31) % pets.length]
          consulta.run(clinica.id, petDaVez, veterinario, dia, hora, valor, estado)
          total++
        }
      }
    }
  }
  banco.exec('commit')
  banco.exec('analyze')
  banco.close()
  return total
}
```

O servidor de teste é o mesmo Adonis, com a rota ingênua a mais e um medidor de paradas:

```ts carga/servidor.ts
import 'reflect-metadata'
import { monitorEventLoopDelay } from 'node:perf_hooks'
import { Ignitor } from '@adonisjs/core/ignitor'

const RAIZ = new URL('../', import.meta.url)
const importar = (arquivo: string) =>
  import(arquivo.startsWith('.') ? new URL(arquivo, RAIZ).href : arquivo)

const atraso = monitorEventLoopDelay({ resolution: 1 })
atraso.enable()

process.on('message', (pedido) => {
  if (pedido === 'zerar') atraso.reset()
  process.send!({
    medida: true,
    maiorParada: Math.round(atraso.max / 1e6),
    memoria: Math.round(process.resourceUsage().maxRSS / 1024),
  })
})

await new Ignitor(RAIZ, { importer: importar })
  .tap((app) => {
    app.booting(async () => void (await import('#start/env')))
    app.starting(async () => void (await import('#carga/ingenuo')))
    app.listen('SIGTERM', () => app.terminate())
    app.terminating(() => process.disconnect?.())
  })
  .httpServer()
  .start()
process.send!({ ligado: true })
```

E o programa que faz os pedidos:

```ts carga/carga.ts
import { execFileSync, fork, type ChildProcess } from 'node:child_process'
import { once } from 'node:events'
import { rmSync } from 'node:fs'
import { setTimeout as esperar } from 'node:timers/promises'
import { semear, type Clinica } from './semear.js'

const PORTA = Number(process.env.PORTA ?? 4742)
const BANCO = 'tmp/carga.sqlite3'
const API = '/api/v1'
const ambiente = {
  ...process.env,
  NODE_ENV: 'production',
  LOG_LEVEL: 'fatal',
  HOST: '127.0.0.1',
  PORT: String(PORTA),
  DB_DATABASE: 'carga.sqlite3',
}

/** O Adonis também manda recados para o processo pai, então esperamos pelo nosso. */
function recado(filho: ChildProcess, chave: string): Promise<any> {
  return new Promise((resolve) => {
    filho.on('message', function ouvir(corpo: any) {
      if (!corpo?.[chave]) return
      filho.off('message', ouvir)
      resolve(corpo)
    })
  })
}

async function ligar() {
  const execArgv = ['--import=@poppinss/ts-exec']
  const filho = fork('carga/servidor.ts', { env: ambiente, execArgv })
  filho.once('exit', (codigo) => codigo && process.exit(codigo))
  await recado(filho, 'ligado')
  return filho
}

async function desligar(filho: ChildProcess) {
  filho.kill('SIGTERM')
  await once(filho, 'exit')
}

async function chamar(caminho: string, token: string, corpo?: object) {
  const resposta = await fetch(`http://127.0.0.1:${PORTA}${caminho}`, {
    method: corpo ? 'POST' : 'GET',
    headers: { 'authorization': `Bearer ${token}`, 'content-type': 'application/json' },
    body: corpo && JSON.stringify(corpo),
  })
  const texto = await resposta.text()
  if (resposta.status >= 500) throw new Error(`${caminho}: ${resposta.status} ${texto}`)
  const tipo = resposta.headers.get('content-type') ?? ''
  return { status: resposta.status, corpo: tipo.includes('json') ? JSON.parse(texto) : texto }
}

/** Dez recepcionistas abrindo a agenda sem parar, cada uma na sua clínica pequena. */
function recepcionistas(clinicas: Clinica[]) {
  const tempos: number[] = []
  let parar = false
  const pessoas = clinicas.slice(0, 10).map(async ({ token }) => {
    while (!parar) {
      const comeco = performance.now()
      await chamar(`${API}/consultas?dia=2026-03-10`, token)
      tempos.push(performance.now() - comeco)
    }
  })
  return async () => {
    parar = true
    await Promise.all(pessoas)
    return tempos.sort((a, b) => a - b)
  }
}

async function direto(token: string) {
  await chamar('/ingenuo/relatorios/2026', token)
}

async function pelaOficina(token: string) {
  const { corpo } = await chamar(`${API}/relatorios`, token, { ano: 2026 })
  for (let estado = ''; estado !== 'pronto';) {
    await esperar(50)
    const agora = await chamar(`${API}/relatorios/${corpo.id}`, token)
    estado = agora.corpo.estado
    if (estado === 'falhou') throw new Error(agora.corpo.erro)
  }
  await chamar(`${API}/relatorios/${corpo.id}/arquivo`, token)
}

async function relatorio(nome: string, pedir: typeof direto, quem: Clinica) {
  const servidor = await ligar()
  const aquecer = recepcionistas(pequenas)
  await esperar(1_500)
  await aquecer()
  servidor.send('zerar')
  await recado(servidor, 'medida')

  const parar = recepcionistas(pequenas)
  const comeco = performance.now()
  await pedir(quem.token)
  const demorou = Math.round(performance.now() - comeco)
  const tempos = await parar()
  servidor.send('medir')
  const { maiorParada, memoria } = await recado(servidor, 'medida')
  await desligar(servidor)

  const meio = Math.round(tempos[Math.floor(tempos.length / 2)])
  const pior = Math.round(tempos.at(-1)!)
  console.log(`  ${nome}: relatório em ${demorou} ms, memória no pico ${memoria} MB`)
  console.log(`    maior parada do servidor: ${maiorParada} ms`)
  console.log(
    `    ${tempos.length} agendas abertas enquanto isso: meio ${meio} ms, pior ${pior} ms`
  )
}

for (const fim of ['', '-wal', '-shm']) rmSync(BANCO + fim, { force: true })
const migrar = ['ace.js', 'migration:run', '--force', '--no-schema-generate']
execFileSync('node', migrar, { env: ambiente })

const cadastro = await ligar()
const clinicas: Clinica[] = []
for (let i = 0; i < 21; i++) {
  const { corpo } = await chamar(`${API}/auth/signup`, '', {
    clinica: { nome: `Clínica ${i}`, fuso: 'America/Sao_Paulo' },
    fullName: null,
    email: `dona${i}@carga.dev`,
    password: 'segredo-123',
    passwordConfirmation: 'segredo-123',
  })
  clinicas.push({ id: corpo.clinicaId, token: corpo.token })
}
await desligar(cadastro)
console.log(`${semear(BANCO, clinicas)} consultas de 2026 no banco`)

const [grande, ...pequenas] = clinicas
console.log('Relatório da clínica grande (292 mil consultas)')
await relatorio('direto', direto, grande)
await relatorio('oficina', pelaOficina, grande)
console.log('Relatório de uma clínica pequena (14.600 consultas)')
await relatorio('direto', direto, pequenas[0])
await relatorio('oficina', pelaOficina, pequenas[0])
```

Dez recepcionistas abrem a agenda sem parar. No meio disso, alguém pede o relatório. Cada medição usa um servidor recém-ligado, para uma não herdar a memória da outra.

```bash
npm run carga
```

## O resultado

A primeira de cinco rodadas, com Node.js 26.13 e Adonis 7.7, em um computador com 16 processadores lógicos que fazia outras tarefas:

```text
584000 consultas de 2026 no banco
Relatório da clínica grande (292 mil consultas)
  direto: relatório em 700 ms, memória no pico 465 MB
    maior parada do servidor: 651 ms
    42 agendas abertas enquanto isso: meio 18 ms, pior 666 ms
  oficina: relatório em 2802 ms, memória no pico 295 MB
    maior parada do servidor: 19 ms
    3372 agendas abertas enquanto isso: meio 7 ms, pior 28 ms
Relatório de uma clínica pequena (14.600 consultas)
  direto: relatório em 40 ms, memória no pico 221 MB
    maior parada do servidor: 39 ms
    20 agendas abertas enquanto isso: meio 36 ms, pior 47 ms
  oficina: relatório em 265 ms, memória no pico 226 MB
    maior parada do servidor: 17 ms
    276 agendas abertas enquanto isso: meio 8 ms, pior 29 ms
```

| O que medimos | Direto | Oficina |
| --- | --- | --- |
| Maior parada do servidor | 651 ms | **19 ms** |
| Pior espera de uma recepcionista | 666 ms | **28 ms** |
| Agendas abertas por segundo | 60 | **1.203** |
| Memória no pico | 465 MB | **295 MB** |
| Tempo do relatório | **0,7 s** | 2,8 s |

A memória caiu porque o ajudante nunca segura o ano inteiro. Ele lê uma linha, soma, escreve e esquece.

## O que piorou

O relatório leva **quatro vezes** mais. O ajudante precisa nascer, abre outra conexão, cruza linha por linha e divide a máquina com quem está trabalhando. Sozinho, sem ninguém abrindo agendas, ele levou cerca de 1,1 segundo.

Vale a troca: quem pede um relatório anual aceita três segundos. Quem está com um cachorro no colo, na recepção, não aceita um sistema parado.

Na clínica pequena, a história é outra. O jeito direto levou 40 ms e parou o servidor por 39. A oficina levou 265 ms. Se todas as clínicas fossem pequenas, a rota direta bastaria.

## A parada que ninguém esperava

Em uma das cinco rodadas, a oficina também mostrou uma parada: **225 ms**. O relatório era o suspeito óbvio. Anotamos todo comando de banco que passasse de 40 ms e repetimos dezenove vezes. A parada voltou em duas, sempre no mesmo comando:

```text
LENTO 201 update `auth_access_tokens` set `last_used_at` = ? where `id` = ? and
```

A cada pedido, até para **ler** a agenda, o Adonis grava a hora em que o token foi usado. São mais de mil gravações por segundo que ninguém pediu. De vez em quando, uma delas espera o disco.

Não mexemos nisso, porque o registro ajuda a encontrar tokens esquecidos. Mas agora sabemos onde está o próximo limite, e ele não fica no relatório.

> [!nao] Olhar só a média
>
> No jeito direto, a espera do meio foi de 18 ms. Parece ótimo. Ela esconde que dez pessoas ficaram paradas por dois terços de segundo. Em sistema com gente esperando, olhe sempre a **pior**.

> [!atencao] Nem toda conta merece um ajudante
>
> Criar uma thread custa tempo e memória. Para trabalhos de poucos milissegundos, o custo passa do ganho. Meça a parada primeiro. Se ela não incomoda ninguém, deixe na rota.
