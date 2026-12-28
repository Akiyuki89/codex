> [!definicao]
>
> Durante o treino, a memória guarda **quatro** coisas: os **pesos**, os **gradientes**, os **estados** do otimizador e as **ativações**. Por isso, um modelo que roda bem na inferência pode não caber no treino.

> [!analogia] A bancada do marceneiro
>
> Para montar uma cadeira, a bancada recebe as **peças** (pesos), um bilhete em cada peça com o **ajuste a fazer** (gradiente), o **caderno** com o histórico de ajustes (estado do otimizador) e a **serragem e os moldes** de cada etapa (ativações). A cadeira caberia. A bancada, não. Dá para refazer um molde quando precisar, dividir a bancada com um colega ou deixar o caderno na estante, longe da mão.

```animacao
bancada-do-marceneiro-ml
```

## O que ocupa a memória

| Parte | Para que serve | Cresce com |
| --- | --- | --- |
| **Pesos** | São o modelo | Número de parâmetros |
| **Gradientes** | A direção do ajuste, um por peso | Número de parâmetros |
| **Estados do otimizador** | O Adam guarda **dois** números por peso | Número de parâmetros |
| **Ativações** | Resultados de cada camada, guardados para a [volta](/conceitos/backpropagation) | Lote × tamanho da entrada × camadas |

Vamos contar tudo num modelo pequeno, em vez de acreditar na tabela:

```py memoria.py
import torch
from torch import nn

torch.manual_seed(78)
modelo = nn.Sequential(
    *[m for _ in range(6) for m in (nn.Linear(1024, 1024), nn.ReLU())], nn.Linear(1024, 10)
)
otim = torch.optim.Adam(modelo.parameters())
MB = lambda ts: sum(t.numel() * t.element_size() for t in ts) / 2**20

def ativacoes(lote, usar=lambda x: modelo(x)):
    """Soma o que o autograd guarda para a volta, sem contar os próprios pesos."""
    pesos = {p.untyped_storage().data_ptr() for p in modelo.parameters()}
    guardado = {}

    def anotar(t):
        s = t.untyped_storage()
        if s.data_ptr() not in pesos:
            guardado[s.data_ptr()] = t
        return t

    with torch.autograd.graph.saved_tensors_hooks(anotar, lambda t: t):
        saida = usar(torch.randn(lote, 1024)).sum()
    return MB(guardado.values()), saida

for lote in (64, 1024):
    a, saida = ativacoes(lote)
    otim.zero_grad()
    saida.backward()
    otim.step()
    estados = [t for s in otim.state.values() for t in s.values() if t.ndim]
    print(
        f"lote {lote:>4}: pesos {MB(modelo.parameters()):.0f} MB | gradientes {MB(p.grad for p in modelo.parameters()):.0f} | Adam {MB(estados):.0f} | ativações {a:.0f}"
    )
```

```text
lote   64: pesos 24 MB | gradientes 24 | Adam 48 | ativações 2
lote 1024: pesos 24 MB | gradientes 24 | Adam 48 | ativações 28
```

Os três primeiros não mudam com o lote. As ativações, sim, e na mesma proporção. Por isso, a primeira reação a um “não coube” é **diminuir o lote** e [acumular gradientes](/conceitos/treinar-mais-rapido-na-gpu).

## A conta por precisão

Um número pode ocupar 4 bytes (*float32*), 2 (*bf16*) ou menos. Para um modelo de 1 bilhão de parâmetros, **sem** as ativações:

```py
def gb(parametros, pesos, gradientes, estados):
    return parametros * (pesos + gradientes + estados) / 1e9

P = 1e9
print(f"inferência em 16 bits:                    {gb(P, 2, 0, 0):>4.0f} GB")
print(f"treino em 32 bits com Adam:               {gb(P, 4, 4, 8):>4.0f} GB")
print(f"precisão mista (pesos e Adam em 32 bits): {gb(P, 4, 4, 8):>4.0f} GB")
print(f"tudo em 16 bits, até o Adam:              {gb(P, 2, 2, 4):>4.0f} GB")
print(
    f"LoRA com 1% treinável, base em 16 bits:   {gb(P, 2, 0, 0) + gb(P * 0.01, 4, 4, 8):>4.1f} GB"
)
```

```text
inferência em 16 bits:                       2 GB
treino em 32 bits com Adam:                 16 GB
precisão mista (pesos e Adam em 32 bits):   16 GB
tudo em 16 bits, até o Adam:                 8 GB
LoRA com 1% treinável, base em 16 bits:    2.2 GB
```

- São **16 bytes por parâmetro** no treino comum. Decore este número.
- A **precisão mista** não reduz essa parte: pesos e Adam seguem em 32 bits, porque os ajustes são pequenos demais para 16. O que ela encolhe são as **ativações**, e o cálculo fica mais rápido.
- O [LoRA](/conceitos/lora) economiza porque só a parte treinável precisa de gradiente e de estado.

## Três saídas

**Recalcular** (*checkpointing* de ativações). Guarde só algumas e refaça o resto na volta. Troca memória por tempo:

```py memoria.py
from torch.utils.checkpoint import checkpoint_sequential
normal, _ = ativacoes(1024)
pouco, _ = ativacoes(1024, lambda x: checkpoint_sequential(modelo, 3, x, use_reentrant=False))
print(f"ativações guardadas na ida: {normal:.0f} MB -> {pouco:.0f} MB")
```

```text
ativações guardadas na ida: 28 MB -> 20 MB
```

A rede foi cortada em três trechos, e os dois primeiros guardam só a entrada. O que falta é refeito durante a volta, um trecho por vez, e isso custa quase outra passada de ida.

**Dividir** (*sharding*). Com quatro máquinas, cada uma guarda um **quarto** dos estados, dos gradientes e dos pesos, e pede o resto às vizinhas na hora de usar. É a ideia do ZeRO e do FSDP, em [paralelismo de treino](/conceitos/paralelismo-de-treino).

**Guardar longe** (*offload*). O que não está em uso vai para a memória comum do computador, ou para o disco, e volta na hora certa. Cabe muito mais, e a viagem é lenta: a ligação entre a memória comum e a GPU leva bem menos dados por segundo que a memória da própria GPU.

| Problema | Tente nesta ordem |
| --- | --- |
| Ativações demais | Lote menor com acúmulo → precisão mista → recalcular |
| Parâmetros demais | LoRA → dividir entre GPUs → offload |

> [!sim] Meça o pico, e não a média
>
> Na GPU, `torch.cuda.max_memory_allocated()` dá o maior valor desde o início. É o pico que derruba o treino.

> [!nao] Descubra o limite com o treino inteiro
>
> Antes, rode **três** passos com o maior lote e a maior entrada possíveis. Se eles passam, os outros devem passar.

> [!atencao] O erro pode vir no segundo passo
>
> O Adam só cria os estados no **primeiro** `step()`. O passo 1 cabe, e o passo 2 estoura, porque agora os estados dividem o espaço com as ativações. Por isso, um passo só não basta como teste.
