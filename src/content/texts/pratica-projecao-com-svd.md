> [!definicao]
>
> Nesta prática, você pega pontos de **três** dimensões, guarda cada um com **dois** números e depois tenta **reconstruir** o original. A diferença é o **erro de reconstrução**.

> [!analogia] O melhor ângulo da foto da turma
>
> A turma está no pátio, e a foto é plana. De frente, dá para ver todo mundo. De lado, uns escondem os outros. O fotógrafo procura o ângulo em que a turma aparece **mais espalhada**. A SVD é esse fotógrafo.

```animacao
foto-da-turma-ml
```

## O desafio

Projete pontos de três dimensões em duas com SVD e meça o erro de reconstrução.

## 1. Pontos quase planos

Os pontos ficam perto de um plano inclinado, com um pouco de barulho para fora dele:

```py projecao.py
import numpy as np

rng = np.random.default_rng(8)
n = 300
a, b = rng.normal(0, 3, n), rng.normal(0, 1, n)       # duas causas escondidas
P = np.column_stack([a + b, a - b, 0.5 * a]) + rng.normal(0, 0.2, (n, 3))
P += [10, 20, 30]                                      # longe do zero
print(P[:3].round(2))
print("shape:", P.shape)
```

```text
[[ 3.98 15.46 27.28]
 [ 6.82 14.77 27.94]
 [ 3.89 17.88 28.19]]
shape: (300, 3)
```

São três medidas por ponto, mas só **duas** causas. Há esperança de guardar menos.

## 2. Centralizar e decompor

```py projecao.py
media = P.mean(axis=0)
C = P - media
U, s, Vt = np.linalg.svd(C, full_matrices=False)
print("forças:", s.round(2))
print("fatia de cada uma:", (s**2 / (s**2).sum()).round(4))
```

```text
forças: [81.27 24.24  3.55]
fatia de cada uma: [0.9167 0.0815 0.0018]
```

A terceira força é pequena perto das outras. As duas primeiras guardam quase toda a variação.

## 3. Projetar e reconstruir

```py projecao.py
direcoes = Vt[:2]                 # as duas mais fortes, shape (2, 3)
Z = C @ direcoes.T                # projeção: (300, 3) vira (300, 2)
volta = Z @ direcoes + media      # reconstrução: de novo (300, 3)

print("ponto original:   ", P[0].round(2))
print("guardado:         ", Z[0].round(2))
print("ponto reconstruído:", volta[0].round(2))

def erro(original, refeito):      # distância média ao quadrado
    return ((original - refeito) ** 2).sum(axis=1).mean()

print("erro médio:           ", round(erro(P, volta), 4))
print("força jogada fora ÷ n:", round(s[2] ** 2 / n, 4))
```

```text
ponto original:    [ 3.98 15.46 27.28]
guardado:          [-7.91 -1.17]
ponto reconstruído: [ 3.97 15.45 27.31]
erro médio:            0.0421
força jogada fora ÷ n: 0.0421
```

Os dois últimos números são **iguais**. O erro não é um mistério: ele é a camada que você descartou.

## 4. Comparar com outros planos

A SVD promete o melhor plano. Vamos conferir com três rivais: jogar fora a terceira coluna, mil planos sorteados e a SVD sem centralizar.

```py projecao.py
sem_coluna = np.column_stack([P[:, :2], np.full(n, media[2])])
print("tirar a 3ª coluna:       ", round(erro(P, sem_coluna), 3))

sorteados = []
for _ in range(1000):
    Q, _ = np.linalg.qr(rng.normal(size=(3, 2)))       # um plano ao acaso
    sorteados.append(erro(C, C @ Q @ Q.T))
print("melhor de 1000 sorteados:", round(min(sorteados), 3))
print("sorteado típico:         ", round(np.median(sorteados), 3))

_, _, V2 = np.linalg.svd(P, full_matrices=False)       # esqueceu a média
print("SVD sem centralizar:     ", round(erro(P, P @ V2[:2].T @ V2[:2]), 3))
print("SVD centralizada:        ", round(erro(P, volta), 3))
```

```text
tirar a 3ª coluna:        2.502
melhor de 1000 sorteados: 0.057
sorteado típico:          6.171
SVD sem centralizar:      1.759
SVD centralizada:         0.042
```

## O que concluir

- Com um terço a menos de números, o erro ficou perto do tamanho do barulho que nós mesmos colocamos (0,2² = 0,04).
- Nenhum dos mil planos sorteados ganhou da SVD, embora o melhor deles tenha chegado perto.
- Esquecer de centralizar gastou uma das duas direções apontando para o meio da nuvem, e o erro subiu muito.

## Limitação

O resultado foi bom porque os pontos **nasceram** quase planos. Se a nuvem fosse uma casca de laranja, nenhum plano serviria. E o erro foi medido nos mesmos pontos usados para achar as direções. Em dados novos, espere um pouco mais. Por fim, preservar a variação não garante preservar o que importa: a direção pequena, jogada fora, pode ser justamente a que separa duas classes.

## Vá além

1. Aumente o barulho de 0,2 para 2. O que acontece com as três forças?
2. Ache as direções com 200 pontos e meça o erro nos outros 100.
3. Compare as suas direções com as do `PCA` do scikit-learn. Se um sinal vier trocado, não é erro.

> [!atencao] Escala antes de tudo
>
> Se uma coluna estiver em gramas e outra em toneladas, a SVD achará que a coluna de números maiores é a mais importante. Ela enxerga tamanho, e não significado. Com unidades diferentes, padronize as colunas antes.
