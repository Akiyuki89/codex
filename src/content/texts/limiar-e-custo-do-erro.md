> [!definicao]
>
> O **limiar** (*threshold*) é a nota a partir da qual você **age**. O modelo entrega 0,37. Ligar para o cliente ou não? O corte certo depende de **quanto custa** cada tipo de erro.

> [!analogia] A peneira do pedreiro
>
> Malha **fina** segura toda pedrinha e também muita areia boa: trabalho dobrado. Malha **grossa** é rápida e deixa passar pedra que risca a parede. Para o **contrapiso**, a grossa serve. Para o **reboco** da sala, a fina. A areia é a mesma. O que muda é **quanto custa** uma pedra em cada lugar.

```animacao
peneira-do-pedreiro-ml
```

## Custo de falso positivo e falso negativo

Uma ligação à toa custa **R$ 10** (falso positivo). Um cliente perdido sem ninguém ligar custa **R$ 90** (falso negativo). Um cliente com 20% de risco:

```text
ligar:      80% de chance de ser à toa × R$ 10 = R$ 8 de custo esperado
não ligar:  20% de chance de perder   × R$ 90 = R$ 18 de custo esperado
```

Ligue! Mesmo com 80% de chance de ser à toa. O ponto de equilíbrio, onde tanto faz, tem fórmula:

```text
corte = custo do falso positivo ÷ (custo do falso positivo + custo do falso negativo)
      = 10 ÷ (10 + 90) = 0,10
```

Quanto mais caro for **perder** um caso, mais baixo o corte. O 0,5 só é o ideal quando os dois erros custam **igual**.

(Supusemos que acertar não custa nada. Se a ligação certa também custa R$ 10 e salva só metade dos clientes, refaça as duas linhas com esses números antes de comparar.)

## Limiar escolhido na validação

A fórmula supõe que a [probabilidade é honesta](/conceitos/calibracao-de-probabilidades). O caminho que sempre funciona é **testar os cortes** na validação e somar o custo:

```py
import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

rng = np.random.default_rng(25)
n = 12000
X = rng.normal(size=(n, 4))
nota = -2.6 + X @ [1.2, 0.8, -0.6, 0.0]
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)
Xa, X_, ya, y_ = train_test_split(X, y, train_size=4000, random_state=0)
Xv, Xt, yv, yt = train_test_split(X_, y_, train_size=4000, random_state=0)
m = LogisticRegression().fit(Xa, ya)
pv, pt = m.predict_proba(Xv)[:, 1], m.predict_proba(Xt)[:, 1]

FP, FN = 10, 90
custo = lambda y, p, c: (
    FP * ((p >= c) & (y == 0)).sum() + FN * ((p < c) & (y == 1)).sum()
) / len(y)
cortes = np.arange(0.02, 0.9, 0.01)
melhor = cortes[np.argmin([custo(yv, pv, c) for c in cortes])]
print(f"melhor corte na validação: {melhor:.2f} (a fórmula dizia 0.10)")
for nome, c in (("0,50", 0.5), ("escolhido", melhor), ("fórmula", 0.10)):
    print(
        f"corte {nome:9} custo por cliente no teste: R$ {custo(yt, pt, c):.2f} | liga para {(pt >= c).mean():.0%}"
    )
print(
    f"não ligar para ninguém: R$ {custo(yt, pt, 2):.2f} | ligar para todos: R$ {custo(yt, pt, 0):.2f}"
)
```

```text
melhor corte na validação: 0.09 (a fórmula dizia 0.10)
corte 0,50      custo por cliente no teste: R$ 9.93 | liga para 4%
corte escolhido custo por cliente no teste: R$ 5.22 | liga para 42%
corte fórmula   custo por cliente no teste: R$ 5.19 | liga para 39%
não ligar para ninguém: R$ 11.88 | ligar para todos: R$ 8.68
```

A busca e a fórmula chegaram quase ao mesmo lugar, e o custo caiu para perto da **metade** do que o 0,50 dava. O preço foi ligar para dez vezes mais gente. Se a equipe não aguenta, o problema é de capacidade, e não de corte.

O scikit-learn faz essa busca sozinho, por validação cruzada, com o `TunedThresholdClassifierCV`. Dê a ele o seu custo em reais, e não o F1:

```py
from sklearn.metrics import make_scorer
from sklearn.model_selection import TunedThresholdClassifierCV

ganho = make_scorer(
    lambda y, d: -(FP * ((d == 1) & (y == 0)).sum() + FN * ((d == 0) & (y == 1)).sum()) / len(y)
)
t = TunedThresholdClassifierCV(LogisticRegression(), scoring=ganho, thresholds=cortes).fit(
    Xa, ya
)
print("corte achado só com o treino:", round(t.best_threshold_, 2))
```

```text
corte achado só com o treino: 0.14
```

## Capacidade diária e opção de abstenção

**Capacidade.** Se a equipe faz 100 ligações por dia, o corte não manda: manda o **tamanho da equipe**. Ordene e pegue os 100 primeiros. O custo serve para decidir se vale **aumentar** a equipe.

**Abstenção.** Às vezes, a melhor resposta é “**não sei**, passe para uma pessoa”. Crie duas linhas, com uma zona de dúvida no meio:

```py
baixo, alto = 0.05, 0.40
decide = (pt < baixo) | (pt >= alto)
certo = (pt >= 0.5) == yt
print(
    f"decide sozinho em {decide.mean():.0%} dos casos, com acerto de {certo[decide].mean():.1%}"
)
print(
    f"passa {(~decide).mean():.0%} para uma pessoa; ali, o acerto dele seria {certo[~decide].mean():.1%}"
)
```

```text
decide sozinho em 48% dos casos, com acerto de 92.0%
passa 52% para uma pessoa; ali, o acerto dele seria 83.7%
```

Os casos que ele passa são mesmo os mais **difíceis**. A abstenção tem um custo próprio, o tempo da pessoa, e ele entra na conta.

> [!sim] Peça os custos a quem paga
>
> Nem precisa ser exato. “Perder um cliente dói umas dez vezes mais que ligar à toa” já dá um corte: 1 ÷ 11, perto de 0,09.

> [!nao] Escolher o corte no teste
>
> O corte é uma decisão, como qualquer hiperparâmetro. Escolhido no teste, o custo informado sai bonito demais.

> [!atencao] O corte envelhece
>
> Mudou o preço da ligação, o valor do cliente ou a [proporção de casos](/conceitos/mudanca-de-prevalencia), mudou o corte ideal, com o **mesmo** modelo. Guarde o corte numa configuração, com a data e a conta que o gerou, e não perdido no meio do código.
