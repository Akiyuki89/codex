> [!definicao]
>
> **LoRA** (*Low-Rank Adaptation*) é um jeito de ajustar um modelo sem mexer nos pesos dele. Os pesos ficam **congelados**, e um **adaptador** pequeno, treinado à parte, soma uma correção ao resultado.

> [!analogia] A lente de sol que encaixa nos óculos
>
> Seus óculos têm grau certo e custaram caro. Para o dia de sol, você não manda fazer outro par: encaixa uma **lente escura** por cima. Ela é leve, barata e feita só para aquilo. Entrou em casa? Tira, e os óculos são os mesmos de antes. Dá para ter uma lente para a praia e outra para dirigir.

```animacao
lente-que-encaixa-ml
```

## Matrizes de baixo posto, rank e alpha

Uma camada do modelo é uma tabela de números, a **matriz** de pesos. Ajustar o modelo é somar a ela uma tabela de **correções**, do mesmo tamanho. A aposta do LoRA: essa correção tem pouca informação, e cabe em duas tabelas **magras** multiplicadas.

```py
import numpy as np

B = np.array([[1], [2], [0], [3]])  # 4 linhas, 1 coluna
A = np.array([[2, 0, 1, 5]])  # 1 linha, 4 colunas
print(B @ A)  # 16 números, descritos por 8
for r in (1, 8, 64):
    print(
        f"camada 4096 x 4096 com rank {r:>2}: {2 * 4096 * r:>8,} números em vez de {4096**2:,}"
    )
```

```text
[[ 2  0  1  5]
 [ 4  0  2 10]
 [ 0  0  0  0]
 [ 6  0  3 15]]
camada 4096 x 4096 com rank  1:    8,192 números em vez de 16,777,216
camada 4096 x 4096 com rank  8:   65,536 números em vez de 16,777,216
camada 4096 x 4096 com rank 64:  524,288 números em vez de 16,777,216
```

O **rank** (ou posto) é a largura das tabelas magras: 1 coluna, 8 colunas, 64 colunas. Escrito como fórmula:

```text
saída = W·x + (alpha / r) · B·A·x

W      os pesos originais, congelados
A, B   as duas matrizes magras, treinadas
r      o rank
alpha  a força da correção
```

O `alpha / r` é um botão de volume. Dividir por `r` faz com que trocar o rank não mude tanto o volume.

## Congelamento do modelo base

**Congelar** é dizer ao PyTorch: não calcule gradiente para este peso. A `B` começa **zerada**, e por isso o modelo adaptado nasce **igual** ao original. O treino parte do que já funciona. Em miniatura, com o mesmo brinquedo do [fine-tuning](/conceitos/treinar-um-fine-tuning), que copia, inverte e troca letras:

```py mini.py
import torch, torch.nn as nn, torch.nn.functional as F

A = "abcdefghij"
VOCAB = A + "CIP>."
ID = {c: i for i, c in enumerate(VOCAB)}
TAREFAS = {
    "C": lambda s: s,
    "I": lambda s: s[::-1],
    "P": lambda s: "".join(A[(A.index(c) + 1) % 10] for c in s),
}

class Bloco(nn.Module):
    def __init__(self, d):
        super().__init__()
        self.q, self.k, self.v, self.o = (nn.Linear(d, d) for _ in range(4))
        self.n1, self.n2 = nn.LayerNorm(d), nn.LayerNorm(d)
        self.mlp = nn.Sequential(nn.Linear(d, 4 * d), nn.GELU(), nn.Linear(4 * d, d))

    def forward(self, x):
        h = self.n1(x)
        q, k, v = (
            f(h).unflatten(-1, (4, -1)).transpose(1, 2) for f in (self.q, self.k, self.v)
        )
        x = x + self.o(
            F.scaled_dot_product_attention(q, k, v, is_causal=True).transpose(1, 2).flatten(2)
        )
        return x + self.mlp(self.n2(x))

class MiniLM(nn.Module):
    def __init__(self, d=64, camadas=2):
        super().__init__()
        self.tok, self.pos = nn.Embedding(len(VOCAB), d), nn.Embedding(16, d)
        self.blocos = nn.Sequential(*(Bloco(d) for _ in range(camadas)))
        self.saida = nn.Linear(d, len(VOCAB))

    def forward(self, x):
        return self.saida(self.blocos(self.tok(x) + self.pos(torch.arange(x.size(1)))))

def lote(tarefas, n, g):
    linhas = []
    for i, letras in enumerate(torch.randint(0, 10, (n, 4), generator=g)):
        s = "".join(A[k] for k in letras)
        t = tarefas[i % len(tarefas)]
        linhas.append(t + s + ">" + TAREFAS[t](s) + ".")
    return torch.tensor([[ID[c] for c in linha] for linha in linhas])

def treinar(modelo, tarefas, passos, lr, g):
    otim = torch.optim.AdamW([p for p in modelo.parameters() if p.requires_grad], lr=lr)
    for _ in range(passos):
        x = lote(tarefas, 128, g)
        y = x[:, 1:].clone()
        y[:, :5] = -100
        perda = F.cross_entropy(modelo(x[:, :-1]).flatten(0, 1), y.flatten())
        otim.zero_grad()
        perda.backward()
        otim.step()

@torch.no_grad()
def nota(modelo, tarefa, g, n=300):
    x = lote([tarefa], n, g)
    y = x[:, :6]
    for _ in range(4):
        y = torch.cat([y, modelo(y)[:, -1].argmax(-1, keepdim=True)], 1)
    return (y[:, 6:10] == x[:, 6:10]).all(1).float().mean().item()
```

```py
import copy
from mini import *

class LoRA(nn.Module):
    def __init__(self, original, r, alpha):
        super().__init__()
        self.original = original.requires_grad_(False)  # congelado
        self.A = nn.Parameter(torch.randn(r, original.in_features) / r)
        self.B = nn.Parameter(torch.zeros(original.out_features, r))  # começa sem corrigir nada
        self.escala = alpha / r

    def forward(self, x):
        return self.original(x) + (x @ self.A.T @ self.B.T) * self.escala

def adaptar(modelo, r, alvos=("q", "v")):
    m = copy.deepcopy(modelo).requires_grad_(False)
    for bloco in m.blocos:
        for nome in alvos:
            setattr(bloco, nome, LoRA(getattr(bloco, nome), r, alpha=2 * r))
    return m

torch.manual_seed(63)
g = torch.Generator().manual_seed(63)
base = MiniLM()
treinar(base, "CI", 400, 3e-3, g)  # sabe copiar e inverter
total = sum(p.numel() for p in base.parameters())
x = lote("CIP", 6, g)
print("adaptado antes do treino == original:", torch.equal(base(x), adaptar(base, 4)(x)))

for r in (1, 2, 4, 8):
    m = adaptar(base, r)
    n = sum(p.numel() for p in m.parameters() if p.requires_grad)
    treinar(m, "P", 150, 1e-2, g)
    print(
        f"rank {r}: treina {n:>5} de {total} ({n / total:.1%}) | próxima letra {nota(m, 'P', g):.0%}"
    )
```

```text
adaptado antes do treino == original: True
rank 1: treina   512 de 102927 (0.5%) | próxima letra 1%
rank 2: treina  1024 de 102927 (1.0%) | próxima letra 89%
rank 4: treina  2048 de 102927 (2.0%) | próxima letra 100%
rank 8: treina  4096 de 102927 (4.0%) | próxima letra 100%
```

Com rank 1, a correção não coube. Com rank 2, quase toda. Com rank 4, coube inteira, treinando 2% do modelo. Passar disso só gastou mais. Em tarefas reais, a subida é mais suave, e valores de 8 a 64 são um ponto de partida comum.

## Módulos-alvo, dropout e adaptadores PEFT

**Módulos-alvo** são as camadas que ganham adaptador. O começo usual são as projeções da [atenção](/conceitos/atencao-em-transformers), `q` e `v`. Se a tarefa pede mais, inclua as outras lineares. O **dropout** do LoRA apaga ao acaso parte da entrada do adaptador durante o treino, para reduzir a decoreba quando há poucos exemplos.

Não é preciso escrever a classe. A biblioteca **PEFT**, da Hugging Face, faz isso em qualquer modelo do PyTorch, inclusive no nosso:

```py
from peft import LoraConfig, get_peft_model  # pip install peft

config = LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05, target_modules=["q", "v"])
adaptado = get_peft_model(copy.deepcopy(base), config)
adaptado.print_trainable_parameters()
treinar(adaptado.train(), "P", 150, 1e-2, g)
adaptado.eval()

notas = lambda: " | ".join(
    f"{nome} {nota(adaptado, t, g):.0%}"
    for t, nome in zip("CIP", ("copiar", "inverter", "próxima"))
)
print("lente encaixada:", notas())
with adaptado.disable_adapter():
    print("lente retirada: ", notas())
```

```text
trainable params: 4,096 || all params: 107,023 || trainable%: 3.8272
lente encaixada: copiar 0% | inverter 0% | próxima 100%
lente retirada:  copiar 100% | inverter 100% | próxima 0%
```

Repare: **com** o adaptador, as tarefas antigas sumiram. LoRA não impede o [esquecimento](/conceitos/avaliar-um-fine-tuning). O que ele dá é a volta: retirada a lente, o original está intacto. Por isso, muita gente guarda **um adaptador por tarefa** sobre a mesma base.

Num modelo da biblioteca Transformers, os nomes mudam (`q_proj`, `v_proj`…). Imprima o modelo para vê-los, ou use `target_modules="all-linear"`.

> [!sim] Suba o rank só com evidência
>
> Comece com 8. Dobre, compare no mesmo conjunto e pare quando a nota parar de subir.

> [!nao] Comparar ranks mudando o alpha sem perceber
>
> Com alpha fixo, dobrar o rank corta a força pela metade. Mude os dois juntos, ou anote que mudou os dois efeitos.

> [!atencao] O passo do LoRA é maior
>
> As matrizes magras começam do zero e não carregam conhecimento a perder. Por isso, costumam aceitar uma taxa de aprendizado bem maior que a do ajuste completo. Aqui usamos `1e-2`, dez vezes a do ajuste inteiro.
