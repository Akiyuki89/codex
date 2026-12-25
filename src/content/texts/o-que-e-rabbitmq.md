> [!definicao]
>
> O **RabbitMQ** é um **message broker**: um servidor que recebe mensagens, decide para onde vão e as guarda até alguém processar.

> [!analogia] O centro de distribuição
>
> Quem despacha entrega o pacote no **centro de distribuição** e vai embora. Lá, leem a etiqueta e colocam na esteira certa. O entregador de cada região pega quando pode.
>
> Quem enviou não precisa saber o nome do entregador, nem se ele está de folga.

## O que ele resolve

```animacao
broker-no-meio
```

| Problema | Como ajuda |
| --- | --- |
| O serviço de e-mail caiu, e o pedido falha junto | A mensagem espera ele voltar |
| Black Friday: dez vezes mais pedidos | A fila cresce, e o sistema não cai |
| Cinco sistemas precisam saber do pedido | Quem envia fala uma vez só |
| Deu erro ao processar | A mensagem volta e tenta de novo |

## As palavras do dia a dia

| Termo | No centro de distribuição |
| --- | --- |
| **Producer** | Quem despacha o pacote |
| **Message** | O pacote |
| **Exchange** | A mesa de triagem |
| **Queue** | A esteira onde os pacotes esperam |
| **Consumer** | O entregador |
| **Broker** | O centro inteiro |

> [!atencao] O preço
>
> O resultado chega **depois**, a mensagem pode vir **repetida**, e há mais um servidor para manter. Se uma chamada HTTP resolve, ela é mais simples.
