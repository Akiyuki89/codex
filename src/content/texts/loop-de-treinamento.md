> [!definicao]
>
> O **loop de treinamento** é a repetição que ensina a rede: pega um lote, **prevê**, mede o erro, calcula os gradientes e **ajusta** os pesos. Uma passada por todos os dados de treino é uma **época**.

> [!analogia] Treinar cobrança de falta
>
> Limpe a cabeça do chute anterior. **Chute**. Veja **quanto** a bola passou do gol e **para que lado**. **Ajuste** o pé um pouquinho. Repita mil vezes. De tempos em tempos, jogue um **amistoso**: ali você não ajusta nada, só anota o placar.

```animacao
cobranca-de-falta-ml
```

## Os quatro movimentos

**Um passo de treino**

```fluxo
zero_grad: apagar os gradientes do passo anterior
forward: prever e medir a perda
backward: calcular a inclinação de cada peso
step: o otimizador ajusta os pesos
```

Vamos ensinar uma rede a ler dígitos escritos à mão. São 1.797 imagens de 8 × 8, do scikit-learn:

```py digitos.py
import time, torch
from torch import nn
from torch.utils.data import DataLoader, TensorDataset
from sklearn.datasets import load_digits
from sklearn.model_selection import train_test_split

torch.manual_seed(39)
X, y = load_digits(return_X_y=True)
Xt, Xv, yt, yv = train_test_split(X / 16, y, test_size=0.25, stratify=y, random_state=0)
em_tensor = lambda X, y: TensorDataset(torch.tensor(X, dtype=torch.float32), torch.tensor(y))
treino = DataLoader(em_tensor(Xt, yt), batch_size=64, shuffle=True)
valida = DataLoader(em_tensor(Xv, yv), batch_size=256)

rede = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Dropout(0.2), nn.Linear(64, 10))
perda_fn = nn.CrossEntropyLoss()
otim = torch.optim.Adam(rede.parameters(), lr=3e-3)
print(
    len(treino.dataset),
    "de treino |",
    len(valida.dataset),
    "de validação |",
    len(treino),
    "lotes por época",
)
```

```text
1347 de treino | 450 de validação | 22 lotes por época
```

```py digitos.py
def treinar_epoca():
    rede.train()                              # liga o dropout
    soma, certos = 0.0, 0
    for xb, yb in treino:
        otim.zero_grad()                      # 1. limpar
        logits = rede(xb)                     # 2. prever
        perda = perda_fn(logits, yb)
        perda.backward()                      # 3. voltar com o erro
        otim.step()                           # 4. ajustar
        soma += perda.item() * len(xb)
        certos += (logits.argmax(1) == yb).sum().item()
    n = len(treino.dataset)
    return soma / n, certos / n
```

A ordem importa em dois pontos. O `zero_grad` vem **antes** do `backward`, porque o PyTorch [soma os gradientes](/conceitos/autograd-no-pytorch). O `step` vem **depois**, porque usa o que o `backward` calculou.

## train, eval e modo de inferência

A validação é o amistoso: sem ajuste.

```py digitos.py
@torch.inference_mode()                       # não grava as contas
def avaliar():
    rede.eval()                               # desliga o dropout
    soma, certos = 0.0, 0
    for xb, yb in valida:
        logits = rede(xb)
        soma += perda_fn(logits, yb).item() * len(xb)
        certos += (logits.argmax(1) == yb).sum().item()
    n = len(valida.dataset)
    return soma / n, certos / n
```

São duas chaves diferentes, e confundi-las é comum:

| Chave | O que muda | O que **não** muda |
| --- | --- | --- |
| `rede.eval()` | Dropout para de sortear, BatchNorm usa médias guardadas | Os gradientes continuam sendo gravados |
| `inference_mode()` | Para de gravar: menos memória e mais velocidade | Dropout e BatchNorm nem ficam sabendo |

Prova de que o modo faz diferença:

```py
x = torch.ones(1, 64)
rede.train()
a, b = rede(x), rede(x)
print("train: duas previsões iguais?", torch.equal(a, b))
rede.eval()
a, b = rede(x), rede(x)
print(
    "eval:  duas previsões iguais?",
    torch.equal(a, b),
    "| ainda grava gradiente?",
    a.requires_grad,
)
```

```text
train: duas previsões iguais? False
eval:  duas previsões iguais? True | ainda grava gradiente? True
```

## Métricas por época e exemplos por segundo

```py digitos.py
print("época | treino: perda acerto | validação: perda acerto | exemplos/s")
for epoca in range(1, 13):
    t = time.perf_counter()
    pt, at = treinar_epoca()
    ritmo = len(treino.dataset) / (time.perf_counter() - t)
    pv, av = avaliar()
    if epoca in (1, 2, 3, 6, 9, 12):
        print(f"{epoca:5} | {pt:13.3f} {at:6.1%} | {pv:16.3f} {av:6.1%} | {ritmo:8,.0f}")
```

```text
época | treino: perda acerto | validação: perda acerto | exemplos/s
    1 |         2.103  44.7% |            1.789  76.7% |   35,635
    2 |         1.506  75.8% |            1.121  86.7% |   76,013
    3 |         0.939  83.9% |            0.682  89.6% |   80,395
    6 |         0.402  89.7% |            0.321  94.0% |   73,061
    9 |         0.272  93.7% |            0.235  94.0% |   72,170
   12 |         0.209  94.1% |            0.179  95.3% |   89,851
```

Como ler:

- **As duas perdas caem juntas:** está aprendendo.
- **Treino cai e validação sobe:** começou a [decorar](/conceitos/generalizacao-e-overfitting).
- **Nenhuma cai:** algo está quebrado. Veja [como depurar](/conceitos/depurar-o-treino-de-redes).

Aqui a validação aparece **melhor** que o treino em todas as linhas. Dois motivos: o dropout atrapalha só o treino, e a perda de treino é a média da época inteira, incluindo o começo, quando a rede era pior.

**Exemplos por segundo** mede o ritmo. Se ele cair de um dia para o outro, procure o gargalo: disco lento, lote menor, cópia para a placa. O número depende da máquina, e só serve para comparar com ele mesmo.

> [!nao] Fazer a média das médias dos lotes
>
> O último lote pode ter 3 exemplos e pesaria igual a um de 64. Some `perda × tamanho` e divida pelo total de exemplos.

> [!atencao] O teste dos 32 exemplos
>
> Antes do treino longo, tente **decorar** um lote pequeno. Uma rede sadia leva a perda quase a zero. Se nem isso ela consegue, há erro no código, e uma noite de treino não vai consertar. A [prática deste módulo](/conceitos/pratica-interromper-e-retomar) começa assim.
