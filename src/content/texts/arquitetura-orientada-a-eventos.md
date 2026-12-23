## O que é

> [!definicao]
>
> Na **arquitetura orientada a eventos**, ou **EDA** (Event-Driven Architecture), as partes do sistema conversam por meio de **fatos que já aconteceram**. Quem fez algo publica um aviso, e quem tem interesse reage.

> [!analogia] A analogia do alto-falante do aeroporto
>
> A companhia anuncia uma vez: “voo 123, embarque no portão 5”. Os passageiros vão até o portão, a equipe de solo leva as malas e quem espera no saguão se despede.
>
> A companhia não liga para cada um. Ela nem sabe quem está ouvindo. O anúncio é o **evento**, o alto-falante é o **broker** e cada ouvinte é um **consumidor**.

## Qual problema ele resolve

> [!nao] Um serviço que chama todos os outros
>
> O serviço de pedidos chama o estoque, o e-mail e o pagamento, um por um, e espera cada resposta. Se o e-mail falha, a venda pode falhar junto. Cada novo interessado exige mexer no serviço de pedidos.

> [!sim] Um serviço que só avisa
>
> O serviço grava o pedido e publica `PedidoCriado`. Estoque, e-mail e pagamento reagem no próprio ritmo. Um novo interessado apenas assina o evento.

## As peças

- **Evento:** o registro de algo que aconteceu, como `PedidoCriado`. O nome fica no passado.
- **Produtor:** quem publica o evento. Não sabe quem vai receber.
- **Broker:** o intermediário que guarda e distribui as mensagens, como RabbitMQ, Kafka ou SNS com SQS.
- **Assinatura:** o interesse de um consumidor em um tipo de evento. Cada assinatura recebe a própria cópia.
- **Consumidor:** quem recebe o evento e faz a sua parte.

## Como funciona

Publique um pedido e acompanhe o evento até os dois consumidores.

```demonstracao
eventos
```

## A regra que sustenta tudo

**Evento é fato, não ordem.** `PedidoCriado` conta o que houve, e cada consumidor decide o que fazer. `EnviarEmail` é um comando: tem um destinatário certo e pode ser recusado.

Se o produtor publica um evento esperando que alguém faça uma tarefa específica, os dois continuam presos um ao outro. Só ficou mais difícil de enxergar.

## O que muda na prática

- **A resposta chega antes do fim:** o pedido é confirmado enquanto o pagamento ainda está em andamento. Os dados se acertam aos poucos, o que se chama **consistência eventual**.
- **A mesma mensagem pode chegar duas vezes:** o consumidor precisa ser [idempotente](/conceitos/idempotencia), ou seja, repetir sem duplicar o efeito.
- **A ordem pode mudar:** nem todo broker entrega os eventos na sequência em que saíram.
- **O fluxo fica espalhado:** seguir um pedido entre vários serviços exige bons registros e rastreamento.

Os [conceitos da EDA](/conceitos/conceitos-da-eda) mostram como tratar cada um desses pontos em código.

## Quando usar

> [!sim] Faz sentido quando
>
> - vários componentes precisam reagir ao mesmo acontecimento;
> - a reação pode acontecer alguns instantes depois;
> - há picos de uso, e o trabalho pode se acumular no broker até ser processado.

> [!nao] Pode não ser a melhor escolha quando
>
> - quem chama precisa da resposta na hora;
> - há um só interessado, e uma chamada direta resolve;
> - a equipe ainda não tem como monitorar filas e mensagens com falha.

EDA também não exige microsserviços. Dois módulos do mesmo sistema já podem conversar por eventos.

---

> [!atencao] O erro mais comum: consumidores diferentes na mesma fila
>
> Se notificações e estoque leem a mesma fila, eles disputam as mensagens: cada evento chega a só um dos dois. Cada consumidor precisa da própria assinatura e da própria fila. Dividir uma fila só serve para várias cópias do **mesmo** consumidor.
