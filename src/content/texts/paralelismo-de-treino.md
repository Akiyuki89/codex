> [!definicao]
>
> **Treino distribuído** é usar várias GPUs, ou várias máquinas, num treino só. Há duas famílias: dividir os **dados** (cada um com uma cópia do modelo) e dividir o **modelo** (cada um com um pedaço dele).

> [!analogia] Quatro amigos e mil convites
>
> Mil convites para dobrar, envelopar e selar. Jeito um: cada amigo faz **250 convites inteiros**. Jeito dois: uma **fila**, em que o primeiro dobra, o segundo envelopa e o terceiro sela. Jeito três: o convite é um **cartaz gigante**, e dois precisam dobrar a mesma folha juntos. O melhor depende do que não cabe na mesa: muitos convites ou um convite enorme.

```animacao
mil-convites-ml
```

## DDP: dividir os dados

É o primeiro a tentar. Cada processo recebe uma fatia do lote, calcula os **seus** gradientes e troca com os outros para fazer a **média**. Todos dão o mesmo passo, e as cópias continuam idênticas.

O `DistributedDataParallel` (DDP) do PyTorch faz isso. Funciona também entre processos na CPU, com o comunicador `gloo`. Vamos conferir se dois processos dão o **mesmo** resultado que um:

```py ddp.py
import torch, torch.distributed as dist
from torch import nn
from torch.nn.parallel import DistributedDataParallel as DDP

def treinar(modelo, X, y, passos=20):
    otim = torch.optim.SGD(modelo.parameters(), lr=0.1)
    for _ in range(passos):
        otim.zero_grad()
        nn.functional.mse_loss(modelo(X), y).backward()
        otim.step()
    return modelo

dist.init_process_group("gloo")
eu, total = dist.get_rank(), dist.get_world_size()

torch.manual_seed(78)  # todos começam iguais
X = torch.randn(256, 8)
y = X.sum(1, keepdim=True) + 0.1 * torch.randn(256, 1)
nova = lambda: (torch.manual_seed(0), nn.Linear(8, 1))[1]

meu = slice(eu * 256 // total, (eu + 1) * 256 // total)  # a minha fatia dos dados
m = treinar(DDP(nova()), X[meu], y[meu])
print(
    f"processo {eu}: {meu.stop - meu.start} exemplos, primeiro peso {m.module.weight[0, 0].item():.5f}",
    flush=True,
)

dist.barrier()
if eu == 0:
    sozinho = treinar(nova(), X, y)  # um processo, lote inteiro
    print(
        "maior diferença para o treino sozinho:",
        f"{(sozinho.weight - m.module.weight).abs().max().item():.0e}",
    )
dist.destroy_process_group()
```

```bash
python -m torch.distributed.run --standalone --nproc_per_node=2 ddp.py 2>/dev/null | sort
```

```text
maior diferença para o treino sozinho: 0e+00
processo 0: 128 exemplos, primeiro peso 1.00487
processo 1: 128 exemplos, primeiro peso 1.00487
```

`torch.distributed.run` é o programa por trás do comando `torchrun`. Ele inicia os processos e diz a cada um quem ele é (`rank`) e quantos são (`world_size`).

Três cuidados:

- Num treino de verdade, use o `DistributedSampler`, para as fatias não se repetirem, e chame `set_epoch` a cada época.
- O **lote total** cresce com o número de processos. A [taxa de aprendizado](/conceitos/taxa-de-aprendizado-e-convergencia) pode precisar de ajuste.
- Existe também o antigo `DataParallel`, com um processo só. A documentação do PyTorch recomenda o DDP mesmo numa máquina só.

## FSDP e ZeRO: dividir também a memória

No DDP, cada GPU guarda **tudo**: pesos, gradientes e estados repetidos. O artigo do **ZeRO** propôs acabar com a repetição em três níveis:

| Nível | O que é repartido |
| --- | --- |
| ZeRO-1 | Estados do otimizador |
| ZeRO-2 | Estados e gradientes |
| ZeRO-3 | Estados, gradientes e pesos |

O **FSDP** do PyTorch segue a ideia do nível 3. Antes de usar uma camada, os processos juntam os pesos dela. Depois, soltam. Na versão atual, a função é `fully_shard`:

```py fsdp.py
import torch, torch.distributed as dist
from torch import nn
from torch.distributed.device_mesh import init_device_mesh
from torch.distributed.fsdp import fully_shard

dist.init_process_group("gloo")
eu = dist.get_rank()
mesh = init_device_mesh("cpu", (dist.get_world_size(),))
torch.manual_seed(0)
modelo = nn.Sequential(nn.Linear(512, 512), nn.ReLU(), nn.Linear(512, 512))
inteiro = sum(p.numel() for p in modelo.parameters())

for camada in modelo:
    if isinstance(camada, nn.Linear):
        fully_shard(camada, mesh=mesh)  # uma camada por vez
fully_shard(modelo, mesh=mesh)
otim = torch.optim.Adam(modelo.parameters(), lr=1e-3)  # o otimizador vem DEPOIS

torch.manual_seed(eu)
x = torch.randn(32, 512)
for _ in range(3):
    otim.zero_grad()
    perda = modelo(x).pow(2).mean()
    perda.backward()
    otim.step()
meus = sum(p.to_local().numel() for p in modelo.parameters())
estados = sum(
    s["exp_avg"].to_local().numel() + s["exp_avg_sq"].to_local().numel()
    for s in otim.state.values()
)
print(
    f"processo {eu}: guarda {meus} de {inteiro} pesos e {estados} números do Adam", flush=True
)
dist.destroy_process_group()
```

```bash
python -m torch.distributed.run --standalone --nproc_per_node=2 fsdp.py 2>/dev/null | sort
```

```text
processo 0: guarda 262656 de 525312 pesos e 525312 números do Adam
processo 1: guarda 262656 de 525312 pesos e 525312 números do Adam
```

Metade para cada um. O preço é a **comunicação**: os pesos viajam a cada camada, na ida e na volta.

## Dividir o próprio cálculo

**Paralelismo tensorial.** Uma matriz enorme é cortada, e cada GPU multiplica o seu pedaço. No fim, juntam-se as partes:

```py
import torch
torch.manual_seed(0)
W, x = torch.randn(6, 4), torch.randn(4)
partes = [pedaco @ x for pedaco in W.chunk(2)]               # cada GPU com metade das linhas
print("igual à conta inteira:", torch.allclose(torch.cat(partes), W @ x))
```

```text
igual à conta inteira: True
```

Exige conversa em **toda** camada, e por isso fica entre GPUs ligadas por um cabo muito rápido, dentro da mesma máquina.

**Pipeline.** A rede é cortada em etapas, como a fila dos convites. Com o lote inteiro de uma vez, uma GPU trabalha e as outras olham. Com **microlotes**, a fila enche:

```py
def tempo(etapas, microlotes): return etapas + microlotes - 1       # em "turnos"
for m in (1, 4, 16):
    print(f"{m:>2} microlotes em 4 etapas: {tempo(4, m):>2} turnos, ocupação {m / tempo(4, m):.0%}")
```

```text
 1 microlotes em 4 etapas:  4 turnos, ocupação 25%
 4 microlotes em 4 etapas:  7 turnos, ocupação 57%
16 microlotes em 4 etapas: 19 turnos, ocupação 84%
```

| O que não cabe | Use |
| --- | --- |
| Nada, só está demorado | **DDP** |
| O modelo com gradientes e estados | **FSDP** ou ZeRO |
| Uma camada sozinha | **Tensorial** |
| O modelo é enorme e há muitas máquinas | Uma combinação dos três |

> [!sim] Esgote uma GPU antes
>
> Precisão mista, lote bem escolhido e leitura de dados rápida podem dobrar a velocidade sem nenhuma máquina a mais.

> [!nao] Salve o checkpoint em todos os processos ao mesmo arquivo
>
> Com DDP, só o processo 0 grava. Com FSDP, use as funções próprias para juntar os pedaços.

> [!atencao] Um processo atrasado atrasa todos
>
> A média dos gradientes espera o **último**. Uma máquina com disco lento dita o ritmo das outras sete. E, se um processo cai no meio da troca, os outros ficam esperando em silêncio. Configure um tempo limite.
