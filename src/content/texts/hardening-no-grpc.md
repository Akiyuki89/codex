> [!definicao]
>
> **Hardening** é tirar o que não é preciso e pôr limite no que sobra.

> [!analogia] Os disjuntores
>
> A casa não pega fogo porque cada circuito tem um limite. Um aparelho com defeito desliga **aquele** disjuntor, e a geladeira continua ligada.

## Limites do servidor

```ts
const servidor = new grpc.Server({
  "grpc.max_receive_message_length": 1024 * 1024,  // 1 MB
  "grpc.max_concurrent_streams": 100,              // por conexão
  "grpc.max_connection_age_ms": 30 * 60_000,       // renova a cada 30 min
  "grpc.max_connection_age_grace_ms": 30_000,
});
```

| Limite | Contra o quê |
| --- | --- |
| Tamanho da mensagem | Encher a memória |
| Streams por conexão | Um cliente abrir milhares |
| Idade da conexão | Conexão eterna, que também [atrapalha o balanceamento](/conceitos/balanceamento-no-grpc) |

## Cota por cliente

O gRPC não traz rate limit. Faça em um interceptor, com o contador no Redis, ou no proxy. Passou da cota: `RESOURCE_EXHAUSTED`.

## Lista de conferência

- [ ] TLS em toda parte
- [ ] Autenticação em **todos** os métodos, menos o health check
- [ ] Permissão negada por padrão
- [ ] Limites de tamanho e de listas
- [ ] Prazo máximo aceito pelo servidor
- [ ] Reflection desligada ou protegida em produção
- [ ] Porta 50051 fora da internet
- [ ] Erros sem detalhes internos

> [!atencao] Reflection não é a falha, mas entrega o mapa
>
> Ela lista todos os serviços e métodos. É ótima para [depurar](/conceitos/depurar-grpc) e desnecessária para quem está fora.
