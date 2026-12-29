> [!definicao]
>
> Uma **recording rule** é uma consulta que o Prometheus executa sozinho, de tempos em tempos, e **guarda o resultado** como se fosse uma métrica nova. Quem abre o painel lê a conta já pronta.

> [!analogia] A cozinha que se adianta
>
> Picar cebola a cada pedido deixa a cozinha lenta justo na hora do movimento. O cozinheiro pica **um pote inteiro** antes de abrir. Na hora do pedido, é só pegar. Só não dá para adiantar tudo: ninguém frita o ovo de manhã.

```animacao
cozinha-que-se-adianta
```

## Quando vale a pena

- O painel demora para abrir.
- A **mesma** conta aparece em vários painéis e alertas.
- Você precisa de janela longa sobre um cálculo.
- Quer guardar por anos só o resumo, e não o detalhe.

## O arquivo

```yaml regras.yml
groups:
  - name: pizzaria
    interval: 15s
    rules:
      - record: instance_rota:http_requests:rate5m
        expr: sum by (instance, rota) (rate(http_requests_total[5m]))

      - record: instance_rota:http_errors:rate5m
        expr: sum by (instance, rota) (rate(http_requests_total{status=~"5.."}[5m]))

      - record: rota:http_errors:ratio_rate5m
        expr: |
          sum by (rota) (instance_rota:http_errors:rate5m)
          / sum by (rota) (instance_rota:http_requests:rate5m)
```

A terceira regra usa as duas primeiras. Dentro de um **grupo**, elas rodam **em ordem**, uma depois da outra, então isso funciona. Grupos diferentes rodam ao mesmo tempo, sem ordem garantida.

O `prometheus.yml` aponta para o arquivo:

```yaml
rule_files:
  - regras.yml
```

## Conferir antes

```bash
promtool check rules regras.yml
```

```text saída
Checking regras.yml
  SUCCESS: 3 rules found
```

## Usando

Depois de alguns instantes, as métricas novas existem como qualquer outra:

```promql
instance_rota:http_requests:rate5m
```

```text resposta
instance_rota:http_requests:rate5m{instance="loja-1", rota="/cardapio"} => 17.429193899782135
instance_rota:http_requests:rate5m{instance="loja-1", rota="/pedidos/:id"} => 7.250258937819209
instance_rota:http_requests:rate5m{instance="loja-1", rota="/pedidos"} => 5.3216186292367595
```

E a parte de erros, por rota:

```promql
rota:http_errors:ratio_rate5m
```

```text resposta
rota:http_errors:ratio_rate5m{rota="/pedidos"} => 0.10738255033557045
```

Em **Status → Rule health**, na interface, ou pela API, dá para ver se estão saudáveis e quanto demoram:

```text saída
ok  instance_rota:http_requests:rate5m  0.2 ms
ok  instance_rota:http_errors:rate5m  0.14 ms
ok  rota:http_errors:ratio_rate5m  0.06 ms
```

## O nome

A convenção usa **dois-pontos**, que são reservados para isso:

```text
instance_rota : http_requests : rate5m
└─ nível ───┘   └─ métrica ─┘   └ operação
```

- **Nível**: quais rótulos sobraram.
- **Métrica**: de onde veio, sem o `_total`, já que não é mais um contador.
- **Operação**: o que foi feito, do mais recente para o mais antigo.

Ao ver dois-pontos em um painel, você sabe: é uma conta pronta, e a origem está em um arquivo de regras.

## O que gravar e o que não gravar

| Gravar | Por quê |
| --- | --- |
| Somas de `rate` por poucos rótulos | dá para somar de novo depois |
| As duas partes de uma divisão, separadas | dá para juntar as lojas |
| Faixas de histograma já somadas, com o `le` | o percentil sai rápido |

| Evitar | Por quê |
| --- | --- |
| Só o percentil final | dois p95 não se somam |
| Só a razão pronta | não dá para juntar duas razões |
| Tudo, por precaução | cada regra cria séries e gasta memória |

No nosso arquivo, gravamos as partes **e** a razão. As partes são o que permite recalcular em outro nível.

## Quanto tempo leva

Todas as regras de um grupo precisam terminar dentro do intervalo. Se levam mais do que isso, o Prometheus **pula** rodadas, e a linha fica com buracos. Vigie:

```promql
prometheus_rule_group_last_duration_seconds
  > prometheus_rule_group_interval_seconds
```

## E o passado?

A regra só vale **a partir de agora**. O gráfico começa hoje. Se precisar do histórico, o `promtool` recalcula em cima dos dados guardados:

```bash
promtool tsdb create-blocks-from rules \
  --start 2026-12-18T17:00:00Z --end 2026-12-18T23:30:00Z \
  --url http://localhost:9090 regras.yml
```

```text saída
BLOCO                        INÍCIO        FIM            AMOSTRAS
01MB22P099BXH417AR5061F330   1797613210586  1797616795587  1920
01MB22P0RC2XBGXQ5D52XWJAEA   1797613210586  1797616795587  1920
01MB22P0DA4X7W8S8JPHVRFYNZ   1797616810586  1797623995587  3840
```

Ele cria blocos prontos em `data/`, que você move para a pasta de dados do Prometheus.

> [!nao] Regra que ninguém usa
>
> Elas se acumulam como papel em gaveta. Uma vez por semestre, procure nos painéis e alertas quem ainda cita cada uma.

> [!atencao] Alerta e painel devem ler a mesma
>
> Se os dois usam a mesma recording rule, nunca haverá a discussão “o painel diz 4%, mas o alerta diz 6%”.
