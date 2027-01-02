> [!definicao]
>
> Um **worker** (trabalhador) é um programa sem tela e sem endereço. Ele pega um trabalho de uma **fila**, faz, pega o próximo. Serve para tudo que demora demais para alguém esperar: relatório, planilha, conversão, importação.

> [!analogia] A confeitaria de encomendas
>
> No balcão, a atendente anota o bolo, entrega uma **senha** e chama o próximo. Atrás, os confeiteiros puxam uma comanda por vez do varal. Véspera de Dia das Mães? Chamam mais gente. Confeiteiro passou mal no meio do bolo? Outro olha o que já está pronto e termina. O cliente só vê duas coisas: a senha e o aviso de "pronto".

```animacao
varal-de-comandas-aws
```

## O caso

Três mil pequenos mercados usam o sistema de vendas da quitanda. Todo dia, às 8h, cada um quer o relatório do ano: 12 planilhas, uma por mês.

- cada relatório leva perto de **40 segundos**;
- todos são pedidos quase juntos, e depois a fila fica vazia até amanhã;
- o prazo é "antes das 10h";
- um relatório perdido gera uma ligação; um repetido, não.

Feito no clique, o navegador desistiria, e três mil pedidos de uma vez derrubariam o site e o banco.

## O desenho

**Do clique à planilha**

```fluxo
Pedir | a API grava uma ficha, põe na fila e responde "recebido"
Acordar | um alarme vê a fila e liga o primeiro trabalhador
Crescer | mais fila, mais trabalhadores, até 60
Trabalhar | uma parte por vez, anotada na ficha
Guardar | as planilhas vão para o S3 e vencem em 30 dias
Avisar | a tela lê a ficha e mostra o botão de baixar
```

A resposta do pedido é imediata, com o código **202** ("aceito, ainda não feito") e o número da ficha. A tela pergunta pela ficha a cada poucos segundos e pode mostrar "5 de 12".

## Lambda, ECS ou Batch?

```ramos
Onde roda o trabalho?
Até alguns minutos, pouca memória -> Lambda com SQS: nada para administrar
Constante, com código já em contêiner -> ECS no Fargate: este projeto
Horas, GPU ou milhares em lote -> AWS Batch: cuida da ordem e das máquinas
```

Quarenta segundos cabem em uma [Lambda](/conceitos/consumir-fila-sqs-com-lambda). O projeto usa contêineres por dois motivos: há relatórios que passam de meia hora, e o Fargate Spot barateia o que pode ser interrompido.

Veja a conta dos dois, com 90 mil relatórios por mês:

```text Lambda ARM, 2 GB de memória
Lambda, tempo (ARM)   7.200.000 GB-s  US$     96,00
Lambda, chamadas     90.000 chamadas  US$      0,02
---------------------------------------------------
Total do mês                          US$     96,02
```

```text Fargate ARM, 1 CPU e 2 GB, sem o desconto do Spot
CPU, 34 horas por dia      1.020 vCPU-hora  US$     56,81
memória                      2.040 GB-hora  US$     12,48
SQS Standard, chamadas  3.000.000 chamadas  US$      1,20
---------------------------------------------------------
Total do mês                                US$     70,50
```

Não compare só os totais. A Lambda de 2 GB recebe pouco mais de uma CPU e não cobra enquanto liga. O Fargate inclui o tempo de nascer e de esperar. As 34 horas vêm da [simulação](/conceitos/workers-na-aws-escalar-pelo-tamanho-da-fila) deste projeto.

O Spot tira até 70% do preço do Fargate, segundo a AWS. O valor do dia em São Paulo fica na página de preços.

## As peças

| Peça | Guarda | Se sumir |
|---|---|---|
| Fila SQS | o que falta fazer | os pedidos voltam a ser feitos a partir das fichas |
| Fila de erros | o que falhou 4 vezes | ninguém saberia das falhas |
| Ficha no DynamoDB | em que parte está | o relatório recomeça do zero |
| S3 | as planilhas prontas | gera de novo |

A mensagem na fila é pequena: o número da ficha, a empresa e o ano. Os dados ficam no banco.

## O que foi testado

- Dois trabalhadores de verdade, com o primeiro interrompido no meio, contra um [emulador](/conceitos/emular-a-aws-no-computador-com-moto-e-localstack) do SQS e do DynamoDB.
- A planilha, com 100 mil linhas saídas de um PostgreSQL.
- A escala foi **simulada**, com as suposições à vista.
- O Terraform planeja 18 recursos. O Fargate Spot não foi usado em uma conta real.

A seguir, [trabalhadores que podem sumir](/conceitos/workers-na-aws-fargate-spot).

> [!atencao] A fila que só cresce
>
> Se chegam mais trabalhos por dia do que todos os trabalhadores conseguem fazer, a fila não resolve: ela esconde. Compare as duas velocidades antes. Aqui são 3 mil por dia, e um único trabalhador faz 90 por hora.
