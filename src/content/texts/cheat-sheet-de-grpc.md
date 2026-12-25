## Contrato

| Quero | Escrevo |
| --- | --- |
| Lista | `repeated Item itens = 1;` |
| Dicionário | `map<string, string> etiquetas = 2;` |
| Um ou outro | `oneof pagamento { ... }` |
| Saber se veio | `optional int32 estoque = 3;` |
| Data | `google.protobuf.Timestamp criado_em = 4;` |
| Aposentar um campo | `string velho = 5 [deprecated = true];` |
| Bloquear um número | `reserved 5;` |
| Resposta em sequência | `returns (stream Evento)` |

## Mudanças

| Pode | Não pode |
| --- | --- |
| Campo novo, número novo | Trocar o número |
| Método novo | Trocar o tipo |
| Remover e reservar | Reaproveitar o número |

## Códigos

| Número | Nome | Repetir? |
| --- | --- | --- |
| 0 | `OK` | — |
| 1 | `CANCELLED` | Não |
| 2 | `UNKNOWN` | Não |
| 3 | `INVALID_ARGUMENT` | Não |
| 4 | `DEADLINE_EXCEEDED` | Se idempotente |
| 5 | `NOT_FOUND` | Não |
| 6 | `ALREADY_EXISTS` | Não |
| 7 | `PERMISSION_DENIED` | Não |
| 8 | `RESOURCE_EXHAUSTED` | Com espera, se for cota |
| 9 | `FAILED_PRECONDITION` | Não |
| 10 | `ABORTED` | A operação inteira |
| 11 | `OUT_OF_RANGE` | Não |
| 12 | `UNIMPLEMENTED` | Não |
| 13 | `INTERNAL` | Não |
| 14 | `UNAVAILABLE` | **Sim** |
| 15 | `DATA_LOSS` | Não |
| 16 | `UNAUTHENTICATED` | Depois de renovar o token |

## Opções do canal e do servidor

| Opção | Para quê |
| --- | --- |
| `grpc.max_receive_message_length` | Tamanho máximo (padrão 4 MB) |
| `grpc.keepalive_time_ms` | Intervalo do ping |
| `grpc.max_connection_age_ms` | Renovar conexões (servidor) |
| `grpc.max_concurrent_streams` | Chamadas por conexão (servidor) |
| `grpc.service_config` | Repetição e balanceamento (cliente) |

## Terminal

| Quero | Comando |
| --- | --- |
| Listar serviços | `grpcurl -plaintext localhost:50051 list` |
| Ver um serviço | `grpcurl -plaintext localhost:50051 describe loja.v1.PedidoService` |
| Chamar | `grpcurl -plaintext -d '{"id":"42"}' localhost:50051 loja.v1.PedidoService/BuscarPedido` |
| Gerar código | `npx @bufbuild/buf generate` |
| Conferir estilo | `npx @bufbuild/buf lint` |
| Conferir quebra | `npx @bufbuild/buf breaking --against ".git#branch=main"` |

## Antes de ir para produção

- [ ] Prazo em toda chamada
- [ ] Repetição só em métodos seguros
- [ ] `round_robin` ou proxy de camada 7
- [ ] TLS e autenticação em todos os métodos
- [ ] Health check padrão
- [ ] `tryShutdown` com limite de tempo
- [ ] Métrica por método e código
- [ ] `buf breaking` no CI
