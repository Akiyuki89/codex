> [!definicao]
>
> Nesta prática, você cria um mundo de mentira em que o **efeito verdadeiro** de um atendimento é conhecido. O atendimento vai para os usuários **mais ativos**. Você compara a diferença **observada** com o efeito real, **antes e depois** de ajustar o confundidor.

> [!analogia] O personal da academia
>
> A academia oferece um personal grátis a quem **já treina todo dia**. Seis meses depois, o folheto diz: “quem teve personal está muito mais forte!”. Claro que está: essas pessoas já estavam. Para saber quanto veio do personal, compare gente que treinava **o mesmo tanto**, com e sem ele.

```animacao
personal-da-academia-ml
```

## O desafio

Simule um atendimento oferecido aos usuários mais ativos. Compare diferença observada e efeito conhecido antes e depois de ajustar o confundidor.

## 1. O mundo de mentira

Cada usuário tem um número de dias ativos no mês. Quanto mais ativo, maior a chance de receber o atendimento **e** maior o uso no mês seguinte. O atendimento soma **2 dias** de uso. Esse é o gabarito.

```py mundo.py
import numpy as np, pandas as pd

EFEITO = 2.0

def mundo(semente, n=6_000):
    rng = np.random.default_rng(semente)
    ativos = rng.binomial(30, rng.beta(2, 3, n))  # dias ativos no mês, 0 a 30
    chance = 1 / (1 + np.exp(-(ativos - 14) / 4))  # mais ativo, mais atendido
    atendido = (rng.random(n) < chance).astype(int)
    depois = 1 + 0.8 * ativos + EFEITO * atendido + rng.normal(0, 3, n)
    return pd.DataFrame({"ativos": ativos, "atendido": atendido, "depois": depois})

d = mundo(73)
print(
    d.groupby("atendido")
    .agg(
        pessoas=("ativos", "size"),
        ativos_antes=("ativos", "mean"),
        uso_depois=("depois", "mean"),
    )
    .round(2)
)
```

```text
          pessoas  ativos_antes  uso_depois
atendido                                   
0            3531          8.84        8.03
1            2469         16.52       16.20
```

## 2. A diferença que o folheto mostraria

```py ingenuo.py
def simples(d):
    m = d.groupby("atendido")["depois"].mean()
    return m[1] - m[0]

print(f"diferença observada: {simples(d):.2f} dias | efeito verdadeiro: {EFEITO:.2f}")
```

```text
diferença observada: 8.17 dias | efeito verdadeiro: 2.00
```

Os atendidos **já usavam** bem mais antes de qualquer atendimento. A maior parte da diferença é essa vantagem de largada.

## 3. Três ajustes

- **Faixas** (*estratificação*): compare só dentro da mesma faixa de atividade e tire a média das faixas.
- **Regressão**: uma reta com `ativos` e `atendido`. O peso de `atendido` é o efeito.
- **Pesos pela propensão**: quem é raro no seu grupo conta mais, como em [métodos causais](/conceitos/metodos-causais).

```py ajustes.py
from sklearn.linear_model import LinearRegression, LogisticRegression

def faixas(d, coluna="ativos", largura=3):
    g = (
        d.assign(f=d[coluna] // largura)
        .groupby(["f", "atendido"])["depois"]
        .agg(["mean", "size"])
        .unstack()
    )
    g = g[(g["size"].fillna(0) >= 5).all(axis=1)]  # só faixas com gente dos dois lados
    return np.average(g["mean"][1] - g["mean"][0], weights=g["size"].sum(axis=1))

def reta(d, coluna="ativos"):
    return LinearRegression().fit(d[[coluna, "atendido"]], d["depois"]).coef_[1]

def pesos(d, coluna="ativos"):
    e = LogisticRegression().fit(d[[coluna]], d["atendido"]).predict_proba(d[[coluna]])[:, 1]
    t = d["atendido"].to_numpy() == 1
    y = d["depois"].to_numpy()
    return np.average(y[t], weights=1 / e[t]) - np.average(y[~t], weights=1 / (1 - e[~t]))

contas = {"sem ajuste": simples, "faixas": faixas, "regressão": reta, "pesos": pesos}
for nome, f in contas.items():
    print(f"{nome:<11}{f(d):>6.2f}")
```

```text
sem ajuste   8.17
faixas       2.14
regressão    2.11
pesos        2.10
```

## 4. Foi sorte?

Uma simulação só pode enganar. Vamos repetir em 200 mundos e ver a média e o vaivém:

```py repetir.py
r = pd.DataFrame(
    [{nome: f(m) for nome, f in contas.items()} for m in (mundo(s) for s in range(200))]
)
print(r.agg(["mean", "std"]).T.rename(columns={"mean": "média", "std": "vaivém"}).round(2))
```

```text
            média  vaivém
sem ajuste   8.11    0.14
faixas       2.13    0.12
regressão    2.00    0.10
pesos        1.98    0.20
```

As faixas ficam um pouco acima de 2, porque dentro de uma faixa de três dias ainda há gente mais e menos ativa. Faixas mais finas reduzem isso. Os pesos balançam mais: poucas pessoas raras pesam muito.

## 5. E se o confundidor estiver escondido?

Na vida real, você talvez não tenha os dias ativos, e sim uma **medida borrada** deles, como a resposta a um questionário:

```py escondido.py
rng = np.random.default_rng(1)
b = d.assign(questionario=(d["ativos"] + rng.normal(0, 6, len(d))).round())
for nome, f in list(contas.items())[1:]:
    print(f"{nome:<11}{f(b, 'questionario'):>6.2f}   (verdade: {EFEITO:.2f})")
```

```text
faixas       5.21   (verdade: 2.00)
regressão    5.39   (verdade: 2.00)
pesos        4.89   (verdade: 2.00)
```

## O que concluir

- A diferença simples estava **errada por muito**, e com 6.000 pessoas. Mais dados deixariam o número errado mais preciso.
- Com o confundidor na tabela, três contas diferentes chegam perto do gabarito.
- Com o confundidor borrado, as três **erram juntas, para o mesmo lado**. Métodos com resultados parecidos não provam nada se partem da mesma lacuna.

## Limitação

Aqui, **sabemos** que só a atividade influencia a escolha, porque fomos nós que escrevemos o mundo. Com dados reais, essa certeza não existe, e nenhuma linha de código avisa que falta uma coluna. O efeito também foi igual para todos, o que é raro. Quando o resultado importar de verdade, faça o [sorteio](/conceitos/experimentos-ab).

## Vá além

1. Troque a chance por um sorteio de 50%. A diferença simples passa a acertar?
2. Faça o efeito ser 4 para quem usa pouco e 0 para quem usa muito. O que cada ajuste devolve?
3. Só atenda quem tem mais de 14 dias, sem exceção. Quais contas param de funcionar, e por quê?

> [!atencao] Guarde a regra da escolha
>
> Se a empresa oferece o atendimento por uma regra escrita (“acima de 14 dias ativos”), anote a regra e a data em que ela mudou. Quem está logo acima e logo abaixo do corte é quase igual, e comparar esses dois lados é um método à parte, a **regressão descontínua**.
