> [!definicao]
>
> Nesta prática, você copia os pesos da rede do XOR para o PyTorch e escreve um **teste de equivalência**: as duas versões têm de dar os mesmos **logits**, a mesma **perda** e os mesmos **gradientes**.

> [!analogia] As duas calculadoras
>
> A sua calculadora é nova, e você não confia nela. Faça a mesma conta na nova e na antiga. Se o resultado bate, continue. Se não bate, não adianta olhar só o total: compare **linha por linha** até achar a primeira que diverge. O erro está ali.

```animacao
duas-calculadoras-ml
```

## O desafio

Copie os pesos da rede NumPy para o PyTorch. Faça um teste de equivalência para logits, perda e gradientes.

## 1. A rede em NumPy

É a rede da [prática do XOR](/conceitos/pratica-xor-em-numpy), com a ida e a volta em uma função:

```py feita_a_mao.py
import numpy as np

def rede_numpy(p, X, y):
    h = np.tanh(X @ p["W1"] + p["b1"])
    z = h @ p["W2"] + p["b2"]
    perda = np.mean(np.logaddexp(0, z) - y * z)
    dz = (1 / (1 + np.exp(-z)) - y) / len(X)
    dh = dz @ p["W2"].T * (1 - h**2)
    return z, perda, {"W1": X.T @ dh, "b1": dh.sum(0), "W2": h.T @ dz, "b2": dz.sum(0)}

rng = np.random.default_rng(0)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([[0], [1], [1], [0]], dtype=float)
p = {
    "W1": rng.normal(size=(2, 4)),
    "b1": rng.normal(size=4),
    "W2": rng.normal(size=(4, 1)),
    "b2": rng.normal(size=1),
}
z, perda, grad = rede_numpy(p, X, y)
print("perda:", perda)
```

```text
perda: 0.8609284439453081
```

Os biases são sorteados de propósito. Com zeros, um bias esquecido passaria despercebido.

## 2. A mesma rede em PyTorch

```py equivalencia.py
import torch
from torch import nn

def rede_torch(p, dtype):
    rede = nn.Sequential(nn.Linear(2, 4), nn.Tanh(), nn.Linear(4, 1)).to(dtype)
    with torch.no_grad():                                 # copiar não entra na gravação
        rede[0].weight.copy_(torch.from_numpy(p["W1"].T))   # note o .T
        rede[0].bias.copy_(torch.from_numpy(p["b1"]))
        rede[2].weight.copy_(torch.from_numpy(p["W2"].T))
        rede[2].bias.copy_(torch.from_numpy(p["b2"]))
    return rede

print("NumPy W1:", p["W1"].shape, "| PyTorch:", tuple(rede_torch(p, torch.float64)[0].weight.shape))
```

```text
NumPy W1: (2, 4) | PyTorch: (4, 2)
```

O `copy_` confere a forma. Sem o `.T`, o `W1` daria erro. Se a camada fosse **quadrada**, passaria calado, e só o teste pegaria.

## 3. O teste

Compare na ordem em que a conta acontece: primeiro os logits, depois a perda, por fim os gradientes.

```py equivalencia.py
def comparar(p, X, y, dtype=torch.float64):
    z, perda, grad = rede_numpy(p, X, y)
    rede = rede_torch(p, dtype)
    tz = rede(torch.tensor(X, dtype=dtype))
    tperda = nn.BCEWithLogitsLoss()(tz, torch.tensor(y, dtype=dtype))
    tperda.backward()
    tgrad = {
        "W1": rede[0].weight.grad.T,
        "b1": rede[0].bias.grad,
        "W2": rede[2].weight.grad.T,
        "b2": rede[2].bias.grad,
    }
    difs = {
        "logits": np.abs(z - tz.detach().numpy()).max(),
        "perda": abs(perda - tperda.item()),
    }
    return difs | {f"grad {k}": np.abs(grad[k] - tgrad[k].numpy()).max() for k in grad}

for dtype in (torch.float64, torch.float32):
    print(dtype)
    for nome, d in comparar(p, X, y, dtype).items():
        print(f"  {nome:<8} maior diferença {d:.1e}")
```

```text
torch.float64
  logits   maior diferença 0.0e+00
  perda    maior diferença 0.0e+00
  grad W1  maior diferença 2.8e-17
  grad b1  maior diferença 2.8e-17
  grad W2  maior diferença 1.4e-17
  grad b2  maior diferença 0.0e+00
torch.float32
  logits   maior diferença 2.9e-07
  perda    maior diferença 1.5e-07
  grad W1  maior diferença 1.3e-08
  grad b1  maior diferença 9.6e-09
  grad W2  maior diferença 1.8e-08
  grad b2  maior diferença 6.3e-09
```

Em `float64`, as diferenças são de **arredondamento**. Em `float32`, que guarda cerca de 7 dígitos, elas ficam maiores e continuam pequenas. Nenhum dos dois é erro.

Transforme isso em um teste que falha sozinho:

```py test_equivalencia.py
def test_equivalencia():
    for semente in range(20):
        r = np.random.default_rng(semente)
        q = {k: r.normal(size=v.shape) for k, v in p.items()}
        Xr, yr = r.normal(size=(7, 2)), r.integers(0, 2, (7, 1)).astype(float)
        for nome, d in comparar(q, Xr, yr).items():
            assert d < 1e-12, f"semente {semente}: {nome} difere em {d:.1e}"

test_equivalencia()
print("20 sorteios de pesos e dados: tudo igual")
```

```text
20 sorteios de pesos e dados: tudo igual
```

## 4. O teste pega um erro?

Um teste que nunca falhou ainda não provou nada. Vamos estragar a conta de propósito, esquecendo a derivada da tanh:

```py
certa = rede_numpy
def rede_numpy(p, X, y):
    z, perda, g = certa(p, X, y)
    dz = (1 / (1 + np.exp(-z)) - y) / len(X)
    dh = dz @ p["W2"].T                                   # faltou * (1 - h ** 2)
    return z, perda, g | {"W1": X.T @ dh, "b1": dh.sum(0)}

print({k: f"{d:.0e}" for k, d in comparar(p, X, y).items()})
rede_numpy = certa
```

```text
{'logits': '0e+00', 'perda': '0e+00', 'grad W1': '1e-01', 'grad b1': '1e-01', 'grad W2': '1e-17', 'grad b2': '0e+00'}
```

Leia da esquerda para a direita. Logits e perda batem: a **ida** está certa. O gradiente de `W2` e `b2` bate, e o de `W1` e `b1` não. O defeito está entre a segunda e a primeira camada, exatamente onde o colocamos.

## O que concluir

- As duas implementações fazem a mesma conta, até o limite do arredondamento.
- Comparar **por etapas** aponta o lugar do erro. Comparar só a perda final esconderia o problema.
- A tolerância depende do tipo: `1e-12` serve para `float64` e reprovaria `float32` sem motivo.

## Limitação

Equivalência não é correção. Se as **duas** versões tivessem a mesma ideia errada, o teste passaria feliz. E ele cobre só esta arquitetura, sem dropout nem normalização, que se comportam de outro jeito no treino.

## Vá além

1. Troque as comparações por `torch.testing.assert_close` e leia a mensagem de erro que ele produz.
2. Dê 100 passos de treino nas duas versões, com a mesma taxa. As perdas continuam iguais até a última casa?
3. Faça o teste com uma camada 4 × 4 e esqueça o `.T`. Em qual linha o teste acusa?
