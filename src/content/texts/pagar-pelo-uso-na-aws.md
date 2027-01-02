> [!definicao]
>
> Na AWS não há mensalidade. Cada serviço tem um **relógio**, como o da luz, e a conta do mês soma o que eles marcaram.

> [!analogia] A conta de luz
>
> A Jandira não compra a usina. Ela liga o freezer, o relógio gira, e no fim do mês chega a conta. A lâmpada esquecida no depósito **gira o relógio igualzinho**, mesmo sem ninguém lá dentro.

```animacao
relogio-de-luz-aws
```

## As quatro medidas

| Medida | Pergunta | Exemplo em São Paulo |
|---|---|---|
| **Tempo** | quanto ficou ligado? | máquina `t4g.micro`: US$ 0,0134 por hora |
| **Espaço** | quanto guardou? | S3: US$ 0,0405 por GB ao mês |
| **Pedidos** | quantas vezes chamou? | SQS: US$ 0,40 por milhão |
| **Tráfego** | quanto saiu? | internet: US$ 0,15 por GB |

Qualquer serviço é uma mistura dessas quatro. Diante de um nome novo, procure as quatro na página de preços, e a conta deixa de ser mistério.

## Uma conta inteira

Uma loja pequena: duas tarefas de contêiner, um balanceador, um banco e 50 GB servidos a clientes.

```text Um mês da loja pequena
Fargate, CPU (ARM)                 365 vCPU-hora  US$     20,33
Fargate, memória (ARM)               730 GB-hora  US$      4,47
Application Load Balancer, ligado      730 horas  US$     24,82
RDS PostgreSQL db.t4g.micro            730 horas  US$     24,82
RDS, disco gp3                             20 GB  US$      4,38
Saída para a internet                      50 GB  US$      7,50
---------------------------------------------------------------
Total do mês                                      US$     86,32
```

Preços oficiais de São Paulo em 1º de janeiro de 2027. Eles mudam: use a [calculadora](/conceitos/estimar-antes-de-construir-na-aws) antes de decidir.

Repare: o balanceador custa tanto quanto os programas que ele atende. Em sistema pequeno, **o que fica ligado o tempo todo** domina a conta.

## Ligado ou chamado

Há dois jeitos de cobrar, e a escolha muda a arquitetura:

- **Por hora ligada**: EC2, RDS, balanceador, NAT. Cobra de madrugada, com ninguém usando.
- **Por uso de verdade**: Lambda, S3, SQS, DynamoDB sob demanda. Sem uso, custa zero ou quase.

O segundo é ótimo com pouco movimento e pode ficar caro com muito. O ponto em que um passa o outro está calculado em [quanto custa 1 milhão de requisições](/conceitos/quanto-custa-1-milhao-de-requisicoes-na-aws).

## O tráfego tem direção

```ramos
Para onde o dado está indo?
Da internet para a AWS -> De graça
De um serviço para outro, na mesma zona -> De graça, na maior parte dos casos
De uma zona para outra, na mesma região -> US$ 0,01 por GB em cada sentido
De São Paulo para outra região -> US$ 0,138 por GB, para a Virgínia
Da AWS para a internet -> US$ 0,15 por GB, nos primeiros 10 TB
```

Os primeiros 100 GB de saída por mês são gratuitos. Entrar é grátis e sair custa: lembre disso antes de guardar 50 TB.

## Pagar menos pelo mesmo

1. **Compromisso**: prometer uso por 1 ou 3 anos em troca de [desconto](/conceitos/savings-plans-e-instancias-reservadas-na-aws).
2. **Sobras**: máquinas [Spot](/conceitos/instancias-spot-na-aws), bem mais baratas, que a AWS pode pedir de volta.
3. **ARM**: a mesma tarefa em processador [Graviton](/conceitos/graviton) custa menos.
4. **Desligar**: ambiente de teste não trabalha às 3 da manhã.

> [!atencao] Multiplicar errado
>
> US$ 0,093 por hora parece nada. Um mês tem **730 horas**, e aquele NAT Gateway vira US$ 67,89, antes de passar um byte. Sempre multiplique por 730 e pela quantidade de zonas.
