> [!definicao]
>
> Um **pipeline de treino** é a sequência automática que leva dos dados crus ao modelo publicado: receber, validar, congelar, treinar, avaliar e, se merecer, promover.

> [!analogia] A fábrica de sucos
>
> A laranja chega no caminhão. Alguém confere e devolve as podres **antes** de lavar. Cada lote ganha um **número**, para dar para achar a garrafa ruim depois. Um provador compara com o suco atual. Só então a garrafa vai para o mercado. Se a esteira para no provador, o mercado continua vendendo o lote anterior, e ninguém fica sem suco.

```animacao
fabrica-de-sucos-ml
```

## Ingestão, validação e snapshots

**Ingestão** é trazer os dados da origem. **Validação** é conferir antes de usar. O **snapshot** congela o que passou: uma cópia que ninguém altera.

```py etapas.py
import hashlib, json
from pathlib import Path
import numpy as np, pandas as pd

ESQUEMA = {
    "conta": "int64",
    "dias_sem_acesso": "float64",
    "acessos_30d": "float64",
    "parou": "int64",
}

def ingerir(semente, n=3000, deslocar=0.0):  # faz o papel da consulta ao banco
    r = np.random.default_rng(semente)
    d = pd.DataFrame(
        {
            "conta": np.arange(n),
            "dias_sem_acesso": r.exponential(6, n),
            "acessos_30d": r.poisson(12, n).astype(float),
        }
    )
    d["parou"] = (
        r.random(n)
        < 1 / (1 + np.exp(-(0.3 * d.dias_sem_acesso - (0.2 - deslocar) * d.acessos_30d - 0.5)))
    ).astype(int)
    return d

def validar(d):
    erros = [
        f"coluna {c}: esperado {t}, veio {d[c].dtype if c in d else 'nada'}"
        for c, t in ESQUEMA.items()
        if c not in d or str(d[c].dtype) != t
    ]
    if not erros:
        if d.conta.duplicated().any():
            erros.append("contas repetidas")
        if d.isna().any().any():
            erros.append("valores vazios")
        if (d.dias_sem_acesso < 0).any():
            erros.append("dias negativos")
        if len(d) < 1000:
            erros.append(f"só {len(d)} linhas")
    if erros:
        raise ValueError("; ".join(erros))
    return d

def congelar(d, pasta="snapshots"):
    conteudo = d.to_csv(index=False).encode()
    nome = hashlib.sha256(conteudo).hexdigest()[:12]
    caminho = Path(pasta) / f"{nome}.csv"
    caminho.parent.mkdir(exist_ok=True)
    if not caminho.exists():
        caminho.write_bytes(conteudo)
    return caminho
```

```py
from etapas import *

lote = ingerir(1)
print("snapshot:", congelar(validar(lote)), "| de novo:", congelar(validar(lote)))
ruim = lote.assign(dias_sem_acesso=lote.dias_sem_acesso.map(lambda v: f"{v:.0f} dias"))
try: validar(ruim)
except ValueError as e: print("bloqueado:", e)
```

```text
snapshot: snapshots/71171f778ecf.csv | de novo: snapshots/71171f778ecf.csv
bloqueado: coluna dias_sem_acesso: esperado float64, veio str
```

O nome sai do **conteúdo**. Congelar o mesmo lote duas vezes dá o mesmo arquivo, e dois lotes diferentes nunca disputam o mesmo nome. Para regras mais ricas de validação, use [contratos com Pandera](/conceitos/contratos-de-dados-com-pandera).

## Treino, avaliação e promoção condicionada

O modelo novo, o **desafiante**, enfrenta o que está em uso, o **campeão**, no **mesmo** conjunto recente. **Promover** é trocar o campeão, e só acontece sob condição:

```py
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score

COLUNAS = ["dias_sem_acesso", "acessos_30d"]

def treinar(caminho):
    d = pd.read_csv(caminho)
    return LogisticRegression().fit(d[COLUNAS], d.parou)

def avaliar(m, d):
    return average_precision_score(d.parou, m.predict_proba(d[COLUNAS])[:, 1])

campeao = treinar(congelar(validar(ingerir(1))))

def rodada(titulo, semente, deslocar=0.0, minimo=0.01):
    global campeao
    desafiante = treinar(congelar(validar(ingerir(semente, deslocar=deslocar))))
    recente = validar(ingerir(semente + 100, deslocar=deslocar))  # ninguém treinou com estes
    atual, novo = avaliar(campeao, recente), avaliar(desafiante, recente)
    promove = novo - atual >= minimo
    if promove:
        campeao = desafiante
    print(
        f"{titulo:<22} campeão {atual:.3f} | desafiante {novo:.3f} | {'PROMOVE' if promove else 'mantém'}"
    )

rodada("mês parecido", 2)
rodada("o mundo mudou", 3, deslocar=0.35)
rodada("mês seguinte", 4, deslocar=0.35)
```

```text
mês parecido           campeão 0.770 | desafiante 0.770 | mantém
o mundo mudou          campeão 0.951 | desafiante 0.972 | PROMOVE
mês seguinte           campeão 0.974 | desafiante 0.974 | mantém
```

Quando nada mudou, trocar de modelo só acrescenta risco. Quando o mundo mudou, a diferença apareceu sozinha. O mínimo de 0,01 evita trocar por um empate, e o tamanho certo dele sai do [balanço entre execuções](/conceitos/rastrear-experimentos-com-mlflow).

## Orquestração com Airflow, Prefect ou Dagster

Um script chamado pelo agendador do sistema já é um começo. O **orquestrador** entra quando você precisa de: ordem entre muitas etapas, repetição automática do que falhou, histórico na tela e reprocessamento de dias antigos.

| | Como você pensa | Combina com |
| --- | --- | --- |
| **Airflow** | Um grafo de tarefas com agenda | Empresas com muitos fluxos e muitos conectores |
| **Prefect** | Funções Python comuns, com um decorador | Times pequenos que já têm scripts |
| **Dagster** | Os **dados** produzidos (*assets*) e o que depende deles | Quem quer rastrear tabelas e modelos |

No Airflow 3, o pipeline acima teria esta forma. **Não foi executado aqui**, por exigir a instalação do servidor:

```py
from datetime import datetime
from airflow.sdk import dag, task

@dag(schedule="@weekly", start_date=datetime(2026, 1, 1), catchup=False)
def treino_inatividade():
    @task(retries=3)
    def preparar(semana):
        return str(congelar(validar(ingerir(semana))))  # devolve o CAMINHO, e não os dados

    @task
    def treinar_modelo(caminho): ...
    @task
    def promover_se_melhor(modelo): ...

    promover_se_melhor(treinar_modelo(preparar(1)))

treino_inatividade()
```

Repare no comentário: entre tarefas passam **endereços**. O dado fica no armazenamento, e cada tarefa o lê de lá.

> [!sim] Escreva as etapas sem o orquestrador
>
> Funções comuns, que rodam e são testadas no seu computador. O orquestrador só as chama. Trocar de ferramenta depois vira trabalho de um dia.

> [!nao] Uma etapa única que faz tudo
>
> Se o treino falha após duas horas de preparo, você repete as duas horas. Separe onde faz sentido recomeçar.

> [!atencao] Teste com o mesmo lote duas vezes
>
> Orquestrador repete tarefas, por falha ou por engano de alguém. Se a segunda vez duplica linhas, o defeito está na etapa. A [prática do módulo](/conceitos/pratica-reprocessar-sem-duplicar) mostra como evitar.
