> [!definicao]
>
> Uma consulta é **lenta** quando precisa ler **amostras** demais: muitas séries, por muito tempo, muitas vezes. O Prometheus busca cada ponto, faz a conta e devolve. O tempo acompanha a quantidade.

> [!analogia] A conta do supermercado
>
> Somar um carrinho leva um minuto. Somar **todas as notas do ano**, item por item, leva o dia. Quem precisa do total do ano com frequência **anota o total de cada mês** e soma doze números.

```animacao
notas-do-supermercado
```

## A conta

**séries × duração ÷ intervalo de coleta**, e isso para **cada ponto** do gráfico.

Mil séries, coletadas a cada 15 segundos, com `rate(...[5m])`: 20 mil amostras **por ponto**. Um gráfico tem uns 300 pontos: 6 milhões. Uma página com 20 painéis e dez pessoas olhando… é aí que o servidor sua.

## Quanto esta consulta lê?

Acrescente `stats=all` na API, e a resposta traz os números:

```bash
curl -s http://localhost:9090/api/v1/query_range \
  --data-urlencode 'query=sum(rate(http_requests_total[5m]))' \
  -d start=1797550200 -d end=1797636600 -d step=300 -d stats=all \
  | jq .data.stats.samples.totalQueryableSamples
```

Na tela do Prometheus, o mesmo aparece embaixo do gráfico: *Load time* e *Result series*.

## Quatro mudanças, medidas

Amostras lidas por cada versão, em um Prometheus pequeno, de 116 séries:

```text saída
p95, 8 dias, todas as rotas         352.856
p95, 8 dias, só /pedidos            88.214
p95, 1 dia, só /pedidos             17.710
subconsulta de 1 dia            141.798.600
a mesma, de 5 em 5 min           28.368.792
```

- **Filtrar cedo.** Uma rota em vez de quatro lê um quarto.
- **Período menor.** O mesmo gráfico, de um dia, lê um quinto. Seria um oitavo, mas estes dados têm mais detalhe no último dia.
- **Subconsulta** é a campeã. Ela refaz a conta de dentro a cada minuto, para cada ponto do lado de fora. Um passo de cinco minutos corta 80%.

E se alguém precisa mesmo dos oito dias? Uma [recording rule](/conceitos/recording-rules) faz a conta uma vez, de cinco em cinco minutos, e guarda o resultado:

```text saída
com recording rule, 8 dias            8.064
```

Compare com a segunda linha da tabela, que responde a **mesma** pergunta.

## Achar a culpada

O Prometheus pode anotar **todas** as consultas em um arquivo:

```yaml
global:
  query_log_file: /prometheus/consultas.log
```

Cada linha é um JSON com o texto da consulta e quanto demorou. As mais demoradas:

```bash
jq -r '"\(.stats.timings.evalTotalTime)  \(.params.query)"' consultas.log | sort -rn | head -5
```

Se veio de uma regra, a linha diz o nome do grupo. Se veio do Grafana, o texto costuma bastar para achar o painel.

## Limites que protegem

| Opção ao iniciar | Padrão | Faz |
| --- | --- | --- |
| `--query.timeout` | 2 min | mata a que demorar mais |
| `--query.max-samples` | 50 milhões | recusa a que lê demais |
| `--query.max-concurrency` | 20 | as outras esperam |

*“query processing would load too many samples into memory”* é a segunda. Aumentar o número só leva o problema para a memória. Diminua a consulta.

## No Grafana

- **Atualização** a cada 5 segundos em um gráfico de 30 dias não faz sentido. Um minuto, ou mais.
- **Min interval** e **Max data points** controlam quantos pontos pedir.
- **Linhas fechadas** não consultam.
- Variáveis com *All* e expressões como `=~".*"` leem tudo.

## Regex cara

`{rota=~".*pedido.*"}` testa **todos** os valores do label. `{rota="/pedidos"}` vai direto. Se precisar de regex, comece pelo texto fixo: `=~"/pedidos.*"`.

> [!nao] Confundir lento com espera
>
> Se todas as consultas ficaram lentas ao mesmo tempo, a culpa pode ser de **uma** que ocupa o servidor. Olhe o log antes de otimizar a errada.

> [!atencao] Teste antes de salvar
>
> Rode a consulta nova para **um mês** no Explore. Se ela sofrer, já sabe o que o colega vai sentir quando abrir o painel e mudar o período.
