> [!definicao]
>
> **Pré-processar números** é resolver três coisas antes do treino: o que fazer com o **vazio**, como pôr as colunas na **mesma escala** e o que fazer com valores **enormes**.

> [!analogia] A mesa de som
>
> O baterista toca muito alto, e a cantora fala baixinho. Se a mesa deixar tudo como veio, só se ouve **bateria**. O técnico ajusta o **volume** de cada canal. Ele não mudou a música: deu a cada um a chance de ser ouvido. Uma coluna que vai até 100.000 é a bateria.

```animacao
mesa-de-som-ml
```

## Imputação simples e multivariada

**Imputar** é preencher o que falta. A forma **simples** usa um número só por coluna: a média, a mediana ou um valor fixo.

```py
import numpy as np
from sklearn.impute import SimpleImputer

treino = np.array([[1.0, 100], [2.0, np.nan], [np.nan, 300], [9.0, 200]])
novo = np.array([[np.nan, np.nan]])

imp = SimpleImputer(strategy="median", add_indicator=True)
print(imp.fit_transform(treino))
print("caso novo:", imp.transform(novo))
```

```text
[[  1. 100.   0.   0.]
 [  2. 200.   0.   1.]
 [  2. 300.   1.   0.]
 [  9. 200.   0.   0.]]
caso novo: [[  2. 200.   1.   1.]]
```

O `add_indicator` criou duas colunas a mais, que dizem **onde faltava**. Muitas vezes, o fato de faltar [já é uma pista](/conceitos/valores-ausentes). E o caso novo recebeu a mediana **do treino**: ela foi guardada no `fit`.

A forma **multivariada** adivinha o vazio usando as **outras colunas**. Se o tamanho do time combina com o número de chamados, um ajuda a estimar o outro:

```py
from sklearn.impute import KNNImputer

rng = np.random.default_rng(0)
time = rng.uniform(1, 50, 500)
chamados = 3 * time + rng.normal(0, 8, 500)
X = np.column_stack([time, chamados])
falta = rng.random(500) < 0.2
Xf = X.copy()
Xf[falta, 1] = np.nan

for nome, i in (
    ("mediana", SimpleImputer(strategy="median")),
    ("5 vizinhos", KNNImputer(n_neighbors=5)),
):
    erro = np.abs(i.fit_transform(Xf)[falta, 1] - X[falta, 1]).mean()
    print(f"{nome:<11} erro médio ao preencher: {erro:.1f}")
```

```text
mediana     erro médio ao preencher: 35.9
5 vizinhos  erro médio ao preencher: 7.0
```

Os vizinhos erraram bem menos, porque aqui as colunas andam juntas. O preço é o tempo, e às vezes a nota final do modelo nem muda. Comece pela mediana com o indicador.

## StandardScaler, MinMaxScaler e RobustScaler

**Escalar** muda a régua, e não a ordem: quem era maior continua maior.

| Escala | Conta | Cuidado |
| --- | --- | --- |
| **StandardScaler** | (x − média) ÷ desvio | Extremos puxam a média e o desvio |
| **MinMaxScaler** | (x − mínimo) ÷ (máximo − mínimo) | Um extremo esmaga todos os outros |
| **RobustScaler** | (x − mediana) ÷ amplitude interquartil | Aguenta extremos |

```py
from sklearn.preprocessing import StandardScaler, MinMaxScaler, RobustScaler

x = np.array([[10.0], [12], [14], [16], [18], [1000]])       # um valor absurdo
for esc in (StandardScaler(), MinMaxScaler(), RobustScaler()):
    print(f"{type(esc).__name__:<15}", esc.fit_transform(x).ravel().round(2))
```

```text
StandardScaler  [-0.46 -0.45 -0.45 -0.44 -0.44  2.24]
MinMaxScaler    [0.   0.   0.   0.01 0.01 1.  ]
RobustScaler    [ -1.   -0.6  -0.2   0.2   0.6 197. ]
```

Nos dois primeiros, os cinco valores normais viraram quase **o mesmo número**. O robusto manteve a diferença entre eles, e o absurdo continua absurdo.

| Precisa de escala? | Modelos |
| --- | --- |
| **Sim** | Vizinhos, SVM, regressão com regularização, redes neurais, k-means, PCA |
| **Não** | Árvores, florestas, boosting |

As árvores perguntam “x é maior que 14?”. Mudar a régua muda o 14, e a pergunta continua igual.

## Logaritmo, clipping e discretização

**Logaritmo** para caudas longas, como preço, acessos e tempo. Ele aproxima os gigantes. O `log1p` calcula log(1 + x), que aceita zero:

```py
acessos = np.array([0, 9, 99, 999, 99_999])
print("log1p:", np.log1p(acessos).round(1))
```

```text
log1p: [ 0.   2.3  4.6  6.9 11.5]
```

**Clipping** corta nos extremos: acima de um teto, vale o teto. Escolha o teto por um quantil **do treino**:

```py
teto = np.quantile(rng.lognormal(3, 1, 1000), 0.99)
print("teto:", teto.round(0), "|", np.clip([20, 50, 90_000], None, teto).round(0))
```

```text
teto: 186.0 | [ 20.  50. 186.]
```

**Discretizar** troca o número pela **faixa**. Ajuda modelos lineares quando a relação não é uma reta. Exemplo: conta nova e conta antiga cancelam mais do que as do meio.

```py
from sklearn.preprocessing import KBinsDiscretizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import make_pipeline

meses = rng.uniform(0, 60, 4000).reshape(-1, 1)
cancela = rng.random(4000) < np.where((meses[:, 0] < 10) | (meses[:, 0] > 50), 0.5, 0.1)
faixas = KBinsDiscretizer(n_bins=6, encode="onehot-dense", strategy="uniform")
for nome, m in (
    ("número direto", LogisticRegression()),
    ("em 6 faixas", make_pipeline(faixas, LogisticRegression())),
):
    p = m.fit(meses[:3000], cancela[:3000]).predict_proba(meses[3000:])[:, 1]
    c = cancela[3000:]
    print(
        f"{nome:<14} chance média dada a quem cancelou {p[c].mean():.2f}, a quem ficou {p[~c].mean():.2f}"
    )
```

```text
número direto  chance média dada a quem cancelou 0.23, a quem ficou 0.23
em 6 faixas    chance média dada a quem cancelou 0.40, a quem ficou 0.19
```

Com o número direto, o modelo linear só sabe dizer “quanto mais, pior” ou “quanto mais, melhor”, e aqui nenhum dos dois vale. As faixas mostraram o formato de U. O preço: dentro da faixa, 1 mês e 9 meses viram a mesma coisa.

> [!sim] Aprenda no treino, aplique em todos
>
> Média, mediana, teto e faixas saem do `fit` no treino. Validação, teste e produção só usam o `transform`.

> [!nao] Escalar o alvo e esquecer de voltar
>
> Se você treinou com o log do preço, a previsão também está em log. Desfaça antes de mostrar. O `TransformedTargetRegressor` faz isso sozinho.

> [!atencao] Voltar do log dá a mediana, e não a média
>
> Prever o log e aplicar `exp` tende a dar um valor **abaixo** da média verdadeira, porque a cauda puxa a média para cima. Para somar um total de gastos, isso importa. Confira a soma das previsões contra a soma real.
