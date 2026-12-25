> [!definicao]
>
> Para desenvolver, use a imagem oficial com o **Management**, o painel web que mostra filas, conexões e mensagens.

> [!analogia] A loja e a vitrine
>
> A porta **5672** é a doca de carga, por onde as aplicações entregam e retiram. A **15672** é a vitrine, por onde **você** olha o que acontece lá dentro.

## Um comando

```bash
docker run -d --name rabbit --hostname rabbit \
  -p 127.0.0.1:5672:5672 -p 127.0.0.1:15672:15672 \
  rabbitmq:4-management-alpine
```

Abra `http://localhost:15672` e entre com `guest` / `guest`.

## No Compose

```yaml compose.yaml
services:
  rabbit:
    image: rabbitmq:4-management-alpine
    hostname: rabbit # o nome do nó; mudou, os dados "somem"
    ports:
      - "127.0.0.1:5672:5672"
      - "127.0.0.1:15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: loja
      RABBITMQ_DEFAULT_PASS: troque-esta-senha
    volumes:
      - rabbit-dados:/var/lib/rabbitmq
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      start_period: 20s

volumes:
  rabbit-dados:
```

## Comandos úteis

```bash
docker exec -u rabbitmq rabbit rabbitmqctl list_queues name type messages_ready messages_unacknowledged
docker exec -u rabbitmq rabbit rabbitmqctl list_consumers
docker exec -u rabbitmq rabbit rabbitmq-diagnostics status
```

> [!atencao] O -u rabbitmq não é enfeite
>
> Se você rodar `rabbitmqctl` como root **enquanto o servidor ainda está subindo**, um arquivo interno é criado com o dono errado, e o RabbitMQ não inicia mais (`.erlang.cookie: eacces`). Aconteceu conosco ao preparar este artigo.
