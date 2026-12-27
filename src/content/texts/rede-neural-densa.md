> [!definicao]
>
> Uma **rede densa** (ou *MLP*, perceptron multicamadas) é uma fila de **camadas**. Em cada uma, vários neurônios olham para **todas** as saídas da camada anterior. Entre as camadas entra uma **ativação**, que permite fazer curvas.

> [!analogia] A dobradura de papel
>
> Uma folha lisa só dá para cortar em linha reta. **Dobre** a folha uma vez, corte reto e abra: saiu um V. Dobre três vezes, e o mesmo corte reto vira uma estrela. O corte continua reto. Quem criou a forma foram as **dobras**. Cada camada da rede dobra um pouco o espaço, e a última só precisa de um corte reto.

```animacao
dobradura-de-papel-ml
```

## Camadas densas e dimensões

Uma **camada densa** com 4 entradas e 3 neurônios guarda uma matriz de 4 × 3 pesos e 3 biases. Passar um lote por ela é uma multiplicação de matrizes:

```text
lote (5, 4)  @  pesos (4, 3)  +  bias (3,)  =  saída (5, 3)
       └─ têm de ser iguais ─┘
```

```py
import numpy as np
rng = np.random.default_rng(37)

tamanhos = [4, 3, 2]                        # 4 entradas, 3 no meio, 2 saídas
camadas = [(rng.normal(size=(e, s)), np.zeros(s)) for e, s in zip(tamanhos, tamanhos[1:])]

x = rng.normal(size=(5, 4))                 # lote com 5 exemplos
for W, b in camadas:
    print(x.shape, "@", W.shape, "->", (x @ W + b).shape)
    x = np.maximum(0, x @ W + b)
print("parâmetros:", sum(W.size + b.size for W, b in camadas))
```

```text
(5, 4) @ (4, 3) -> (5, 3)
(5, 3) @ (3, 2) -> (5, 2)
parâmetros: 23
```

As camadas do meio se chamam **ocultas**. Mais neurônios por camada deixam a rede **larga**; mais camadas a deixam **funda**. A última tem o tamanho da resposta.

E se tirarmos a ativação? Duas camadas viram uma:

```py
A, B = rng.normal(size=(4, 3)), rng.normal(size=(3, 2))
x = rng.normal(size=(5, 4))
print("duas camadas = uma?", np.allclose(x @ A @ B, x @ (A @ B)))
print("com ReLU no meio?  ", np.allclose(np.maximum(0, x @ A) @ B, x @ (A @ B)))
```

```text
duas camadas = uma? True
com ReLU no meio?   False
```

Sem dobra, cem camadas ainda fazem um corte reto. É a ativação que torna a profundidade útil.

## ReLU, GELU e conexões residuais

A **ReLU** é direta: negativo vira zero, positivo passa. A **GELU** faz quase isso com uma curva macia, e deixa passar um restinho dos negativos pequenos. Ela é comum em Transformers.

```py
from math import erf, sqrt
v = np.array([-3, -1, -0.5, 0, 0.5, 1, 3])
gelu = np.array([a * 0.5 * (1 + erf(a / sqrt(2))) for a in v])
print("entra:", v)
print("ReLU: ", np.maximum(0, v))
print("GELU: ", gelu.round(3))
```

```text
entra: [-3.  -1.  -0.5  0.   0.5  1.   3. ]
ReLU:  [0.  0.  0.  0.  0.5 1.  3. ]
GELU:  [-0.004 -0.159 -0.154  0.     0.346  0.841  2.996]
```

Repare que −1 vira −0,159 na GELU, e zero na ReLU. Um neurônio que sempre recebe negativos com ReLU fica parado, porque a inclinação ali é zero. É o **neurônio morto**.

**Conexão residual** é um atalho: a saída do bloco é a **entrada mais** o que o bloco calculou.

```text
sem atalho:   saída = bloco(x)
com atalho:   saída = x + bloco(x)
```

O bloco só precisa aprender a **correção**. E o sinal tem um caminho livre para atravessar a rede. Veja o que sobra dele depois de 30 camadas com pesos pequenos:

```py
sinal = rng.normal(size=100)
sem, com = sinal.copy(), sinal.copy()
for _ in range(30):
    W = rng.normal(scale=0.01, size=(100, 100))
    sem = np.maximum(0, sem @ W)
    com = com + np.maximum(0, com @ W)
corr = lambda a: 0.0 if a.std() == 0 else np.corrcoef(sinal, a)[0, 1]
print(
    f"tamanho do sinal: entrada {np.linalg.norm(sinal):.1f} | sem atalho {np.linalg.norm(sem):.1e} | com atalho {np.linalg.norm(com):.1f}"
)
print(f"parecido com a entrada: com atalho {corr(com):.2f}")
```

```text
tamanho do sinal: entrada 8.5 | sem atalho 1.9e-34 | com atalho 15.8
parecido com a entrada: com atalho 0.95
```

## Logits, sigmoid e softmax

A última camada solta números crus, sem limite. São os **logits**. Eles viram probabilidade de dois jeitos:

| | Sigmoid | Softmax |
| --- | --- | --- |
| Pergunta | Esta etiqueta vale? | Qual destas é a certa? |
| As saídas | Cada uma por si, de 0 a 1 | Dividem entre si um total de 1 |
| Exemplo | Tíquete com “urgente” **e** “cobrança” | Tíquete vai para **um** setor |

```py
logits = np.array([2.0, 1.0, -1.0])
sig = 1 / (1 + np.exp(-logits))
e = np.exp(logits - logits.max())           # tirar o máximo evita estourar
print("sigmoid:", sig.round(3), "soma", sig.sum().round(3))
print("softmax:", (e / e.sum()).round(3), "soma", (e / e.sum()).sum().round(3))
```

```text
sigmoid: [0.881 0.731 0.269] soma 1.881
softmax: [0.705 0.259 0.035] soma 1.0
```

A **softmax** eleva todos com a exponencial, para ninguém ficar negativo, e divide pela soma.

> [!nao] Aplicar softmax antes da perda
>
> No PyTorch, a `CrossEntropyLoss` já recebe os **logits** e faz a softmax por dentro. Aplicar duas vezes não dá erro: só deixa o treino mole e o motivo, difícil de achar.

> [!atencao] Maior não é sempre melhor
>
> Para tabelas com poucas mil linhas, um [boosting](/conceitos/gradient-boosting) costuma ser um adversário duro de bater. Redes brilham com imagem, som, texto e muito dado. Compare com um [baseline](/conceitos/baseline-em-ml) antes de empilhar camadas.
