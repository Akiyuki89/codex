> [!definicao]
>
> **Contrapressão** (*backpressure*) é avisar quem manda para ir mais devagar quando quem recebe não dá conta. Sem ela, o trabalho se empilha na memória em silêncio, até o programa morrer.

> [!analogia] O posto de saúde
>
> A sala de espera tem cinquenta cadeiras. Enquanto há lugar, você entra e senta. Quando **lota**, a recepção diz na porta: “está cheio, volte daqui a uma hora”. É chato, mas é honesto. Pior seria deixar entrar mil pessoas e ninguém ser atendido.

```animacao
posto-de-saude-fastify
```

## O que acontece sem limite

Imagine 20 mil posições chegando por segundo e o disco parado por um minuto, por causa de uma cópia de segurança.

| Momento | Sem limite | Com limite |
| --- | --- | --- |
| 3 segundos | 60 mil na memória | A sala enche, e novos envios recebem `503` |
| 1 minuto | 1,2 milhão na memória, e tudo fica lento | Igual: 50 mil na memória |
| Depois | O sistema operacional mata o programa, e **tudo** some | O disco volta, a sala esvazia, os aparelhos reenviam |

## O coletor

```ts src/aplicacao/coletor.ts
import { setTimeout as esperar } from 'node:timers/promises'
import type { Frota } from '../dominio/frota.ts'
import type { Leitura, Posicao } from '../dominio/posicao.ts'
import type { Historico, Relogio, Transmissao } from './portas.ts'

export class Lotado extends Error {}

type Pecas = { historico: Pick<Historico, 'gravar'>; frota: Frota; transmissao: Transmissao; agora: Relogio }

/** Recebe depressa, grava em levas e recusa trabalho antes de a memória acabar. */
export function criarColetor(
  { historico, frota, transmissao, agora }: Pecas,
  { capacidade = 50_000, porLeva = 5_000, intervalo = 100, aoFalhar = (erro: unknown) => console.error(erro) } = {},
) {
  let sala: Posicao[] = []
  let gravando = 0
  let turno: Promise<void> | undefined

  async function gravarTudo() {
    while (sala.length > 0) {
      if (sala.length < porLeva) await esperar(intervalo)
      const leva = sala.splice(0, porLeva)
      gravando = leva.length
      // Se o disco falhar, insiste na mesma leva. A sala enche atrás dela, e o coletor passa a recusar.
      while (!(await historico.gravar(leva).then(() => true, (erro) => aoFalhar(erro)))) await esperar(intervalo * 5)
      gravando = 0
    }
    turno = undefined
  }

  return {
    receber(onibus: string, linha: string, leituras: Leitura[]) {
      if (sala.length + gravando + leituras.length > capacidade) throw new Lotado('A sala de espera está cheia')
      let aceitas = 0
      for (const { instante, lat, lon, velocidade } of leituras) {
        const p: Posicao = { onibus, linha, instante, lat, lon, velocidade }
        const destino = frota.registrar(p, agora())
        if (destino === 'descartada') continue
        sala.push(p)
        aceitas++
        if (destino === 'nova') transmissao.mexeu(p)
      }
      if (aceitas > 0) turno ??= gravarTudo()
      return { aceitas, descartadas: leituras.length - aceitas }
    },
    get naSala() {
      return sala.length + gravando
    },
    /** Espera a última leva chegar ao disco. */
    fechar: async () => turno,
  }
}

export type Coletor = ReturnType<typeof criarColetor>
```

Acompanhe as três partes:

**Receber.** Antes de olhar as leituras, confere se cabe. Passou, a frota decide o destino de cada uma. Tudo acontece na memória, em microssegundos.

**Gravar.** Existe no máximo **um** turno de gravação. Enquanto ele espera o disco, a sala vai enchendo, e a leva seguinte sai maior. Pouco movimento, levas pequenas. Muito movimento, levas de até cinco mil. Ninguém precisa ajustar isso à mão.

**Falhar.** Se o disco recusa, o coletor insiste na **mesma** leva. A sala enche atrás dela e a recusa começa sozinha. Um problema no disco vira, sem nenhum código a mais, um aviso na porta.

## A resposta que ensina a voltar

```http
HTTP/1.1 503 Service Unavailable
retry-after: 7

{"erro":"A sala de espera está cheia"}
```

O `retry-after` é sorteado entre 1 e 10 segundos. Se fosse fixo, cinco mil ônibus voltariam no mesmo instante, e a sala encheria de novo.

O aparelho não perde nada com isso. Ele guarda as leituras e manda todas juntas depois. É para isso que o envio aceita até cem de uma vez.

## Quanto cabe

A conta para escolher `capacidade` é curta: **quantos segundos de disco parado você quer aguentar** vezes **quantas posições chegam por segundo**. Com 500 por segundo, 50 mil cadeiras cobrem um minuto e quarenta.

> [!nao] Fila sem tamanho
>
> Um `array` que só recebe `push` funciona em todo teste e falha na pior hora do ano. Toda fila na memória precisa de um limite e de uma resposta para “e quando encher?”.

> [!atencao] Aceito não é gravado
>
> Entre o `202` e o disco existe uma janela de cerca de um décimo de segundo, e uma queda de energia leva o que estiver nela. Para posição de ônibus, tudo bem. Para dinheiro, responda só depois do `COMMIT`, dentro de uma [transação](/conceitos/transacoes-no-fastify).
