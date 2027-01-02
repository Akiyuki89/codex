> [!definicao]
>
> O **Airflow** é um programa de código aberto que **coordena tarefas de dados**: primeiro baixar, depois limpar, depois somar, e avisar se algo quebrou. O **Amazon MWAA** roda o Airflow para você. Ele é o maestro: não toca nenhum instrumento, só dá as entradas.

> [!analogia] A mestre de obras e a ordem das coisas
>
> Na reforma, o azulejista não entra antes do encanador, e o pintor espera os dois. A mestre tem uma folha com **quem depende de quem**. Eletricista e encanador podem trabalhar juntos. Se o encanador falta, o azulejo espera, mas o telhado segue. Ela não assenta um tijolo: **chama na hora certa** e anota o que ficou pronto.

```animacao
ordem-da-obra-aws
```

## A folha se chama DAG

*DAG* é um desenho de tarefas com setas que **nunca voltam**. Se voltassem, ninguém começaria. O Python traz a conta da ordem pronta:

```py ordem.py
from graphlib import TopologicalSorter, CycleError

espera = {"limpar_vendas": {"baixar_vendas"}, "limpar_entregas": {"baixar_entregas"},
          "juntar": {"limpar_vendas", "limpar_entregas"}, "painel": {"juntar"}, "avisar": {"painel"}}

def rodadas(grafo):
    g = TopologicalSorter(grafo); g.prepare()
    while g.is_active():
        prontas = sorted(g.get_ready())
        yield prontas
        g.done(*prontas)

for n, tarefas in enumerate(rodadas(espera), 1):
    print(f"rodada {n}: {' e '.join(tarefas)}")

espera["baixar_vendas"] = {"painel"}
try: list(rodadas(espera))
except CycleError as e: print("\nvolta:", " -> ".join(e.args[1]))
```

O resultado:

```text saída
rodada 1: baixar_entregas e baixar_vendas
rodada 2: limpar_entregas e limpar_vendas
rodada 3: juntar
rodada 4: painel
rodada 5: avisar

volta: limpar_vendas -> juntar -> painel -> baixar_vendas -> limpar_vendas
```

## O mesmo, escrito para o Airflow 3

```py fechamento.py
from datetime import datetime, timedelta
from airflow.sdk import DAG
from airflow.providers.amazon.aws.operators.glue import GlueJobOperator
from airflow.providers.amazon.aws.operators.athena import AthenaOperator

with DAG(
    dag_id="fechamento_do_dia",
    schedule="0 6 * * *",
    start_date=datetime(2026, 12, 1),
    catchup=False,
    default_args={"retries": 2, "retry_delay": timedelta(minutes=5)},
) as dag:
    limpar = GlueJobOperator(
        task_id="limpar_vendas", job_name="limpar-vendas",
        script_args={"--dia": "{{ ds }}"}, deferrable=True,
    )
    somar = AthenaOperator(
        task_id="somar_por_loja", database="quitanda",
        query="sql/somar_por_loja.sql", output_location="s3://quitanda-resultados/",
    )
    limpar >> somar
```

(Arquivo para o seu ambiente: aqui só conferimos que o Python o aceita, porque o Airflow não está instalado.)

- **`limpar >> somar`** é a seta.
- **`{{ ds }}`** é a data a que a execução pertence, e **não** a data de hoje.
- **`retries`** tenta de novo sozinho. A maioria das falhas é passageira.
- **`deferrable`** libera o trabalhador enquanto o Glue faz a parte dele.

## Refazer o dia que falhou

Descobriram um erro na limpeza que afetou três dias. Com `{{ ds }}` no lugar certo, refazer é pedir as três datas de novo. Isso se chama *backfill*. A diferença entre usar a data da execução e a data de hoje:

```py refazer.py
def limpar(dia, pasta): pasta[dia] = pasta.get(dia, 0) + 1

certo, errado, hoje = {}, {}, "2026-12-10"
for dia in ("2026-12-01", "2026-12-02", "2026-12-03"):
    limpar(dia, certo)       # usa a data da execução
    limpar(hoje, errado)     # usa datetime.now()
print("com ds:   ", certo)
print("com agora:", errado)
```

O resultado:

```text saída
com ds:    {'2026-12-01': 1, '2026-12-02': 1, '2026-12-03': 1}
com agora: {'2026-12-10': 3}
```

O segundo escreveu três vezes no dia 10 e não consertou nada. A outra condição é a tarefa poder rodar duas vezes sem dobrar o resultado, como em [Jobs de ETL](/conceitos/jobs-de-etl-no-glue).

## Ambiente ou Serverless

| | Ambiente MWAA | MWAA Serverless |
|---|---|---|
| Como escreve | Python, com tudo do Airflow | YAML, com conversor a partir do Python |
| Cobrança | por hora, **mesmo parado** | pelo tempo das tarefas |
| Permissão | uma para o ambiente todo | uma por fluxo |
| Começo da tarefa | rápido, a máquina está ligada | espera a máquina subir |
| Limite por tarefa | você define | 60 minutos |

Em janeiro de 2027, o ambiente vai até o Airflow **3.3.1**, e o Serverless usa a versão 3. Os tamanhos vão do `mw1.micro` (até 25 DAGs) ao `2xlarge`. O micro é um só e não cresce sozinho. O preço por hora está na página do serviço. Multiplique por **730** antes de criar "só para testar".

## Airflow ou Step Functions?

```ramos
Quem coordena?
Pedido do cliente, responder em segundos -> Step Functions
Poucos passos, sem ninguém de dados na equipe -> Step Functions
Muitas tarefas por data, com backfill frequente -> Airflow
A equipe já escreve DAGs -> MWAA
Três tarefas do Glue em fila -> o próprio fluxo do Glue, sem nada a mais
```

Para comparar: um fechamento diário de 12 passos no Step Functions, durante o mês.

```text Step Functions, 12 passos por dia
Step Functions Standard  360 transições  US$      0,01
------------------------------------------------------
Total do mês                             US$      0,01
```

O Airflow se paga pela **tela** que mostra cada tarefa de cada dia, pelo *backfill* e pelas centenas de conectores. Se você não precisa disso, não pague por isso.

> [!atencao] O maestro tocando violino
>
> Alguém lê um arquivo de 8 GB dentro de uma tarefa Python do Airflow. A memória do trabalhador acaba, e todos os outros fluxos do ambiente caem junto. O Airflow **manda**, não processa: o peso vai para Glue, Athena, EMR ou Batch. A tarefa só dá a ordem e espera.
