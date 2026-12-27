> [!definicao]
>
> Em **microsserviços**, o sistema é dividido em partes que cada time publica **sozinho**. Em **serverless**, a plataforma cuida das máquinas e cobra pelo uso. As duas ideias combinam, e nenhuma obriga a outra.

> [!analogia] Praça de alimentação
>
> Cada quiosque tem a sua cozinha, o seu estoque e o seu horário. Um fecha para reforma, e os outros vendem. Mas alguém precisa cuidar da **praça**: mesas, limpeza e segurança.

```animacao
quiosques
```

## Vale a pena?

```ramos
Qual é a sua dor?
Um time, um produto -> Um só sistema, bem dividido por dentro
Cinco times esperando a mesma publicação -> Separe
Uma parte precisa de 50 vezes mais máquina -> Separe essa parte
"Todo mundo usa" -> Não
```

## O desenho no Azure

```fluxo
Front Door e API Management recebem
Container Apps rodam os serviços
Service Bus leva os comandos e os fatos
Functions fazem as tarefas pequenas
Cada serviço com o seu banco
Application Insights segue o pedido por todos
```

| Conversa | Use |
| --- | --- |
| Preciso da resposta agora | HTTP, com *timeout* e [disjuntor](/conceitos/circuit-breaker) |
| Alguém precisa fazer isto | Fila |
| Isto aconteceu | Tópico |

## A conta das chamadas em cadeia

Um pedido passa por cinco serviços, um chamando o outro. Se cada um funciona 99,9% do tempo, juntos dão **99,5%**: três horas e meia fora do ar por mês. Com eventos, o carrinho aceita o pedido, e o resto **acontece depois**.

Isso traz trabalho novo: gravar e publicar sem perder nada ([outbox](/conceitos/padroes-de-integracao-no-azure)), desfazer passos (*saga*) e aceitar [mensagens repetidas](/conceitos/idempotencia).

> [!nao] O monólito distribuído
>
> Dez serviços com **o mesmo banco**, publicados **juntos**, na ordem certa. É a soma dos defeitos dos dois mundos. Se não dá para publicar um sozinho, não são microsserviços.

## Container Apps, Functions ou AKS?

| | Functions | Container Apps | AKS |
| --- | --- | --- | --- |
| Para | Uma tarefa por evento | APIs e consumidores | Quando você precisa do Kubernetes |
| Você cuida de | Código | Contêiner | Contêiner, cluster e versões |
| Vai a zero | Sim | Sim | Só as aplicações, com KEDA |

> [!sim] Um de cada vez
>
> Separe **primeiro** a parte que mais incomoda. Coloque no ar, aprenda a operar e só então pense na segunda.
