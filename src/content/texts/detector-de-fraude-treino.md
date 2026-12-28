> [!definicao]
>
> **Treinar** é ajustar o modelo com exemplos já respondidos. **Avaliar** é perguntar como ele iria **amanhã**. A avaliação só responde isso se o teste vier depois do treino no calendário.

> [!analogia] Apostar no jogo de ontem
>
> Um amigo jura que acerta todos os placares. Você pede para ver, e ele “prevê” **o jogo de ontem**, que já passou na televisão. Ele não mente sobre o placar. Só não provou nada sobre o de domingo.

```animacao
jogo-de-ontem-ml
```

## O treino

```py fraude/treino.py
"""Treina, compara e guarda o modelo. Toda divisão aqui é por data."""

import json
from pathlib import Path

import lightgbm as lgb
import numpy as np
import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, StandardScaler

from fraude import limiar
from fraude.atributos import NOMES, percorrer

# A fraude só é confirmada dias depois, quando o dono reclama. Entre um pedaço e outro
# ficam 7 dias de fora, porque no dia do treino eles ainda não teriam resposta.
TREINO, VALIDACAO, TESTE = (0, 113), (120, 143), (150, 180)

AJUSTES = {
    "objective": "binary",
    "learning_rate": 0.05,
    "num_leaves": 31,
    "min_child_samples": 100,
    "num_threads": 6,
    "seed": 7,
    "deterministic": True,
    "verbose": -1,
}


def treinar_simples(x: np.ndarray, y: np.ndarray):
    modelo = make_pipeline(FunctionTransformer(np.log1p), StandardScaler(), LogisticRegression(max_iter=1_000))
    return modelo.fit(x, y)


def treinar_arvores(x, y, x_val, y_val) -> lgb.Booster:
    return lgb.train(
        AJUSTES,
        lgb.Dataset(x, y, feature_name=NOMES),
        num_boost_round=1_000,
        valid_sets=[lgb.Dataset(x_val, y_val)],
        callbacks=[lgb.early_stopping(50, verbose=False)],
    )


def main() -> None:
    compras = pd.read_parquet("dados/compras.parquet")
    x, _ = percorrer(compras)
    y = compras["fraude"].to_numpy()
    valor = compras["valor"].to_numpy()
    dia = compras["quando"].to_numpy() // 86_400
    treino, validacao, teste = ((dia >= de) & (dia < ate) for de, ate in (TREINO, VALIDACAO, TESTE))

    simples = treinar_simples(x[treino], y[treino])
    arvores = treinar_arvores(x[treino], y[treino], x[validacao], y[validacao])
    notas = {"regressão logística": simples.predict_proba(x)[:, 1], "árvores": arvores.predict(x)}

    print(f"{'':22}precisão média     custo no teste")
    nada = limiar.custo(np.zeros(teste.sum(), bool), y[teste], valor[teste])
    print(f"{'não fazer nada':22}{'':19}R$ {nada:>9,.0f}")
    for nome, nota in notas.items():
        corte = limiar.melhor_corte(nota[validacao], y[validacao], valor[validacao])
        politicas = {
            "corte em 0,5": nota >= 0.5,
            f"corte em {corte:.3f}".replace(".", ","): nota >= corte,
            "pelo valor": limiar.segurar_pelo_valor(nota, valor),
        }
        print(f"{nome:22}{average_precision_score(y[teste], nota[teste]):.3f}")
        for politica, segurar in politicas.items():
            s, f = segurar[teste], y[teste]
            print(
                f"  {politica:20}{'':19}R$ {limiar.custo(s, f, valor[teste]):>9,.0f}"
                f"   segura {s.sum():>5,}, pega {(s & f).sum():>5,} de {f.sum():,}"
            )

    pasta = Path("modelo")
    pasta.mkdir(exist_ok=True)
    arvores.save_model(pasta / "arvores.txt", num_iteration=arvores.best_iteration)
    # O vigia vai comparar o mundo de amanhã com este retrato.
    referencia = x[validacao]
    np.savez_compressed(pasta / "referencia.npz", x=referencia, nota=notas["árvores"][validacao])
    ficha = {"atributos": NOMES, "treino_ate_o_dia": TREINO[1], "arvores": arvores.best_iteration}
    (pasta / "ficha.json").write_text(json.dumps(ficha, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
```

### Três pedaços e dois vazios

**Os 180 dias**

```fluxo
Dias 0 a 112: treino
Dias 113 a 119: ninguém usa
Dias 120 a 142: validação, para escolher o número de árvores e o corte
Dias 143 a 149: ninguém usa
Dias 150 a 179: teste, olhado uma vez
```

Os vazios existem porque a fraude só vira certeza quando o dono reclama. No dia 120, as compras do dia 118 ainda não têm resposta. Treinar com elas seria usar uma informação que ninguém teria.

Uma semana é um número nosso. Num banco, a contestação pode levar um mês ou mais.

### Quanto a divisão sorteada engana

Repetimos o treino das árvores sorteando as compras, em vez de dividir por data:

| Divisão | Precisão média |
| --- | --- |
| Sorteada, três sorteios | 0,65, 0,67 e 0,69 |
| Por data | 0,53 |

No sorteio, compras do golpe novo caem no treino, e o modelo “aprende” um golpe que, na vida, ainda não existiria. A nota maior é a errada.

A **precisão média** resume a curva de precisão e recall num número de 0 a 1. Aqui, chutar daria perto de 0,009, que é a parte de fraudes no mês de teste.

### Simples contra árvores

A regressão logística soma os atributos com pesos. O `np.log1p` encolhe valores enormes, e o `StandardScaler` deixa todos no mesmo tamanho. Ela treina em poucos segundos e quase nunca quebra.

As **árvores em sequência**, do LightGBM, fazem perguntas encadeadas: “mais de duas compras na hora? de madrugada? loja nova?”. Elas acham combinações sozinhas.

```text
                      precisão média     custo no teste
não fazer nada                           R$   294,599
regressão logística   0.346
  corte em 0,5                           R$   211,471   segura   272, pega   235 de 1,764
  corte em 0,082                         R$   136,913   segura 1,683, pega   614 de 1,764
  pelo valor                             R$   127,004   segura 2,166, pega   608 de 1,764
árvores               0.527
  corte em 0,5                           R$   158,768   segura   574, pega   510 de 1,764
  corte em 0,048                         R$   105,177   segura 1,564, pega   853 de 1,764
  pelo valor                             R$   107,139   segura 1,451, pega   753 de 1,764
```

Olhe duas linhas: a logística com corte bem escolhido (R$ 136.913) **ganha** das árvores com corte 0,5 (R$ 158.768). Escolher o corte rendeu mais que trocar de modelo.

### O `early_stopping`

O treino pode criar até mil árvores, e para quando a validação passa 50 rodadas sem melhorar. Ficaram 108. Sem isso, o modelo seguiria decorando detalhes do passado.

## O que vai para o disco

- `arvores.txt`: o modelo, em texto, com 0,4 MB.
- `ficha.json`: a lista de atributos, em ordem, e até que dia ele aprendeu.
- `referencia.npz`: um retrato das compras da validação, que o vigia vai usar.

> [!sim] Não corrija a raridade à força
>
> Existe a tentação de dar peso 200 às fraudes. As notas sobem todas, e deixam de ser probabilidades: 0,9 passa a não querer dizer 90%. Como vamos multiplicar a nota por reais, precisamos que ela seja honesta. Quem resolve a raridade é o corte.

> [!nao] Olhar o teste e voltar para ajustar
>
> Cada vez que você muda algo por causa do teste, ele vira um pouco de treino. Depois de vinte voltas, a nota dele não vale mais. Ajuste com a validação e guarde o teste para o fim.

> [!atencao] Quanto as notas são confiáveis
>
> Na validação, compras com nota entre 0,1 e 0,3 foram fraude em 18% das vezes, contra 17% de nota média. No mês de teste, o modelo esperava bem menos fraudes do que houve, por causa do golpe novo. A calibração também envelhece.
