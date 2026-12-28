> [!definicao]
>
> Um **registro de modelos** é um catálogo de versões prontas para uso. Cada versão é um **pacote**: o modelo, o preparo, o limiar, a **assinatura** de entradas e saídas e uma **ficha** em linguagem de gente.

> [!analogia] O remédio com bula
>
> Um comprimido solto na gaveta não serve para nada. É o quê? Para quem? Quanto? O remédio de verdade vem numa caixa com nome, **dose**, validade e uma **bula** que diz para que serve e quem **não** pode tomar. Um arquivo `modelo_v3_final.pkl` é o comprimido solto na gaveta.

```animacao
remedio-com-bula-ml
```

## Assinatura de entradas e saídas

A **assinatura** lista as colunas, os tipos e o formato da resposta. Com ela, uma entrada errada é recusada na porta:

```py
import logging, mlflow, numpy as np, pandas as pd
from mlflow.models import infer_signature
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import FixedThresholdClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

for nome in ("mlflow", "alembic"):
    logging.getLogger(nome).setLevel(logging.ERROR)
mlflow.set_tracking_uri("sqlite:///mlflow.db")
mlflow.set_experiment("inatividade")

rng = np.random.default_rng(67)
X = pd.DataFrame(
    {
        "dias_sem_acesso": rng.exponential(6, 2000),
        "acessos_30d": rng.poisson(12, 2000).astype(float),
    }
)
y = (
    rng.random(2000) < 1 / (1 + np.exp(-(0.25 * X.dias_sem_acesso - 0.2 * X.acessos_30d - 1)))
).astype(int)

pacote = FixedThresholdClassifier(
    make_pipeline(StandardScaler(), LogisticRegression()), threshold=0.2
).fit(X, y)
with mlflow.start_run():
    info = mlflow.sklearn.log_model(
        pacote,
        name="modelo",
        signature=infer_signature(X, pacote.predict(X)),
        registered_model_name="inatividade",
        pip_requirements=["scikit-learn==1.10.0"],
    )
print("versão registrada:", info.registered_model_version)

carregado = mlflow.pyfunc.load_model("models:/inatividade/1")
print("entrada certa:", carregado.predict(X[:3]))
casos = {
    "falta coluna": X[["acessos_30d"]][:1],
    "texto no lugar de número": X[:1].assign(acessos_30d="doze"),
}
for nome, ruim in casos.items():
    try:
        carregado.predict(ruim)
        print(nome, "-> passou")
    except Exception as e:
        print(nome, "->", type(e).__name__)
```

```text
Successfully registered model 'inatividade'.
Created version '1' of model 'inatividade'.
versão registrada: 1
entrada certa: [1 0 0]
falta coluna -> MlflowException
texto no lugar de número -> MlflowException
```

Colunas **fora de ordem** também deixam de ser problema, porque a conferência é pelo nome. Já a **unidade** ela não vê: horas no lugar de dias passam como número válido. Escreva a unidade no nome da coluna.

## Modelo, pré-processador e limiar juntos

O modelo devolve uma chance. Quem a transforma em “avisar” ou “não avisar” é o **limiar**, e ele foi escolhido para **aquele** modelo. Se o limiar mora na configuração de outro sistema, um dia alguém troca o modelo e esquece o limiar:

```py
novo = make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced")).fit(
    X, y
)  # outra escala de notas
antigo = pacote.estimator_
for nome, m, limiar in (
    ("modelo antigo, limiar dele", antigo, 0.2),
    ("modelo NOVO, limiar antigo", novo, 0.2),
):
    print(f"{nome}: avisa {(m.predict_proba(X)[:, 1] >= limiar).mean():.0%} das contas")
```

```text
modelo antigo, limiar dele: avisa 29% das contas
modelo NOVO, limiar antigo: avisa 70% das contas
```

Nenhum erro apareceu, e o time passou a receber muito mais avisos. Os dois modelos ordenam as contas de um jeito parecido, mas falam em escalas diferentes. O `FixedThresholdClassifier` do exemplo anterior evita isso: ele guarda preparo, modelo e limiar num objeto só. Num LLM, a lista cresce: pesos, tokenizer, [prompt](/conceitos/prompts-para-llms), temperatura e índice de busca.

## Ficha de modelo e restrições de uso

A **ficha de modelo** (*model card*) é uma página curta para quem vai **usar**. O que ela precisa responder:

```text ficha-inatividade-v1.txt
MODELO         inatividade, versão 1
PARA QUE       ordenar contas para o time de sucesso ligar, 20 por dia
NÃO USAR PARA  cobrar, bloquear ou mudar preço de cliente; contas com menos de 30 dias
DADOS          eventos de 2025, 2.000 contas, sintéticos neste exemplo
ENTRADA/SAÍDA  dias_sem_acesso (dias), acessos_30d (contagem) -> 0 ou 1, com limiar 0,20
DESEMPENHO     medir em contas novas e no futuro, com intervalo; também por porte de cliente
ONDE ERRA      empresas sazonais, que param em janeiro e voltam em março
RESPONSÁVEL    time de dados; revisão marcada para julho
```

O campo mais valioso é o “**não usar para**”. Um modelo bom para escolher quem recebe uma ligação pode ser injusto para decidir quem perde o acesso. Quem vai usá-lo só sabe disso se alguém escrever.

Guarde a ficha **dentro** do registro, junto da versão, para que uma não ande sem a outra:

```py
cliente = mlflow.MlflowClient()
cliente.update_model_version(
    "inatividade",
    "1",
    description="Ordena contas para ligação. NÃO usar para bloqueio ou preço.",
)
cliente.set_model_version_tag("inatividade", "1", "revisar_em", "2026-07")
v = cliente.get_model_version("inatividade", "1")
print(v.description, "|", v.tags)
```

```text
Ordena contas para ligação. NÃO usar para bloqueio ou preço. | {'revisar_em': '2026-07'}
```

> [!sim] Teste o pacote depois de carregar
>
> Salve, carregue em outro processo e compare algumas previsões. Muita coisa funciona só na sessão em que foi treinada.

> [!nao] Mandar o arquivo do modelo pelo chat
>
> Sem versão, sem ficha e sem dono, ele vai parar em produção, e ninguém saberá de onde veio.

> [!atencao] Prefira formatos que não executam código
>
> Abrir um pickle pode rodar qualquer coisa. O MLflow atual salva modelos do scikit-learn em **skops** por padrão, que recusa tipos desconhecidos ao abrir. Confira no arquivo `MLmodel` qual formato foi usado.
