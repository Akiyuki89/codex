> [!definicao]
>
> A **regressão linear** prevê um número somando cada pista multiplicada por um **peso**. Com uma pista só, o desenho é uma **reta**. Treinar é achar a reta que passa mais perto de todos os pontos.

> [!analogia] A régua e os elásticos
>
> Pregue tachinhas num quadro. Ligue cada uma a uma régua com um **elástico na vertical**. Solte. A régua balança e para no ponto de equilíbrio entre todos os puxões. Uma tachinha muito longe puxa **com mais força** que as outras. A posição em que a régua sossega é a regressão linear.

```animacao
regua-com-elasticos-ml
```

## Reta, intercepto e resíduos

Quantos chamados na fila, e quantos minutos até a resposta:

| Fila | Minutos | A reta 5 + 2 × fila diz | Resíduo |
| --- | --- | --- | --- |
| 1 | 8 | 7 | +1 |
| 2 | 8 | 9 | −1 |
| 3 | 11 | 11 | 0 |
| 4 | 13 | 13 | 0 |

- **Intercepto** (5): a resposta quando a fila está vazia. É onde a reta começa.
- **Inclinação** ou peso (2): cada chamado a mais na fila soma 2 minutos.
- **Resíduo**: real menos previsto. É o que sobrou sem explicação.

## Mínimos quadrados e solução numérica

Qual reta é a melhor? A que tem a **menor soma dos resíduos ao quadrado**. O quadrado evita que +1 e −1 se anulem e faz o erro grande pesar mais, como o elástico esticado.

Existe conta pronta. O peso é “quanto x e y andam juntos” dividido por “quanto x anda sozinho”:

```text
w = Σ (x − média de x) × (y − média de y)  ÷  Σ (x − média de x)²
b = média de y − w × média de x                    Σ = some para todos os pontos
```

```py
import numpy as np
from sklearn.linear_model import LinearRegression

x = np.array([1, 2, 3, 4.0])
y = np.array([8, 8, 11, 13.0])
w = ((x - x.mean()) * (y - y.mean())).sum() / ((x - x.mean()) ** 2).sum()
b = y.mean() - w * x.mean()
print(f"na mão:  w = {w:.2f}, b = {b:.2f}")

m = LinearRegression().fit(x.reshape(-1, 1), y)
print(f"sklearn: w = {m.coef_[0]:.2f}, b = {m.intercept_:.2f}")
soma = lambda w, b: ((y - (w * x + b)) ** 2).sum()
print("soma dos quadrados: a da tabela", soma(2, 5), "| a melhor", round(soma(w, b), 2))
```

```text
na mão:  w = 1.80, b = 5.50
sklearn: w = 1.80, b = 5.50
soma dos quadrados: a da tabela 2.0 | a melhor 1.8
```

A reta da tabela era boa, e a ótima é só um pouco melhor. Com muitas pistas, a biblioteca resolve o mesmo problema com matrizes, por [SVD](/conceitos/svd-e-minimos-quadrados), que aguenta melhor os arredondamentos. Com dados enormes, desce a ladeira com o [gradiente](/conceitos/descida-do-gradiente). O destino é o mesmo.

## Linearidade, heterocedasticidade e colinearidade

A conta sempre devolve uma reta, mesmo quando ela não faz sentido. Confira três coisas:

**1. O padrão é mesmo reto?** Se os resíduos formam um **U**, o mundo faz curva, e a reta não acompanha.

**2. O erro tem o mesmo tamanho em toda parte?** Prever 10 minutos com erro de 2 é comum. Prever 200 com erro de 2 é raro. Quando o espalhamento cresce com a previsão, o gráfico vira um **leque**. O nome feio é **heterocedasticidade**. A reta continua útil, e os intervalos calculados como se o erro fosse constante, não.

```py
rng = np.random.default_rng(20)
fila = rng.uniform(0, 50, 2000)
espera = 5 + 0.05 * fila**2 + rng.normal(0, 1 + 0.2 * fila)  # curva e leque juntos
res = espera - LinearRegression().fit(fila[:, None], espera).predict(fila[:, None])
for a in range(0, 50, 10):
    f = (fila >= a) & (fila < a + 10)
    print(
        f"fila {a:2}–{a + 10}: resíduo médio {res[f].mean():+5.1f} | espalhamento {res[f].std():4.1f}"
    )
```

```text
fila  0–10: resíduo médio +10.2 | espalhamento  5.9
fila 10–20: resíduo médio  -5.3 | espalhamento  5.1
fila 20–30: resíduo médio -10.7 | espalhamento  5.9
fila 30–40: resíduo médio  -5.8 | espalhamento  8.2
fila 40–50: resíduo médio +10.4 | espalhamento 12.4
```

Leia as colunas. O **resíduo médio** começa positivo, fica negativo no meio e volta a positivo: é o U. O **espalhamento** cresce da fila 10 em diante, de 5 para 12: é o leque. (Na primeira faixa, ele vem inflado pela própria curva, que ali a reta acompanha mal.)

**3. As pistas repetem a mesma informação?** “Minutos de uso” e “horas de uso” dizem a mesma coisa. Duas pistas quase iguais são **colineares**, e o modelo não sabe a quem dar o crédito:

```py
uso = rng.normal(10, 3, 60)
gemea = uso + rng.normal(0, 0.02, 60)  # quase uma cópia
alvo = 3 * uso + rng.normal(0, 2, 60)
for s in range(3):  # três amostras do mesmo mundo
    i = np.random.default_rng(s).choice(60, 40, replace=False)
    m = LinearRegression().fit(np.column_stack([uso, gemea])[i], alvo[i])
    print(
        "pesos:",
        m.coef_.round(1),
        "| soma:",
        m.coef_.sum().round(2),
        "| previsão em (10, 10):",
        m.predict([[10, 10]]).round(1),
    )
```

```text
pesos: [-18.6  21.7] | soma: 3.09 | previsão em (10, 10): [29.6]
pesos: [ 5.3 -2.4] | soma: 2.99 | previsão em (10, 10): [29.5]
pesos: [ 5.6 -2.5] | soma: 3.08 | previsão em (10, 10): [29.6]
```

Os pesos dão saltos enormes de uma amostra para outra e trocam até de sinal. A **soma** deles fica perto de 3, e a **previsão** quase não muda. Para prever, tudo bem. Para dizer “esta pista importa mais”, não.

> [!sim] Use a reta como primeiro modelo
>
> Ela treina num piscar, mostra os pesos e serve de régua. Um modelo mais complicado precisa ganhar dela.

> [!nao] Prever fora do que foi visto
>
> O treino tinha filas de 0 a 50. Para 500, a reta responde com a mesma confiança, e ninguém sabe se ela ainda vale.

> [!atencao] “Linear” é nos pesos
>
> O modelo é linear porque **soma pesos × pistas**. Nada impede que uma pista seja o quadrado da fila. A reta vira curva, e a conta continua a mesma. É o truque de [além da reta](/conceitos/alem-da-reta).
