> [!definicao]
>
> O **domínio** é a parte do programa que continuaria igual se o gRPC fosse trocado por outra coisa. Escolher quem está mais perto não depende de como a posição chegou.

> [!analogia] O juiz de xadrez por carta
>
> Dois amigos jogam xadrez por carta há vinte anos. Já usaram correio, fax e telefone. **As regras do jogo nunca mudaram.** O bispo anda na diagonal, chegue o lance em papel ou em voz. Quem misturasse a regra do bispo com o preço do selo teria um jogo novo a cada mudança dos correios.

```animacao
xadrez-por-carta-grpc
```

## A cidade

```ts src/dominio/cidade.ts
export type Ponto = { latE6: number; lonE6: number }

/** Uma cidade inventada: mil por mil esquinas, de 50 em 50 metros, com ruas livres e ruas cheias. */
const LADO = 1000
const ESQUINA_E6 = 450
const canto = { latE6: -23_600_000, lonE6: -46_700_000 }
const demora = (casa: number) => 6 + ((casa * 7919) % 13) // de 6 a 18 segundos por quadra

const casaDe = ({ latE6, lonE6 }: Ponto) => {
  const eixo = (v: number) => Math.min(LADO - 1, Math.max(0, Math.round(v / ESQUINA_E6)))
  return eixo(latE6 - canto.latE6) * LADO + eixo(lonE6 - canto.lonE6)
}
export const esquina = (linha: number, coluna: number): Ponto => ({ latE6: canto.latE6 + linha * ESQUINA_E6, lonE6: canto.lonE6 + coluna * ESQUINA_E6 })

/** Distância em linha reta, em metros. Boa o bastante para dentro de uma cidade. */
export function reta(a: Ponto, b: Ponto) {
  const metros = 111_320 / 1e6
  const lon = (a.lonE6 - b.lonE6) * metros * Math.cos((a.latE6 / 1e6) * (Math.PI / 180))
  return Math.hypot((a.latE6 - b.latE6) * metros, lon)
}
/** Sem mapa: linha reta, um terço a mais pelas esquinas, 5 metros por segundo. */
export const palpite = (a: Ponto, b: Ponto) => Math.round((reta(a, b) * 1.33) / 5)

/**
 * O caminho mais rápido. Visita as esquinas por ordem de chegada.
 * De tempos em tempos solta o processador e pergunta se alguém ainda quer a resposta.
 */
export async function caminho(de: Ponto, para: Ponto, desistiu: () => boolean = () => false): Promise<number | null> {
  const [origem, destino] = [casaDe(de), casaDe(para)]
  const melhor = new Int32Array(LADO * LADO).fill(2 ** 31 - 1)
  const filas: number[][] = [[origem]] // filas[t]: quem é alcançado no segundo t
  melhor[origem] = 0
  let visitadas = 0
  for (let t = 0; t < filas.length; t++) {
    for (const casa of filas[t] ?? []) {
      if (casa === destino) return t
      if (melhor[casa]! < t) continue
      if (++visitadas % 5000 === 0) {
        await new Promise(setImmediate)
        if (desistiu()) return null
      }
      const coluna = casa % LADO
      for (const vizinha of [coluna > 0 ? casa - 1 : -1, coluna < LADO - 1 ? casa + 1 : -1, casa - LADO, casa + LADO]) {
        if (vizinha < 0 || vizinha >= melhor.length) continue
        const chegada = t + demora(vizinha)
        if (chegada >= melhor[vizinha]!) continue
        melhor[vizinha] = chegada
        ;(filas[chegada] ??= []).push(vizinha)
      }
    }
    filas[t] = []
  }
  return null
}
```

A busca espalha como água: visita primeiro as esquinas alcançadas no segundo 1, depois no 2, e assim por diante. É o algoritmo de **Dijkstra**, com uma lista para cada segundo no lugar de uma fila de prioridade. Quando a água toca o destino, o tempo é o menor possível.

O Node.js tem um só fio para o JavaScript. Uma conta de 80 milissegundos sem pausa deixaria todos os outros esperando. Por isso, a cada cinco mil esquinas, `setImmediate` abre passagem. É a hora de perguntar: `desistiu()`?

## A frota

```ts src/dominio/frota.ts
import { reta, type Ponto } from './cidade.ts'

export type Entrega = { id: string; retirada: Ponto; destino: Ponto; segundos: number; palpite: boolean }
type Entregador = { id: string; ponto: Ponto; ultimaSequencia: number; entrega: Entrega | null }

/** Quem está na rua, onde, e o que leva. Não sabe o que é gRPC. */
export class Frota {
  #entregadores = new Map<string, Entregador>()
  #porChave = new Map<string, { entrega: Entrega; entregadorId: string }>()
  #ouvintes = new Set<(id: string, ponto: Ponto) => void>()

  /** Aceita uma posição uma vez só. Devolve até qual sequência já temos. */
  posicao(id: string, sequencia: number, ponto: Ponto): number {
    const e = this.#entregadores.get(id) ?? { id, ponto, ultimaSequencia: 0, entrega: null }
    this.#entregadores.set(id, e)
    if (sequencia > e.ultimaSequencia) {
      e.ultimaSequencia = sequencia
      e.ponto = ponto
      for (const avisar of this.#ouvintes) avisar(id, ponto)
    }
    return e.ultimaSequencia
  }
  escolher(retirada: Ponto): Entregador | null {
    const livres = [...this.#entregadores.values()].filter((e) => !e.entrega)
    return livres.reduce<Entregador | null>((melhor, e) => (!melhor || reta(e.ponto, retirada) < reta(melhor.ponto, retirada) ? e : melhor), null)
  }
  jaAtribuida(chave: string) {
    return this.#porChave.get(chave)
  }
  atribuir(chave: string, entregador: Entregador, entrega: Entrega) {
    entregador.entrega = entrega
    const feita = { entrega, entregadorId: entregador.id }
    this.#porChave.set(chave, feita)
    return feita
  }
  entregaDe(id: string) {
    return this.#entregadores.get(id)?.entrega ?? null
  }
  ouvir(avisar: (id: string, ponto: Ponto) => void) {
    this.#ouvintes.add(avisar)
    return () => this.#ouvintes.delete(avisar)
  }
}
```

O método `posicao` só aceita sequência maior que a última. Se a mesma posição chegar duas vezes, a segunda não muda nada. Isso será importante na [reconexão](/conceitos/frota-de-entregas-com-grpc-posicoes).

## O serviço de rotas

```ts src/rotas.ts
import { Server, status } from '@grpc/grpc-js'
import { abrir, erro, exigir, v1 } from './contrato.ts'
import { caminho } from './dominio/cidade.ts'
import type { RotasHandlers } from './gerado/frota/v1/Rotas.ts'

/** O serviço que faz conta. Se quem pediu desistiu ou o prazo acabou, ele para no meio. */
export async function abrirRotas(porta = 0) {
  const contas = { comecadas: 0, feitas: 0, abandonadas: 0 }
  const servico: RotasHandlers = {
    async Calcular(chamada, responder) {
      try {
        const [de, para] = [exigir(chamada.request.de, 'de'), exigir(chamada.request.para, 'para')]
        contas.comecadas++
        const segundos = await caminho(de, para, () => chamada.cancelled)
        if (segundos === null) return void contas.abandonadas++
        contas.feitas++
        responder(null, { segundos })
      } catch (e) {
        responder('code' in (e as object) ? (e as ReturnType<typeof erro>) : erro(status.INTERNAL, 'falha na conta'))
      }
    },
  }
  const servidor = new Server()
  servidor.addService(v1.Rotas.service, servico)
  const real = await abrir(servidor, porta)
  return { porta: real, contas, fechar: () => new Promise<void>((pronto) => servidor.tryShutdown(() => pronto())), derrubar: () => servidor.forceShutdown() }
}
```

O serviço faz três coisas: confere o pedido, chama o domínio e devolve a resposta ou um código de erro. Se um dia ele também precisar atender por HTTP, só este arquivo ganha um irmão.

> [!nao] Deixar o erro escapar
>
> Uma exceção dentro de um serviço assíncrono não vira resposta sozinha. O cliente fica esperando até o prazo acabar. Todo caminho precisa terminar em `responder`, com valor ou com código. A única exceção é quem já desistiu: ali não há mais ninguém ouvindo.

> [!atencao] O mapa é de mentira
>
> As ruas têm tempos sorteados por uma fórmula, sempre os mesmos. Para um mapa de verdade, use um serviço de rotas pronto. O contrato continua igual: dois pontos entram, segundos saem.
