> [!definicao]
>
> Um **chat** precisa que o servidor fale com o celular sem ser perguntado. Isso exige uma **ligação aberta** por pessoa, um lugar para **guardar** as conversas e um jeito de **entregar** cada fala a quem está na sala.

> [!analogia] Carta e telefone
>
> Um site comum funciona por carta: você pergunta, a resposta volta, acabou. Para saber se há novidade, só mandando outra carta. O chat é um **telefone fora do gancho**: a linha fica aberta, e qualquer lado fala quando quiser. Manter mil linhas abertas tem um custo que mil cartas não têm.

```animacao
carta-e-telefone-aws
```

## O caso

A quitanda criou salas de conversa dentro do aplicativo:

- **Atendimento**: uma pessoa e um atendente. Duas pontas por sala.
- **Receitas**: salas abertas, com até 5 mil pessoas em uma aula ao vivo.
- **Entrega**: "seu pedido saiu", sem ninguém digitar.

No horário de pico, 5 mil aparelhos ficam ligados por quatro horas.

## Três jeitos de ter novidade

| Jeito | Como é | Problema |
|---|---|---|
| Perguntar de 5 em 5 segundos | 5 mil aparelhos fazem mil pedidos por segundo | quase todas as respostas são "nada" |
| [SSE](/conceitos/tempo-real-websocket-e-sse) | o servidor fala, o aparelho escuta | serve para o aviso de entrega; falar usa outro pedido |
| [WebSocket](/conceitos/conexao-websocket) | os dois falam na mesma ligação | alguém precisa cuidar da ligação aberta |

O chat usa WebSocket. Falta decidir **quem** segura as ligações.

## As duas versões

```ramos
Quem segura as ligações?
Salas de 2 a 50 pessoas -> API Gateway WebSocket, Lambda e DynamoDB: nada ligado à espera
Salas de milhares -> ECS com Valkey: a ligação mora no contêiner
Só avisos, sem conversa -> SSE no contêiner ou push no celular
```

A diferença está na conta. Uma fala em uma sala de 100 pessoas é **uma** mensagem escrita e **100** entregues. O API Gateway cobra cada entrega.

Primeiro, o atendimento: 5 mil ligados por quatro horas ao dia, 50 mil falas por dia e **2** pessoas por sala.

```text Atendimento no API Gateway, por mês
5 mil ligados, 4 h por dia   36.000.000 minutos  US$     13,97
falas, recibos e entregas   4.500.000 mensagens  US$      6,97
DynamoDB, escritas           6.000.000 escritas  US$      5,62
Lambda, chamadas             4.500.000 chamadas  US$      0,90
--------------------------------------------------------------
Total do mês                                     US$     27,47
```

Agora a mesma quantidade de falas em salas de **100** pessoas:

```text Receitas no API Gateway, por mês
5 mil ligados, 4 h por dia     36.000.000 minutos  US$     13,97
falas e entregas            151.500.000 mensagens  US$    234,82
DynamoDB, escritas             6.000.000 escritas  US$      5,62
Lambda, chamadas               4.500.000 chamadas  US$      0,90
----------------------------------------------------------------
Total do mês                                       US$    255,32
```

E nos contêineres, que não cobram por entrega:

```text Receitas no ECS com Valkey, por mês
2 tarefas, CPU                     730 vCPU-hora  US$     40,66
2 tarefas, memória                 1.460 GB-hora  US$      8,94
Valkey, 2 nós                        1.460 horas  US$     71,25
DynamoDB, escritas            3.000.000 escritas  US$      2,81
saída, 500 bytes por entrega               70 GB  US$     10,50
---------------------------------------------------------------
Total do mês                                      US$    134,16
```

Os contêineres custam quase igual com 2 ou com 100 pessoas por sala. O API Gateway custa perto de nada com a sala vazia. Por isso o projeto mostra os dois. Os preços são de São Paulo, em janeiro de 2027. Lambda entra só pelas chamadas; o tempo de execução cresce junto com as entregas.

## O desenho sem servidor

**Uma fala, da Bia até o Rui**

```fluxo
Ingresso | a Bia troca o login por um código de 30 segundos
Ligação | abre o WebSocket; o código é gasto
Fala | o API Gateway entrega à função `receber`
Guardar | a fala entra no DynamoDB, uma vez só
Acordar | o Stream da tabela chama `dividir`
Entregar | `entregar` manda a todos da sala, 50 por vez
```

Guardar vem **antes** de entregar. Se a entrega falhar, a fala existe e aparece quando a pessoa reabrir a sala. Na ordem contrária, alguém leria uma mensagem que depois some.

## O que foi testado

- As funções em Python rodaram em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) do DynamoDB, com envio repetido, ingresso vencido e 4.500 ligações.
- O servidor de contêiner rodou com **mil** WebSockets abertos em duas cópias, ligadas por um Valkey de verdade.
- O Terraform passa em `validate`: 51 recursos na versão sem servidor e 10 na de contêineres.

As ligações pelo API Gateway e o Fargate não foram usados em uma conta real; essas partes seguem a documentação.

```arvore
chat/
├── funcoes/ # ingresso, ligação, conversa e entrega, em Python
├── infra/ # versão sem servidor
├── servidor.js # versão com contêiner
├── cliente.js # no aparelho, religa sozinho
└── infra-ecs/ # serviço, balanceador e Valkey
```

A seguir, [as conexões](/conceitos/chat-na-aws-conexoes-websocket-com-api-gateway).

> [!atencao] Chat para tirar dúvida de pedido
>
> Se o objetivo é atender clientes, um serviço pronto de atendimento já traz fila, histórico, horário e relatório. Construa quando a conversa **é** o produto, ou quando ela precisa morar dentro do seu aplicativo.
