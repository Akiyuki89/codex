> [!definicao]
>
> Cada mensagem gRPC é lida **inteira na memória**. Por isso há um limite: **4 MB** para receber, por padrão.

> [!analogia] O elevador do prédio
>
> Cabem 8 pessoas. Se há 80, você não derruba a parede para pôr um elevador maior. Você faz **dez viagens**.

## O erro

```text
RESOURCE_EXHAUSTED: Received message larger than max (5242885 vs 4194304)
```

O caso clássico: funciona por meses, os dados crescem, e um dia a lista passa de 4 MB.

## O que fazer

| Situação | Solução |
| --- | --- |
| Lista que cresceu | [Paginação](/conceitos/boas-praticas-de-contrato) |
| Exportar tudo | [Server streaming](/conceitos/server-streaming) |
| Enviar arquivo | [Client streaming](/conceitos/client-streaming) ou URL do S3 |
| Mensagem de 5 MB que não se divide | Aumente, com um motivo |

```ts
new PedidoService(endereco, credenciais, { "grpc.max_receive_message_length": 8 * 1024 * 1024 });
```

> [!atencao] O limite é de quem recebe
>
> Resposta grande demais? Aumente no **cliente**. Pedido grande demais? No **servidor**.

> [!nao] -1 (sem limite)
>
> Uma chamada de 2 GB derruba o processo, com todas as outras dentro.

## Compressão

```ts
new PedidoService(endereco, credenciais, { "grpc.default_compression_algorithm": 2 }); // gzip
```

Compensa com textos grandes e repetitivos. Em mensagens de poucos bytes, gasta CPU e às vezes **aumenta** o tamanho.
