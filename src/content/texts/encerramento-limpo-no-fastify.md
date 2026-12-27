> [!definicao]
>
> Toda publicação de versão nova **encerra** o processo antigo. No **encerramento limpo**, ele termina os pedidos que já estão em andamento, fecha as conexões com o banco e só então sai. Sem isso, a cada publicação alguém recebe um erro no meio da compra.

> [!analogia] O fim do expediente do banco
>
> Às quatro da tarde, a agência **tranca a porta de entrada**. Ninguém novo entra. Quem já estava na fila é atendido até o fim. Depois os caixas conferem o dinheiro, fecham o cofre e apagam a luz. Ninguém é expulso com a conta pela metade.

```animacao
fim-do-expediente-fastify
```

## Ligar o sinal ao close

Quando a hospedagem quer parar o programa, ela manda um aviso chamado **SIGTERM** e espera alguns segundos. O Ctrl+C manda o SIGINT. O Fastify já sabe se fechar. Falta alguém chamar o `app.close()` nessa hora:

```bash
npm install close-with-grace
```

```ts servidor.ts
import { setTimeout as esperar } from 'node:timers/promises'
import closeWithGrace from 'close-with-grace'
import Fastify from 'fastify'

const app = Fastify()

app.addHook('preClose', async () => console.log('2. porta trancada, avisando quem está ligado'))
app.addHook('onClose', async () => console.log('4. fechando o banco'))

app.get('/compra', async () => {
  await esperar(800)
  console.log('3. compra terminada')
  return { ok: true }
})

closeWithGrace({ delay: 10_000 }, async ({ signal, err }) => {
  console.log('1. recebi', err ?? signal)
  await app.close()
})

await app.listen({ port: 3000 })
```

O `delay` é o prazo máximo. Se em dez segundos algo ainda estiver preso, o processo sai à força.

Uma compra começa, e o sinal chega no meio dela:

```bash
node servidor.ts & P=$!
sleep 1
curl -w '\n' http://localhost:3000/compra &
sleep 0.3
kill -TERM $P; wait
echo "saiu com código $?"
```

```text
1. recebi SIGTERM
2. porta trancada, avisando quem está ligado
3. compra terminada
{"ok":true}
4. fechando o banco
saiu com código 0
```

A compra recebeu a sua resposta depois do sinal. O zero no fim quer dizer que o processo saiu por vontade própria.

## O que o close faz, em ordem

1. Marca o servidor como **fechando**. Um pedido novo que ainda chegue por uma conexão aberta recebe 503.
2. Roda os hooks **`preClose`**.
3. Para de aceitar conexões e fecha as que estão paradas.
4. **Espera** os pedidos em andamento.
5. Roda os **`onClose`**: aqui o banco pode fechar, pois ninguém mais o usa.

Os plugins oficiais já trazem o seu `onClose`. O `@fastify/postgres` fecha o pool sozinho. O que **você** abriu à mão, um timer ou uma conexão, [você fecha](/conceitos/hooks-da-aplicacao-no-fastify).

## Quem nunca desliga

Um [WebSocket](/conceitos/websocket-no-fastify) ou um [SSE](/conceitos/sse-no-fastify) é um pedido que não termina. O passo 4 esperaria para sempre.

| Conexão | Quem fecha |
| --- | --- |
| `@fastify/websocket` | O próprio plugin, no `preClose` |
| `@fastify/sse` | O plugin, se você ligar `closeOnShutdown: true` |
| Um stream seu, com `reply.raw` | Você, num `preClose` |

## Dentro do contêiner

```dockerfile
CMD ["node", "servidor.ts"]
```

Chame o `node` direto, com colchetes. Com `npm start` ou sem os colchetes, outro programa fica entre o Docker e o Node, e o sinal pode **não chegar**. O sintoma: o `docker stop` leva exatos dez segundos, que é quando o Docker desiste e mata o processo.

> [!nao] O pedido que chega tarde demais
>
> No Kubernetes, o aviso de parar e a retirada do rodízio acontecem **ao mesmo tempo**. Por um ou dois segundos ainda chegam visitas a uma porta fechada, e elas veem erro 502. O costume é esperar uns cinco segundos antes do sinal, com um `preStop` que só dorme.

> [!sim] Prazos em escada
>
> O prazo da rota deve ser menor que o `delay`, e o `delay`, menor que o da hospedagem. O Docker espera 10 segundos por padrão, e o Kubernetes, 30. Se a rota pode levar um minuto, ninguém vai esperar por ela.

> [!atencao] Erro inesperado também passa por aqui
>
> O `close-with-grace` cuida ainda do erro que ninguém tratou e da promessa rejeitada. Depois de um erro assim, o estado do programa é duvidoso. O certo é fechar com calma, sair e deixar a hospedagem subir outro processo.
