> [!definicao]
>
> O mapa usa **dois caminhos**. O primeiro entrega a foto completa, pronta na memória. O segundo transmite, por uma conexão aberta, **só o que mudou** depois da foto.

> [!analogia] O painel do aeroporto
>
> Ninguém no aeroporto pergunta ao piloto a que horas sai o voo. Há **um painel**, atualizado em um lugar só, e mil pessoas olham. Quando o portão muda, o alto-falante diz **apenas a mudança**, sem ler o painel inteiro de novo.

```animacao
painel-do-aeroporto-node
```

## A foto pronta

```ts src/infra/mapa.ts
import { gzipSync } from 'node:zlib'
import type { Avisos, Assentos, Relogio } from '../aplicacao/portas.ts'
import type { Assento } from '../dominio/assento.ts'

export type MapaPronto = { etiqueta: string; corpo: Buffer; menor: Buffer }

/** Guarda o mapa na memória e refaz o arquivo só quando algo mudou. */
export function criarMapa(assentos: Pick<Assentos, 'todos'>, agora: Relogio, intervalo = 200) {
  const naMemoria = new Map(assentos.todos().map((a) => [a.id, a]))
  const partida = agora().toString(36)
  let versao = 0
  let feito = -1
  let feitoEm = 0
  let pronto: MapaPronto

  const situacao = (a: Assento) => (a.situacao === 'reservado' && a.expiraEm <= agora() ? 'livre' : a.situacao)

  return {
    publicar(assento: Assento) {
      naMemoria.set(assento.id, assento)
      versao++
    },
    ler(): MapaPronto {
      const idade = agora() - feitoEm
      if (feito === -1 || (versao !== feito && idade >= intervalo) || idade >= 5_000) {
        const corpo = Buffer.from(JSON.stringify(Object.fromEntries([...naMemoria.values()].map((a) => [a.id, situacao(a)]))))
        feito = versao
        feitoEm = agora()
        if (!pronto || !pronto.corpo.equals(corpo))
          pronto = { etiqueta: `"${partida}-${versao}-${feitoEm}"`, corpo, menor: gzipSync(corpo, { level: 1 }) }
      }
      return pronto
    },
  } satisfies Avisos & { ler(): MapaPronto }
}
```

O que torna esta peça rápida:

- **Um `Map` na memória** com o estado de cada cadeira. Ler o mapa não encosta no banco.
- **Bytes prontos.** O JSON e a versão comprimida são gerados uma vez e enviados milhares de vezes.
- **No máximo uma remontagem a cada 200 ms.** Mil reservas no mesmo segundo custam cinco montagens, no lugar de mil.
- **Uma checagem a cada cinco segundos**, porque reserva vencida libera a cadeira sem ninguém publicar nada.

A foto pode atrasar 200 ms. Tudo bem: ela serve para **mostrar**. Quem decide se o assento está livre é sempre a gravação.

## A etiqueta

Cada foto tem uma `ETag`, como o número de edição de um jornal.

```http
GET /mapa HTTP/1.1
If-None-Match: "mk0x1-812-1798424451910"

HTTP/1.1 304 Not Modified
```

O navegador diz qual edição tem. Se ainda for a atual, o servidor responde **304** e não manda corpo nenhum.

## O alto-falante

*Server-Sent Events* é uma resposta HTTP que não termina. O servidor vai escrevendo, e o navegador recebe com `EventSource`.

```ts src/infra/ao-vivo.ts
import type { ServerResponse } from 'node:http'
import type { Avisos } from '../aplicacao/portas.ts'

const LIMITE = 64 * 1024

/** Transmite cada mudança para quem está com o mapa aberto (Server-Sent Events). */
export function criarAoVivo() {
  const plateia = new Set<ServerResponse>()
  return {
    entrar(res: ServerResponse) {
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' })
      res.write('retry: 2000\n\n')
      plateia.add(res)
      res.on('close', () => plateia.delete(res))
    },
    publicar({ id, situacao }) {
      const aviso = `data: ${JSON.stringify({ id, situacao })}\n\n`
      for (const res of plateia) {
        // Quem lê devagar demais é desligado; o navegador volta sozinho e pega o mapa atual.
        if (res.writableLength > LIMITE) res.destroy()
        else res.write(aviso)
      }
    },
    fechar() {
      for (const res of plateia) res.end()
    },
    get total() {
      return plateia.size
    },
  } satisfies Avisos & Record<string, unknown>
}
```

No navegador, são três linhas:

```js
const avisos = new EventSource('/ao-vivo')
avisos.onopen = () => baixarMapaInteiro()
avisos.onmessage = (e) => pintarCadeira(JSON.parse(e.data))
```

Baixar o mapa em `onopen` cobre também a volta depois de uma queda: os avisos perdidos já estão na foto nova.

> [!nao] Ignorar quem lê devagar
>
> Um celular em conexão ruim não acompanha os avisos, e o Node.js guarda na memória o que ele não leu. Com mil celulares assim, a memória acaba. Por isso olhamos `writableLength` e desligamos quem passou de 64 KB. O navegador reconecta sozinho.

> [!atencao] WebSocket ou SSE?
>
> Aqui a conversa ao vivo tem um sentido só, do servidor para a tela, e SSE basta. Se a pessoa também precisasse mandar muitas mensagens, como num [chat](/tecnologias/websocket), a escolha seria WebSocket.
