> [!definicao]
>
> Além de buscar produtos, o OpenSearch é muito usado para **guardar logs**: as linhas que cada sistema escreve contando o que fez. Com tudo num lugar só, dá para perguntar "que erros começaram às 14h?" e ver a resposta num gráfico.

> [!analogia] O porteiro e os cadernos do mês
>
> Cada portaria do condomínio anotava visitas no próprio papel. Um sumiço às 14h obrigava a correr quatro guaritas. Agora tudo vai para **um caderno por dia**, na administração. Os sete últimos ficam na mesa, os do mês no armário, e os antigos vão para o lixo. Ninguém apaga linha por linha: joga-se o **caderno** fora.

```animacao
cadernos-da-portaria-aws
```

## O caminho de uma linha

**Da máquina ao gráfico**

```fluxo
Sistema | escreve uma linha em JSON
Coletor | Fluent Bit ou OpenTelemetry junta e envia
Entrega | Firehose ou OpenSearch Ingestion grava em lotes
Índice do dia | logs-2026-12-01
Painel | gráfico, busca e alerta
```

Escrever em **JSON** na origem poupa muito trabalho. Linha solta vira texto; JSON vira **campos** que se filtram e somam.

## Do monte de linhas ao gráfico

A conta que o painel faz é agrupar por tempo e contar. Com 6.000 linhas de mentira:

```py painel.py
import random
from collections import Counter
random.seed(4)
logs = []
for i in range(6000):
    minuto = random.randrange(60)
    ruim = 40 <= minuto < 50 and random.random() < .30
    rota = "/pagar" if ruim else random.choice(["/", "/busca", "/pagar", "/sacola"])
    logs.append({"minuto": minuto, "rota": rota, "status": 504 if ruim else 200,
                 "ms": random.gauss(3000, 100) if ruim else random.gauss(120, 30)})

por_faixa = Counter(l["minuto"] // 10 * 10 for l in logs if l["status"] >= 500)
for faixa in range(0, 60, 10):
    print(f"14h{faixa:02}  {por_faixa[faixa]:>4} erros  {'#' * (por_faixa[faixa] // 10)}")
print("\nrotas com erro:", Counter(l["rota"] for l in logs if l["status"] >= 500).most_common())
```

O resultado:

```text saída
14h00     0 erros  
14h10     0 erros  
14h20     0 erros  
14h30     0 erros  
14h40   319 erros  ###############################
14h50     0 erros  

rotas com erro: [('/pagar', 319)]
```

O gráfico diz **quando**. O agrupamento por rota diz **onde**. No OpenSearch, a mesma pergunta se escreve em **PPL**, uma linguagem de etapas ligadas por barras (não executada aqui):

```text Erros a cada dez minutos, em PPL
source = logs-2026-12-*
| where status >= 500
| stats count() as erros by span(quando, 10m), rota
| sort - erros
```

## Quanto disco

A AWS publica a conta: o tamanho dos logs, vezes as cópias, com a folga do índice, do sistema e do serviço. Para 5 GiB por dia, guardados por 14 dias, com uma cópia extra:

```text Disco mínimo
logs: 70 GiB   disco: 203 GiB   (2.9 vezes)
pedaços (shards) por dia, com 30 GiB cada: 1
```

O padrão do serviço é criar **cinco** pedaços por índice. Para 5 GiB por dia, um basta. Pedaço miúdo demais gasta memória à toa: a AWS sugere de 30 a 50 GiB para logs.

## Esquentar, esfriar, apagar

O *Index State Management* move os índices sozinho, pela idade:

```json politica-ism.json
{
  "policy": {
    "description": "7 dias quente, 30 no morno, depois apaga",
    "default_state": "quente",
    "states": [
      { "name": "quente", "actions": [],
        "transitions": [{ "state_name": "morno", "conditions": { "min_index_age": "7d" } }] },
      { "name": "morno",
        "actions": [{ "warm_migration": {}, "retry": { "count": 5, "delay": "1h" } }],
        "transitions": [{ "state_name": "apagar", "conditions": { "min_index_age": "30d" } }] },
      { "name": "apagar", "actions": [{ "delete": {} }], "transitions": [] }
    ]
  }
}
```

O **morno** (*UltraWarm*) guarda no S3, custa menos e é só para leitura. Apagar um índice inteiro é imediato. Apagar linhas de um índice grande é lento e deixa buracos: por isso, um por dia.

## Motor comum ou motor de logs

Desde julho de 2026, o domínio pode nascer com o motor **Optimized**, feito para logs. Ele guarda em [colunas](/conceitos/particoes-parquet-e-custo-no-athena), ocupa menos espaço e soma mais rápido. Pede OpenSearch 3.5 ou mais novo (3.7 para o conjunto completo) e não está em todas as regiões. Para loja, nota de relevância ou vetores, continua valendo o motor comum.

## Onde olhar: duas telas

- **OpenSearch Dashboards** vem junto com cada domínio.
- **OpenSearch UI** mora fora dele, junta vários domínios, o CloudWatch e o S3, e continua no ar durante uma atualização.

## Precisa mesmo?

```ramos
Onde guardar os logs?
Só Lambda e ECS, pouca gente olhando -> CloudWatch Logs Insights, que já está lá
Olhar raramente, guardar por anos -> S3 em Parquet, com Athena
Várias equipes, busca o dia todo, muitos GB por dia -> OpenSearch
Já há Grafana e métricas -> Loki ou o próprio CloudWatch como fonte
```

> [!atencao] O domínio que parou de aceitar
>
> Num dia ruim, os sistemas escrevem dez vezes mais. O disco enche, o OpenSearch **bloqueia a gravação** para se proteger, e os logs somem bem na hora do problema. Ponha alarme em `FreeStorageSpace`, guarde uma cópia no S3 pelo [Firehose](/conceitos/amazon-data-firehose) e revise a validade antes de aumentar a máquina.
