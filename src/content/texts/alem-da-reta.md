> [!definicao]
>
> A regressão linear soma pesos e pistas. Dá para **manter a soma** e trocar uma peça: as **pistas** (curvas), o **formato da saída** (contagens) ou **o que se cobra** (percentis).

> [!analogia] O trilho de brinquedo
>
> Uma ripa de madeira só vai reto. Dobrar uma ripa **longa** é um desastre: você acerta o meio, e as pontas voam. O trilho de trem usa **peças curtas**, que encaixam lisinhas. Cada uma curva só no seu pedaço, e mexer aqui não bagunça ali. Essas peças são as **splines**.

```animacao
trilho-de-brinquedo-ml
```

## Base polinomial e splines

Os acessos sobem de manhã, caem no almoço e sobem de novo. Uma reta não faz isso. A saída é entregar ao modelo pistas **derivadas** da hora: a hora, a hora ao quadrado, ao cubo. Isso é uma **base polinomial**. As **splines** usam vários pedaços de curva, emendados em pontos chamados **nós**.

```py
import numpy as np
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.metrics import mean_absolute_error
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures, SplineTransformer, StandardScaler

rng = np.random.default_rng(5)
real = (
    lambda h: 50 + 40 * np.exp(-((h - 10) ** 2) / 4) + 55 * np.exp(-((h - 16) ** 2) / 6)
)  # dois picos
hora = rng.uniform(6, 20, 150)
acessos = real(hora) + rng.normal(0, 6, 150)
grade = np.linspace(6, 20, 200)

modelos = {
    "reta": LinearRegression(),
    "polinômio grau 3": make_pipeline(PolynomialFeatures(3), StandardScaler(), Ridge(1e-3)),
    "polinômio grau 15": make_pipeline(
        StandardScaler(), PolynomialFeatures(15), LinearRegression()
    ),
    "spline, 8 nós": make_pipeline(SplineTransformer(n_knots=8), Ridge(1e-3)),
}
for nome, m in modelos.items():
    m.fit(hora[:, None], acessos)
    print(
        f"{nome:18} erro até a curva real {mean_absolute_error(real(grade), m.predict(grade[:, None])):5.1f}"
        f" | prevê às 21h {m.predict([[21.0]])[0]:9.0f}"
    )
```

```text
reta               erro até a curva real  12.9 | prevê às 21h        86
polinômio grau 3   erro até a curva real   9.2 | prevê às 21h        33
polinômio grau 15  erro até a curva real   1.8 | prevê às 21h       663
spline, 8 nós      erro até a curva real   1.2 | prevê às 21h        45
```

- A **reta** não vê os picos.
- O **grau 15** passa bem perto da curva, e olhe o que ele diz para as 21h, só uma hora depois do fim dos dados: 663 acessos. As pontas voaram.
- A **spline** acompanhou melhor e, fora da faixa, seguiu de leve a inclinação do fim. Nem ela **sabe** o que acontece às 21h: ali não havia dado.

## Modelo de Poisson para contagens

Quantos chamados por dia? É uma **contagem**: 0, 1, 2… Uma reta pode prever “−3 chamados”. E um dia de 100 varia mais que um dia de 4, coisa que a reta ignora.

O **modelo de Poisson** resolve os dois. Ele soma pesos e pistas como sempre e passa o total pela **exponencial**, que nunca é negativa:

```text
previsão = exp(b + w₁x₁ + w₂x₂ + …)
```

Um efeito colateral bom: os pesos viram **multiplicadores**. Um peso de 0,69 quer dizer “multiplica por exp(0,69) = 2”, ou seja, dobra.

```py
from sklearn.linear_model import PoissonRegressor

clientes = rng.uniform(0, 10, 800)  # em centenas
promo = rng.integers(0, 2, 800)
chamados = rng.poisson(np.exp(-0.5 + 0.35 * clientes + np.log(2) * promo))  # promoção dobra
X = np.column_stack([clientes, promo])
reta = LinearRegression().fit(X, chamados)
po = PoissonRegressor(alpha=0).fit(X, chamados)
print(
    "com poucos clientes: reta",
    reta.predict([[0.5, 0]]).round(1),
    "| Poisson",
    po.predict([[0.5, 0]]).round(1),
)
print("a promoção multiplica por", np.exp(po.coef_[1]).round(2))
```

```text
com poucos clientes: reta [-5.6] | Poisson [0.7]
a promoção multiplica por 2.02
```

Quando as contagens variam **muito mais** que a média, o Poisson fica otimista com a própria certeza. Existe uma versão com folga, a **binomial negativa**, no statsmodels.

## Regressão quantílica para percentis

“Quanto demora, em média?” é uma pergunta. “Que prazo eu **prometo**, para cumprir em 90% das vezes?” é outra. A segunda pede o **percentil 90**: o valor que nove em cada dez casos não ultrapassam.

A **regressão quantílica** aprende isso cobrando os dois lados do erro com preços diferentes. Para o percentil 90, prever **abaixo** do real custa nove vezes mais que prever acima. O modelo sobe até ficar confortável.

```py
from sklearn.linear_model import QuantileRegressor

fila = rng.uniform(0, 30, 1500)
espera = 5 + 1.5 * fila + rng.exponential(1 + 0.6 * fila)  # o atraso é sempre para mais
for q in (0.5, 0.9):
    m = QuantileRegressor(quantile=q, alpha=0).fit(fila[:, None], espera)
    dentro = (espera <= m.predict(fila[:, None])).mean()
    print(
        f"percentil {q:.0%}: fila 5 → {m.predict([[5]])[0]:.0f} min, fila 25 → {m.predict([[25]])[0]:.0f} min | cumpre em {dentro:.0%}"
    )
```

```text
percentil 50%: fila 5 → 15 min, fila 25 → 54 min | cumpre em 50%
percentil 90%: fila 5 → 22 min, fila 25 → 81 min | cumpre em 90%
```

A linha do percentil 90 se **afasta** da mediana conforme a fila cresce, porque os atrasos ficam mais variados.

| O alvo é… | Tente |
| --- | --- |
| Um número que faz curva com a pista | Splines + Ridge |
| Uma contagem | Poisson |
| Um prazo, um estoque, um limite | Regressão quantílica |

> [!sim] Comece com poucos nós
>
> De 4 a 8 bastam para quase tudo. Escolha o número por validação, como qualquer configuração.

> [!nao] Polinômio de grau alto
>
> Ele passa perto dos pontos do meio e dispara nas pontas. Se a curva precisa de tantas dobras, use spline.

> [!atencao] E se eu usar boosting?
>
> Árvores já fazem curvas e aceitam as mesmas trocas: `loss="poisson"` e `loss="quantile"` existem no `HistGradientBoostingRegressor`. As versões lineares seguem valendo quando há poucos dados ou quando é preciso **explicar** o efeito de cada pista.
