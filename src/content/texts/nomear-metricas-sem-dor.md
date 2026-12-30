> [!definicao]
>
> **Nomear** uma métrica é escolher como ela será procurada por anos. O nome aparece em painéis, alertas e regras. Mudá-lo depois quebra tudo isso **em silêncio**: o gráfico fica vazio, e ninguém recebe um erro.

> [!analogia] O nome da rua
>
> Uma rua com nome errado no mapa ainda leva as pessoas. Mude o nome dela, e **cartas, GPS e cartões** passam a apontar para um lugar que não existe. Por isso, na troca, as duas placas ficam juntas por um bom tempo.

```animacao
nome-da-rua
```

As regras básicas, como `_total` e `_seconds`, estão em [Nomes de métricas e unidades](/conceitos/nomes-de-metricas). Aqui ficam as decisões que mais dão dor de cabeça.

## Cinco perguntas

1. **De quem é?** Comece pelo assunto: `pizzaria_`, `forno_`. Não use o nome do servidor nem da equipe, que mudam.
2. **O que conta?** Uma coisa só. `pedidos_e_erros` são duas.
3. **Em que unidade?** Segundos e bytes, sempre no plural e por extenso.
4. **Só sobe?** Então termina em `_total`.
5. **Uma pessoa nova entenderia?** `pizzaria_pfr_ms` não passa.

## Nome ou label?

Se faz sentido **somar** os valores, é label. Se não faz, é outra métrica.

| Situação | Certo |
| --- | --- |
| pedidos por sabor | um nome, label `sabor` |
| tamanho da fila e idade da fila | dois nomes |
| pedidos com sucesso e com erro | um nome, label `status` |
| memória e disco | dois nomes |

`pedidos_calabresa_total` e `pedidos_atum_total` são o erro clássico. Some tudo? Só escrevendo nome por nome. Surge um sabor novo? Muda-se cada gráfico.

## O mesmo label com o mesmo nome

A loja é `loja` em um serviço, `store` em outro e `unidade` no terceiro. Cada um está certo sozinho, e **juntos** não se cruzam. Combine uma lista curta, e ela vale para todos:

| Conceito | Label |
| --- | --- |
| serviço | `service` |
| ambiente | `env`: `prod`, `teste` |
| loja | `loja` |
| rota | `rota`, com o **modelo**: `/pedidos/:id` |

Os valores também se combinam. `prod`, `Prod` e `producao` são três ambientes para o Prometheus.

## O revisor automático

O `promtool` lê uma página de métricas e reclama do que foge à convenção:

```bash
curl -s http://localhost:8000/metrics | promtool check metrics
```

Com três métricas mal batizadas:

```text saída
pedidosRecebidos counter metrics should have "_total" suffix
pedidosRecebidos metric names should be written in 'snake_case' not 'camelCase'
pedidosRecebidos no help text
pizzaria_demora_ms metric names should not contain abbreviated units
pizzaria_forno_total non-counter metrics should not have "_total" suffix
```

Ponha na esteira. É barato apontar isso **antes** de o nome existir em produção. Ele não pega tudo: um nome confuso com a unidade certa passa.

## Renomear o que já está em uso

Nunca troque de uma vez. São quatro passos:

1. **Publique os dois.** O programa passa a expor o nome velho e o novo.
2. **Ache quem usa** o velho: procure nos JSON dos dashboards e nos arquivos de regra.
3. **Mude os usos**, um a um, sem pressa.
4. **Retire o velho** depois que a [retenção](/conceitos/retencao-no-prometheus) passar, ou o gráfico do ano perde o começo.

Para o passo 2, um `grep` basta:

```bash
grep -rn "pizzaria_demora_ms" dashboards/ regras/
```

Se não dá para mexer no programa, uma recording rule faz a ponte. E para gráficos que atravessam a troca:

```promql
pizzaria_pedidos_total or pizzaria_pedidosRecebidos
```

O `or` usa o nome novo quando existe e o antigo no resto.

## Um dicionário

Mantenha uma página com nome, tipo, unidade, labels e **dono**. O texto do `HELP` já é metade dela, e o Grafana o mostra ao passar o mouse. Escreva-o para quem não conhece o código: “Pedidos recebidos pelo site, inclusive os recusados.”

> [!nao] Pôr a versão no nome
>
> `pizzaria_v2_pedidos_total` obriga a refazer tudo na v3. A versão vai em um label ou em uma métrica `_info`.

> [!atencao] Escreva a consulta primeiro
>
> Antes de criar a métrica, escreva a consulta que você quer fazer. Se ela ficar feia, o nome está errado.
