> [!definicao]
>
> **Prazo** é até quando a resposta serve. **Cancelar** é avisar que ela não serve mais. **Repetir** é tentar de novo uma chamada que falhou. Os três precisam funcionar juntos, e em todos os serviços da cadeia.

> [!analogia] Não precisa mais do pão
>
> A mãe pede pão ao pai. O pai pede ao filho, que já está calçando o tênis. Aí a avó chega com três pães. Se a mãe avisa só o pai, o filho **vai à padaria à toa**. O recado precisa andar pela mesma corrente do pedido, até o último.

```animacao
pao-que-nao-precisa-mais-grpc
```

## A central

```ts src/central.ts
import { Server, status, type ServerDuplexStream } from '@grpc/grpc-js'
import { randomUUID } from 'node:crypto'
import { abrir, erro, exigir, ligar, v1 } from './contrato.ts'
import { palpite, type Ponto } from './dominio/cidade.ts'
import { Frota } from './dominio/frota.ts'
import { criarPainel } from './dominio/painel.ts'
import type { AcompanharRequest__Output } from './gerado/frota/v1/AcompanharRequest.ts'
import type { AcompanharResponse } from './gerado/frota/v1/AcompanharResponse.ts'
import type { DespachoHandlers } from './gerado/frota/v1/Despacho.ts'
import type { RastreioHandlers } from './gerado/frota/v1/Rastreio.ts'

const PRAZO_DAS_ROTAS = 300

/** A central: recebe posições, escolhe entregadores e mostra o mapa. */
export async function abrirCentral({ porta = 0, rotas: enderecoDasRotas = '', aceitarEm = 10_000 } = {}) {
  const frota = new Frota()
  const rotas = ligar.rotas(enderecoDasRotas)
  const naRua = new Map<string, ServerDuplexStream<AcompanharRequest__Output, AcompanharResponse>>()
  const emAndamento = new Map<string, ReturnType<typeof atribuir>>()

  /** O prazo é o que sobrou de quem pediu, com um teto. Se as rotas não vierem a tempo, vai um palpite. */
  function tempo(chamada: Parameters<DespachoHandlers['Atribuir']>[0], de: Ponto, para: Ponto) {
    return new Promise<{ segundos: number; palpite: boolean }>((pronto, falhou) => {
      rotas.calcular({ de, para }, { parent: chamada, deadline: Date.now() + PRAZO_DAS_ROTAS }, (falha, resposta) => {
        if (chamada.cancelled) falhou(erro(status.CANCELLED, 'quem pediu desistiu'))
        else if (falha) pronto({ segundos: palpite(de, para), palpite: true })
        else pronto({ segundos: resposta!.segundos, palpite: false })
      })
    })
  }
  async function atribuir(chamada: Parameters<DespachoHandlers['Atribuir']>[0], chave: string) {
    const feita = frota.jaAtribuida(chave)
    if (feita) return feita
    const [retirada, destino] = [exigir(chamada.request.retirada, 'retirada'), exigir(chamada.request.destino, 'destino')]
    const conta = await tempo(chamada, retirada, destino)
    const entregador = frota.escolher(retirada)
    if (!entregador) throw erro(status.FAILED_PRECONDITION, 'ninguém livre agora')
    const nova = frota.atribuir(chave, entregador, { id: randomUUID(), retirada, destino, ...conta })
    naRua.get(entregador.id)?.write({ entrega: nova.entrega })
    return nova
  }

  const despacho: DespachoHandlers = {
    async Atribuir(chamada, responder) {
      try {
        const chave = exigir(chamada.request.chave, 'chave')
        // A repetição espera a primeira. Se a primeira falhar ou desistir, ela tenta por conta própria.
        const conta = emAndamento.get(chave)?.catch(() => atribuir(chamada, chave)) ?? atribuir(chamada, chave)
        emAndamento.set(chave, conta)
        responder(null, await conta.finally(() => emAndamento.get(chave) === conta && emAndamento.delete(chave)))
      } catch (e) {
        responder('code' in (e as object) ? (e as ReturnType<typeof erro>) : erro(status.INTERNAL, 'falha no despacho'))
      }
    },
  }
  const rastreio: RastreioHandlers = {
    Acompanhar(linha) {
      let id = ''
      linha.on('data', ({ entregadorId, sequencia, ponto }) => {
        // É emit, e não destroy: o destroy fecha antes de contar o motivo, e o cliente fica esperando.
        if (!entregadorId || !ponto || (id && id !== entregadorId)) return void linha.emit('error', erro(status.INVALID_ARGUMENT, 'posição incompleta'))
        const confirmadaAte = frota.posicao(entregadorId, sequencia, ponto)
        if (!id) {
          naRua.set((id = entregadorId), linha)
          linha.write({ confirmadaAte, entrega: frota.entregaDe(id) }) // voltou de uma queda? A entrega dele continua aqui
        } else if (sequencia % 10 === 0) linha.write({ confirmadaAte })
      })
      linha.on('end', () => linha.end())
      linha.on('error', () => {}) // a queda aparece no close
      linha.on('close', () => naRua.get(id) === linha && naRua.delete(id))
    },
    Assistir(tela) {
      const painel = criarPainel((posicoes) => tela.write({ posicoes }))
      const parar = frota.ouvir(painel.anotar)
      tela.on('drain', painel.liberar)
      tela.on('error', () => {})
      tela.on('close', () => {
        painel.parar()
        parar()
      })
    },
  }

  const servidor = new Server({ 'grpc.max_receive_message_length': 64 * 1024 })
  servidor.addService(v1.Despacho.service, despacho)
  servidor.addService(v1.Rastreio.service, rastreio)
  const real = await abrir(servidor, porta)
  return {
    porta: real,
    frota,
    /** Encerra com educação: as linhas contínuas são avisadas, os pedidos em curso terminam. */
    fechar() {
      const fim = new Promise<void>((pronto) => servidor.tryShutdown(() => pronto()))
      for (const linha of naRua.values()) linha.end()
      const forcar = setTimeout(() => servidor.forceShutdown(), aceitarEm).unref()
      return fim.finally(() => {
        clearTimeout(forcar)
        rotas.close()
      })
    },
    derrubar: () => servidor.forceShutdown(),
  }
}
```

## O prazo anda junto

Na chamada às rotas há duas palavrinhas: `parent: chamada`. Com ela, a chamada nova **herda** duas coisas da antiga: o prazo e a desistência.

Se quem pediu deu 200 milissegundos, as rotas não ganham 300. Vale o menor. E se quem pediu fechou o aplicativo, o cancelamento desce sozinho até o serviço de rotas, que para no meio da conta.

Quanto isso vale? Este programa faz quarenta pedidos e desiste de todos depois de 20 milissegundos:

```ts medir/desistencia.ts
import { setTimeout as esperar } from 'node:timers/promises'
import { ligar } from '../src/contrato.ts'
import { esquina } from '../src/dominio/cidade.ts'
import { abrirRotas } from '../src/rotas.ts'

/** Quarenta pessoas pedem um caminho e desistem depois de 20 ms. O serviço fica sabendo? */
async function desistir(avisando: boolean) {
  const rotas = await abrirRotas()
  const cliente = ligar.rotas(`127.0.0.1:${rotas.porta}`)
  const antes = process.cpuUsage()
  for (let i = 0; i < 40; i++) {
    const chamada = cliente.calcular({ de: esquina(5, 5), para: esquina(990, 990 - i) }, () => {})
    if (avisando) setTimeout(() => chamada.cancel(), 20)
  }
  while (rotas.contas.comecadas < 40 || rotas.contas.feitas + rotas.contas.abandonadas < 40) await esperar(5)
  const { user, system } = process.cpuUsage(antes)
  cliente.close()
  rotas.derrubar()
  return { avisando, contasFeitas: rotas.contas.feitas, abandonadas: rotas.contas.abandonadas, processador: `${Math.round((user + system) / 1000)} ms` }
}
await desistir(false) // aquecer
console.table([await desistir(false), await desistir(true)])
```

```text saída
┌─────────┬──────────┬──────────────┬─────────────┬─────────────┐
│ (index) │ avisando │ contasFeitas │ abandonadas │ processador │
├─────────┼──────────┼──────────────┼─────────────┼─────────────┤
│ 0       │ false    │ 40           │ 0           │ '3245 ms'   │
│ 1       │ true     │ 0            │ 40          │ '100 ms'    │
└─────────┴──────────┴──────────────┴─────────────┴─────────────┘
```

Sem aviso, o serviço gasta três segundos para calcular respostas que ninguém vai ler. Num dia ruim é exatamente isso que afunda um sistema: as pessoas desistem, repetem, e o trabalho velho continua na frente do novo.

## Falhou? Um palpite, com etiqueta

Se as rotas não respondem, o pedido **não falha**. A central calcula a linha reta, soma um terço e marca `palpite: true`. Quem mostra na tela pode escrever “cerca de”. Mentir com precisão seria pior do que admitir a dúvida.

## Repetir sem dobrar

A regra em [contrato.ts](/conceitos/frota-de-entregas-com-grpc-contrato) repete até quatro vezes, com pausas que crescem, e só quando o código é `UNAVAILABLE`.

Para `Calcular`, repetir é inofensivo. Para `Atribuir`, a segunda tentativa poderia mandar **outra moto**. Por isso o pedido tem uma `chave`, inventada por quem pede:

- Chave já atendida: devolve a mesma entrega.
- Chave em andamento: a repetição espera a primeira.
- A primeira desistiu: a repetição assume o trabalho.

> [!nao] Prazo só na ponta
>
> É comum dar prazo no aplicativo e esquecer das chamadas entre serviços. Sem prazo, uma chamada em gRPC espera **para sempre**. Um serviço travado segura todos os que dependem dele, um por um.

> [!atencao] As chaves não duram
>
> Elas ficam na memória da central. Num sistema de verdade, chave e entrega vão juntas para o banco, na mesma gravação. Depois de um dia, a chave pode ser apagada.
