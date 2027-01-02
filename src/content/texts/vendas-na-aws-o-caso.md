> [!definicao]
>
> Um **data lake** é um lugar barato onde os dados de vários sistemas ficam guardados em arquivos, prontos para perguntas grandes. Neste projeto, ele responde "quanto vendemos por loja, por dia, nos últimos três anos?" sem encostar no banco que atende os clientes.

> [!analogia] A cozinha e o escritório
>
> Contar o estoque do ano no meio do almoço atrapalha os cozinheiros. O contador leva **cópias das notas** para o escritório, separa as rasgadas, soma tudo e entrega uma folha pronta. Quem quer o total olha a folha. A cozinha nem fica sabendo.

```animacao
cozinha-e-escritorio-aws
```

## O caso

Toda segunda às 9h, a Jandira abre o relatório de vendas, e o site fica lento:

- um milhão de pedidos em três anos, em um PostgreSQL;
- o relatório soma a tabela inteira enquanto as pessoas compram;
- os números da planilha do Rui e os do sistema não batem;
- uma hora de atraso no painel é aceitável.

Essa última linha é a mais valiosa. Quem aceita uma hora de atraso não precisa de um sistema em tempo real, que custa e quebra mais.

## O desenho

**De hora em hora**

```fluxo
Réplica do banco | só os pedidos que mudaram
Bronze | o que chegou, sem mexer, em arquivos no S3
Prata | sem repetição, com tipos certos, em tabela Iceberg
Porta | quatro conferências; se uma falha, para aqui
Ouro | vendas por dia e por loja, já somadas
Painel | Quick Sight lê só o ouro
```

O Step Functions conduz os passos, e o EventBridge Scheduler toca o sino.

## Por que três camadas

| Camada | Tem | Responde a |
|---|---|---|
| **Bronze** | exatamente o que veio | "o erro já veio assim da origem?" |
| **Prata** | um pedido por linha, conferido | "qual a situação do pedido 1482?" |
| **Ouro** | números prontos | "quanto vendeu a loja do Centro em novembro?" |

Achou um erro na limpeza? Corrija a regra e refaça a prata **a partir do bronze**, sem pedir nada ao banco da loja. Por isso o bronze nunca é editado.

## As decisões

| Pergunta | Escolha | Por quê |
|---|---|---|
| De onde ler? | réplica de leitura | o relatório não disputa com a loja |
| Cópia inteira ou só o que mudou? | só o que mudou | são poucos milhares por hora, e não um milhão |
| Glue (Spark) ou Lambda com Athena? | Lambda com Athena | o volume cabe; Spark entra quando a hora tiver gigabytes |
| Redshift? | ainda não | muitas pessoas consultando o dia todo mudam a resposta |
| Zero-ETL? | bom candidato | tira a extração do seu colo, mas não faz a limpeza |

A última opção merece um teste quando a origem for Aurora ou RDS: a AWS copia as tabelas sem código seu. As conferências e as somas continuam sendo trabalho seu.

## Quem conduz

```json passos.json, a porta no meio do caminho
    "Conferir": {
      "Type": "Task",
      "Resource": "arn:aws:states:::lambda:invoke",
      "Arguments": { "FunctionName": "quitanda-conferir" },
      "Output": "{% $states.result.Payload %}",
      "Next": "Passou"
    },
    "Passou": {
      "Type": "Choice",
      "Choices": [{ "Condition": "{% $states.input.passou %}", "Next": "Ouro" }],
      "Default": "AvisarBia"
    },
```

Se a porta fecha, o ouro **não é tocado**. O painel segue mostrando os números da hora anterior, com a data deles. Um painel velho e certo é melhor que um novo e errado.

```text aws stepfunctions validate-state-machine-definition, no emulador
OK
```

## A conta

```text um mês
bronze, prata e ouro                      40 GB  US$      1,62
S3, envios e listagens            20.000 envios  US$      0,14
carga, 1,2 GB por hora            0,86 TB lidos  US$      7,78
painel, no mínimo de 10 MB        0,06 TB lidos  US$      0,54
Lambda, tempo (ARM)                 28.800 GB-s  US$      0,38
Step Functions Standard        5.040 transições  US$      0,19
CloudWatch Logs, receber                   1 GB  US$      0,90
CloudWatch, métricas próprias        4 métricas  US$      1,20
--------------------------------------------------------------
Total do mês                                     US$     12,75
```

Não entram aí a réplica do banco, que talvez já exista, nem o Quick Sight, cobrado por pessoa que usa. Os volumes são uma estimativa, e os preços são de janeiro de 2027.

## O que foi testado

A extração rodou em um PostgreSQL. A limpeza e a medição rodaram em DuckDB, com um milhão de pedidos fictícios. O Terraform planeja os recursos. Athena, Glue e Quick Sight não foram executados.

Comece por [trazer os dados](/conceitos/vendas-na-aws-trazer-os-dados).

> [!atencao] Combine o que a palavra significa
>
> "Venda" inclui cancelada? O dia é o do pedido ou o da entrega? No horário de qual cidade? A planilha do Rui e o sistema discordavam por causa disso, e não por erro de conta. Escreva a definição ao lado da tabela ouro.
