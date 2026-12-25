> [!analogia] O código de rastreio
>
> **Métrica:** "as entregas estão atrasando". **Log:** "o caminhão 7 parou". **Trace:** o caminho daquele pacote, **com a hora em cada ponto**. É ele que mostra as 9 horas parado no galpão.

```animacao
codigo-de-rastreio
```

## Sem mexer no código

O operator do OpenTelemetry injeta a instrumentação:

```yaml
metadata:
  annotations:
    instrumentation.opentelemetry.io/inject-nodejs: "true"
```

Ele cobre HTTP, bancos e filas comuns. O que é do seu negócio, você marca à mão.

## O cabeçalho que liga tudo

```http
traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
```

Cada serviço precisa **repassar**. Um que esquece quebra o trace em dois. Em filas, o cabeçalho vai junto da mensagem.

## Quanto guardar

- **Head sampling:** decide no começo. Simples, e pode perder justo o erro.
- **Tail sampling:** decide no fim, quando já sabe se deu erro ou demorou. Precisa de mais memória no Collector.

> [!sim] Ligue as três pontas
>
> Com o `traceId` no log e nas métricas, você sai do gráfico, abre o trace e cai no log **daquele** pedido.

> [!nao] Achar que o service mesh resolve
>
> Ele vê a chegada e a saída, mas só a aplicação sabe que aquela entrada causou aquela saída. O cabeçalho continua sendo trabalho seu.
