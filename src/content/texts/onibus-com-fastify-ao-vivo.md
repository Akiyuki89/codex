> [!definicao]
>
> **Transmitir** (*fan-out*) é entregar a mesma novidade a muita gente. O custo é traiçoeiro: 500 posições por segundo para 300 telas são **150 mil envios** por segundo. A saída é parar de enviar posição e passar a enviar **quadros**, como no cinema.

> [!analogia] O placar do estádio
>
> O placar mostra o jogo para cinquenta mil pessoas, e alguém o atualiza **uma vez**. Quem foi comprar pipoca não pede para rever cada lance: olha o placar e já sabe como está. Ninguém precisa do que perdeu, só do **agora**.

```animacao
placar-do-estadio-fastify
```

## Um quadro por segundo

```ts src/infra/ao-vivo.ts
import type { ServerResponse } from 'node:http'
import type { Transmissao } from '../aplicacao/portas.ts'
import type { Posicao } from '../dominio/posicao.ts'

const LIMITE = 64 * 1024
type Pessoa = { res: ServerResponse; atrasada: boolean }

const quadro = (evento: string, posicoes: Iterable<Posicao>) => `event: ${evento}\ndata: ${JSON.stringify([...posicoes])}\n\n`

/** Um quadro por segundo para cada linha, escrito uma vez e enviado a todos que a acompanham. */
export function criarAoVivo(naLinha: (linha: string) => Posicao[], intervalo = 1_000) {
  const plateia = new Map<string, Set<Pessoa>>()
  const mudancas = new Map<string, Map<string, Posicao>>()

  const batida = setInterval(() => {
    for (const [linha, pessoas] of plateia) {
      const mudou = mudancas.get(linha)
      const texto = mudou && quadro('mudou', mudou.values())
      let foto: string | undefined
      for (const pessoa of pessoas) {
        const { res } = pessoa
        if (res.writableLength > LIMITE) pessoa.atrasada = true
        else if (pessoa.atrasada && res.writableLength === 0) {
          // Perdeu quadros. Em vez de mandar todos, manda uma foto de como está agora.
          res.write((foto ??= quadro('foto', naLinha(linha))))
          pessoa.atrasada = false
        } else if (!pessoa.atrasada && texto) res.write(texto)
      }
    }
    mudancas.clear()
  }, intervalo)

  return {
    mexeu(p) {
      if (!plateia.has(p.linha)) return // ninguém olhando, nada a fazer
      let daLinha = mudancas.get(p.linha)
      if (!daLinha) mudancas.set(p.linha, (daLinha = new Map()))
      daLinha.set(p.onibus, p) // dez posições no mesmo segundo viram uma
    },
    entrar(linha: string, res: ServerResponse) {
      const pessoa = { res, atrasada: false }
      const pessoas = plateia.get(linha) ?? new Set()
      plateia.set(linha, pessoas.add(pessoa))
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' })
      res.write(quadro('foto', naLinha(linha)))
      res.on('close', () => {
        pessoas.delete(pessoa)
        if (pessoas.size === 0) plateia.delete(linha)
      })
    },
    fechar() {
      clearInterval(batida)
      for (const pessoas of plateia.values()) for (const { res } of pessoas) res.end()
    },
  } satisfies Transmissao & Record<string, unknown>
}

export type AoVivo = ReturnType<typeof criarAoVivo>
```

A cada batida do relógio, para cada linha com gente olhando:

1. Junta os ônibus que se mexeram. Dez posições do mesmo ônibus ocupam **um** lugar no `Map`, e vale a última.
2. Monta o texto **uma vez**.
3. Escreve o mesmo texto em todas as conexões.

O olho humano não percebe a diferença entre receber a posição na hora ou até um segundo depois. O servidor percebe muito.

## Quem lê devagar

O Node.js guarda na memória o que a rede ainda não levou. `writableLength` diz quanto.

| Situação da tela | O que fazemos |
| --- | --- |
| Em dia | Recebe o quadro |
| Mais de 64 KB parados | Marca como atrasada e não escreve mais nada |
| Atrasada, e a rede esvaziou | Recebe uma **foto** da linha e volta a acompanhar |

Não desligamos ninguém e não guardamos os quadros perdidos. Uma foto vale por todos eles.

## Do lado do navegador

```js
const linha = new EventSource('/linhas/8000-10/ao-vivo')
linha.addEventListener('foto', (e) => redesenharTudo(JSON.parse(e.data)))
linha.addEventListener('mudou', (e) => moverOnibus(JSON.parse(e.data)))
```

Se a internet cair, o `EventSource` reconecta sozinho e recebe outra foto. O mesmo caminho serve para a chegada, a queda e o atraso.

Na rota, `reply.hijack()` diz ao Fastify: “desta resposta, cuido eu”. O pacote [@fastify/sse](/conceitos/sse-no-fastify) é mais confortável quando cada pessoa recebe algo diferente. Aqui todos recebem o mesmo texto, e escrever direto evita montá-lo uma vez por tela.

## Ligar as peças

```ts src/montar.ts
import type { FastifyServerOptions } from 'fastify'
import { criarColetor } from './aplicacao/coletor.ts'
import { criarFrota } from './dominio/frota.ts'
import { criarApp } from './http/app.ts'
import { criarAoVivo } from './infra/ao-vivo.ts'
import { abrirHistorico } from './infra/historico.ts'

export type Config = {
  banco: string
  chave: string
  logger?: FastifyServerOptions['logger']
  agora?: () => number
  coletor?: Parameters<typeof criarColetor>[1]
  intervaloAoVivo?: number
}

/** O único arquivo que conhece todas as peças. */
export async function montar({ banco, chave, logger, agora = Date.now, coletor: ajustes, intervaloAoVivo }: Config) {
  const historico = await abrirHistorico(banco)
  const frota = criarFrota(historico.ultimas())
  const aoVivo = criarAoVivo(frota.naLinha, intervaloAoVivo)
  const coletor = criarColetor({ historico, frota, transmissao: aoVivo, agora }, ajustes)
  const app = criarApp({ coletor, frota, historico, aoVivo, chave, logger })

  // preClose roda antes de a porta fechar; onClose, depois do último pedido.
  app.addHook('preClose', async () => aoVivo.fechar())
  app.addHook('onClose', async () => {
    await coletor.fechar()
    await historico.fechar()
  })
  return app
}
```

```ts src/main.ts
import { montar } from './montar.ts'

const { PORT = '3000', HOST = '127.0.0.1', BANCO = 'rastreador.db', CHAVE } = process.env
if (!CHAVE) throw new Error('Defina CHAVE, a senha dos aparelhos')

const app = await montar({ banco: BANCO, chave: CHAVE, logger: { level: 'warn' } })
console.log(`Rastreador em ${await app.listen({ port: Number(PORT), host: HOST })}`)

for (const sinal of ['SIGTERM', 'SIGINT'] as const) {
  process.once(sinal, async () => {
    console.log('Fechando: a última leva ainda vai para o disco')
    setTimeout(() => process.exit(1), 10_000).unref()
    await app.close()
  })
}
```

O Fastify tem um gancho para cada momento do fim, e a ordem importa:

| Gancho | Quando roda | O que fazemos |
| --- | --- | --- |
| `preClose` | Antes de fechar a porta | Encerra as telas ao vivo, que nunca terminariam sozinhas |
| `onClose` | Depois do último pedido | Espera a última leva e fecha o banco |

Para ver funcionando, ligue o servidor e abra a transmissão em outro terminal:

```bash
CHAVE=chave-dos-aparelhos npm start
```

```bash
curl -N http://localhost:3000/linhas/8000-10/ao-vivo
```

Num terceiro, seja o ônibus:

```bash
curl http://localhost:3000/posicoes -H 'x-chave: chave-dos-aparelhos' -H 'content-type: application/json' \
  -d "{\"onibus\":\"A-1042\",\"linha\":\"8000-10\",\"leituras\":[{\"instante\":$(date +%s%3N),\"lat\":-23.5505,\"lon\":-46.6333,\"velocidade\":32}]}"
```

A tela mostra, em até um segundo:

```text
event: foto
data: []

event: mudou
data: [{"onibus":"A-1042","linha":"8000-10","instante":1798428241138,"lat":-23.5505,"lon":-46.6333,"velocidade":32}]
```

> [!nao] Avisar dentro da rota de coleta
>
> Escrever para trezentas telas enquanto o ônibus espera a resposta liga a velocidade da entrada ao tamanho da plateia. Quanto mais gente olhando, mais lenta a coleta. O relógio separa os dois mundos.

> [!atencao] Com mais de um servidor
>
> Este quadro mostra só os ônibus que falaram com **este** processo. Para dividir em dois, mande cada linha sempre para o mesmo servidor, ou ligue os dois com [Pub/Sub no Redis](/tecnologias/redis).
