> [!definicao]
>
> A **regressão logística** é um **classificador**, apesar do nome. Ela soma pistas × pesos, como a regressão linear, e transforma o total em uma **chance** entre 0 e 1. Passou do corte, é “sim”.

> [!analogia] O cabo de guerra
>
> De um lado, o time do **sim**. Do outro, o time do **não**. Cada pista é uma pessoa que puxa para um lado com uma certa força. “Parado há 20 dias” puxa forte para o sim. “Usou o sistema ontem” puxa para o não. A posição do lenço no fim é a **nota**. Bem no meio: 50%. Quanto mais longe do meio, mais certeza.

```animacao
cabo-de-guerra-ml
```

## Logits, odds e sigmoide

Há três jeitos de contar a mesma coisa. Imagine que 3 em cada 4 contas como esta vão embora:

| Nome | Conta | Aqui | Vai de… até |
| --- | --- | --- | --- |
| **Probabilidade** | sims ÷ total | 3/4 = 0,75 | 0 a 1 |
| ***Odds*** | sims ÷ nãos | 3/1 = 3 | 0 ao infinito |
| ***Logit*** | log das odds | log(3) = 1,1 | menos infinito a mais infinito |

As *odds* são o “3 para 1” das apostas. O **logit** interessa porque **não tem limite**: uma soma de pesos pode dar qualquer número, e aqui qualquer número é válido. A **sigmoide** faz o caminho de volta, do logit para a chance:

```py
import numpy as np

def sigmoide(z):
    return 1 / (1 + np.exp(-z))

p = np.array([0.1, 0.5, 0.75, 0.99])
odds = p / (1 - p)
logit = np.log(odds)
print("odds: ", odds.round(2))
print("logit:", logit.round(2))
print("volta:", sigmoide(logit).round(2))
```

```text
odds:  [ 0.11  1.    3.   99.  ]
logit: [-2.2  0.   1.1  4.6]
volta: [0.1  0.5  0.75 0.99]
```

Chance de 50% é odds 1 e logit 0: o lenço no meio.

## Fronteira de decisão e pesos

Vamos treinar com duas pistas: dias sem usar e chamados abertos.

```py
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(21)
X = np.column_stack([rng.integers(0, 30, 3000), rng.poisson(2, 3000)])
y = (rng.random(3000) < sigmoide(-3 + 0.2 * X[:, 0] + 0.4 * X[:, 1])).astype(int)  # a verdade
m = LogisticRegression().fit(X, y)
w, b = m.coef_[0], m.intercept_[0]
print("pesos:", w.round(2), "| intercepto:", b.round(2))
print("exp(peso):", np.exp(w).round(2))

conta = np.array([10, 3])
z = w @ conta + b
print(
    f"conta (10 dias, 3 chamados): logit {z:.2f}, chance {sigmoide(z):.2f} | sklearn {m.predict_proba([conta])[0, 1]:.2f}"
)
```

```text
pesos: [0.21 0.36] | intercepto: -3.1
exp(peso): [1.23 1.43]
conta (10 dias, 3 chamados): logit 0.08, chance 0.52 | sklearn 0.52
```

**Como ler um peso:** cada dia a mais sem usar multiplica as **odds** por exp(0,2), perto de 1,22. Cada chamado a mais multiplica por algo perto de 1,5. Cuidado: são as *odds* que multiplicam, e não a chance. A chance sobe muito no meio do S e quase nada nas pontas.

A **fronteira de decisão** é a linha onde o modelo fica em cima do muro, com logit zero. Com duas pistas, é uma **reta**. De um lado, sim. Do outro, não:

```py
for chamados in (0, 2, 5):
    print(
        f"com {chamados} chamados, o modelo vira para 'sim' com {(-b - w[1] * chamados) / w[0]:.1f} dias parado"
    )
```

```text
com 0 chamados, o modelo vira para 'sim' com 14.7 dias parado
com 2 chamados, o modelo vira para 'sim' com 11.3 dias parado
com 5 chamados, o modelo vira para 'sim' com 6.2 dias parado
```

Essa é a força e o limite dela: a fronteira é reta. Se o risco só existe quando **as duas** coisas acontecem juntas, ou só no meio da escala, ela precisa de [pistas novas](/conceitos/engenharia-de-atributos), ou de outro modelo.

O treino procura os pesos que diminuem o [log loss](/conceitos/funcoes-de-perda), a multa por certeza errada. Não há conta pronta: o computador desce a ladeira, passo a passo. O fundo é um só.

## Softmax e estratégia um contra todos

E com três temas de chamado: cobrança, acesso e técnico? Há dois caminhos.

**Um contra todos:** treine três modelos de sim ou não: “é cobrança?”, “é acesso?”, “é técnico?”. Vence a maior nota.

**Softmax** (também chamada multinomial): um modelo só, com um logit por classe. A softmax transforma os três em fatias que somam 100%:

```text
fatia da classe = exp(logit dela) ÷ soma dos exp de todas
```

```py
logits = np.array([2.0, 1.0, -1.0])
e = np.exp(logits)
print("softmax:", (e / e.sum()).round(3), "| soma:", round((e / e.sum()).sum(), 2))

from sklearn.datasets import load_wine
from sklearn.multiclass import OneVsRestClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

Xv, yv = load_wine(return_X_y=True)
soft = make_pipeline(StandardScaler(), LogisticRegression()).fit(Xv, yv)
ovr = make_pipeline(StandardScaler(), OneVsRestClassifier(LogisticRegression())).fit(Xv, yv)
print("softmax:        ", soft.predict_proba(Xv[[60]]).round(3))
print("um contra todos:", ovr.predict_proba(Xv[[60]]).round(3))
```

```text
softmax: [0.705 0.259 0.035] | soma: 1.0
softmax:         [[0.004 0.976 0.02 ]]
um contra todos: [[0.005 0.948 0.047]]
```

O scikit-learn usa a softmax por padrão. Prefira-a quando as classes se **excluem**: o vinho é de um produtor só. Se um chamado pode ter **dois** temas ao mesmo tempo, as fatias não deviam disputar os mesmos 100%. Use um contra todos, como em [saídas múltiplas](/conceitos/multirrotulo-e-saidas-multiplas).

> [!sim] Comece por ela em classificação
>
> É rápida, dá probabilidades razoáveis e mostra os pesos. Padronize as pistas, porque há regularização ligada por padrão.

> [!nao] Comparar pesos em escalas diferentes
>
> Um peso de 0,2 por dia e um de 0,001 por real gasto não dizem qual pista importa mais. Padronize antes de comparar.

> [!atencao] Separação perfeita
>
> Se uma reta separa as classes **sem nenhum erro**, o melhor peso seria infinito: quanto maior, mais certeza. A regularização segura isso. Se você a desligar (`alpha=0`) e os pesos explodirem, desconfie primeiro de [vazamento](/conceitos/vazamento-de-dados-em-ml).
