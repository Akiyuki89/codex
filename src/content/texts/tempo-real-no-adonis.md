> [!definicao]
>
> **Tempo real** é a tela mudar sozinha quando algo acontece. O pacote oficial **Transmit** faz isso com **SSE** (*Server-Sent Events*): a página abre uma conexão, e o servidor escreve nela quando tem novidade.

> [!analogia] A babá eletrônica
>
> O bebê dorme no quarto. Você não vai lá a cada minuto ver se ele acordou. Deixa o aparelho ligado, e o **som chega** quando houver som. É só de lá para cá: pelo aparelho, você não canta para ele. Para isso, você se levanta e vai.

```animacao
baba-eletronica-adonisjs
```

## O fio e os canais

```bash
node ace add @adonisjs/transmit
```

O pacote não registra as rotas sozinho. São três, e você as cria assim:

```ts start/routes.ts
import transmit from '@adonisjs/transmit/services/main'
import { middleware } from '#start/kernel'

transmit.registerRoutes((rota) => {
  if (rota.getPattern() === '__transmit/subscribe') rota.use(middleware.auth())
})

router.post('/limpeza/:quarto', ({ params }) => {
  transmit.broadcast('recepcao', { quarto: params.quarto, estado: 'pronto' })
  return { ok: true }
})
```

- A tela abre **um** fio, em `__transmit/events`.
- Depois, ela **assina** canais, como `recepcao`.
- `broadcast` fala no canal, e todos os que assinaram recebem.

## Quem pode ouvir

Canal sem regra é **público**. As regras ficam em `start/transmit.ts`, que você cria com `node ace make:preload transmit`:

```ts start/transmit.ts
import transmit from '@adonisjs/transmit/services/main'

transmit.authorize('recepcao', ({ auth }) => {
  return auth.user?.cargo === 'gerente'
})

transmit.authorize<{ id: string }>('hospedes/:id', ({ auth }, { id }) => {
  return auth.user?.id === Number(id)
})
```

## Na página

O navegador usa o pacote `@adonisjs/transmit-client`:

```ts resources/js/recepcao.ts
import { Transmit } from '@adonisjs/transmit-client'

const transmit = new Transmit({ baseUrl: window.location.origin })

const canal = transmit.subscription('recepcao')
await canal.create()

canal.onMessage<{ quarto: string; estado: string }>((aviso) => {
  console.log(`${aviso.quarto}: ${aviso.estado}`)
})
```

## Ver o fio funcionando

Dá para fazer o papel da página com o `curl`. O `uid` é o nome desta conexão:

```bash
curl -N --max-time 3 'http://localhost:3333/__transmit/events?uid=tela-1' > fio.txt &
sleep 1

for QUEM in $BIA $ANA; do
  curl -X POST http://localhost:3333/__transmit/subscribe -H "authorization: Bearer $QUEM" \
    -d uid=tela-1 -d channel=recepcao -o /dev/null -w '%{http_code}\n'
done
curl -X POST http://localhost:3333/limpeza/12
sleep 2
cat fio.txt
```

```text Bia não pode, Ana pode, e o aviso chega
400
204
{"ok":true}
:ok
data: {"channel":"recepcao","payload":{"quarto":"12","estado":"pronto"}}
```

A recusa vem como **400**. Para a Ana, o aviso chegou pelo fio que já estava aberto. Ninguém perguntou de novo.

## SSE ou WebSocket?

| | SSE (Transmit) | WebSocket |
| --- | --- | --- |
| Direção | Servidor para a tela | Os dois lados |
| Caiu a conexão | O navegador religa sozinho | Você programa |
| Bom para | Aviso, painel, progresso | Jogo, edição a quatro mãos |

Quando a tela quer falar, ela faz um pedido comum. Isso cobre a maioria dos casos, até um chat. O Adonis não tem pacote oficial de [WebSocket](/conceitos/websocket-ou-socket-io): se precisar, use o `ws` ou o Socket.IO.

> [!nao] Dois servidores, meia notícia
>
> Cada processo só conhece os próprios fios. Com dois, metade das telas não recebe. Configure o `transport` de Redis em `config/transmit.ts`, e um avisa o outro.

> [!nao] O proxy que segura tudo
>
> Um proxy pode juntar a resposta para entregar de uma vez, e o aviso só chega no fim. Desligue o *buffering* nessas rotas. Ligue também o `pingInterval: '30s'`, para o fio parado não ser cortado.

> [!sim] Mande pouco
>
> Em vez dos dados completos, envie “o quarto 12 mudou”. A tela busca o que precisa pela rota normal, que já confere as permissões.

> [!atencao] O fio perde recados
>
> Se a internet da pessoa cair por um minuto, o que passou nesse minuto se foi. Ao religar, a tela deve **buscar o estado atual** pela rota normal, e só então voltar a ouvir.
