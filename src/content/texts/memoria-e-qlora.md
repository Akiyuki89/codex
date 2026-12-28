> [!definicao]
>
> **QLoRA** é LoRA sobre um modelo base guardado em **4 bits** por peso. A base encolhe umas quatro vezes em relação a 16 bits, e só o adaptador, pequeno, é treinado.

> [!analogia] Desenhar com dezesseis lápis
>
> A foto original tem milhões de cores. Você só tem **16 lápis**. De perto, cada ponto fica um pouco errado. De longe, dá para reconhecer tudo, e o estojo cabe no bolso. Quem escolhe bem os 16 tons, com mais opções onde a foto tem mais cor, erra menos. Quatro bits são isso: 16 valores possíveis para cada peso.

```animacao
dezesseis-lapis-ml
```

## Ativações, gradientes e estados do otimizador

Durante o treino, a memória tem quatro donos:

| Dono | O que é | Tamanho |
| --- | --- | --- |
| **Pesos** | O modelo | Parâmetros × bytes |
| **Gradientes** | A direção de correção de cada peso **treinado** | Igual aos pesos treinados |
| **Estados do otimizador** | O Adam guarda **dois** números por peso treinado | O dobro dos pesos treinados |
| **Ativações** | Os resultados de cada camada, guardados para a volta | Cresce com o **lote** e o **comprimento** |

Faça a conta dos três primeiros, para um modelo de 7 bilhões de parâmetros e um adaptador de 20 milhões:

```py
bi, GB = 1e9, 1e9
base, adaptador = 7 * bi, 0.02 * bi
treinavel = lambda n: n * 4 * (1 + 1 + 2) / GB            # 4 bytes: o peso, o gradiente e 2 do Adam
print(f"ajuste completo, 32 bits:   {treinavel(base):6.1f} GB")
print(f"LoRA, base em 16 bits:      {base * 2 / GB + treinavel(adaptador):6.1f} GB")
print(f"QLoRA, base em 4 bits:      {base * 0.5 / GB + treinavel(adaptador):6.1f} GB")
```

```text
ajuste completo, 32 bits:    112.0 GB
LoRA, base em 16 bits:        14.3 GB
QLoRA, base em 4 bits:         3.8 GB
```

O LoRA elimina gradientes e estados de quase tudo. O QLoRA ataca o que sobrou: a própria base. As **ativações** ficam de fora desta conta, e nenhum dos dois as reduz.

## Quantização dos pesos base em QLoRA

**Quantizar** é trocar cada número por um de poucos valores permitidos. Com 4 bits, são 2⁴ = 16. Os pesos de uma rede se concentram perto do zero, e daí vem a ideia do formato **NF4**: pôr mais níveis onde há mais pesos.

```py
import numpy as np
from scipy.stats import norm

rng = np.random.default_rng(63)
pesos = rng.normal(0, 0.02, 64 * 2000)
pesos[::500] *= 6  # alguns pesos bem maiores

iguais = np.linspace(-1, 1, 16)  # 16 lápis espaçados por igual
normais = norm.ppf(np.linspace(0.03, 0.97, 16))
normais /= normais[-1]  # mais lápis perto do zero

def quantizar(w, niveis, bloco):
    w = w.reshape(-1, bloco)
    escala = np.abs(w).max(1, keepdims=True)  # uma escala por bloco
    codigo = np.abs(w[..., None] / escala[..., None] - niveis).argmin(-1)  # número de 0 a 15
    return (niveis[codigo] * escala).ravel()

for nome, niveis, bloco in (
    ("iguais, uma escala só", iguais, pesos.size),
    ("iguais, blocos de 64", iguais, 64),
    ("estilo NF4, blocos de 64", normais, 64),
):
    erro = np.sqrt(np.mean((quantizar(pesos, niveis, bloco) - pesos) ** 2)) / pesos.std()
    print(f"{nome:<26} erro médio: {erro:.0%} do tamanho típico de um peso")
```

```text
iguais, uma escala só      erro médio: 63% do tamanho típico de um peso
iguais, blocos de 64       erro médio: 12% do tamanho típico de um peso
estilo NF4, blocos de 64   erro médio: 10% do tamanho típico de um peso
```

Duas ideias, dois ganhos: uma escala por **bloco** impede que um peso gigante estrague todos, e os níveis bem escolhidos erram menos. O código acima imita a ideia, e não os valores exatos do NF4.

No QLoRA, a base em 4 bits **não é treinada**: seria impossível dar um passo pequeno com só 16 valores. Na hora da conta, cada camada é aberta em 16 bits, usada e descartada. O adaptador, em precisão maior, também ajuda a compensar o erro do arredondamento.

Com as bibliotecas, fica assim. **Este trecho não foi executado aqui**: baixa um modelo grande, e pede uma GPU para valer a pena.

```py
import torch
from peft import LoraConfig, get_peft_model, prepare_model_for_kbit_training
from transformers import AutoModelForCausalLM, BitsAndBytesConfig  # pip install bitsandbytes

quatro_bits = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_use_double_quant=True,  # comprime também as escalas
    bnb_4bit_compute_dtype=torch.bfloat16,
)  # precisão na hora da conta
modelo = AutoModelForCausalLM.from_pretrained(
    "organizacao/modelo", quantization_config=quatro_bits
)
modelo = prepare_model_for_kbit_training(modelo)  # liga o checkpointing, entre outros
modelo = get_peft_model(
    modelo, LoraConfig(r=16, lora_alpha=32, target_modules="all-linear", task_type="CAUSAL_LM")
)
```

## Gradient checkpointing e tamanho de lote efetivo

Para calcular os gradientes, a volta precisa das ativações da ida. O **gradient checkpointing** guarda só a entrada de cada bloco e **recalcula** o meio quando precisar. Cada linha abaixo roda em um processo separado, para medir o pico de verdade:

```py pico.py
import resource, sys, time, torch, torch.nn as nn
from torch.utils.checkpoint import checkpoint

torch.manual_seed(63)
blocos = nn.ModuleList(
    nn.Sequential(nn.Linear(256, 1024), nn.GELU(), nn.Linear(1024, 256)) for _ in range(16)
)
memoria = lambda: resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024  # pico em MB
x = torch.randn(4096, 256)
antes, t = memoria(), time.perf_counter()
for b in blocos:
    x = checkpoint(b, x, use_reentrant=False) if sys.argv[1] == "com" else b(x)
x.square().mean().backward()
print(
    f"{sys.argv[1]} checkpointing: +{memoria() - antes:.0f} MB, {time.perf_counter() - t:.2f} s"
)
```

```bash
python pico.py sem
python pico.py com
```

```text
sem checkpointing: +618 MB, 1.27 s
com checkpointing: +265 MB, 2.25 s
```

A memória despencou, e o tempo subiu, porque cada bloco é calculado duas vezes. Os números mudam a cada máquina; a troca é sempre essa.

O outro truque trata do lote. Se só cabem 8 exemplos, faça quatro lotes de 8, **some os gradientes** e dê um passo só. O **lote efetivo** é 32:

```py
import torch, torch.nn as nn

torch.manual_seed(63)
x, y, rede = torch.randn(32, 10), torch.randn(32, 1), nn.Linear(10, 1)

nn.functional.mse_loss(rede(x), y).backward()  # um lote de 32
de_uma_vez = rede.weight.grad.clone()
rede.zero_grad()
for i in range(0, 32, 8):  # quatro lotes de 8
    (nn.functional.mse_loss(rede(x[i : i + 8]), y[i : i + 8]) / 4).backward()  # divide por 4!
print("mesmo gradiente:", torch.allclose(de_uma_vez, rede.weight.grad, atol=1e-6))
```

```text
mesmo gradiente: True
```

Esquecer a divisão deixa o passo quatro vezes maior. E, em texto, os lotes têm números diferentes de tokens-alvo: a conta exata divide pelo total de **tokens**, e não pelo de lotes.

| Falta memória e… | Tente |
| --- | --- |
| Os pesos já não cabem | QLoRA, ou um modelo menor |
| Cabe, e estoura no lote | Lote menor com acumulação, depois checkpointing |
| Estoura só em textos longos | Limite o comprimento, depois checkpointing |

> [!sim] Meça antes de cortar
>
> Rode um passo e olhe o pico. Muitas vezes, o vilão é um único texto de 8 mil tokens no meio de textos de 200.

> [!nao] Quantizar porque todo mundo quantiza
>
> Se a base cabe em 16 bits, LoRA comum evita o erro do arredondamento e costuma treinar mais rápido.

> [!atencao] A conta sempre sai otimista
>
> Some as ativações, o que a biblioteca da GPU reserva para si e a fragmentação. Se a sua conta de pesos ocupa mais de uns dois terços da placa, conte com aperto.
