> [!definicao]
>
> O **nível gratuito** (Free Tier) é o que você usa sem pagar. Ele tem duas partes: um **crédito em dólares** para contas novas e uma lista de serviços com **cota gratuita todo mês**, que não vence.

> [!analogia] O vale e a amostra
>
> Ao abrir o cadastro no atacado, a Jandira ganha um **vale de compras** com validade. Gastou ou venceu, acabou. Já o **cafezinho do balcão** é de graça todo dia, para qualquer cliente, desde que ela tome um copo e não leve a garrafa.

```animacao
vale-e-cafezinho-aws
```

## O vale

- **US$ 100** ao criar a conta.
- Até **US$ 100** a mais ao cumprir tarefas guiadas dentro do console, como subir um servidor ou criar um orçamento.
- No [plano gratuito](/conceitos/criar-a-conta-na-aws), vale por até 6 meses.

Muito texto antigo fala em "12 meses grátis de EC2". Aquilo valia para contas abertas antes de julho de 2025. Conta nova funciona por crédito.

## O cafezinho

Alguns exemplos do que é gratuito **todo mês, sem prazo**:

| Serviço | Cota por mês | Dá para |
|---|---|---|
| [Lambda](/conceitos/aws-lambda) | 1 milhão de chamadas e 400.000 GB-segundo | uma API pequena inteira |
| [DynamoDB](/conceitos/tabelas-itens-e-chaves-no-dynamodb) | 25 GB, com 25 unidades de leitura e 25 de escrita provisionadas | o banco dessa API |
| [SQS](/conceitos/filas-standard-e-fifo-no-sqs) | 1 milhão de pedidos | filas de um sistema de porte médio |
| [CloudFront](/conceitos/amazon-cloudfront) | plano Free: 1 milhão de pedidos e 100 GB | um site com bom movimento |

**GB-segundo** é memória vezes tempo. Uma função com 512 MB que roda por 200 milissegundos gasta 0,5 × 0,2 = 0,1 GB-segundo. Com 400.000 por mês, cabem 4 milhões dessas execuções (e aí quem passa do limite primeiro é o número de chamadas).

## Passou do limite

Passando da cota, paga-se **só o que passou**. Três milhões de chamadas daquela função, já descontado o gratuito, ficam assim:

```text Conta do mês em São Paulo
Lambda, chamadas     2.000.000 chamadas  US$      0,40
Lambda, tempo (x86)              0 GB-s  US$      0,00
------------------------------------------------------
Total do mês                             US$      0,40
```

O tempo saiu por zero porque 300.000 GB-segundo ainda cabem nos 400.000. (Preços de 1º de janeiro de 2027; confira a página do serviço.)

## O que assusta quem acha que é grátis

Estes **não** são gratuitos, e cobram por hora mesmo sem uso:

```text Um mês ligado, sem nenhum cliente
NAT Gateway, ligado                  730 horas  US$     67,89
Application Load Balancer, ligado    730 horas  US$     24,82
Três endereços IPv4 públicos       2.190 horas  US$     10,95
EKS, cluster                         730 horas  US$     73,00
-------------------------------------------------------------
Total do mês                                    US$    176,66
```

São US$ 176,66 sem servir uma página. Um tutorial que termina em "pronto, funcionou" costuma deixar tudo isso ligado. Veja [como apagar e conferir](/conceitos/apagar-tudo-e-conferir-que-nao-sobrou-custo-na-aws).

> [!atencao] "É free tier, pode deixar"
>
> A frase vale para um serviço, em uma quantidade, em um tipo de conta. O servidor pode estar no crédito, e o disco, o endereço IP e a cópia de segurança dele não. Olhe a página **Free Tier** do painel de cobrança: ela mostra quanto de cada cota já foi.
