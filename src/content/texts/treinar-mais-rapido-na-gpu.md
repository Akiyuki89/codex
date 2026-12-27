> [!definicao]
>
> **Acelerar** um treino é tirar a espera do caminho: usar a **GPU** (placa de vídeo) para contas em massa, **números menores** quando a precisão sobra e **medição** para achar o que está segurando tudo.

> [!analogia] A gráfica do outro lado da cidade
>
> A impressora de casa faz uma folha por vez. A **gráfica** imprime mil de uma vez, mas fica longe, e o **motoboy** cobra a viagem. Para três folhas, imprima em casa. Para dez mil, mande tudo em **uma viagem só**. Mandar folha por folha é o pior dos mundos: a gráfica parada, esperando a moto.

```animacao
grafica-do-outro-lado-ml
```

## CPU, GPU e transferências

A **CPU** tem poucos núcleos, rápidos e versáteis. A **GPU** tem milhares de unidades menores fazendo a **mesma conta** em dados diferentes. Multiplicar matrizes é esse caso.

Só que os dados saem da memória do computador e **viajam** até a memória da placa. Três cuidados:

```py
device = "cuda" if torch.cuda.is_available() else "cpu"
rede = rede.to(device)                                      # uma vez, antes de criar o otimizador
carregador = DataLoader(dados, batch_size=256, num_workers=4, pin_memory=True)

for xb, yb in carregador:
    xb, yb = xb.to(device, non_blocking=True), yb.to(device, non_blocking=True)
    ...
    soma += perda.detach()                                  # fica na placa: não para a fila
print(soma.item())                                          # uma viagem só, no fim
```

- **`pin_memory`** deixa o lote em uma área da memória que a placa lê direto.
- **`non_blocking`** manda a cópia e segue o trabalho.
- **`.item()`** e `print(perda)` no meio do laço obrigam a CPU a **esperar** a placa terminar.

Este trecho pede uma placa NVIDIA e não foi executado aqui. Os exemplos seguintes rodam em qualquer computador.

A GPU trabalha em fila: a chamada volta **antes** de a conta acabar. Para cronometrar, chame `torch.cuda.synchronize()` antes de olhar o relógio.

## Precisão mista: FP16, BF16 e escalonamento

Um número `float32` ocupa 4 bytes. Os de 16 bits ocupam 2: metade da memória, e contas mais rápidas nas placas que têm suporte. O que se perde?

```py
import torch

for tipo in (torch.float32, torch.float16, torch.bfloat16):
    i = torch.finfo(tipo)
    v = torch.tensor([1.001, 1e-8, 70000.0]).to(tipo).tolist()
    print(
        f"{str(tipo):<15} maior {i.max:.1e} | 1,001 vira {v[0]:.4f} | 1e-8 vira {v[1]:.1e} | 70 mil vira {v[2]:.0f}"
    )
```

```text
torch.float32   maior 3.4e+38 | 1,001 vira 1.0010 | 1e-8 vira 1.0e-08 | 70 mil vira 70000
torch.float16   maior 6.6e+04 | 1,001 vira 1.0010 | 1e-8 vira 0.0e+00 | 70 mil vira inf
torch.bfloat16  maior 3.4e+38 | 1,001 vira 1.0000 | 1e-8 vira 1.0e-08 | 70 mil vira 70144
```

- **FP16** guarda bem os detalhes e tem **alcance curto**: o gradiente pequeno virou **zero**, e 70 mil virou infinito.
- **BF16** tem o alcance do FP32 e poucos dígitos: 1,001 virou 1.

**Precisão mista** junta os dois mundos: os pesos ficam em 32 bits, as multiplicações de matriz rodam em 16, e as contas delicadas, como a perda, voltam para 32. O `autocast` escolhe sozinho:

```py
from torch import nn
rede = nn.Linear(512, 512)
x = torch.randn(64, 512)
with torch.autocast("cpu", dtype=torch.bfloat16):
    saida = rede(x)
    perda = nn.functional.mse_loss(saida, x)
print("pesos:", rede.weight.dtype, "| saída:", saida.dtype, "| perda:", perda.dtype)
```

```text
pesos: torch.float32 | saída: torch.bfloat16 | perda: torch.float32
```

Com **FP16**, falta resolver o gradiente que vira zero. O **escalonamento da perda** multiplica a perda por um número grande antes da volta e divide os gradientes depois. O `GradScaler` faz isso:

```py
escala = torch.amp.GradScaler("cuda")
with torch.autocast("cuda", dtype=torch.float16):
    perda = perda_fn(rede(xb), yb)
escala.scale(perda).backward()          # perda multiplicada, gradiente cabe no FP16
escala.step(otim)                       # desfaz a multiplicação e pula o passo se houver inf ou NaN
escala.update()                         # ajusta o multiplicador
```

Também é código de placa, não executado aqui. Se ela aceita **BF16**, prefira: o alcance é grande, e o `GradScaler` não é necessário.

## Acúmulo de gradientes e profiling

Quer lote de 256 e só cabem 64? Faça **quatro voltas** e um só `step`. O `backward` [soma](/conceitos/autograd-no-pytorch), então basta dividir a perda por 4:

```py
torch.manual_seed(0)
rede = nn.Sequential(nn.Linear(20, 32), nn.ReLU(), nn.Linear(32, 1)).double()
x, y = torch.randn(256, 20).double(), torch.randn(256, 1).double()

nn.functional.mse_loss(rede(x), y).backward()                     # lote de 256
inteiro = rede[0].weight.grad.clone()
rede.zero_grad()
for xb, yb in zip(x.split(64), y.split(64)):                      # quatro de 64
    (nn.functional.mse_loss(rede(xb), yb) / 4).backward()
print("mesmo gradiente?", torch.allclose(inteiro, rede[0].weight.grad))
```

```text
mesmo gradiente? True
```

A memória é a de 64, e o gradiente é o de 256. Com BatchNorm não fica igual, porque ela enxerga só o pedaço.

E onde o tempo está indo? Não adivinhe: **meça** com o *profiler*.

```py
from torch.profiler import profile, ProfilerActivity

rede = nn.Sequential(nn.Linear(512, 2048), nn.ReLU(), nn.Linear(2048, 10))
x = torch.randn(256, 512)
rede(x).sum().backward()                                          # aquecimento
with profile(activities=[ProfilerActivity.CPU]) as prof:
    for _ in range(20):
        rede(x).sum().backward()
total = sum(e.self_cpu_time_total for e in prof.key_averages())
for e in sorted(prof.key_averages(), key=lambda e: -e.self_cpu_time_total)[:4]:
    print(f"{e.key:<28} {e.self_cpu_time_total / total:4.0%} do tempo | {e.count} vezes")
```

```text
aten::mm                      38% do tempo | 60 vezes
aten::addmm                   32% do tempo | 40 vezes
aten::clamp_min                7% do tempo | 20 vezes
aten::threshold_backward       7% do tempo | 20 vezes
```

O `aten::addmm` é a multiplicação de matriz mais a soma do bias, e o `aten::mm`, a multiplicação da volta. Se no topo aparecesse a cópia de dados ou a leitura do disco, trocar de placa não ajudaria.

> [!nao] Comprar placa antes de medir
>
> Com a GPU ociosa esperando o disco, uma placa melhor só espera mais rápido. Olhe o uso dela com `nvidia-smi`. Se fica baixo, mexa primeiro no [carregamento](/conceitos/dataset-e-dataloader).

> [!atencao] Falta de memória tem ordem de remédios
>
> Diminua o lote e compense com acúmulo. Depois, ligue a precisão mista. Depois, reduza o tamanho da entrada: imagem menor, texto mais curto. Trocar de máquina é o último passo.
