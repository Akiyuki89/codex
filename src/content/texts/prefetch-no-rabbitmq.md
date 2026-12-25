> [!definicao]
>
> **Prefetch** é o máximo de mensagens que um consumidor pode ter **em mãos**, sem confirmar.

> [!analogia] A bandeja do garçom
>
> Sem regra, o primeiro garçom enche a bandeja com **todos** os pratos, e os colegas ficam de braços cruzados. Com a regra "no máximo três", os pratos se dividem, e quem é mais rápido volta mais vezes.

## Faz diferença

```animacao
prefetch-divide-o-trabalho
```

Vinte mensagens, dois consumidores e `prefetch(1)`: um leva 10 ms por mensagem, e o outro, 200 ms.

```text
rápido: 18
lento:   2
```

Cada um recebeu conforme a própria velocidade.

```ts
await canal.prefetch(10); // antes do consume
await canal.consume("emails", processar);
```

## Que número usar

| Trabalho | Comece com | Por quê |
| --- | --- | --- |
| CPU: PDF, imagem | 1 ou 2 | Segurar mais não acelera |
| Rede: API, banco | 10 a 50 | Enquanto espera um, faz outro |
| Muito curto, menos de 1 ms | 100 ou mais | Evita ficar ocioso esperando a próxima |

> [!atencao] Em Node, prefetch é concorrência
>
> Com `prefetch(50)` e uma função `async`, **50 rodam juntas**. Se o banco tem 20 conexões, faltará.

Um prefetch alto também piora a queda: tudo o que estava em mãos volta de uma vez.
