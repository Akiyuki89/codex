> [!definicao]
>
> A **similaridade de cosseno** mede o quanto dois vetores apontam para a **mesma direção**: 1 é a mesma, 0 é sem relação, -1 é a oposta. É a conta por trás da busca por significado. Nesta prática, você a faz para **muitos** vetores de uma vez.

> [!analogia] Os ponteiros de duas bússolas
>
> Uma bússola de bolso e outra enorme, de navio. Os ponteiros têm tamanhos bem diferentes. O que interessa é se **apontam para o mesmo lado**. E se uma delas estiver sem ponteiro? Não dá para responder “aponta para lá”. Você precisa combinar o que dizer nesse caso.

```animacao
duas-bussolas-ml
```

## O desafio

Implemente a similaridade de cosseno em lote, trate o vetor nulo e compare com um laço usando os **mesmos dados**.

## A conta, com números pequenos

Dois clientes, e quantas vezes cada um usou “relatório” e “busca”: a = (3, 4) e b = (6, 8).

```text
produto:   3×6 + 4×8 = 50
tamanhos:  √(3² + 4²) = 5     √(6² + 8²) = 10
cosseno:   50 ÷ (5 × 10) = 1
```

O segundo usa tudo em dobro, na **mesma proporção**. Direção igual, cosseno 1. Em palavras: multiplique posição por posição, some e divida pelos dois tamanhos.

## 1. O gabarito, com laço

```py cosseno.py
import numpy as np

def cosseno_laco(A, B):
    """Um par por vez. Lento e fácil de conferir."""
    saida = np.zeros((len(A), len(B)))
    for i, a in enumerate(A):
        for j, b in enumerate(B):
            produto = sum(x * y for x, y in zip(a, b))
            tam_a = sum(x * x for x in a) ** 0.5
            tam_b = sum(y * y for y in b) ** 0.5
            if tam_a > 0 and tam_b > 0:
                saida[i, j] = produto / (tam_a * tam_b)
    return saida

print(cosseno_laco([[3, 4]], [[6, 8], [4, -3], [-3, -4], [0, 0]]))
```

```text
[[ 1.  0. -1.  0.]]
```

Mesma direção, ângulo reto, direção oposta e o vetor nulo, que combinamos responder com 0.

## 2. Em lote, sem cuidado

Se cada vetor for dividido pelo próprio tamanho, todos ficam com tamanho 1. Aí, o cosseno é só o produto. Uma multiplicação de matrizes faz todos os pares:

```py cosseno.py
def cosseno_ingenuo(A, B):
    A = A / np.linalg.norm(A, axis=1, keepdims=True)
    B = B / np.linalg.norm(B, axis=1, keepdims=True)
    return A @ B.T

A = np.array([[3.0, 4.0]])
B = np.array([[6.0, 8.0], [0.0, 0.0]])
with np.errstate(invalid="ignore"):      # cala o aviso de 0 ÷ 0
    print(cosseno_ingenuo(A, B))
```

```text
[[ 1. nan]]
```

O `nan` (*not a number*) apareceu porque 0 ÷ 0 não tem resposta. Ele é contagioso: qualquer soma ou ordenação que o encontre fica estragada.

## 3. Em lote, com o vetor nulo tratado

```py cosseno.py
def normalizar(M):
    M = np.asarray(M, dtype=float)
    tamanho = np.linalg.norm(M, axis=1, keepdims=True)
    # onde o tamanho é zero, deixa a linha com zeros
    return np.divide(M, tamanho, out=np.zeros_like(M), where=tamanho > 0)

def cosseno_lote(A, B):
    return np.clip(normalizar(A) @ normalizar(B).T, -1.0, 1.0)

print(cosseno_lote(A, B))
```

```text
[[1. 0.]]
```

O `where` diz onde fazer a conta, e o `out` diz o que fica nos outros lugares. O `clip` corta sobras de arredondamento, como 1,0000000000000002.

## 4. Comparar com os mesmos dados

```py cosseno.py
from time import perf_counter

rng = np.random.default_rng(42)
consultas = rng.normal(size=(20, 64))
itens = rng.normal(size=(2_000, 64))
itens[[7, 500]] = 0.0  # dois vetores nulos de propósito

t0 = perf_counter()
certo = cosseno_laco(consultas, itens)
t1 = perf_counter()
rapido = cosseno_lote(consultas, itens)
t2 = perf_counter()

print("shape:", rapido.shape)
print("maior diferença:", f"{np.abs(certo - rapido).max():.0e}")
print("coluna do vetor nulo é zero?", bool((rapido[:, 7] == 0).all()))
print("sobrou nan?", bool(np.isnan(rapido).any()))
print("lote mais de 100 vezes mais rápido?", (t1 - t0) / (t2 - t1) > 100)
print("3 itens mais parecidos com a consulta 0:", np.argsort(-rapido[0])[:3])
```

```text
shape: (20, 2000)
maior diferença: 5e-16
coluna do vetor nulo é zero? True
sobrou nan? False
lote mais de 100 vezes mais rápido? True
3 itens mais parecidos com a consulta 0: [ 489  941 1952]
```

## O que concluir

- As duas versões concordam. A maior diferença só aparece na 16ª casa decimal, e é arredondamento.
- O laço lento teve valor: foi ele que provou que a versão rápida está certa.
- O vetor nulo virou **zero** por decisão nossa. Em outro sistema, o certo pode ser recusar o item. O importante é que a escolha está escrita, em vez de escapar como `nan`.

## Limitação

O resultado cresce rápido: 10 mil consultas por 1 milhão de itens dariam 10 bilhões de números. Nesse tamanho, faça em blocos e guarde só os melhores de cada consulta. Além disso, os vetores aqui são sorteados. Ser rápido não diz nada sobre a qualidade da busca.

## Vá além

1. Repita com `float32`. Quanto muda a maior diferença?
2. Use `np.argpartition` para achar os 10 melhores sem ordenar tudo.
3. Normalize os itens **uma vez** e guarde. Meça o ganho quando chegam várias consultas.

> [!atencao] Quando o tamanho importa
>
> O cosseno joga fora o tamanho do vetor. Se ele carrega informação, como a **quantidade** de compras, dois clientes muito diferentes ficam “idênticos”: quem comprou 3 e 4, e quem comprou 3 mil e 4 mil. Nesse caso, olhe a [distância](/conceitos/vetores-e-distancias).
