> [!definicao]
>
> Uma **API serverless** é uma API sem servidor seu ligado. O pedido chega, a AWS acende um programa por alguns milissegundos, ele responde e apaga. Você paga por pedido. Este projeto usa o trio clássico: **API Gateway**, **Lambda** e **DynamoDB**.

> [!analogia] A luz com sensor
>
> O corredor do galpão vivia aceso a noite toda, para duas pessoas passarem. A Jandira pôs **sensor de presença**. Passou alguém, acende. Ficou vazio, apaga. A conta caiu. No mercado principal, cheio das 8h às 22h, ela deixou a luz comum: ali o sensor não economiza nada.

```animacao
luz-com-sensor-aws
```

## O caso

O **clube da cesta** entrega uma cesta toda sexta. O assinante entra no site, escolhe o tamanho, pula uma semana, cancela.

| Número | Valor |
|---|---|
| Assinantes | 5 mil |
| Pedidos à API | 300 mil por mês |
| Pico | quarta, das 17h às 18h, quando o prazo para pular acaba |
| Madrugada | quase zero |
| Não pode | uma pessoa ver ou mudar a cesta de outra |
| Não pode | criar duas assinaturas com um clique duplo |
| Equipe | 1 programadora |

Movimento irregular, regras curtas e ninguém para cuidar de servidor: é o terreno do serverless.

## O desenho

**De "pular esta semana" até o banco**

```fluxo
Site | manda o crachá do login junto com o pedido
API Gateway | confere o crachá e o limite de pedidos
Lambda clube-api | confere o prazo e a regra
DynamoDB | muda a entrega, se ela existir e for da pessoa
```

```arvore
clube/
├── porta/ # API Gateway, seis rotas
├── login/ # Cognito, com cadastro aberto
├── funcao-api/ # responde às rotas
├── funcao-semana/ # toda sexta, às 6h, cria a próxima entrega
└── tabela/ # DynamoDB, uma só
```

## As perguntas antes da tabela

No DynamoDB, a tabela é desenhada para as perguntas. Elas vêm primeiro:

| Pergunta | Quem faz | Quantas vezes |
|---|---|---|
| minha assinatura e minhas entregas | o assinante | o tempo todo |
| quantas cestas de cada tamanho saem nesta sexta | a cozinha | algumas vezes por dia |
| quem precisa de uma nova sexta | a função da semana | uma vez por semana |

São três, e cabem em uma tabela e um índice. Se a lista tivesse vinte perguntas que mudam todo mês, o banco seria o PostgreSQL, como no [painel de entregas](/conceitos/tres-camadas-na-aws-o-desenho).

## As decisões

| Escolhi | E não | Porque |
|---|---|---|
| **HTTP API** | REST API | mais barata, e já confere o crachá do Cognito |
| **Uma função para seis rotas** | uma por rota | menos partidas a frio, e uma publicação só |
| **DynamoDB sob demanda** | capacidade fixa | o pico dura uma hora por semana |
| **Python** | outra linguagem | é a que a programadora domina |
| **Função fora da VPC** | dentro | não fala com nada que more em uma VPC |
| **Terraform** | SAM ou CDK | a empresa já usa no painel |

"Uma função por rota" aparece em muitos tutoriais. Ela vale quando as rotas precisam de **permissões ou memórias diferentes**. Aqui, a que precisa é a da semana, e por isso ela é separada.

## A conta

```text 5 mil assinantes
API Gateway HTTP               300.000 chamadas  US$      0,48
Lambda, chamadas               300.000 chamadas  US$      0,06
Lambda, tempo (ARM)                  7.500 GB-s  US$      0,10
DynamoDB, leituras             600.000 leituras  US$      0,11
DynamoDB, escritas             150.000 escritas  US$      0,14
DynamoDB, guardar                          1 GB  US$      0,38
CloudWatch Logs, receber                   1 GB  US$      0,90
CloudWatch, métricas próprias        2 métricas  US$      0,60
CloudWatch, alarmes                   5 alarmes  US$      0,68
--------------------------------------------------------------
Total do mês                                     US$      3,44
```

```text cem vezes mais
API Gateway HTTP               30.000.000 chamadas  US$     47,70
Lambda, chamadas               30.000.000 chamadas  US$      6,00
Lambda, tempo (ARM)                   750.000 GB-s  US$     10,00
DynamoDB, leituras             60.000.000 leituras  US$     11,25
DynamoDB, escritas             15.000.000 escritas  US$     14,06
DynamoDB, guardar                            60 GB  US$     22,50
CloudWatch Logs, receber                     80 GB  US$     72,00
CloudWatch, métricas próprias           2 métricas  US$      0,60
CloudWatch, alarmes                      5 alarmes  US$      0,68
-----------------------------------------------------------------
Total do mês                                        US$    184,79
```

A suposição é de 50 milissegundos por pedido, com 512 MB. As contas ignoram o que é [sempre gratuito](/conceitos/nivel-gratuito-o-que-esta-incluido-na-aws), como um milhão de chamadas da Lambda por mês. O Cognito também não entra: os primeiros 10 mil usuários ativos do mês não são cobrados, e com 500 mil assinantes ele viraria **a maior linha da fatura**. Preços de São Paulo, janeiro de 2027.

## O ponto em que o sensor perde

```ramos
Como é o movimento?
Zero de madrugada, picos curtos -> serverless ganha com folga
Constante, milhões por hora -> compare com contêiner sempre ligado
Cada pedido demora minutos -> fila e trabalhador, e não API
Precisa de resposta sempre abaixo de 50 ms -> meça a partida a frio antes de decidir
```

A conta completa está em [quando serverless fica caro](/conceitos/quando-serverless-fica-caro-na-aws).

## As partes

1. [API Gateway, Lambda e DynamoDB](/conceitos/api-serverless-na-aws-api-gateway-lambda-e-dynamodb)
2. [Login com Cognito](/conceitos/api-serverless-na-aws-login-com-cognito)
3. [Publicar e observar](/conceitos/api-serverless-na-aws-publicar-e-observar)

O projeto irmão, com site em React e infraestrutura em CDK, é [front no S3, API em Lambda](/conceitos/spa-com-lambda-o-caso).

> [!atencao] Serverless não é sem operação
>
> Ninguém troca disco nem instala atualização. Mas ainda existe limite de execuções simultâneas, alarme, permissão, versão do Python que se aposenta e alguém que precisa ler o log às 18h de quarta. O trabalho muda de lugar. Ele não some.
