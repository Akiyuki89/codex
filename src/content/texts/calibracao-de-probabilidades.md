> [!definicao]
>
> Um modelo **calibrado** dá probabilidades que **batem com a realidade**: de todos os casos em que ele disse 80%, uns 80% acontecem. Calibrar é **corrigir a régua** da nota sem mudar o que o modelo aprendeu.

> [!analogia] O amigo do “chego em 5 minutos”
>
> Ele diz “5” e chega em 15. Diz “10” e chega em 30. Ele **não é imprevisível**: basta multiplicar por três. Você já faz isso de cabeça. O amigo **ordena** bem (10 demora mais que 5), e o número dele está na **escala errada**. Calibrar é escrever a tabela de tradução.

```animacao
chego-em-cinco-minutos-ml
```

## Diagrama de confiabilidade

Junte os casos por faixa de nota e compare a nota média com a frequência real:

```py
import numpy as np
from sklearn.calibration import calibration_curve
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.naive_bayes import GaussianNB

rng = np.random.default_rng(27)

def mundo(n):
    base = rng.normal(size=(n, 3))
    X = np.hstack([base + rng.normal(0, 0.3, (n, 3)) for _ in range(4)])  # pistas repetidas
    return X, (rng.random(n) < 1 / (1 + np.exp(-(base @ [1.0, 0.8, -0.6] - 0.5)))).astype(int)

(Xa, ya), (Xc, yc), (Xt, yt) = mundo(3000), mundo(2000), mundo(20000)

nb = GaussianNB().fit(Xa, ya)
p = nb.predict_proba(Xt)[:, 1]
real, dito = calibration_curve(yt, p, n_bins=5, strategy="uniform")
qtd = np.histogram(p, bins=5, range=(0, 1))[0]
print("o modelo disse   aconteceu   casos")
for a, b, c in zip(dito, real, qtd):
    print(f"{a:>10.2f} {b:>13.2f} {c:>9}   {'·' * round(b * 40)}")
```

```text
o modelo disse   aconteceu   casos
      0.04          0.17      8735   ·······
      0.29          0.36      1791   ··············
      0.50          0.45      1552   ··················
      0.70          0.49      1735   ····················
      0.95          0.72      6187   ·····························
```

Se fosse honesto, as duas primeiras colunas seriam iguais. O gráfico dessa tabela é o **diagrama de confiabilidade**: a diagonal é a perfeição. Este modelo é **exagerado**: perto de 0, acontece mais do que ele diz, e perto de 1, menos. O motivo é o que vimos no [Naive Bayes](/conceitos/naive-bayes): ele conta a mesma pista várias vezes.

## Brier score e log loss

Duas notas avaliam a **probabilidade**, e não só a ordem. Menor é melhor:

- **Brier:** o erro ao quadrado da probabilidade. Disse 0,8 e aconteceu: (1 − 0,8)² = 0,04. Não aconteceu: 0,64.
- **[Log loss](/conceitos/funcoes-de-perda):** castiga muito mais a certeza errada. Dizer 0,999 e errar custa quase 7.

```py
def notas(nome, p):
    print(
        f"{nome:26} AUC {roc_auc_score(yt, p):.3f} | Brier {brier_score_loss(yt, p):.3f} | log loss {log_loss(yt, p):.3f}"
    )

notas("Naive Bayes", p)
notas("logística", LogisticRegression().fit(Xa, ya).predict_proba(Xt)[:, 1])
notas("sempre a média", np.full(len(yt), ya.mean()))
```

```text
Naive Bayes                AUC 0.796 | Brier 0.210 | log loss 0.753
logística                  AUC 0.795 | Brier 0.180 | log loss 0.535
sempre a média             AUC 0.500 | Brier 0.241 | log loss 0.676
```

A AUC do Naive Bayes é igual à da logística: ele **ordena** tão bem quanto. Só que o log loss dele é **pior que dizer sempre a média**. As certezas falsas saem caras.

As duas misturam **duas** qualidades: estar calibrado e **separar** bem os casos. Dizer sempre a média é perfeitamente calibrado e não serve para nada.

## Métodos sigmoidal e isotônico

Calibrar é aprender uma tradução “nota → chance real”, com dados que o modelo **não viu no treino**:

| Método | Como traduz | Quando |
| --- | --- | --- |
| **Sigmoidal** (Platt) | Uma curva em S, com dois números | Poucos dados de calibração |
| **Isotônico** | Uma escada que só pode subir | Mil casos ou mais, defeito de formato estranho |

```py
from sklearn.calibration import CalibratedClassifierCV
from sklearn.frozen import FrozenEstimator

for metodo in ("sigmoid", "isotonic"):
    c = CalibratedClassifierCV(FrozenEstimator(nb), method=metodo).fit(
        Xc, yc
    )  # o nb fica congelado
    notas(f"Naive Bayes + {metodo}", c.predict_proba(Xt)[:, 1])
c = CalibratedClassifierCV(FrozenEstimator(nb), method="sigmoid").fit(Xc, yc)
print(
    "tradução:",
    {
        f"{v:.2f}": round(float(c.predict_proba(Xt[[np.abs(p - v).argmin()]])[0, 1]), 2)
        for v in (0.05, 0.5, 0.95, 0.999)
    },
)
```

```text
Naive Bayes + sigmoid      AUC 0.796 | Brier 0.179 | log loss 0.534
Naive Bayes + isotonic     AUC 0.793 | Brier 0.181 | log loss 0.568
tradução: {'0.05': 0.22, '0.50': 0.41, '0.95': 0.64, '1.00': 0.86}
```

A AUC quase não se mexe, porque a **ordem** é a mesma, e o log loss cai para o nível da logística. O 0,95 do modelo queria dizer **0,64**.

O isotônico ficou um pouco atrás aqui. A escada dele pode encostar em 0 ou em 1 nas pontas, com poucos casos, e um erro ali custa muito no log loss. Com mais dados de calibração, ele melhora.

O `FrozenEstimator` diz “este modelo já está pronto, só calibre”. Sem um conjunto separado, passe o modelo cru e deixe o `CalibratedClassifierCV` fazer a divisão por [validação cruzada](/conceitos/validacao-cruzada).

Quem costuma precisar:

- **Regressão logística** sai quase sempre calibrada, se a forma dela servir ao problema.
- **Naive Bayes** exagera.
- **Random Forest** evita os extremos: para dizer 1,00, todas as árvores precisam concordar.
- **Boosting** treinado além da conta exagera.
- **SVM** nem dá probabilidade.

> [!sim] Calibre quando o número for usado
>
> Se ele entra numa conta de dinheiro, num corte pela fórmula do custo ou é mostrado a uma pessoa. Para só ordenar uma fila, não precisa.

> [!nao] Calibrar com os dados do treino
>
> Ali o modelo é confiante demais, com razão: já viu as respostas. A tradução sai errada.

> [!atencao] Calibrado para quem?
>
> O modelo pode estar certo no geral e errado num grupo: diz 30% para clientes novos, e acontecem 50%. Faça a tabela **por grupo**, como nos [resíduos](/conceitos/analise-de-residuos). E refaça de tempos em tempos, porque a calibração se perde quando a [prevalência muda](/conceitos/mudanca-de-prevalencia).
