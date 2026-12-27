> [!definicao]
>
> Nesta prática, você compara duas previsões **igualmente corretas** na classificação e diferentes na **confiança**. Depois, calcula quanto custa um erro muito confiante.

> [!analogia] A aposta entre amigos
>
> Dois amigos palpitam dez jogos e **erram o mesmo**. Um apostou um pouco em cada. O outro apostou **a casa** em todos. Nos nove acertos, ele ganhou mais. No único erro, perdeu a casa. Contar acertos diz que eles empataram.

```animacao
aposta-entre-amigos-ml
```

## O desafio

Compare duas previsões igualmente corretas na classificação, mas com confiança diferente. Calcule o custo de um erro muito confiante.

## 1. Dois modelos, os mesmos acertos

Dez chamados. O número é a chance de ser urgente. Acima de 0,5, o palpite é “urgente”.

```py confianca.py
import numpy as np

real = np.array([1, 1, 1, 1, 1, 0, 0, 0, 0, 0])
cauteloso = np.array([0.80, 0.75, 0.70, 0.80, 0.30, 0.20, 0.25, 0.30, 0.20, 0.25])
ousado = np.array([0.99, 0.98, 0.97, 0.99, 0.001, 0.01, 0.02, 0.03, 0.01, 0.02])

def acuracia(y, p):
    return ((p > 0.5) == y).mean()

def perda_por_caso(y, p):
    return -np.log(np.where(y == 1, p, 1 - p))  # chance dada ao que aconteceu

for nome, p in (("cauteloso", cauteloso), ("ousado", ousado)):
    print(
        f"{nome:<10} acurácia {acuracia(real, p):.0%} | log loss {perda_por_caso(real, p).mean():.3f}"
    )
```

```text
cauteloso  acurácia 90% | log loss 0.367
ousado     acurácia 90% | log loss 0.707
```

Os dois erram o **mesmo** chamado, o quinto. A acurácia é igual, e a perda do ousado é maior.

## 2. Para onde foi a conta

```py confianca.py
for nome, p in (("cauteloso", cauteloso), ("ousado", ousado)):
    c = perda_por_caso(real, p)
    print(f"{nome:<10} 9 acertos somam {np.delete(c, 4).sum():.2f} | o erro custa {c[4]:.2f}")
```

```text
cauteloso  9 acertos somam 2.47 | o erro custa 1.20
ousado     9 acertos somam 0.16 | o erro custa 6.91
```

Nos acertos, o ousado é bem melhor. O único erro devolve tudo com juros.

## 3. O preço cresce sem teto

```py confianca.py
print("certeza no erro   log loss   brier")
for certeza in (0.6, 0.9, 0.99, 0.999, 0.999999):
    print(f"{certeza:>15}{-np.log(1 - certeza):>11.2f}{certeza ** 2:>8.2f}")
```

```text
certeza no erro   log loss   brier
            0.6       0.92    0.36
            0.9       2.30    0.81
           0.99       4.61    0.98
          0.999       6.91    1.00
       0.999999      13.82    1.00
```

O **Brier** é outra perda para probabilidades: a diferença ao quadrado entre a chance dita e o que aconteceu. Ele para em 1. A log loss vai ao infinito. Quem diz “100%” e erra tem perda infinita, e um caso só estraga a média do ano.

## 4. Vale a pena mentir a confiança?

Um chamado tem 70% de chance real de ser urgente. Que número dizer para pagar menos, em média?

```py confianca.py
dito = np.linspace(0.01, 0.99, 99)
esperada = -(0.7 * np.log(dito) + 0.3 * np.log(1 - dito))
print("melhor número a dizer:", dito[esperada.argmin()].round(2))
for d in (0.5, 0.7, 0.99):
    print(f"dizer {d}: custo médio {-(0.7 * np.log(d) + 0.3 * np.log(1 - d)):.2f}")
```

```text
melhor número a dizer: 0.7
dizer 0.5: custo médio 0.69
dizer 0.7: custo médio 0.61
dizer 0.99: custo médio 1.39
```

O melhor é dizer a **verdade**. Uma perda com essa propriedade se chama *regra de pontuação própria*. Log loss e Brier são assim. A acurácia não é: para ela, 0,51 e 0,99 dão no mesmo.

## 5. Amansar o ousado

Dá para puxar as probabilidades para o meio sem treinar de novo. Transforma-se a chance em nota (o *logit*), divide-se por uma **temperatura** e volta-se:

```py confianca.py
def amansar(p, temperatura):
    logit = np.log(p / (1 - p))
    return 1 / (1 + np.exp(-logit / temperatura))

for t in (1, 2, 3, 5):
    p = amansar(ousado, t)
    print(
        f"temperatura {t}: acurácia {acuracia(real, p):.0%} | log loss {perda_por_caso(real, p).mean():.3f}"
    )
```

```text
temperatura 1: acurácia 90% | log loss 0.707
temperatura 2: acurácia 90% | log loss 0.459
temperatura 3: acurácia 90% | log loss 0.445
temperatura 5: acurácia 90% | log loss 0.489
```

## O que concluir

- Mesma acurácia, perdas diferentes. A diferença inteira veio de **um** caso.
- Dizer a chance honesta é a estratégia mais barata. Exagerar a certeza rende pouco nos acertos e custa muito nos erros.
- A temperatura mudou a perda sem mudar nenhum palpite de lado. O ousado sabia **ordenar** os casos. Ele errava o **volume**.

## Limitação

Dez casos inventados não provam que cautela é sempre melhor. Se o ousado acertasse os dez, a log loss dele seria muito menor. A temperatura foi escolhida olhando os mesmos dez casos. De verdade, ela se ajusta em dados separados, como mostra a [calibração](/conceitos/calibracao-de-probabilidades). E o custo em log loss não é o custo em reais: esse depende da ação tomada.

## Vá além

1. Troque o 0,001 do quinto caso por 0,2. Quem ganha agora?
2. Dê ao ousado 100 casos, com 90 acertos a 0,97 e 10 erros a 0,97. Compare com alguém que diz 0,90 em todos.
3. Escreva uma função que corta as chances em 0,01 e 0,99 e veja o efeito na perda.

> [!atencao] Procure o caso, não a média
>
> Quando a log loss piora de repente, ordene os exemplos pela perda e leia os cinco piores. Costuma haver um **rótulo errado** entre eles. O modelo estava certo com 99,9% de certeza, e quem errou foi a anotação.
