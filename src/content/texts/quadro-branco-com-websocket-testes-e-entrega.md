> [!definicao]
>
> Testar tempo real é testar **o reencontro**. Pouco importa a ordem em que as coisas chegaram no meio da confusão. No fim, todos precisam ver a mesma folha, com todos os pontos de todos, uma vez cada.

> [!analogia] O amigo oculto dos correios
>
> Para saber se o correio funciona, um senhor manda cem envelopes **numerados** para si mesmo, de cidades diferentes, em semana de greve. Um mês depois, espalha tudo na mesa e procura duas coisas: número que falta e número repetido. Não pergunta se o serviço é bom. Conta.

```animacao
cem-envelopes-numerados-websocket
```

## Os bytes, o balde e o diário

```ts testes/nucleo.test.ts
import assert from 'node:assert/strict'
import { appendFileSync, mkdtempSync, readFileSync, statSync, truncateSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { doCliente, doServidor, LADO, lerDoCliente, lerDoServidor, type Feita, type Operacao } from '../src/nucleo/mensagens.ts'
import { Quadro } from '../src/nucleo/quadro.ts'
import { criarBalde } from '../src/servidor/balde.ts'
import { abrirDiario } from '../src/servidor/diario.ts'

const sorteio = (ate: number) => Math.floor(Math.random() * ate)
const risco = (traco: number, quantos = 5): Operacao => ({ tipo: 'riscar', traco, cor: 1, grossura: 12, pontos: Array.from({ length: quantos * 2 }, () => sorteio(LADO + 1)) })

test('toda mensagem volta igual, e nenhuma cortada passa por boa', () => {
  const feitas: Feita[] = Array.from({ length: 50 }, (_, i) => ({ autor: sorteio(300), numero: i, operacao: i % 7 ? risco(i, sorteio(256)) : { tipo: 'apagar', autor: 3, traco: i } }))
  const inteira = doServidor({ tipo: 'feitas', de: 123456, feitas })
  assert.deepEqual(lerDoServidor(inteira), { tipo: 'feitas', de: 123456, feitas })
  const uma = doCliente({ tipo: 'fazer', numero: 9, operacao: risco(9) })
  for (let i = 0; i < uma.length; i++) assert.throws(() => lerDoCliente(uma.slice(0, i)), RangeError)
  assert.throws(() => lerDoCliente(doCliente({ tipo: 'fazer', numero: 1, operacao: risco(1, 257) })), RangeError)
})

test('apagado não volta, mesmo que o dono ainda esteja riscando', () => {
  const quadro = new Quadro()
  quadro.aplicar(1, risco(1))
  quadro.aplicar(2, { tipo: 'apagar', autor: 1, traco: 1 })
  assert.equal(quadro.aplicar(1, risco(1)), 'nada')
  assert.equal(quadro.tracos.size, 0)
})

test('o balde deixa passar a rajada e depois segura', () => {
  let hora = 0
  const balde = criarBalde(100, 10, () => hora)
  assert.deepEqual(Array.from({ length: 12 }, () => balde.gastar()), [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 10, 20])
  hora = 1000
  assert.equal(balde.gastar(), 0)
})

test('se o processo caiu no meio de uma escrita, o diário perde só a sobra', async () => {
  const caminho = join(mkdtempSync(join(tmpdir(), 'quadro-')), 'diario')
  const diario = await abrirDiario(caminho)
  await diario.escrever([{ tipo: 'pessoa', autor: 1, chave: crypto.randomUUID() }, { tipo: 'feita', feita: { autor: 1, numero: 1, operacao: risco(1) } }])
  await diario.fechar()
  const { size } = statSync(caminho)
  appendFileSync(caminho, readFileSync(caminho).subarray(0, 20))
  truncateSync(caminho, size + 17)
  const depois = await abrirDiario(caminho)
  assert.equal(depois.registros.length, 2)
  assert.equal(statSync(caminho).size, size)
  await depois.fechar()
})
```

## A rede de verdade

```ts testes/rede.test.ts
import assert from 'node:assert/strict'
import { spawn, type ChildProcess } from 'node:child_process'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { after, test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import WebSocket from 'ws'
import { Sessao } from '../src/cliente/sessao.ts'
import { doCliente, type Operacao } from '../src/nucleo/mensagens.ts'
import { abrirServidor } from '../src/servidor/servidor.ts'

const pasta = mkdtempSync(join(tmpdir(), 'quadro-'))
let quantos = 0
const novoDiario = () => join(pasta, `${++quantos}.diario`)
const abertas: Sessao[] = []
const fechaveis: { fechar(): Promise<void> }[] = []
after(async () => {
  for (const s of abertas) s.encerrar()
  for (const f of fechaveis) await f.fechar()
})

async function servidor(opcoes: Parameters<typeof abrirServidor>[0] = {}) {
  const s = await abrirServidor({ diario: novoDiario(), ...opcoes })
  fechaveis.push(s)
  return { ...s, ws: s.endereco.replace('http', 'ws') }
}
const sessao = (endereco: string, nome: string) => {
  const s = new Sessao(endereco, crypto.randomUUID(), nome)
  abertas.push(s)
  return s
}
async function ate(condicao: () => boolean, oque: string, prazo = 15_000) {
  for (const fim = Date.now() + prazo; !condicao(); await esperar(20)) assert.ok(Date.now() < fim, `não aconteceu: ${oque}`)
}
const ponto = (): number => Math.floor(Math.random() * 4097)
const risco = (traco: number, marca = ponto()): Operacao => ({ tipo: 'riscar', traco, cor: 0, grossura: 12, pontos: [marca, ponto()] })

/** Desenha sem parar. Cada ponto tem uma marca, para depois procurar faltas e repetições. */
async function desenhar(s: Sessao, vezes: number) {
  const marcas: string[] = []
  let traco = 0
  for (let i = 0; i < vezes; i++) {
    if (i % 5 === 0) traco = s.proximoTraco()
    const o = risco(traco, i)
    marcas.push(`${traco}/${i}`)
    s.fazer(o)
    await esperar(5)
  }
  return marcas
}
const marcasDe = (quadro: Sessao['quadro'], autor: number) =>
  [...quadro.tracos.values()].filter((t) => t.autor === autor).flatMap((t) => t.pontos.filter((_, i) => i % 2 === 0).map((x) => `${t.traco}/${x}`))

test('seis pessoas desenham enquanto a rede cai, e ninguém perde nem repete um ponto', async () => {
  const s = await servidor({ porSegundo: 1000, cabem: 1000 })
  const turma = Array.from({ length: 6 }, (_, i) => sessao(s.ws, `P${i}`))
  await ate(() => turma.every((p) => p.estado === 'ligado'), 'todos entrarem')
  let quedas = 0
  const derrubar = setInterval(() => quedas++ && s.derrubar(), 250)
  const marcas = await Promise.all(turma.map((p) => desenhar(p, 300)))
  clearInterval(derrubar)
  assert.ok(quedas > 3)
  await ate(() => turma.every((p) => p.pendentes.length === 0 && p.vistoAte === s.sala.ultima()), 'todos em dia')
  for (const p of turma) {
    assert.deepEqual([...p.quadro.tracos], [...s.sala.quadro.tracos])
    for (const [i, dono] of turma.entries()) assert.deepEqual(marcasDe(p.quadro, dono.autor), marcas[i])
  }
})

test('o servidor morre com kill -9 no meio do desenho, volta, e o traço está inteiro', async () => {
  const [porta, diario] = [String(20_000 + (process.pid % 20_000)), novoDiario()]
  const nascer = async () => {
    const filho = spawn(process.execPath, ['src/servidor/iniciar.ts'], { env: { ...process.env, PORT: porta, DIARIO: diario }, stdio: ['ignore', 'pipe', 'inherit'] })
    await new Promise((pronto) => filho.stdout!.once('data', pronto))
    return filho
  }
  let filho: ChildProcess = await nascer()
  const ana = sessao(`ws://127.0.0.1:${porta}`, 'Ana')
  await ate(() => ana.estado === 'ligado', 'Ana entrar')
  const desenhando = desenhar(ana, 200)
  await esperar(400)
  filho.kill('SIGKILL')
  await esperar(300)
  filho = await nascer()
  const marcas = await desenhando
  await ate(() => ana.pendentes.length === 0, 'tudo confirmado')
  const bia = sessao(`ws://127.0.0.1:${porta}`, 'Bia')
  await ate(() => bia.vistoAte === ana.vistoAte, 'Bia ver o quadro')
  assert.deepEqual(marcasDe(bia.quadro, ana.autor), marcas)
  filho.kill('SIGTERM')
})

test('quem envia demais espera, sem perder nada e sem atrasar os outros', async () => {
  const s = await servidor({ porSegundo: 5000, cabem: 500 })
  const [gritao, calma] = [sessao(s.ws, 'Gritão'), sessao(s.ws, 'Calma')]
  await ate(() => gritao.estado === 'ligado' && calma.estado === 'ligado', 'entrarem')
  for (let i = 0; i < 20_000; i++) gritao.fazer({ tipo: 'apagar', autor: 99, traco: i })
  const inicio = performance.now()
  calma.fazer(risco(1))
  await ate(() => calma.pendentes.length === 0, 'a calma ser atendida')
  assert.ok(performance.now() - inicio < 500, 'a calma esperou pelo gritão')
  await ate(() => gritao.pendentes.length === 0, 'o gritão terminar')
  assert.ok(performance.now() - inicio > 3000, 'o limite não segurou') // 20 mil, a 5 mil por segundo
})

test('a mesma pessoa em outra aba: a primeira para, sem briga', async () => {
  const s = await servidor()
  const chave = crypto.randomUUID()
  const [uma, outra] = [new Sessao(s.ws, chave, 'Ana'), sessao(s.ws, 'Bia')]
  await ate(() => uma.estado === 'ligado' && outra.estado === 'ligado', 'entrarem')
  const segunda = new Sessao(s.ws, chave, 'Ana')
  abertas.push(uma, segunda)
  await ate(() => uma.estado === 'encerrado' && segunda.estado === 'ligado', 'a troca')
  assert.equal(uma.autor, segunda.autor)
})

test('página de outro site, lixo e mensagem enorme ficam do lado de fora', async () => {
  const s = await servidor()
  const fim = (soquete: WebSocket) => new Promise<number | string>((pronto) => {
    soquete.on('close', pronto)
    soquete.on('unexpected-response', (_, r) => pronto(`HTTP ${r.statusCode}`))
    soquete.on('error', () => {})
  })
  assert.equal(await fim(new WebSocket(s.ws, { origin: 'https://golpe.example' })), 'HTTP 401')
  const mandar = (dados: Uint8Array) => {
    const soquete = new WebSocket(s.ws)
    soquete.on('open', () => soquete.send(dados))
    return fim(soquete)
  }
  assert.equal(await mandar(new Uint8Array([9, 9, 9])), 1008)
  assert.equal(await mandar(doCliente({ tipo: 'cursor', x: 1, y: 1 })), 1008, 'falou antes de entrar')
  assert.equal(await mandar(new Uint8Array(9000)), 1009)
})
```

O primeiro teste é o mais importante do projeto. Seis pessoas fazem 300 riscos cada, e todas as linhas são cortadas quatro vezes por segundo. No fim, os sete quadros são comparados: o de cada uma e o do servidor.

## Duas janelas

```ts testes/pagina.test.ts
import assert from 'node:assert/strict'
import { mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { chromium, type Page } from 'playwright'
import { abrirServidor } from '../src/servidor/servidor.ts'

const pintados = (aba: Page) => aba.evaluate(() => {
  const papel = document.querySelector<HTMLCanvasElement>('#papel')!
  const { data } = papel.getContext('2d')!.getImageData(0, 0, papel.width, papel.height)
  let quantos = 0
  for (let i = 3; i < data.length; i += 4) if (data[i]) quantos++
  return quantos
})
async function linhaNaAba(aba: Page, altura: number) {
  const caixa = (await aba.locator('#vidro').boundingBox())!
  await aba.mouse.move(caixa.x + 40, caixa.y + altura)
  await aba.mouse.down()
  await aba.mouse.move(caixa.x + 300, caixa.y + altura, { steps: 20 })
  await aba.mouse.up()
}

test('o traço feito sem servidor aparece para a outra pessoa quando ele volta', async (t) => {
  const diario = join(mkdtempSync(join(tmpdir(), 'quadro-')), 'diario')
  let servidor = await abrirServidor({ diario })
  const porta = Number(new URL(servidor.endereco).port)
  const navegador = await chromium.launch({ executablePath: process.env.CHROMIUM })
  t.after(async () => {
    await navegador.close()
    await servidor.fechar()
  })
  const [ana, bia] = await Promise.all(['Ana', 'Bia'].map(async (nome) => {
    const aba = await (await navegador.newContext()).newPage()
    await aba.goto(`${servidor.endereco}/?nome=${nome}`)
    await aba.getByText('Conectado').waitFor()
    return aba
  }))
  await ana!.getByText(/Bia/).waitFor()
  await linhaNaAba(ana!, 100)
  await bia!.waitForTimeout(700)
  const primeiro = await pintados(bia!)
  assert.ok(primeiro > 100)

  await servidor.fechar()
  await ana!.getByText('Sem conexão').waitFor()
  await linhaNaAba(ana!, 200)
  servidor = await abrirServidor({ diario, porta })
  await Promise.all([ana!, bia!].map((aba) => aba.getByText('Conectado').waitFor()))
  await bia!.waitForTimeout(900)
  assert.ok((await pintados(bia!)) > primeiro * 1.8)
  assert.equal(await pintados(bia!), await pintados(ana!))

  await bia!.getByLabel('Borracha').check()
  const caixa = (await bia!.locator('#vidro').boundingBox())!
  await bia!.mouse.click(caixa.x + 150, caixa.y + 100)
  await ana!.waitForTimeout(700)
  const depois = await pintados(ana!)
  assert.ok(depois > 100 && depois <= primeiro * 1.1, `sobraram ${depois}`)
})
```

```text npm test
✔ toda mensagem volta igual, e nenhuma cortada passa por boa
✔ apagado não volta, mesmo que o dono ainda esteja riscando
✔ o balde deixa passar a rajada e depois segura
✔ se o processo caiu no meio de uma escrita, o diário perde só a sobra
✔ o traço feito sem servidor aparece para a outra pessoa quando ele volta
✔ seis pessoas desenham enquanto a rede cai, e ninguém perde nem repete um ponto
✔ o servidor morre com kill -9 no meio do desenho, volta, e o traço está inteiro
✔ quem envia demais espera, sem perder nada e sem atrasar os outros
✔ a mesma pessoa em outra aba: a primeira para, sem briga
✔ página de outro site, lixo e mensagem enorme ficam do lado de fora
✔ quem recebe foto e quem recebe tudo chegam ao mesmo quadro
✔ rede entupida não recebe nada, e depois recebe tudo o que faltou
✔ só confirma o que já está no disco
```

## Os testes também erram

Plantamos defeitos para ver quem reclamava. Alguns passaram despercebidos na primeira vez. Os dois mais instrutivos:

- **Tirar o limite de envio.** O teste só olhava se os outros não atrasavam. Agora mede também se o apressado **demorou** o que devia.
- **Confirmar antes do disco.** O teste não chegava ao instante perigoso. Agora ele deixa uma operação na fila de propósito.

Depois do ajuste, os dois foram acusados, junto com estes: não reenviar os pendentes, juntar pontos ao que já saiu, tirar o freio do cliente lento, deixar o apagado voltar e aceitar qualquer origem.

Um terceiro ensinou outra coisa. Tiramos a linha que ignorava operações repetidas, e **nada quebrou**. Ela não servia mais: as boas-vindas já impedem a repetição. A linha saiu do código.

## Antes de publicar

- [ ] `npm run tipos` e `npm test` passam.
- [ ] O endereço é `wss://`, com certificado.
- [ ] `ORIGENS` tem o endereço público do site.
- [ ] O proxy repassa o pedido de troca para WebSocket e não corta linhas quietas antes de 15 segundos.
- [ ] O diário está num disco que sobrevive à troca de versão, com cópia de segurança.
- [ ] Alguém recebe aviso quando `/saude` não responde.
- [ ] Há autenticação. Hoje, quem tem o endereço entra.
- [ ] Uma troca de versão foi ensaiada com gente desenhando.

## Para ir além

1. **Desfazer.** Crie a operação que apaga só o meu último traço. O que acontece se alguém já o apagou?
2. **Várias folhas.** Uma sala por endereço, cada uma com o seu diário. Feche a sala quando a última pessoa sair.
3. **Diário que encolhe.** Hoje ele cresce para sempre. Grave a foto do quadro num arquivo novo e troque de arquivo sem parar o desenho.

> [!atencao] O que ficou de fora
>
> Contas de usuário, permissões e vários servidores. Com mais de um servidor, a ordem única precisa de um dono por folha: [veja como dividir](/conceitos/websocket-em-varios-servidores). Não publicamos na internet nem testamos em celular, no Firefox ou no Safari. Se o diário for apagado, as páginas abertas precisam ser recarregadas.
