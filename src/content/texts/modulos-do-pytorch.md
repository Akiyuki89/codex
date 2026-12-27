> [!definicao]
>
> Um **módulo** (`nn.Module`) é um pedaço de rede: guarda os **parâmetros** e sabe como os dados **passam** por ele. Módulos cabem dentro de módulos, e a rede inteira também é um.

> [!analogia] Os blocos de montar
>
> A caixa traz peças e uma **lista de peças**. Você encaixa um bloco no outro, e o castelo pronto vira peça de uma cidade. A lista é o que importa na hora de guardar: peça que não está nela **fica debaixo do sofá**, e ninguém sente falta até o castelo sair torto.

```animacao
blocos-de-montar-ml
```

## nn.Module e parâmetros registrados

Dois métodos bastam. No `__init__` você declara as peças; no `forward`, o caminho dos dados.

```py rede.py
import torch
from torch import nn

class Classificador(nn.Module):
    def __init__(self, entradas, ocultos, classes):
        super().__init__()
        self.entrada = nn.Linear(entradas, ocultos)
        self.saida = nn.Linear(ocultos, classes)

    def forward(self, x):                       # x: (lote, entradas)
        return self.saida(torch.relu(self.entrada(x)))

rede = Classificador(4, 8, 3)
for nome, p in rede.named_parameters():
    print(f"{nome:<15} {tuple(p.shape)}")
print("total:", sum(p.numel() for p in rede.parameters()))
print("saída:", rede(torch.randn(5, 4)).shape)
```

```text
entrada.weight  (8, 4)
entrada.bias    (8,)
saida.weight    (3, 8)
saida.bias      (3,)
total: 67
saída: torch.Size([5, 3])
```

Ao escrever `self.entrada = nn.Linear(...)`, a camada foi **registrada**: entrou na lista de peças. É dessa lista que o otimizador e o [checkpoint](/conceitos/checkpoints-no-pytorch) dependem.

O peso aparece como `(8, 4)`, saída × entrada. No exemplo com [NumPy](/conceitos/rede-neural-densa), era o contrário. O PyTorch guarda a matriz virada e desvira na conta.

Chame `rede(x)`, e não `rede.forward(x)`. A primeira forma também aciona os *hooks*, que você vai usar para [depurar](/conceitos/depurar-o-treino-de-redes).

Agora a peça debaixo do sofá:

```py
class Errada(nn.Module):
    def __init__(self):
        super().__init__()
        self.camadas = [nn.Linear(4, 4) for _ in range(3)]              # lista comum

class Certa(nn.Module):
    def __init__(self):
        super().__init__()
        self.camadas = nn.ModuleList([nn.Linear(4, 4) for _ in range(3)])

print("lista comum:", len(list(Errada().parameters())), "parâmetros vistos")
print("ModuleList: ", len(list(Certa().parameters())), "parâmetros vistos")
```

```text
lista comum: 0 parâmetros vistos
ModuleList:  6 parâmetros vistos
```

A versão errada roda e devolve números. Só que essas camadas **nunca treinam**.

Para um peso solto, use `nn.Parameter`. Para um valor que faz parte do estado e não se treina, como uma média, use `register_buffer`.

## Sequential e forward personalizado

Se os dados seguem em fila, o `Sequential` dispensa a classe:

```py
fila = nn.Sequential(nn.Linear(4, 8), nn.ReLU(), nn.Linear(8, 3))
print(fila(torch.randn(5, 4)).shape)
```

```text
torch.Size([5, 3])
```

Precisa de um atalho, de duas entradas ou de um `if`? Escreva o `forward`. Este bloco tem a [conexão residual](/conceitos/rede-neural-densa):

```py
class BlocoResidual(nn.Module):
    def __init__(self, tamanho):
        super().__init__()
        self.caminho = nn.Sequential(
            nn.Linear(tamanho, tamanho), nn.ReLU(), nn.Linear(tamanho, tamanho)
        )

    def forward(self, x):
        return x + self.caminho(x)

rede = nn.Sequential(nn.Linear(4, 16), BlocoResidual(16), BlocoResidual(16), nn.Linear(16, 3))
print(
    rede(torch.randn(5, 4)).shape, "|", sum(p.numel() for p in rede.parameters()), "parâmetros"
)
```

```text
torch.Size([5, 3]) | 1219 parâmetros
```

Os blocos se encaixaram em um `Sequential`, porque a saída tem a mesma forma da entrada.

## Funções de perda e dimensões esperadas

A perda é onde mais se erra a forma. Decore esta tabela:

| Problema | Perda | A rede entrega | O rótulo é |
| --- | --- | --- | --- |
| Uma entre várias classes | `CrossEntropyLoss` | Logits `(lote, classes)` | `int64` `(lote)` |
| Sim ou não, ou várias etiquetas | `BCEWithLogitsLoss` | Logits `(lote, etiquetas)` | `float` na mesma forma |
| Um número | `MSELoss` | `(lote, 1)` | `float` na mesma forma |

```py
torch.manual_seed(0)
logits = torch.randn(5, 3)
print("classes: ", nn.CrossEntropyLoss()(logits, torch.tensor([0, 2, 1, 1, 0])).item())
print("etiquetas:", nn.BCEWithLogitsLoss()(logits, torch.randint(0, 2, (5, 3)).float()).item())
```

```text
classes:  1.341200351715088
etiquetas: 0.8217347860336304
```

As duas recebem **logits**. A probabilidade é calculada lá dentro, de um jeito que não estoura.

E o erro silencioso da regressão:

```py
import warnings

palpite, alvo = torch.zeros(4, 1), torch.tensor([1.0, 2.0, 3.0, 4.0])
with warnings.catch_warnings(record=True) as avisos:
    warnings.simplefilter("always")
    print(
        "formas trocadas:",
        (palpite - alvo).shape,
        nn.MSELoss()(palpite + alvo.view(4, 1), alvo).item(),
    )
print("aviso recebido:", len(avisos) == 1)
print("formas iguais:  ", nn.MSELoss()(palpite + alvo.view(4, 1), alvo.view(4, 1)).item())
```

```text
formas trocadas: torch.Size([4, 4]) 2.5
aviso recebido: True
formas iguais:   0.0
```

O palpite era **perfeito**, e a perda deu 2,5. Com `(4, 1)` contra `(4,)`, o [broadcasting](/conceitos/operacoes-no-numpy) comparou todos com todos. Hoje o PyTorch **avisa**, e só avisa: o treino segue errado.

> [!sim] Teste a rede com um lote falso
>
> Antes de treinar, passe `torch.randn(2, ...)` pela rede e pela perda. Em um segundo você descobre se as formas combinam.

> [!atencao] Perda inicial tem valor esperado
>
> Com 3 classes e uma rede recém-criada, a entropia cruzada deve começar perto de ln(3) ≈ 1,10: é o valor de quem chuta por igual. Começou em 15? Há algo estranho na escala das entradas ou dos pesos.
