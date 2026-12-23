## Definição

> [!definicao]
>
> Os três falam de confiabilidade, em níveis diferentes: o **SLI** é a **medida**, o **SLO** é a **meta** e o **SLA** é o **contrato**.

## Como funciona

- **SLI, indicador:** o que acontece de fato, como a porcentagem de pedidos com sucesso.
- **SLO, objetivo:** o valor que o time quer manter.
- **SLA, acordo:** o que foi prometido ao cliente, com consequência se falhar.

O SLO costuma ser **mais exigente que o SLA**. Assim, o time percebe o problema antes de quebrar o contrato.

## Exemplo

Para uma API de pagamentos:

| | Exemplo |
| --- | --- |
| SLI | 99,93% das requisições tiveram sucesso neste mês |
| SLO | Manter pelo menos 99,9% |
| SLA | Abaixo de 99,5%, o cliente recebe desconto |

## Quando usar

> [!sim] Use quando
>
> As pessoas discordam sobre o que é “estar no ar”.

> [!nao] Erro comum
>
> Definir 100% como meta. É caríssimo, irreal e impede qualquer mudança.
