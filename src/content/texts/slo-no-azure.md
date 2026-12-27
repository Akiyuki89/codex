> [!definicao]
>
> Um **SLO** é a meta de qualidade que **você** escolhe para o serviço: *"99,9% das compras funcionam, em até um segundo, no mês"*.

> [!analogia] Pontualidade do ônibus
>
> O passageiro não quer saber da temperatura do motor. Quer saber se o ônibus **passa na hora**. O SLO mede o que ele sente.

As definições estão em [SLI, SLO e SLA](/conceitos/sli-slo-sla). Aqui, a prática no Azure.

## A conta que surpreende

Cada peça **no caminho** do pedido multiplica:

| Peça | SLA |
| --- | --- |
| Front Door | 99,99% |
| App Service | 99,95% |
| SQL Database | 99,99% |
| **Tudo junto** | 0,9999 × 0,9995 × 0,9999 = **99,93%** |

São **30 minutos** por mês, sem contar os **seus** defeitos. Prometer 99,99% com esse desenho é prometer o que você não tem.

Peças **em paralelo** fazem o contrário. Duas regiões de 99,9%, em que uma basta: a chance de as duas caírem juntas é de 0,1% × 0,1%, **se** as falhas forem mesmo independentes.

```animacao
elos-da-corrente
```

## Medir

```kql slo.kql
let janela = 28d;
AppRequests
| where TimeGenerated > ago(janela)
| where Name == "POST /pedidos"
| summarize total = count(), bons = countif(Success and DurationMs < 1000)
| extend sli = round(100.0 * bons / total, 3)
| extend orcamento_usado = round(100.0 * (total - bons) / (total * 0.001), 1) // meta de 99,9%
```

`orcamento_usado` em 100 quer dizer: acabou a cota de falhas do período.

## O orçamento decide

```ramos
Quanto do orçamento de erro sobrou?
Mais da metade -> Publique à vontade, experimente
Pouco -> Só mudanças pequenas, com volta fácil
Nada -> Pare novidades e conserte a confiabilidade
```

É isso que acaba com a briga entre *"vamos lançar"* e *"vamos estabilizar"*: o número decide.

## Alertar pela queima

Em vez de *"houve um erro"*, alerte quando o ritmo **gasta o mês depressa demais**. Se em uma hora você queimou 2% do orçamento mensal, acorde alguém. Se foram 10% em três dias, abra uma tarefa.

> [!nao] Quatro noves para a tela de relatório
>
> Cada nove a mais custa muito mais que o anterior: outra zona, outra região, plantão. O relatório interno vive bem com 99%. Guarde o dinheiro para o **botão de comprar**.
