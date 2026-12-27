> [!definicao]
>
> O Google Cloud tem cinco serviços que "mandam algo para alguém". Eles se confundem no nome e são diferentes na **intenção**.

> [!analogia] Cinco jeitos de avisar
>
> **Mural**: quem quiser lê (Pub/Sub). **Bilhete na mesa**: faça isto (Tasks). **Campainha do prédio**: tocou, atenda (Eventarc). **Despertador** (Scheduler). **Roteiro da peça**: primeiro isto, depois aquilo (Workflows).

```animacao
mural-ou-bilhete
```

## A escolha

```ramos
O que você quer dizer
"Isto aconteceu", e vários podem reagir -> Pub/Sub
"Faça isto", naquele endereço, sem exagerar no ritmo -> Cloud Tasks
"Chegou um arquivo", ou outro fato do Google Cloud -> Eventarc
"Todo dia, às 3h" -> Cloud Scheduler
"Primeiro A, depois B; se falhar, desfaça A" -> Workflows
"Já temos Kafka" -> Managed Service for Apache Kafka
```

## Lado a lado

| | Pub/Sub | Cloud Tasks | Kafka gerenciado |
| --- | --- | --- | --- |
| Vários destinos | **Sim** | Não | **Sim** |
| Quem escolhe o destino | Quem assina | Quem envia | Quem lê |
| Ritmo | O consumidor controla | **A fila controla** | O consumidor controla |
| Marcar hora | Não | **Até 30 dias** | Não |
| Ordem | Por chave | Não | Por partição |
| Reler o passado | Até 31 dias | Não | **O tempo que quiser** |
| Máquinas para dimensionar | Nenhuma | Nenhuma | Sim: processador e memória |

## Eles se juntam

Um pedido na loja usa quatro deles, cada um no seu papel:

**Um pedido de ponta a ponta**

```fluxo
A API grava o pedido e publica PedidoCriado no Pub/Sub
O estoque e a nota fiscal, cada um com a sua assinatura, reagem
A nota pronta cai no bucket, e o Eventarc avisa o serviço de e-mail
O e-mail entra no Cloud Tasks, no ritmo que o provedor aceita
Às 3h, o Scheduler inicia o relatório do dia
```

## Quando o Kafka faz sentido

- Sistemas que já falam Kafka e não vão mudar.
- Reler **meses** de eventos, na ordem.
- Bibliotecas que dependem dele, como o Kafka Streams.

> [!atencao] "Vamos de Kafka porque é padrão de mercado"
>
> No Pub/Sub não há partição, disco nem máquina para calcular. No Kafka gerenciado, há menos trabalho do que instalar o seu, e ainda há. Comece simples: dá para ligar o Pub/Sub a um Kafka depois.

> [!nao] Uma fila feita em tabela do banco
>
> `SELECT ... WHERE status = 'pendente'` a cada segundo funciona com cem linhas. Com um milhão, vira a consulta mais pesada do sistema. Há bons usos para esse desenho, como o outbox, com volume controlado.

> [!dominio]
>
> A intenção muda até o **nome** da mensagem. Evento é passado: `PedidoCriado`. Comando é ordem: `EnviarNota`. Um tópico do Pub/Sub chamado `enviar-nota`, com um assinante só, é um comando fantasiado, e o Cloud Tasks o atenderia melhor.
