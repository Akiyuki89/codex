> [!definicao]
>
> A arquitetura em **três camadas** separa um sistema em três partes: a **porta**, que recebe as pessoas; o **programa**, que decide; e o **banco**, que guarda. É o desenho mais usado do mundo para sistemas com banco de dados, e a base para entender quase todos os outros.

> [!analogia] O teatro
>
> O público entra pela **bilheteria**. Os atores trabalham no **palco**. Figurinos e dinheiro ficam no **camarim**. Quem compra ingresso vê o palco e nunca entra no camarim. Se alguém causa confusão na bilheteria, a peça continua.

```animacao
bilheteria-palco-camarim-aws
```

## O caso

A quitanda entrega cestas todos os dias, e o controle era uma planilha com uma pessoa digitando. O novo **painel de entregas** precisa atender:

| Número | Valor |
|---|---|
| Pessoas | 60 no escritório e 300 entregadores, no navegador do celular |
| Entregas por dia | 2 mil, com 3 mudanças de situação cada |
| Pico | das 7h às 9h, quando todos saem juntos |
| Não pode | dois entregadores com a mesma caixa; endereço de cliente vazar |
| Pode | ficar 15 minutos fora, duas vezes por ano |
| Equipe | 2 programadores e a Jandira |

São poucos milhares de pessoas e dados que se cruzam: dia, cidade, entregador. Isso pede um banco relacional e um programa comum. Nada aqui pede Kubernetes nem dez serviços.

## O desenho

**O caminho de um clique em "entregue"**

```fluxo
Celular do entregador | https://painel.quitanda.example
Balanceador | confere o login e escolhe uma tarefa
Programa no ECS | confere a regra: esta entrega ainda está na rua?
PostgreSQL | grava a mudança e o histórico, juntos
```

```arvore
vpc-10.30.0.0/ # uma rede, duas zonas
├── camada-1-publica/ # balanceador e saída para a internet
├── camada-2-programa/ # de 2 a 6 tarefas do painel, porta 8080
└── camada-3-banco/ # PostgreSQL, com uma reserva pronta na outra zona
```

Um programa só monta a página **e** responde aos botões. Separar em front e API dobraria o trabalho da equipe, e o ganho viria só com outro cliente dessa API, como um aplicativo.

## As decisões

| Escolhi | E não | Porque |
|---|---|---|
| **Um programa** | front separado da API | 2 pessoas, um tipo de tela |
| **ECS com Fargate** | máquina EC2 | ninguém quer atualizar sistema operacional |
| **PostgreSQL no RDS** | DynamoDB | as perguntas mudam toda semana, e os dados se cruzam |
| **Login no balanceador** | login no programa | ninguém sem crachá gasta o programa; menos código para errar |
| **Duas zonas** | três | custa menos, e 15 minutos fora são aceitáveis |
| **Sem CloudFront** | CDN na frente | sistema interno, páginas que mudam a cada minuto |
| **Entrar no banco pelo IAM** | senha no cofre | não há senha do programa para vazar |

Cada linha vira um [registro de decisão](/conceitos/registrar-a-decisao-adr-na-aws). Daqui a um ano, alguém vai perguntar "por que não DynamoDB?", e a resposta estará escrita.

## Três camadas ou outra coisa?

```ramos
Como é o seu sistema?
Interno ou médio, com relatórios e dados que se cruzam -> três camadas, este projeto
Aberto ao público, com páginas que precisam aparecer no Google -> front e API em contêineres, com CloudFront
Uso irregular, com horas de zero -> API serverless
Dez pessoas, uma vez por dia -> um servidor só, bem feito
```

Os outros projetos: [front e back no ECS](/conceitos/web-no-ecs-o-caso), [API serverless](/conceitos/api-serverless-na-aws-o-desenho) e [um servidor só](/conceitos/crescer-na-aws-um-servidor-so-bem-feito).

## A conta

```text no tamanho de hoje
Fargate, CPU (ARM)                    730 vCPU-hora  US$     40,66
Fargate, memória (ARM)                1.460 GB-hora  US$      8,94
Application Load Balancer, ligado         730 horas  US$     24,82
Application Load Balancer, uso         100 LCU-hora  US$      1,10
NAT Gateway, ligado                       730 horas  US$     67,89
NAT Gateway, tráfego                          10 GB  US$      0,93
Endereço IPv4 público                   2.190 horas  US$     10,95
RDS PostgreSQL db.t4g.small Multi-AZ      730 horas  US$    100,01
RDS, disco gp3 Multi-AZ                       20 GB  US$      8,76
RDS, backup além do incluído                  20 GB  US$      1,90
CloudWatch Logs, receber                       5 GB  US$      4,50
CloudWatch, alarmes                       8 alarmes  US$      1,08
------------------------------------------------------------------
Total do mês                                         US$    271,54
```

```text com dez vezes mais entregas
Fargate, CPU (ARM)                     1.460 vCPU-hora  US$     81,32
Fargate, memória (ARM)                   2.920 GB-hora  US$     17,87
Application Load Balancer, ligado            730 horas  US$     24,82
Application Load Balancer, uso            700 LCU-hora  US$      7,70
NAT Gateway, ligado                          730 horas  US$     67,89
NAT Gateway, tráfego                             40 GB  US$      3,72
Endereço IPv4 público                      2.190 horas  US$     10,95
RDS PostgreSQL db.t4g.medium Multi-AZ        730 horas  US$    200,75
RDS, disco gp3 Multi-AZ                         100 GB  US$     43,80
RDS, backup além do incluído                    100 GB  US$      9,50
CloudWatch Logs, receber                         40 GB  US$     36,00
CloudWatch, alarmes                          8 alarmes  US$      1,08
---------------------------------------------------------------------
Total do mês                                            US$    505,40
```

Dez vezes mais trabalho custa **perto do dobro**. A maior parte da conta é ficar ligado, e não o uso. Preços de São Paulo, de janeiro de 2027. Quantidades de tráfego e uso do balanceador são estimativas.

## As partes

1. [A rede](/conceitos/tres-camadas-na-aws-construir-a-rede)
2. [O programa, com ECS e balanceador](/conceitos/tres-camadas-na-aws-aplicacao-com-ecs-e-alb)
3. [Banco, segredos e backup](/conceitos/tres-camadas-na-aws-banco-segredos-e-backup)
4. [Domínio, HTTPS e monitoramento](/conceitos/tres-camadas-na-aws-dominio-https-e-monitoramento)

O Terraform inteiro passou pela validação e pelo planejamento em um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack):

```text terraform validate e terraform plan
Success! The configuration is valid.

Plan: 74 to add, 0 to change, 0 to destroy.
```

O programa rodou de verdade, com um PostgreSQL de verdade. A rede, o login e o banco gerenciado só existem na AWS, e não foram exercitados aqui.

> [!atencao] Camada não é sinônimo de servidor
>
> Colocar porta, programa e banco em três máquinas não protege nada se todas aceitam conversa de todas. O que faz a camada é a **regra de quem fala com quem**. Sem ela, você tem três contas para pagar e uma porta só para arrombar.
