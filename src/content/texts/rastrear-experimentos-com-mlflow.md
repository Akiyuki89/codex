> [!definicao]
>
> **Rastrear experimentos** é guardar, para cada treino, o que entrou, o que saiu e em que condições. O **MLflow** é uma ferramenta aberta que faz esse registro e permite comparar as execuções.

> [!analogia] O diário de bordo do navio
>
> O capitão anota todo dia: rota, vento, velocidade, o que quebrou. Ninguém lê a página de um dia calmo. Mas, quando o navio chega três dias antes, é o diário que conta **como**. Sem ele, sobra a frase que toda equipe já ouviu: “aquele modelo do mês passado era melhor, só não sei qual foi”.

```animacao
diario-de-bordo-ml
```

## Parâmetros, métricas e artefatos no MLflow

Quatro palavras do MLflow:

| Palavra | O que guarda | Exemplo |
| --- | --- | --- |
| **Experimento** | Uma pasta de execuções da mesma pergunta | `inatividade` |
| **Execução** (*run*) | Um treino | `arvores-fundas` |
| **Parâmetro** e **métrica** | O que você escolheu e o que mediu | `max_depth=6`, `ap=0.74` |
| **Artefato** | Um arquivo produzido | O modelo, um gráfico, uma lista de erros |

Três treinos, anotados em um banco SQLite local:

```py
import mlflow, logging, warnings  # pip install mlflow
from sklearn.datasets import make_classification
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import average_precision_score
from sklearn.model_selection import train_test_split

logging.getLogger("mlflow").setLevel(logging.ERROR)
logging.getLogger("alembic").setLevel(logging.ERROR)
mlflow.set_tracking_uri("sqlite:///mlflow.db")
mlflow.set_experiment("inatividade")

X, y = make_classification(
    3000, 12, n_informative=5, weights=[0.85], flip_y=0.05, random_state=67
)
X_tr, X_val, y_tr, y_val = train_test_split(X, y, stratify=y, random_state=67)

for nome, fundo in (("rasas", 2), ("medias", 6), ("fundas", None)):
    with mlflow.start_run(run_name=nome):
        modelo = RandomForestClassifier(200, max_depth=fundo, n_jobs=3, random_state=67).fit(
            X_tr, y_tr
        )
        ap = average_precision_score(y_val, modelo.predict_proba(X_val)[:, 1])
        mlflow.log_params({"n_arvores": 200, "max_depth": fundo})
        mlflow.log_metric("ap_validacao", ap)
        mlflow.log_text(
            f"casos de validação: {len(y_val)}, positivos: {y_val.sum()}", "relatorio.txt"
        )

tabela = mlflow.search_runs(order_by=["metrics.ap_validacao DESC"])
print(
    tabela[["tags.mlflow.runName", "params.max_depth", "metrics.ap_validacao"]]
    .round(3)
    .to_string(index=False)
)
```

```text
tags.mlflow.runName params.max_depth  metrics.ap_validacao
             fundas             None                 0.830
             medias                6                 0.744
              rasas                2                 0.472
```

O `search_runs` devolve uma tabela do pandas. Para ver no navegador, há uma tela pronta. Ela não foi aberta aqui:

```bash
mlflow ui --backend-store-uri sqlite:///mlflow.db --port 5050
```

Guarde os treinos **ruins** também. Eles evitam que alguém repita, no mês que vem, a ideia que já não funcionou.

## Versão do dataset, commit e ambiente

O número `0,83` só tem sentido junto de três versões: a dos **dados**, a do **código** e a das **bibliotecas**.

Para os dados, use uma **impressão digital**: um código calculado a partir do conteúdo. Mudou uma célula, mudou o código.

```py
import hashlib, platform, subprocess
import numpy as np, sklearn

def digital(*vetores):
    h = hashlib.sha256()
    for v in vetores:
        h.update(np.ascontiguousarray(v).tobytes())
    return h.hexdigest()[:12]

def commit():
    r = subprocess.run(
        ["git", "status", "--porcelain=v2", "--branch"], capture_output=True, text=True
    )
    if r.returncode:
        return "sem repositório"
    linhas = r.stdout.splitlines()
    return linhas[0].split()[-1][:10] + (
        " + alterações não salvas" if any(l[0] != "#" for l in linhas) else ""
    )

print("dados: ", digital(X_tr, y_tr))
X_alterado = X_tr.copy()
X_alterado[0, 0] += 0.001
print("depois de mudar uma célula:", digital(X_alterado, y_tr))
print("código:", commit())
print(
    "ambiente: python",
    platform.python_version(),
    "| scikit-learn",
    sklearn.__version__,
    "| numpy",
    np.__version__,
)
```

```text
dados:  2c7f380d79d2
depois de mudar uma célula: b952b811d2bd
código: sem repositório
ambiente: python 3.14.4 | scikit-learn 1.10.0 | numpy 2.5.5
```

Rodamos fora de um repositório, e o registro diz isso. Num projeto, apareceria o código do commit. O aviso de **alterações não salvas** importa: sem ele, o commit anotado não é o código que rodou.

Para dados grandes, guarde o endereço de uma cópia que **não muda**, um [snapshot](/conceitos/pipelines-de-treino), junto da digital.

## Seed, hardware e duração

Falta o que muda de uma execução para outra: a **semente** (*seed*) dos sorteios, a **máquina** e o **tempo**. Junte tudo numa função e use-a em todo treino:

```py
import os, time

def treinar_e_anotar(nome, semente):
    with mlflow.start_run(run_name=nome):
        mlflow.set_tags(
            {
                "dados": digital(X_tr, y_tr),
                "codigo": commit(),
                "sklearn": sklearn.__version__,
                "maquina": f"{platform.machine()}, {os.cpu_count()} núcleos",
            }
        )
        mlflow.log_param("semente", semente)
        inicio = time.perf_counter()
        m = RandomForestClassifier(200, max_depth=6, n_jobs=3, random_state=semente).fit(
            X_tr, y_tr
        )
        mlflow.log_metric("segundos_de_treino", time.perf_counter() - inicio)
        ap = average_precision_score(y_val, m.predict_proba(X_val)[:, 1])
        mlflow.log_metric("ap_validacao", ap)
        return ap

aps = [treinar_e_anotar(f"semente-{s}", s) for s in range(5)]
print("AP com cinco sementes:", [round(a, 3) for a in aps])
print(f"a sorte sozinha move {max(aps) - min(aps):.3f}")
```

```text
AP com cinco sementes: [0.744, 0.737, 0.748, 0.753, 0.74]
a sorte sozinha move 0.017
```

Compare essa variação com a primeira tabela: lá, os saltos foram bem maiores, então a profundidade ajudou de fato. Ganho menor que o balanço da semente **não é** ganho.

A duração serve para planejar: se o treino passou de 5 para 50 minutos sem ninguém mexer no modelo, os dados mudaram.

> [!sim] Anote por código, nunca à mão
>
> Se depende de alguém lembrar, vai faltar justo na execução que importa. Ponha a função no caminho de todo treino.

> [!nao] Anotar dado pessoal ou senha
>
> O registro costuma ser lido por muita gente e viver por anos. Guarde a digital dos dados, e não os dados.

> [!atencao] Escreva a pergunta no nome do experimento
>
> “teste2_final” não diz nada em março. “inatividade: árvores fundas ajudam?” ainda faz sentido um ano depois.
