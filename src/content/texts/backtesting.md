> [!definicao]
>
> **Backtesting** é fingir que hoje é uma data antiga, prever o que vinha depois e conferir com o que **já aconteceu**. Repita com várias datas e você terá uma boa ideia de como o modelo se sai no uso.

> [!analogia] Pausar a novela
>
> Você acha que adivinha novelas? Pegue uma **antiga**, pause no capítulo 40 e escreva o que vem. Dê play e confira. Pause no 50 e repita. Depois de dez pausas, dá para saber se você é bom mesmo ou se acertou uma por sorte. A regra é uma só: **não vale ter lido o resumo**. E adivinhar o próximo capítulo é bem mais fácil que adivinhar o final.

```animacao
pausar-a-novela-ml
```

## Backtesting com origem móvel

Cada pausa é uma **origem**. Em cada uma, o treino é o que está **antes**, e o teste, o que vem logo **depois**. Aí a origem anda e tudo se repete:

```py
import numpy as np, pandas as pd
from sklearn.linear_model import Ridge

rng = np.random.default_rng(34)
n = 700
ar = np.zeros(n)
for i in range(1, n):
    ar[i] = 0.9 * ar[i - 1] + rng.normal(0, 8)  # um humor que dura dias
semana = np.array([10, 15, 12, 8, 0, -20, -25.0])
y = 200 + semana[np.arange(n) % 7] + ar
y[520:560] += 60  # quarenta dias fora do comum
H = 14
origens = range(400, n - H, 14)
copia = lambda o: np.tile(y[o - 7 : o], 2)
media4 = lambda o: np.tile(
    y[o - 28 : o].reshape(4, 7).mean(axis=0), 2
)  # média das quatro últimas semanas

def backtest(f):
    return np.array(
        [np.abs(f(o) - y[o : o + H]) for o in origens]
    )  # linhas: origens; colunas: distância

A, B = backtest(copia), backtest(media4)
print(
    len(origens),
    "origens | copiar a semana:",
    A.mean().round(1),
    "| média de 4 semanas:",
    B.mean().round(1),
)
print("copiar, por origem:", *A.mean(axis=1).round().astype(int))
print(
    "a média de 4 semanas ganha em",
    int((B.mean(axis=1) < A.mean(axis=1)).sum()),
    "das",
    len(origens),
)
```

```text
21 origens | copiar a semana: 18.0 | média de 4 semanas: 22.7
copiar, por origem: 18 12 16 14 19 12 5 20 30 35 23 59 15 12 15 10 16 9 10 18 10
a média de 4 semanas ganha em 12 das 21
```

Veja como o mesmo método erra 5 numa origem e 59 em outra. Quem testasse **uma data só** contaria qualquer história. E há um detalhe: a média de 4 semanas ganha **mais vezes** (12 de 21) e perde **no total**, porque demora a perceber os quarenta dias fora do comum. As duas leituras são verdadeiras. Mostre as duas.

A origem pode andar com treino que **cresce** (usa tudo desde o começo) ou de **tamanho fixo** (só os últimos meses). O fixo esquece o que ficou velho. O que cresce aproveita mais dados. Teste os dois.

## Previsão direta e recursiva

Para prever 14 dias com um modelo que olha ontem, falta o ontem do dia 2. Há dois caminhos:

- **Recursiva**: preveja o dia 1, finja que ele é verdade, use-o para prever o dia 2, e assim por diante. É **um** modelo. Os erros se **acumulam**.
- **Direta**: treine **um modelo por distância**. O do dia 14 aprende a pular 14 dias de uma vez. São mais modelos, cada um com o seu erro.

```py
def pistas(v, i):
    return np.r_[v[i - 7 : i], np.eye(7)[i % 7]]  # últimos 7 valores e o dia da semana

def recursiva(o):
    m = Ridge(1.0).fit([pistas(y, i) for i in range(7, o)], y[7:o])
    v = list(y[:o])
    for i in range(o, o + H):
        v.append(m.predict([pistas(np.array(v), i)])[0])
    return np.array(v[o:])

def direta(o):
    X0 = np.array([y[i - 7 : i] for i in range(7, o + 1)])
    saida = []  # o que se sabia no fim de cada dia
    for h in range(H):
        dia = np.eye(7)[(np.arange(7, o + 1) + h) % 7]
        Z = np.c_[X0, dia]
        k = o - 7 - h  # só alvos anteriores à origem
        saida.append(Ridge(1.0).fit(Z[:k], y[7 + h : 7 + h + k]).predict(Z[-1:])[0])
    return np.array(saida)

C, D = backtest(recursiva), backtest(direta)
print(
    "recursiva:",
    C.mean().round(1),
    "| direta:",
    D.mean().round(1),
    "| copiar:",
    A.mean().round(1),
)
```

```text
recursiva: 14.8 | direta: 15.2 | copiar: 18.0
```

As duas ganham da cópia e quase empatam. Aqui a recursiva levou por pouco, porque a série foi fabricada com uma regra de um dia para o outro, do jeito que ela gosta. Quando o modelo de um passo é ruim, os erros em cadeia pesam, e a direta costuma se sair melhor. Teste as duas.

## Intervalos e erro por horizonte

O “erro médio de 14 dias” mistura amanhã, que é fácil, com daqui a duas semanas, que é difícil. Separe por **distância**:

```py
print("distância       ", *(f"{h:5d}" for h in (1, 2, 3, 7, 14)))
for nome, E in (("copiar", A), ("recursiva", C)):
    print(f"{nome:16}", *(f"{E.mean(axis=0)[h - 1]:5.1f}" for h in (1, 2, 3, 7, 14)))
q = np.quantile(C[:-5], 0.9, axis=0)
dentro = (C[-5:] <= q).mean()
print(
    "margem de 90%: dia 1 ±",
    round(q[0]),
    "| dia 7 ±",
    round(q[6]),
    "| dia 14 ±",
    round(q[13]),
    "| cobriu depois:",
    f"{dentro:.0%}",
)
```

```text
distância            1     2     3     7    14
copiar            19.6  15.4  13.6  16.0  24.8
recursiva          5.6   9.7  12.0  17.2  21.6
margem de 90%: dia 1 ± 14 | dia 7 ± 35 | dia 14 ± 46 | cobriu depois: 99%
```

Para amanhã, o modelo erra 5,6, e a cópia, 19,6. Para daqui a uma semana, a cópia **empata ou ganha**: o que o modelo sabia sobre ontem já não ajuda. Uma saída honesta é usar cada um na distância em que é melhor.

A margem também cresce: ±14 amanhã, ±46 em duas semanas. Ela cobriu 99% das últimas origens, mais que os 90% pedidos, porque foi medida num período que incluía os quarenta dias ruins. Ficou larga demais, e isso também se anota.

É a mesma ideia do [intervalo conformal](/conceitos/pratica-intervalo-conformal): em vez de confiar numa fórmula, use os erros que você **viu**.

> [!sim] Copie a rotina de verdade
>
> Se os dados de ontem só chegam às 10h e a previsão sai às 6h, o backtest também não pode ver ontem. Se o modelo só é refeito uma vez por mês, ensaie assim.

> [!nao] Embaralhar os dias na validação cruzada
>
> O `KFold(shuffle=True)` treina com sexta para prever quinta. O erro fica lindo e é mentira. Use `TimeSeriesSplit` ou o laço deste artigo.

> [!atencao] Guarde cada previsão com a data em que foi feita
>
> Uma linha com “feita em”, “para o dia” e “valor”. Com isso, o backtest continua de graça na produção, e ninguém discute de memória se o modelo acertava.
