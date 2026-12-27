> [!definicao]
>
> Nesta prática, você constrói uma rede com **uma camada oculta** só com NumPy, **confere um gradiente** por diferenças finitas e a treina para resolver o **XOR**.

> [!analogia] O interruptor da escada
>
> A luz da escada tem um interruptor embaixo e outro em cima. Ela acende quando os dois estão em posições **diferentes** e apaga quando estão iguais. Mexer em um só inverte tudo, e nenhum deles sozinho diz se a luz está acesa. Isso é o XOR. Para prever a luz, é preciso **combinar** os dois.

```animacao
interruptor-da-escada-ml
```

## O desafio

Resolva XOR com uma rede de uma camada oculta em NumPy. Confira o gradiente de um peso por diferenças finitas.

## 1. Dados e pesos iniciais

São só quatro casos. A camada oculta tem 4 neurônios com tanh, e a saída tem um, com sigmoide.

```py xor.py
import numpy as np

X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([[0], [1], [1], [0]], dtype=float)

def iniciar(ocultos=4, semente=0):
    rng = np.random.default_rng(semente)
    return {
        "W1": rng.normal(scale=np.sqrt(2 / (2 + ocultos)), size=(2, ocultos)),
        "b1": np.zeros(ocultos),
        "W2": rng.normal(scale=np.sqrt(2 / (ocultos + 1)), size=(ocultos, 1)),
        "b2": np.zeros(1),
    }

print({k: v.shape for k, v in iniciar().items()})
```

```text
{'W1': (2, 4), 'b1': (4,), 'W2': (4, 1), 'b2': (1,)}
```

O tamanho dos pesos segue a [inicialização Xavier](/conceitos/backpropagation), que combina com a tanh.

## 2. A ida e a volta

```py xor.py
def ida(p):
    h = np.tanh(X @ p["W1"] + p["b1"])
    z = h @ p["W2"] + p["b2"]                            # logits
    perda = np.mean(np.logaddexp(0, z) - y * z)          # entropia cruzada estável
    return h, z, perda

def volta(p):
    h, z, _ = ida(p)
    dz = (1 / (1 + np.exp(-z)) - y) / len(X)             # sigmoide menos o alvo
    dh = dz @ p["W2"].T * (1 - h ** 2)                   # recado que passa pela tanh
    return {"W1": X.T @ dh, "b1": dh.sum(0), "W2": h.T @ dz, "b2": dz.sum(0)}
```

Duas linhas merecem explicação. A derivada da sigmoide com a entropia cruzada se simplifica até sobrar **probabilidade menos alvo**. E `1 - h²` é a derivada da tanh.

## 3. Conferir o gradiente

Antes de treinar, desconfie. Mexa em um peso, para cima e para baixo, e meça a perda:

```py xor.py
p, eps = iniciar(), 1e-5
g = volta(p)

def por_diferenca(p, nome, i):
    original = p[nome][i]
    p[nome][i] = original + eps
    mais = ida(p)[2]
    p[nome][i] = original - eps
    menos = ida(p)[2]
    p[nome][i] = original
    return (mais - menos) / (2 * eps)

print(
    f"W1[0,0]: minha conta {g['W1'][0, 0]:.8f} | diferença finita {por_diferenca(p, 'W1', (0, 0)):.8f}"
)
pior = max(abs(g[k][i] - por_diferenca(p, k, i)) for k in p for i in np.ndindex(p[k].shape))
print(f"maior diferença entre os {sum(v.size for v in p.values())} parâmetros: {pior:.1e}")
```

```text
W1[0,0]: minha conta 0.01373432 | diferença finita 0.01373432
maior diferença entre os 17 parâmetros: 6.1e-12
```

Bateu em todos. Se a volta tivesse um sinal trocado, você descobriria aqui, e não depois de uma tarde de treino.

## 4. Treinar

```py xor.py
def treinar(p, passos=2000, taxa=0.5, mostrar=False):
    for t in range(passos + 1):
        if mostrar and t in (0, 100, 300, 1000, 2000):
            print(f"passo {t:4}: perda {ida(p)[2]:.4f}")
        g = volta(p)
        for k in p:
            p[k] -= taxa * g[k]
    return p

p = treinar(iniciar(), mostrar=True)
prob = 1 / (1 + np.exp(-ida(p)[1]))
for entrada, alvo, pr in zip(X, y, prob):
    print(entrada.astype(int), "alvo", int(alvo[0]), "| rede", round(pr[0], 3))
```

```text
passo    0: perda 0.7077
passo  100: perda 0.6794
passo  300: perda 0.0913
passo 1000: perda 0.0078
passo 2000: perda 0.0030
[0 0] alvo 0 | rede 0.001
[0 1] alvo 1 | rede 0.996
[1 0] alvo 1 | rede 0.997
[1 1] alvo 0 | rede 0.005
```

## 5. Quantos neurônios são necessários?

No papel, dois neurônios ocultos bastam: duas linhas. Vamos ver com 50 sorteios de pesos iniciais:

```py xor.py
def resolveu(ocultos, semente):
    p = treinar(iniciar(ocultos, semente))
    return ((ida(p)[1] > 0) == (y == 1)).all()

for ocultos in (1, 2, 3, 4, 8):
    print(
        f"{ocultos} ocultos: resolveu em {sum(resolveu(ocultos, s) for s in range(50))} de 50 sementes"
    )
```

```text
1 ocultos: resolveu em 0 de 50 sementes
2 ocultos: resolveu em 34 de 50 sementes
3 ocultos: resolveu em 48 de 50 sementes
4 ocultos: resolveu em 50 de 50 sementes
8 ocultos: resolveu em 50 de 50 sementes
```

## O que concluir

- Um neurônio oculto nunca resolve. É uma linha só, como no [perceptron](/conceitos/perceptron).
- Dois **podem** resolver, mas dependem do sorteio inicial. Caber na rede e **ser encontrado** pelo treino são coisas diferentes.
- Com folga de neurônios, o treino achou a solução em mais sorteios.
- A conferência por diferenças finitas custou poucas linhas e deu confiança em toda a volta.

## Limitação

Os quatro casos são o problema inteiro. A rede decorou a tabela, e não há exemplo novo para medir [generalização](/conceitos/generalizacao-e-overfitting). A contagem também vale para esta taxa, estes 2.000 passos e esta inicialização: mude um deles, e os números mudam.

## Vá além

1. Troque a tanh por ReLU, com inicialização He. Mais ou menos sementes resolvem?
2. Comece com todos os pesos em zero. O que acontece com a perda, e por quê?
3. Leve estes mesmos pesos para o PyTorch na [próxima prática](/conceitos/pratica-numpy-igual-ao-pytorch).
