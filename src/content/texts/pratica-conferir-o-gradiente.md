> [!definicao]
>
> Nesta prática, você calcula o gradiente do **erro quadrático** de dois jeitos: pela **fórmula** e por **diferenças finitas**. Depois, varia o tamanho do passo e vê a conferência melhorar e, de repente, piorar.

> [!analogia] O nível de bolha do pedreiro
>
> O pedreiro calculou que a prateleira está reta. Antes de furar, põe o **nível de bolha** em cima. O nível é lento para montar uma casa inteira, e ninguém constrói com ele. Serve para **conferir**. E, se a própria mão do pedreiro treme, a bolha treme junto.

```animacao
nivel-de-bolha-ml
```

## O desafio

Compare o gradiente analítico do erro quadrático com diferenças finitas e explique o efeito do tamanho do passo.

## A fórmula, com números pequenos

O modelo é uma reta: ŷ = w × x + b (lê-se “y chapéu”, o palpite). Um único exemplo: x = 2, y = 7, com w = 1 e b = 1.

```text
palpite:      1×2 + 1 = 3
resíduo:      3 − 7 = −4
perda:        (−4)² = 16
mexer em w:   2 × (−4) × 2 = −16      (o x multiplica)
mexer em b:   2 × (−4) × 1 = −8
```

Com n exemplos, tira-se a **média** dessas contas.

## 1. Os dois gradientes

```py gradiente.py
import numpy as np

rng = np.random.default_rng(4)
X = rng.normal(size=(50, 3))
y = X @ [2.0, -1.0, 0.5] + 3 + rng.normal(0, 0.1, 50)
theta = rng.normal(size=4)  # 3 pesos e o b, num vetor só

def perda(t):
    r = X @ t[:3] + t[3] - y
    return (r**2).mean()

def analitico(t):
    r = X @ t[:3] + t[3] - y
    return np.append(2 * X.T @ r / len(y), 2 * r.mean())

def numerico(f, t, h=1e-5):
    g = np.zeros_like(t)
    for i in range(len(t)):  # um parâmetro por vez
        d = np.zeros_like(t)
        d[i] = h
        g[i] = (f(t + d) - f(t - d)) / (2 * h)
    return g

def erro_relativo(a, b):
    return np.linalg.norm(a - b) / (np.linalg.norm(a) + np.linalg.norm(b))

print("fórmula:   ", analitico(theta).round(6))
print("passinhos: ", numerico(perda, theta).round(6))
print(f"erro relativo: {erro_relativo(analitico(theta), numerico(perda, theta)):.0e}")
```

```text
fórmula:    [-5.895492  3.485298  1.969786 -9.430245]
passinhos:  [-5.895492  3.485298  1.969786 -9.430245]
erro relativo: 1e-11
```

## 2. A conferência acusa um erro?

O engano mais comum é esquecer o 2 ou trocar a média pela soma. Vamos errar de propósito:

```py gradiente.py
def com_defeito(t):
    g = analitico(t)
    g[3] /= 2                         # esqueceu o 2 só no b
    return g

print(f"com defeito: {erro_relativo(com_defeito(theta), numerico(perda, theta)):.0e}")
```

```text
com defeito: 2e-01
```

A distância entre os dois casos é enorme. Como referência, com `float64` e passo de 1e-5, um erro relativo de 1e-7 ou menos indica que está certo, e acima de 1e-3 há algo errado.

## 3. O tamanho do passo

O erro quadrático tem uma particularidade: a curva dele é uma parábola perfeita, e nela a diferença central não erra por causa da dobra. Para ver o efeito inteiro, usamos também a perda de um [classificador](/conceitos/regressao-logistica), que é uma curva mais complicada:

```py gradiente.py
z = (y > y.mean()) * 1.0
def perda_log(t):
    m = X @ t[:3] + t[3]
    return (np.logaddexp(0, m) - z * m).mean()

def grad_log(t):
    r = 1 / (1 + np.exp(-(X @ t[:3] + t[3]))) - z
    return np.append(X.T @ r / len(z), r.mean())

print("passo     quadrática  logística")
for h in (1e0, 1e-1, 1e-3, 1e-5, 1e-7, 1e-9, 1e-11, 1e-13):
    e1 = erro_relativo(analitico(theta), numerico(perda, theta, h))
    e2 = erro_relativo(grad_log(theta), numerico(perda_log, theta, h))
    print(f"{h:.0e} {e1:>12.0e} {e2:>10.0e}")
```

```text
passo     quadrática  logística
1e+00        9e-17      1e-02
1e-01        3e-15      1e-04
1e-03        2e-13      1e-08
1e-05        1e-11      1e-11
1e-07        2e-09      1e-09
1e-09        2e-07      1e-07
1e-11        2e-05      2e-05
1e-13        2e-03      2e-03
```

Leia a coluna da logística de cima para baixo. O erro **cai**, chega ao mínimo no meio e **sobe** de novo. São duas forças brigando:

- **Passo grande**: a curva dobra dentro do passo, e a reta entre as pontas não representa a inclinação do meio. Esse erro diminui com h².
- **Passo minúsculo**: `f(x + h)` e `f(x − h)` ficam quase iguais. Ao subtrair, os algarismos iguais se cancelam, e sobra o **arredondamento**. Depois, você divide isso por um número minúsculo e o aumenta.

Na quadrática, só existe a segunda força. Por isso, ali o passo grande não atrapalha.

## O que concluir

- A fórmula está certa: os dois caminhos concordam em muitas casas.
- “Quanto menor o passo, melhor” é falso no computador. Para a diferença central em `float64`, algo perto de 1e-5 costuma ser um bom ponto.
- A conferência acusou o defeito em um único parâmetro entre quatro.

## Limitação

O teste vale **neste ponto** e com **estes dados**. Um erro que só aparece quando um valor é negativo pode escapar: repita em alguns pontos sorteados. Perto do bico de uma ReLU, os dois métodos podem discordar sem que haja defeito. Em `float32`, o melhor passo é maior, e a concordância é bem pior.

## Vá além

1. Repita o passo 3 com a diferença de um lado só. Onde fica o melhor passo agora?
2. Converta tudo para `float32` e refaça a tabela.
3. Confira o mini autodiff do [artigo anterior](/conceitos/autodiferenciacao) com o `numerico`.

> [!atencao] Teste uma vez, desligue depois
>
> Conferir custa duas contas por parâmetro. Faça isso com um modelo pequeno e poucos dados, guarde como teste automático e não deixe ligado no treino de verdade. O PyTorch traz o mesmo teste pronto em `torch.autograd.gradcheck`.
