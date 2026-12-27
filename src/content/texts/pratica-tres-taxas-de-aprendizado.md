> [!definicao]
>
> Nesta prática, você treina a **mesma reta**, com os mesmos dados e o mesmo começo, usando **três taxas de aprendizado**. Depois, calcula a **fronteira** entre aprender e explodir.

> [!analogia] Estacionar o carro
>
> Um motorista avança **um palmo** por vez: entra na vaga, amanhã. Outro passa do ponto, dá ré, passa menos, dá ré, e acaba entrando. O terceiro pisa tão fundo que cada correção o joga **mais longe** que a anterior. Os três sabem para que lado fica a vaga.

```animacao
estacionar-o-carro-ml
```

## O desafio

Treine a mesma reta com três taxas de aprendizado. Mostre em quais condições a perda diminui, oscila ou diverge.

## 1. Dados e treino

```py taxas.py
import numpy as np

rng = np.random.default_rng(5)
x = rng.uniform(0, 4, 200)
y = 1.5 * x + 4 + rng.normal(0, 0.3, 200)
X = np.column_stack([x, np.ones(200)])          # a coluna de 1 é o b

def treinar(X, taxa, passos):
    t = np.zeros(2)
    perdas = []
    for _ in range(passos):
        r = X @ t - y
        perdas.append((r ** 2).mean())
        t = t - taxa * 2 * X.T @ r / len(y)
    return t, np.array(perdas)

for taxa in (0.005, 0.14, 0.19):
    t, perdas = treinar(X, taxa, 60)
    print(f"taxa {taxa}:", *[f"{p:.3g}" for p in perdas[[0, 1, 2, 3, 10, 59]]])
```

```text
taxa 0.005: 51.3 45.6 40.6 36.1 16.5 1.83
taxa 0.14: 51.3 24.3 12 6.22 0.734 0.0853
taxa 0.19: 51.3 81.3 130 210 6.1e+03 1.12e+14
```

Cada linha mostra a perda nos passos 0, 1, 2, 3, 10 e 59. O `e+14` da última quer dizer “com 14 zeros”: explodiu. São três comportamentos com o mesmo código. Falta provar que o do meio **oscila**, porque a perda sozinha não mostra isso.

## 2. Oscilar é trocar de lado

Acompanhe o peso w. O valor certo é perto de 1,5:

```py taxas.py
def caminho(X, taxa, passos):
    t, visto = np.zeros(2), []
    for _ in range(passos):
        t = t - taxa * 2 * X.T @ (X @ t - y) / len(y)
        visto.append(t[0])
    return np.array(visto)

for taxa in (0.005, 0.14, 0.19):
    print(f"taxa {taxa}: w = {caminho(X, taxa, 6).round(2)}")
```

```text
taxa 0.005: w = [0.16 0.3  0.44 0.57 0.69 0.81]
taxa 0.14: w = [4.39 1.31 3.28 1.85 2.72 2.04]
taxa 0.19: w = [ 5.95 -1.84  7.88 -4.66 11.14 -9.12]
```

Com 0,005, o w sobe devagar. Com 0,14, ele pula para cima e para baixo do valor final, com saltos **cada vez menores**. Com 0,19, os saltos **crescem**.

## 3. Onde fica a fronteira?

A curvatura do relevo diz o maior passo seguro. Para o erro quadrático, ela sai da matriz `2 × Xᵀ × X ÷ n`, e o que importa é o maior [autovalor](/conceitos/svd-e-minimos-quadrados) dela:

```text
converge se:   taxa < 2 ÷ maior curvatura
oscila se:     taxa > 1 ÷ maior curvatura
```

De onde vem? Numa tigela de curvatura c, a distância até o fundo é multiplicada por (1 − taxa × c) a cada passo. Entre 0 e 1, encolhe do mesmo lado. Entre −1 e 0, encolhe **trocando de lado**. Abaixo de −1, cresce.

```py taxas.py
curvaturas = np.linalg.eigvalsh(2 * X.T @ X / len(y))
limite = 2 / curvaturas.max()
print("curvaturas:", curvaturas.round(2))
print(f"oscila acima de {limite / 2:.3f}, diverge acima de {limite:.3f}")

for fator in (0.99, 1.01):
    _, perdas = treinar(X, limite * fator, 2000)
    print(f"{fator:.0%} do limite: perda final {perdas[-1]:.3g}")
```

```text
curvaturas: [ 0.43 11.96]
oscila acima de 0.084, diverge acima de 0.167
99% do limite: perda final 0.0839
101% do limite: perda final 1.19e+36
```

Um pouco abaixo da fronteira, funciona. Um pouco acima, não.

## 4. Mudar o terreno

```py taxas.py
z = (x - x.mean()) / x.std()
Z = np.column_stack([z, np.ones(200)])
c = np.linalg.eigvalsh(2 * Z.T @ Z / len(y))
print("curvaturas com x padronizado:", c.round(2), "| limite:", round(2 / c.max(), 2))

def passos_ate(X, taxa, alvo):
    _, p = treinar(X, taxa, 20_000)
    return int(np.argmax(p <= alvo)) if (p <= alvo).any() else None

melhor = ((X @ np.linalg.lstsq(X, y)[0] - y) ** 2).mean()
print("original,    taxa 0,14:", passos_ate(X, 0.14, melhor * 1.01), "passos")
print("padronizado, taxa 0,4: ", passos_ate(Z, 0.4, melhor * 1.01), "passos")
```

```text
curvaturas com x padronizado: [2. 2.] | limite: 1.0
original,    taxa 0,14: 63 passos
padronizado, taxa 0,4:  4 passos
```

## O que concluir

- **Diminui** sem trocar de lado: taxa abaixo de 1 ÷ curvatura.
- **Oscila e ainda chega**: entre 1 e 2 ÷ curvatura.
- **Diverge**: acima de 2 ÷ curvatura.
- Padronizar deixou as duas curvaturas **iguais**. O relevo virou uma tigela redonda, e o número de passos despencou.

## Limitação

A fronteira exata vale para o **erro quadrático**, em que a curvatura é a mesma em todo lugar. Numa rede neural, ela muda a cada passo, e ninguém a calcula inteira: ali se testam algumas taxas. Usamos também todos os dados por passo. Com minibatches, há tremor mesmo com a taxa certa.

## Vá além

1. Refaça com lotes de 10 exemplos. A taxa de 0,14 ainda chega ao fundo?
2. Desenhe as três curvas de perda com o eixo vertical em escala logarítmica.
3. Reduza a taxa pela metade a cada 20 passos, começando em 0,14.

> [!atencao] Diverge depressa, e isso é bom
>
> Uma taxa alta demais se denuncia em poucos passos. A traiçoeira é a **baixa** demais: a perda desce, tudo parece saudável, e você descobre no dia seguinte que o modelo ainda estava longe. Na dúvida, teste primeiro uma taxa mais alta.
