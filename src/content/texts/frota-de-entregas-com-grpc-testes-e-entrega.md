> [!definicao]
>
> Entre serviços, o que mais quebra é **o que acontece no meio**: a resposta que se perde, o serviço que reinicia, a versão que não combina. É isso que os testes precisam provocar.

> [!analogia] O ensaio do casamento
>
> No ensaio, a madrinha chega atrasada de propósito, o microfone é desligado e o noivo esquece a aliança. Todo mundo ri e **descobre o que fazer**. No dia, quando a energia cai, o violonista já sabe que é a vez dele.

```animacao
ensaio-do-casamento-grpc
```

## Os testes

```ts testes/frota.test.ts
import assert from 'node:assert/strict'
import { credentials, Server, status, type ChannelCredentials, type Client, type ClientDuplexStream } from '@grpc/grpc-js'
import { after, test } from 'node:test'
import { setTimeout as esperar } from 'node:timers/promises'
import { abrirCentral } from '../src/central.ts'
import { abrir, abrirContrato, erro, ligar, v1 } from '../src/contrato.ts'
import { caminho, esquina, palpite } from '../src/dominio/cidade.ts'
import { criarPainel } from '../src/dominio/painel.ts'
import { criarEntregador } from '../src/entregador.ts'
import type { AtribuirResponse__Output } from '../src/gerado/frota/v1/AtribuirResponse.ts'
import type { Entrega__Output } from '../src/gerado/frota/v1/Entrega.ts'
import type { RotasHandlers } from '../src/gerado/frota/v1/Rotas.ts'
import { abrirRotas } from '../src/rotas.ts'

const fechaveis: (() => unknown)[] = []
after(async () => {
  for (const fechar of fechaveis.reverse()) await fechar()
})
/** Rotas de mentira, para demorar e falhar quando o teste mandar. */
async function rotasFalsas(Calcular: RotasHandlers['Calcular']) {
  const servidor = new Server()
  servidor.addService(v1.Rotas.service, { Calcular } satisfies RotasHandlers)
  return { porta: await abrir(servidor, 0), contas: { comecadas: 0, feitas: 0, abandonadas: 0 }, derrubar: () => servidor.forceShutdown() }
}
async function cidade(falsas?: RotasHandlers['Calcular']) {
  const rotas = falsas ? await rotasFalsas(falsas) : await abrirRotas()
  const central = await abrirCentral({ rotas: `127.0.0.1:${rotas.porta}`, aceitarEm: 300 })
  const endereco = `127.0.0.1:${central.porta}`
  const despacho = ligar.despacho(endereco)
  fechaveis.push(rotas.derrubar, central.fechar, () => despacho.close())
  const atribuir = (chave: string, prazo = 2000) => {
    let desistir = () => {}
    const resposta = new Promise<AtribuirResponse__Output>((pronto, falhou) => {
      const chamada = despacho.atribuir({ chave, retirada: esquina(10, 10), destino: esquina(900, 900) }, { deadline: Date.now() + prazo }, (e, r) => (e ? falhou(e) : pronto(r!)))
      desistir = () => chamada.cancel()
    })
    return Object.assign(resposta, { desistir: () => desistir() })
  }
  return { rotas, central, endereco, atribuir }
}
function moto(endereco: string, id: string, linha = 0) {
  const recebidas: Entrega__Output[] = []
  const e = criarEntregador(endereco, id, (entrega) => recebidas.push(entrega))
  fechaveis.push(e.fechar)
  e.andar(esquina(linha, 10))
  return { ...e, recebidas }
}
async function ate(condicao: () => boolean, oque: string) {
  for (const fim = Date.now() + 8000; !condicao(); await esperar(10)) assert.ok(Date.now() < fim, `não aconteceu: ${oque}`)
}
const codigo = (code: status) => (e: { code: number }) => e.code === code

test('o pedido vai para quem está mais perto, e chega pela linha dele', async () => {
  const { central, endereco, atribuir } = await cidade()
  const [longe, perto] = [moto(endereco, 'longe', 300), moto(endereco, 'perto', 12)]
  await ate(() => !!central.frota.escolher(esquina(300, 10)) && central.frota.escolher(esquina(10, 10))?.id === 'perto', 'as duas na rua')
  const { entregadorId, entrega } = await atribuir('p1')
  assert.equal(entregadorId, 'perto')
  assert.equal(entrega!.segundos, await caminho(esquina(10, 10), esquina(900, 900)))
  await ate(() => perto.recebidas.length === 1, 'a entrega chegar')
  assert.equal(longe.recebidas.length, 0)
})

test('repetir o pedido com a mesma chave não manda dois entregadores', async () => {
  const { endereco, atribuir, central } = await cidade()
  moto(endereco, 'a')
  moto(endereco, 'b')
  await ate(() => central.frota.escolher(esquina(0, 0)) !== null, 'alguém na rua')
  const respostas = await Promise.all([atribuir('igual'), atribuir('igual')])
  respostas.push(await atribuir('igual'))
  assert.equal(new Set(respostas.map((r) => r.entrega!.id)).size, 1)
})

test('se o primeiro pedido desiste, a repetição segue sozinha', async () => {
  const { rotas, endereco, atribuir, central } = await cidade()
  moto(endereco, 'a')
  await ate(() => central.frota.escolher(esquina(0, 0)) !== null, 'alguém na rua')
  const primeiro = atribuir('igual')
  const recusa = assert.rejects(primeiro, codigo(status.CANCELLED))
  await ate(() => rotas.contas.comecadas === 1, 'a conta começar')
  const segundo = atribuir('igual')
  await esperar(5)
  primeiro.desistir()
  await recusa
  assert.equal((await segundo).entregadorId, 'a')
})

test('posição sem lugar é recusada com o motivo', async () => {
  const { endereco } = await cidade()
  const cliente = ligar.rastreio(endereco)
  fechaveis.push(() => cliente.close())
  const linha = cliente.acompanhar()
  linha.on('data', () => {})
  const falha = new Promise<{ code: number }>((pronto) => linha.on('error', (e) => pronto(e as never)))
  linha.write({ entregadorId: 'a', sequencia: 1 })
  assert.equal((await falha).code, status.INVALID_ARGUMENT)
})

test('se as rotas somem, sai um palpite dentro do prazo', async () => {
  const { rotas, endereco, atribuir, central } = await cidade()
  moto(endereco, 'a')
  await ate(() => central.frota.escolher(esquina(0, 0)) !== null, 'alguém na rua')
  rotas.derrubar()
  const inicio = performance.now()
  const { entrega } = await atribuir('p1')
  assert.ok(performance.now() - inicio < 1000)
  assert.equal(entrega!.palpite, true)
  assert.equal(entrega!.segundos, palpite(esquina(10, 10), esquina(900, 900)))
})

test('se as rotas não respondem nunca, o prazo decide', async () => {
  const { endereco, atribuir, central } = await cidade(() => {})
  moto(endereco, 'a')
  await ate(() => central.frota.escolher(esquina(0, 0)) !== null, 'alguém na rua')
  const inicio = performance.now()
  assert.equal((await atribuir('p1')).entrega!.palpite, true)
  assert.ok(performance.now() - inicio < 600)
})

test('duas falhas passageiras das rotas não aparecem para quem pediu', async () => {
  let vezes = 0
  const { endereco, atribuir, central } = await cidade((_, responder) => {
    if (++vezes < 3) responder(erro(status.UNAVAILABLE, 'reiniciando'))
    else responder(null, { segundos: 77 })
  })
  moto(endereco, 'a')
  await ate(() => central.frota.escolher(esquina(0, 0)) !== null, 'alguém na rua')
  const { entrega } = await atribuir('p1')
  assert.deepEqual([entrega!.segundos, entrega!.palpite, vezes], [77, false, 3])
})

test('quem desiste faz a conta parar lá no fim da cadeia', async () => {
  const { rotas, endereco, atribuir, central } = await cidade()
  moto(endereco, 'a')
  await ate(() => central.frota.escolher(esquina(0, 0)) !== null, 'alguém na rua')
  const pedido = atribuir('p1')
  const recusa = assert.rejects(pedido, codigo(status.CANCELLED))
  await ate(() => rotas.contas.comecadas === 1, 'a conta começar')
  pedido.desistir()
  await recusa
  await ate(() => rotas.contas.abandonadas === 1, 'a conta ser abandonada')
  assert.equal(rotas.contas.feitas, 0)
  assert.equal(central.frota.entregaDe('a'), null, 'ninguém saiu à toa')
})

test('a central cai, volta, e nenhuma posição do trajeto se perde', async () => {
  const { rotas, central, endereco } = await cidade()
  const a = moto(endereco, 'a')
  await ate(() => central.frota.escolher(esquina(0, 0)) !== null, 'alguém na rua')
  await ate(() => a.pendentes() === 0, 'a primeira posição confirmada')
  central.derrubar()
  for (let i = 1; i <= 48; i++) a.andar(esquina(i, 10))
  const nova = await abrirCentral({ porta: central.porta, rotas: `127.0.0.1:${rotas.porta}`, aceitarEm: 300 })
  fechaveis.push(nova.fechar)
  const vistas: number[] = []
  nova.frota.ouvir((_, ponto) => vistas.push(ponto.latE6))
  await ate(() => vistas.length >= 48, 'o trajeto inteiro')
  assert.deepEqual(vistas, Array.from({ length: 48 }, (_, i) => esquina(i + 1, 10).latE6))
  a.andar(esquina(49, 10)) // a de número 50 traz a confirmação
  await ate(() => a.pendentes() === 0, 'tudo confirmado')
})

test('um aplicativo com o contrato antigo trabalha com a central nova', async () => {
  const { central, endereco, atribuir } = await cidade()
  type Antiga = Client & { acompanhar(): ClientDuplexStream<object, Record<string, unknown>> }
  const pacote = abrirContrato('contrato/frota-inicial.proto') as unknown as { frota: { v1: { Rastreio: new (e: string, c: ChannelCredentials) => Antiga } } }
  const cliente = new pacote.frota.v1.Rastreio(endereco, credentials.createInsecure())
  fechaveis.push(() => cliente.close())
  const recebidas: Record<string, unknown>[] = []
  const linha = cliente.acompanhar()
  linha.on('data', (m) => m.entrega && recebidas.push(m.entrega as Record<string, unknown>))
  linha.on('error', () => {})
  linha.write({ entregadorId: 'antigo', sequencia: 1, ponto: esquina(10, 10), telefone: '11 5555-0100', veiculo: 'VEICULO_MOTO' })
  await ate(() => central.frota.escolher(esquina(10, 10)) !== null, 'o antigo na rua')
  await atribuir('p1')
  await ate(() => recebidas.length === 1, 'a entrega chegar ao antigo')
  assert.deepEqual(Object.keys(recebidas[0]!).sort(), ['destino', 'id', 'retirada'])
})

test('a tela recebe a última posição, e não a fila inteira', async () => {
  const { endereco } = await cidade()
  const cliente = ligar.rastreio(endereco)
  fechaveis.push(() => cliente.close())
  const tela = cliente.assistir({})
  tela.on('error', () => {})
  const mensagens: number[] = []
  tela.on('data', ({ posicoes }) => mensagens.push(posicoes[0]!.ponto!.latE6))
  await esperar(100)
  const a = moto(endereco, 'a')
  for (let i = 1; i <= 300; i++) a.andar(esquina(i, 10))
  await ate(() => mensagens.at(-1) === esquina(300, 10).latE6, 'a última posição')
  assert.ok(mensagens.length < 10, `vieram ${mensagens.length} mensagens`)
})

test('com a tela entupida nada é escrito, e na volta vai só o que vale', async () => {
  const escritas: number[] = []
  const painel = criarPainel((posicoes) => {
    escritas.push(posicoes[0]!.ponto.latE6)
    return false
  }, 1)
  for (let i = 0; i < 5; i++) {
    painel.anotar('a', esquina(i, 0))
    await esperar(5)
  }
  assert.deepEqual(escritas, [esquina(0, 0).latE6])
  painel.liberar()
  assert.deepEqual(escritas, [esquina(0, 0).latE6, esquina(4, 0).latE6])
})
```

Repare em `quem desiste faz a conta parar lá no fim da cadeia`. São três programas envolvidos. O teste só sabe que funcionou porque o serviço de rotas conta quantas contas abandonou.

```text npm test
o contrato novo atende quem usa o antigo
✔ o contrato de hoje atende quem ainda usa o primeiro
✔ cada jeito de quebrar o contrato é acusado
✔ o pedido vai para quem está mais perto, e chega pela linha dele
✔ repetir o pedido com a mesma chave não manda dois entregadores
✔ se o primeiro pedido desiste, a repetição segue sozinha
✔ posição sem lugar é recusada com o motivo
✔ se as rotas somem, sai um palpite dentro do prazo
✔ se as rotas não respondem nunca, o prazo decide
✔ duas falhas passageiras das rotas não aparecem para quem pediu
✔ quem desiste faz a conta parar lá no fim da cadeia
✔ a central cai, volta, e nenhuma posição do trajeto se perde
✔ um aplicativo com o contrato antigo trabalha com a central nova
✔ a tela recebe a última posição, e não a fila inteira
✔ com a tela entupida nada é escrito, e na volta vai só o que vale
```

## Quem testa os testes

Tiramos, uma por vez, oito proteções: a herança do prazo, a espera conjunta, a chave, o prazo das rotas, as repetições, o reenvio, o freio do painel e a segunda chance da repetição.

Na primeira passada, **três não fizeram diferença nenhuma**: o prazo, as repetições e o freio do painel. O código estava certo, e ninguém vigiava. Os testes das rotas que não respondem, das falhas passageiras e da tela entupida nasceram daí.

## Desligar com educação

`tryShutdown` espera as chamadas em curso terminarem. Uma linha contínua não termina nunca. Por isso, `fechar` faz três coisas: para de aceitar gente nova, encerra as linhas dos entregadores e dá dez segundos ao resto. O entregador percebe e volta sozinho, para a central nova.

## Antes de publicar

- [ ] `npm run tipos`, `npm run contrato` e `npm test` passam.
- [ ] As ligações entre máquinas usam certificado.
- [ ] O entregador se identifica com uma credencial, e não só com um nome.
- [ ] Entregas e chaves moram num banco. Hoje, reiniciar a central esquece tudo.
- [ ] Existe um [serviço de saúde](/conceitos/health-checks-no-grpc) para o orquestrador perguntar.
- [ ] O balanceador entende HTTP/2. Um que só conhece ligações manda todos para o mesmo servidor.
- [ ] A versão nova da central foi trocada com entregadores ligados, em ensaio.
- [ ] O contrato publicado foi copiado para a pasta `contrato/`.

## Para ir além

1. **Entrega concluída.** Crie o aviso do entregador de que terminou. Ele precisa de chave? O que acontece se a linha cair naquele instante?
2. **Recusar.** Dê ao entregador trinta segundos para aceitar. Se ele não responder, a entrega vai para o próximo.
3. **Duas centrais.** Com duas cópias da central, o entregador está ligado em uma, e o pedido cai na outra. Desenhe a solução antes de escrever.

> [!atencao] O que ficou de fora
>
> Banco de dados, certificados, autenticação, métricas e o aplicativo de celular. Tudo rodou num computador só. O contrato foi testado apenas com clientes em Node.js, e a graça do gRPC aparece mais quando há outra linguagem do outro lado.
