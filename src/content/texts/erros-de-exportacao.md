> [!definicao]
>
> Um **erro de exportação** é a falha ao entregar um lote ao próximo ponto. O texto do erro quase sempre aponta a causa, se você souber lê-lo.

> [!analogia] Três bilhetes do entregador
>
> *“Não existe essa rua”*: endereço errado. *“Não existe esse apartamento”*: caminho errado. *“Ninguém atendeu, volto mais tarde”*: destino ocupado. Só no **terceiro** vale a pena tentar de novo.

```animacao
bilhetes-do-entregador
```

## Primeiro, ligue a luz

```bash
export OTEL_LOG_LEVEL=info
```

Sem isso, o `NodeSDK` falha **em silêncio**.

## Dicionário de erros

Provocamos cada um deles com um servidor Node:

| Mensagem | Causa | Conserto |
| --- | --- | --- |
| `connect ECONNREFUSED` | Nada escuta nesse endereço | Conferir host, porta e se o Collector subiu |
| `OTLPExporterError: Not Found` | 404: caminho incompleto | Usar o endereço geral ou acrescentar `/v1/traces` |
| `Parse Error: Expected HTTP/` | HTTP na porta do gRPC | Trocar 4317 por 4318 |
| `401` | Cabeçalho de autenticação ausente | `OTEL_EXPORTER_OTLP_HEADERS` |
| `Client sent an HTTP request to an HTTPS server` | Falta o `s` | Usar `https://` |
| `certificate signed by unknown authority` | CA que ninguém conhece | Informar a CA em `OTEL_EXPORTER_OTLP_CERTIFICATE` |
| `timeout` | Rede bloqueada ou destino lento | Firewall, NetworkPolicy, tamanho do lote |
| `429` ou `ResourceExhausted` | O backend impôs um limite | Amostrar mais ou pedir aumento |
| `500` | Erro interno do destino | Ver os logs **do destino** |

## Tenta de novo ou desiste?

| Código | Comportamento |
| --- | --- |
| 429, 502, 503, 504 | Tenta de novo, com espera crescente |
| 400, 401, 403, 404 | Descarta: repetir daria o mesmo resultado |

> [!sim] A sua aplicação não cai
>
> Com o Collector fora do ar, as respostas do nosso servidor continuaram em **7 milissegundos**. O envio acontece em segundo plano, e o lote é descartado depois das tentativas.

> [!atencao] Dentro do contêiner, localhost é ele mesmo
>
> `http://localhost:4318` dentro do contêiner da aplicação **não** é o Collector. Use o nome do serviço: `http://coletor:4318`.
