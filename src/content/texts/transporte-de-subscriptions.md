> [!definicao]
>
> A especificação do GraphQL não diz **por onde** os avisos viajam. Na prática, usa-se **WebSocket**, com o protocolo do pacote `graphql-ws`, ou **SSE**, sobre HTTP comum.

> [!analogia] Telefone ou rádio
>
> WebSocket é um **telefonema**: os dois falam. SSE é o **rádio**: só um lado transmite. Para receber avisos, o rádio basta.

## Comparando

| | WebSocket (`graphql-ws`) | SSE |
| --- | --- | --- |
| Direção | Os dois lados | Do servidor para o cliente |
| Autenticação | Na mensagem de abertura | Cabeçalhos normais |
| Proxy e balanceador | Precisa liberar | HTTP comum |
| Já vem com | Apollo (você monta), NestJS | Yoga |

## WebSocket com Apollo Server

```bash
npm install ws graphql-ws @graphql-tools/schema
```

```ts servidor.ts
import { makeExecutableSchema } from "@graphql-tools/schema";
import { useServer } from "graphql-ws/use/ws";
import { WebSocketServer } from "ws";

const schema = makeExecutableSchema({ typeDefs, resolvers });
const wss = new WebSocketServer({ server: httpServer, path: "/graphql" });

const limpeza = useServer(
  {
    schema,
    onConnect: async (ctx) => {
      const usuario = await lerUsuario(ctx.connectionParams?.authorization as string);
      if (!usuario) return false; // fecha com o código 4403
      Object.assign(ctx.extra, { usuario });
    },
    context: (ctx) => ({ usuario: (ctx.extra as { usuario?: unknown }).usuario }),
  },
  wss,
);
```

Entregue o mesmo `schema` ao `ApolloServer` e chame `limpeza.dispose()` ao desligar.

No cliente:

```ts
import { createClient } from "graphql-ws";

const cliente = createClient({
  url: "wss://api.loja.com/graphql",
  connectionParams: async () => ({ authorization: `Bearer ${await pegarToken()}` }),
});

for await (const evento of cliente.iterate({
  query: "subscription { pedidoMudou(id: \"42\") { status } }",
})) {
  console.log(evento.data);
}
```

Passe `connectionParams` como **função**: na reconexão, ela pega um token novo.

## Quando a conexão cai

O cliente **reconecta** e assina de novo sozinho. Só que o que aconteceu no intervalo **se perdeu**.

```fluxo
Conexão volta -> Assina de novo -> Query busca o estado atual -> Tela em dia
```

Se cada evento importa, como em um extrato, numere os eventos e mande o último recebido como argumento: `depoisDe: "evt_981"`. O servidor precisa **guardar** os eventos para reenviar.

> [!atencao] Pacote antigo
>
> `subscriptions-transport-ws` foi abandonado e usa **outro protocolo**. Os dois lados precisam usar `graphql-ws`.

> [!atencao] O token vence com a conexão aberta
>
> A checagem é feita na abertura. Conexões longas precisam ser **encerradas** quando a sessão termina.
