> [!definicao]
>
> O **backplane** é o canal por onde os servidores de conexão trocam mensagens. O **gateway de tempo real** é uma camada que só cuida das conexões.

> [!analogia] A central telefônica
>
> As telefonistas mantêm as linhas e transferem chamadas. Elas não aprovam empréstimo. Quando o departamento de crédito muda uma regra, **ninguém precisa desligar os telefones**.

## Separar

```animacao
gateway-so-conexoes
```

| Gateway | Serviços |
| --- | --- |
| Conexões, autenticação, salas | Regras e banco de dados |
| Muda pouco | Muda toda semana |
| Cresce com **pessoas conectadas** | Cresce com **trabalho** |

```fluxo
O serviço de pedidos grava
Publica pedido.enviado no broker
O gateway recebe
Envia para a sala user:42
```

O serviço de pedidos **não sabe** que WebSocket existe.

## Qual backplane?

| Opção | Quando |
| --- | --- |
| Redis Pub/Sub | O começo de quase todo projeto |
| Redis Streams | Quando perder na queda incomoda |
| NATS | Muito volume e pouca latência |
| RabbitMQ | A empresa já publica eventos nele |
| Kafka | Os eventos já vivem lá, e se quer o histórico |

> [!atencao] Uma fila por instância do gateway
>
> Com RabbitMQ, se todas as instâncias dividirem **uma** fila, só uma delas recebe cada aviso. Aqui, cada instância precisa da **sua cópia**.

> [!sim] Não comece por aqui
>
> Um servidor com a regra junto resolve muito. Separe quando os deploys começarem a derrubar gente demais.
