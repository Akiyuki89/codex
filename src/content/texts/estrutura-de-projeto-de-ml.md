> [!definicao]
>
> A **estrutura do projeto** é o combinado de onde fica cada coisa. Ela separa o que é **código**, o que é **escolha**, o que é **exploração** e o que é **resultado**.

> [!analogia] A oficina de costura
>
> Os **moldes** ficam numa gaveta, os **retalhos de teste** numa caixa, a **ficha da cliente** na pasta, e as **roupas prontas** na arara. Quem chega para ajudar trabalha no primeiro dia. Numa oficina em que tudo fica sobre a mesa, um dia alguém corta o vestido pronto achando que é retalho.

```animacao
oficina-de-costura-ml
```

## Pastas src, tests, notebooks e configs

```arvore
previsao-de-tickets/
├── pyproject.toml          # dependências do projeto
├── uv.lock                 # versões exatas
├── configs/
│   └── base.json           # as escolhas do experimento
├── src/
│   └── tickets/
│       ├── __init__.py
│       ├── dados.py        # ler e separar
│       └── cli.py          # os comandos treinar e avaliar
├── tests/
│   └── test_dados.py
├── notebooks/
│   └── 01-explorar.ipynb   # rascunho com data de validade
├── dados/                  # fora do Git
└── artefatos/              # fora do Git
```

- **`src`**: o código que vale. Notebooks e comandos **importam** daqui.
- **`tests`**: as provas.
- **`notebooks`**: explorar e mostrar. Nada importa de um notebook.
- **`configs`**: os hiperparâmetros, em arquivos que o Git compara linha a linha.
- **`dados` e `artefatos`**: grandes e refeitos por comando. Vão para o `.gitignore`.

Para um estudo de uma tarde, um arquivo basta. Monte as pastas quando houver uma segunda pessoa ou uma segunda semana.

## CLI para treino e avaliação

**CLI** (*command-line interface*) é um programa que você usa pelo terminal. Com ela, treinar deixa de ser “abra o notebook e execute as células 3 a 9” e vira **uma linha**.

```json configs/base.json
{"semente": 42, "tamanho_do_teste": 0.3, "alpha": 1.0}
```

O `argparse`, que já vem com Python, lê o que foi digitado:

```py tickets.py
"""Comandos: treinar e avaliar."""
import argparse, json, os
from pathlib import Path
import joblib
from sklearn.datasets import load_breast_cancer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

ARTEFATOS = Path(os.environ.get("ARTEFATOS_DIR", "artefatos"))

def separar(cfg):
    X, y = load_breast_cancer(return_X_y=True)
    return train_test_split(X, y, test_size=cfg["tamanho_do_teste"],
                            random_state=cfg["semente"], stratify=y)

def treinar(cfg):
    X_treino, _, y_treino, _ = separar(cfg)
    modelo = make_pipeline(StandardScaler(), LogisticRegression(alpha=cfg["alpha"]))
    modelo.fit(X_treino, y_treino)
    ARTEFATOS.mkdir(parents=True, exist_ok=True)
    joblib.dump(modelo, ARTEFATOS / "modelo.joblib")
    (ARTEFATOS / "config.json").write_text(json.dumps(cfg))
    print("modelo salvo com", len(y_treino), "exemplos")

def avaliar():
    cfg = json.loads((ARTEFATOS / "config.json").read_text())
    _, X_teste, _, y_teste = separar(cfg)
    modelo = joblib.load(ARTEFATOS / "modelo.joblib")
    metricas = {"acuracia": round(modelo.score(X_teste, y_teste), 4),
                "exemplos": len(y_teste)}
    (ARTEFATOS / "metricas.json").write_text(json.dumps(metricas))
    print(metricas)

if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    sub = p.add_subparsers(dest="comando", required=True)
    t = sub.add_parser("treinar")
    t.add_argument("--config", type=Path, required=True)
    t.add_argument("--alpha", type=float, help="troca só este valor da config")
    sub.add_parser("avaliar")
    args = p.parse_args()
    if args.comando == "treinar":
        cfg = json.loads(args.config.read_text())
        if args.alpha is not None:
            cfg["alpha"] = args.alpha
        treinar(cfg)
    else:
        avaliar()
```

O conjunto de dados é um que já vem no scikit-learn, só para o comando ter o que treinar. O projeto usaria os seus chamados. O `alpha` é um hiperparâmetro do modelo: quanto maior, mais ele é freado. Tutoriais antigos usam `C`, que é o inverso, e o scikit-learn 1.10 passou a preferir `alpha`.

```bash terminal
python tickets.py treinar --config configs/base.json
python tickets.py avaliar
ls artefatos
```

```text
modelo salvo com 398 exemplos
{'acuracia': 0.9883, 'exemplos': 171}
config.json
metricas.json
modelo.joblib
```

Os dois comandos só conversam por **arquivos**. O `avaliar` lê a configuração que foi salva **junto com o modelo**. Assim, ele separa os dados do mesmo jeito que o treino e nunca testa com um exemplo já visto.

## Variáveis de ambiente e artefatos

Uma **variável de ambiente** é um valor que o sistema entrega ao programa quando ele começa. Use para o que muda de **máquina para máquina**: caminhos, endereços e, principalmente, senhas.

```bash terminal
ARTEFATOS_DIR=artefatos/alpha-100 python tickets.py treinar --config configs/base.json --alpha 100
ARTEFATOS_DIR=artefatos/alpha-100 python tickets.py avaliar
```

```text
modelo salvo com 398 exemplos
{'acuracia': 0.9415, 'exemplos': 171}
```

O código não mudou, e o resultado foi para outra pasta, sem apagar o anterior.

| Onde guardar | O quê |
| --- | --- |
| `configs/` | O que define o **experimento**: semente, hiperparâmetros |
| Variável de ambiente | O que define a **máquina**: pastas, endereços, senhas |
| `artefatos/` | O que o comando **produziu**: modelo, métricas, configuração usada |

Um **artefato** é qualquer arquivo que sai de um comando. Um modelo sozinho vale pouco. Guarde ao lado a configuração, as métricas e as versões.

> [!nao] Abrir um modelo de origem desconhecida
>
> Arquivos `.joblib` e `.pkl` podem **executar código** ao serem abertos. Carregue só os que você ou a sua equipe criaram.

> [!atencao] A senha que foi parar no Git
>
> Chave de acesso no código ou na `configs` acaba no histórico para sempre, mesmo depois de apagada. Se acontecer, **troque a chave** na hora. Apagar o commit não basta, porque alguém pode já ter copiado.
