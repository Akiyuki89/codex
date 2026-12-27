> [!definicao]
>
> Nesta prática, você prevê o **volume diário de chamados** de três jeitos e descobre, pelos **resíduos por dia da semana**, o que cada um não entendeu.

> [!analogia] A pizzaria de sexta
>
> O dono novo olhou a planilha: “média de **60 pizzas por dia**”. Contratou gente para 60. Na terça, a equipe jogou baralho. Na sexta, a fila dobrou a esquina. A média estava **certa** e não servia para nenhum dia. O dono antigo sabia: sexta é o **triplo** da terça.

```animacao
pizzaria-de-sexta-ml
```

## O desafio

Preveja o volume diário de chamados com média histórica, Ridge e Poisson. Compare erro absoluto e resíduos por dia da semana.

## 1. Os dados

São dois anos de chamados. A base de clientes cresce, o fim de semana é fraco, a segunda é forte, e há dias de lançamento:

```py chamados.py
import numpy as np, pandas as pd

rng = np.random.default_rng(20)
dias = pd.date_range("2025-01-06", periods=728, freq="D")  # começa numa segunda
sem = dias.day_of_week.to_numpy()
fator = np.array([1.5, 1.2, 1.1, 1.0, 0.95, 0.35, 0.25])[sem]  # segunda a domingo
clientes = 1000 * np.exp(np.arange(728) * 0.0015)  # cresce em porcentagem
lancamento = rng.random(728) < 0.04
esperado = 0.02 * clientes * fator * np.where(lancamento, 1.8, 1)
d = pd.DataFrame(
    {
        "dia": dias,
        "semana": sem,
        "clientes": clientes,
        "lancamento": lancamento * 1,
        "chamados": rng.poisson(esperado),
    }
)
treino, teste = d.iloc[:560], d.iloc[560:]  # as últimas 24 semanas ficam para o fim
print(d.head(3).to_string(index=False))
print(
    "média por dia: treino",
    treino["chamados"].mean().round(1),
    "| teste",
    teste["chamados"].mean().round(1),
)
```

```text
       dia  semana    clientes  lancamento  chamados
2025-01-06       0 1000.000000           0        34
2025-01-07       1 1001.501126           0        23
2025-01-08       2 1003.004505           0        20
média por dia: treino 29.2 | teste 48.5
```

A data de lançamento é decidida pela própria empresa, então é conhecida **antes**. Pode ser pista.

## 2. Os três candidatos

```py chamados.py
from sklearn.compose import make_column_transformer
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import PoissonRegressor, RidgeCV
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import GridSearchCV, TimeSeriesSplit
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import FunctionTransformer, OneHotEncoder, StandardScaler

def preparo():
    log = make_pipeline(
        FunctionTransformer(np.log, feature_names_out="one-to-one"), StandardScaler()
    )
    return make_column_transformer(
        (OneHotEncoder(), ["semana"]), (log, ["clientes"]), ("passthrough", ["lancamento"])
    )

cv = TimeSeriesSplit(5)
modelos = {
    "média histórica": DummyRegressor(),
    "Ridge": make_pipeline(preparo(), RidgeCV(alphas=np.logspace(-3, 3, 13))),
    "Poisson": GridSearchCV(
        make_pipeline(preparo(), PoissonRegressor()),
        {"poissonregressor__alpha": [1e-4, 1e-3, 1e-2, 1e-1, 1]},
        scoring="neg_mean_absolute_error",
        cv=cv,
    ),
}
prev = {}
for nome, m in modelos.items():
    prev[nome] = m.fit(treino, treino["chamados"]).predict(teste)
    print(
        f"{nome:16} erro absoluto médio: {mean_absolute_error(teste['chamados'], prev[nome]):5.2f} | menor previsão: {prev[nome].min():5.1f}"
    )
```

```text
média histórica  erro absoluto médio: 26.99 | menor previsão:  29.2
Ridge            erro absoluto médio:  9.87 | menor previsão:  20.4
Poisson          erro absoluto médio:  5.78 | menor previsão:  13.2
```

## 3. Resíduos por dia da semana

Resíduo é real menos previsto. **Positivo**: chegou mais do que o modelo disse, e faltou gente.

```py chamados.py
nomes = ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"]
r = pd.DataFrame({n: teste["chamados"].to_numpy() - p for n, p in prev.items()})
tab = r.groupby(teste["semana"].to_numpy()).mean().round(1)
tab.index = nomes
print(tab)
```

```text
     média histórica  Ridge  Poisson
seg             49.3   13.1     -5.0
ter             34.0    8.1     -2.2
qua             27.9    5.0     -3.3
qui             28.7    6.7     -0.5
sex             21.8    5.4      1.2
sáb             -9.3   -9.2     -0.1
dom            -17.3  -13.3     -3.6
```

Cada coluna conta uma história:

- **Média histórica:** errou para menos em todos os dias úteis. Ela não sabe que a base **cresceu** nem que segunda é diferente de domingo.
- **Ridge:** aprendeu a semana, mas falta gente na segunda e **sobra** no fim de semana. Ele soma: “domingo é tantos chamados a menos”. Só que a diferença entre segunda e domingo aumenta com a empresa, e o desconto dele é fixo.
- **Poisson:** resíduos pequenos em todos os dias. Ele multiplica: “domingo é um sexto da segunda”, com mil clientes ou com três mil. O que sobra é quase todo negativo, sinal de que ele exagerou um pouco no crescimento.

## 4. O que cada peso diz

No Poisson, cada peso é um **multiplicador**. Dá para conferir com o que pusemos no mundo:

```py chamados.py
p = modelos["Poisson"].best_estimator_
w = pd.Series(np.exp(p[-1].coef_), [c.split("__")[1] for c in p[0].get_feature_names_out()])
print("segunda ÷ domingo:", (w["semana_0"] / w["semana_6"]).round(1), "(no mundo: 6.0)")
print("lançamento multiplica por:", w["lancamento"].round(2), "(no mundo: 1.8)")
```

```text
segunda ÷ domingo: 5.3 (no mundo: 6.0)
lançamento multiplica por: 1.88 (no mundo: 1.8)
```

O modelo quase descobriu os multiplicadores do mundo. Segunda ÷ domingo saiu um pouco menor porque a multa do `alpha` puxa os pesos para o meio.

## O que concluir

- O erro caiu de 27 para 10 com o Ridge e para 6 com o Poisson. Parte desses 6 é inevitável: uma contagem em torno de 48 balança uns 7 para cada lado por puro acaso.
- O erro médio dizia que o Ridge era bom. A tabela por dia mostrou que ele falha **sempre do mesmo jeito**, e erro que se repete dá para consertar.
- A escolha entre somar e multiplicar pesou mais do que qualquer ajuste fino de `alpha`.

## Limitação

O mundo foi construído com efeitos que **multiplicam**, o cenário favorito do Poisson. Em dados reais, compare antes de escolher. Não há feriados, e um feriado numa segunda derrubaria todos os três. E o `clientes` do futuro foi usado como se fosse conhecido: na vida real, seria preciso prevê-lo ou usar o de hoje.

## Vá além

1. Treine o Ridge no **logaritmo** dos chamados, com `TransformedTargetRegressor`. Ele alcança o Poisson? O que fazer com dias de zero chamados?
2. Ponha dez feriados no mundo e veja o que acontece com o erro das segundas.
3. Troque a média histórica por “igual à semana passada”. É uma referência mais dura?

> [!atencao] Escale a equipe pelo percentil
>
> O Poisson dá a **média** esperada. Contratar para a média deixa você na mão em metade dos dias. Para dimensionar plantão, preveja o percentil 80 ou 90, com [regressão quantílica](/conceitos/alem-da-reta) ou com o próprio Poisson.
