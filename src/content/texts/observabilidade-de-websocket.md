> [!definicao]
>
> O monitoramento de HTTP vê **uma** requisição, a do handshake, e mais nada por horas. É preciso medir **dentro** da conexão.

> [!analogia] A conta de telefone
>
> Ela mostra que a ligação durou duas horas. Não diz se vocês conversaram, se ficou mudo ou se alguém desligou bravo.

## O que medir

| Métrica | O que revela |
| --- | --- |
| Conexões ativas, por servidor | Tamanho e desequilíbrio |
| Conexões novas por segundo | Uma onda de reconexões |
| Mensagens por segundo, entrada e saída | O fan-out |
| Duração por evento | Um handler ficando lento |
| Erros por evento | O que quebrou |
| Desconexões por motivo | Rede, servidor ou deploy |
| Atraso do event loop | O servidor está no limite |

```ts
import { Counter, Gauge, Histogram } from "prom-client";

new Gauge({ name: "ws_conexoes", help: "Conexões ativas", collect() { this.set(io.engine.clientsCount); } });
const saidas = new Counter({ name: "ws_desconexoes_total", help: "Por motivo", labelNames: ["motivo"] });
const duracao = new Histogram({ name: "ws_evento_segundos", help: "Por evento", labelNames: ["evento"] });

io.on("connection", (socket) => {
  socket.on("disconnect", (motivo) => saidas.inc({ motivo }));
});
```

## O que registrar

```ts
logger.info({
  usuarioId: socket.data.usuarioId,
  tenantId: socket.data.tenantId,
  socketId: socket.id,
  evento: "mensagem:enviar",
  sala: dados.salaId,
  requestId: dados.id,
  duracaoMs,
  resultado: "ok",
}, "evento");
```

> [!nao] Registrar o texto das conversas
>
> É dado pessoal, e o log não tem a proteção do banco. Registre ids e tamanhos.

## Tracing

Um span da conexão inteira duraria horas e não diria nada. Crie **um por evento crítico** e leve o `correlationId` da requisição HTTP que originou o aviso até o `emit`.

> [!sim] O alerta que mais ajuda
>
> "Conexões caíram 30% em um minuto." Pega deploy ruim, balanceador mal configurado e certificado vencido.
