> [!definicao]
>
> **Depurar um treino** é medir o que passa por **cada camada** até achar onde o sinal some, estoura ou vira **NaN** (*not a number*, o resultado de uma conta impossível). A rede raramente dá erro: ela só para de aprender.

> [!analogia] O encanador e a casa sem água
>
> Falta água no chuveiro. O encanador não quebra a parede toda. Ele abre os **registros** um por um: na rua tem pressão, na caixa tem, no corredor **não tem**. O entupimento está entre os dois últimos. Ele achou porque **mediu em vários pontos**.

```animacao
encanador-e-a-casa-ml
```

## Gradientes que somem ou explodem

Lembre que a volta **multiplica** inclinações. Muitas menores que 1 dão quase zero; muitas maiores que 1 dão um número gigante. O tamanho do gradiente de uma camada se mede pela **norma**: um número só que resume o quanto ele é grande.

```py medir.py
import torch
from torch import nn

def rede_funda(ativacao, camadas=10, n=64):
    torch.manual_seed(0)
    blocos = [nn.Linear(n, n) if i % 2 == 0 else ativacao() for i in range(2 * camadas)]
    return nn.Sequential(*blocos, nn.Linear(n, 1))

def normas(rede, x):
    rede.zero_grad()
    rede(x).pow(2).mean().backward()
    n = [p.grad.norm().item() for nome, p in rede.named_parameters() if nome.endswith("weight")]
    return f"primeira {n[0]:.1e} | do meio {n[len(n) // 2]:.1e} | última {n[-1]:.1e}"

x = torch.randn(128, 64, generator=torch.Generator().manual_seed(1))
print("sigmoid:", normas(rede_funda(nn.Sigmoid), x))
print("ReLU:   ", normas(rede_funda(nn.ReLU), x))
grande = rede_funda(nn.ReLU)
with torch.no_grad():
    for p in grande.parameters():
        p.mul_(8)
print("pesos ×8:", normas(grande, x))
```

```text
sigmoid: primeira 2.2e-10 | do meio 2.6e-05 | última 5.3e-01
ReLU:    primeira 3.3e-05 | do meio 1.2e-03 | última 1.0e-01
pesos ×8: primeira 5.9e+10 | do meio 2.5e+11 | última 6.0e+11
```

Na rede com sigmoid, a última camada recebe um recado normal, e a primeira, quase nada. Ela vai ficar parada. Com ReLU, a perda no caminho é bem menor, embora exista: a inicialização padrão do `nn.Linear` é mais tímida que a [He](/conceitos/backpropagation). Com pesos grandes, todas recebem números absurdos.

| Sintoma | Tente |
| --- | --- |
| Some nas primeiras camadas | ReLU ou GELU, inicialização He, normalização, [conexão residual](/conceitos/rede-neural-densa) |
| Explode | Taxa de aprendizado menor, **corte do gradiente**, inicialização correta |

O **corte** (*gradient clipping*) encolhe o gradiente inteiro quando a norma passa de um limite. A direção continua a mesma:

```py medir.py
antes = nn.utils.clip_grad_norm_(grande.parameters(), max_norm=1.0)
depois = torch.stack([p.grad.norm() for p in grande.parameters()]).norm()
print(f"norma total: {antes:.1e} -> {depois:.2f}")
```

```text
norma total: 1.3e+12 -> 1.00
```

Ele fica entre o `backward()` e o `step()`.

## NaN, saturação e escala da perda

O **NaN** contamina: uma conta com ele dá NaN, e em um passo a rede inteira está perdida. Os berços mais comuns:

```py
zero = torch.tensor(0.0)
print(
    "log(0):",
    torch.log(zero).item(),
    "| 0/0:",
    (zero / zero).item(),
    "| inf - inf:",
    (torch.exp(torch.tensor(100.0)) * 0 + float("inf") - float("inf")).item(),
)
```

```text
log(0): -inf | 0/0: nan | inf - inf: nan
```

Para achar o **primeiro** lugar, ligue o detector. Ele é lento; use só para investigar:

```py
import warnings

warnings.filterwarnings("ignore")
with torch.autograd.set_detect_anomaly(True):
    p = torch.tensor([0.0, 0.5], requires_grad=True)
    (p.sqrt() * 0).sum().backward()  # a inclinação da raiz em zero é infinita
```

```text
RuntimeError: Function 'SqrtBackward0' returned nan values in its 0th output.
```

A mensagem dá o nome da conta culpada: a raiz. A cura é somar um pouquinho: `(p + 1e-8).sqrt()`.

**Saturação** é a ativação presa na ponta. A tanh de 5 e a tanh de 50 são quase 1, e ali a inclinação é praticamente zero:

```py
v = torch.tensor([0.5, 5.0, 50.0], requires_grad=True)
torch.tanh(v).sum().backward()
print("inclinação da tanh em 0,5, 5 e 50:", [f"{g:.1e}" for g in v.grad.tolist()])
```

```text
inclinação da tanh em 0,5, 5 e 50: ['7.9e-01', '1.8e-04', '0.0e+00']
```

A causa típica é entrada **sem normalização**: preço em reais, imagem de 0 a 255.

**Escala da perda**: se o alvo é o faturamento em reais, o erro ao quadrado está na casa dos milhões, e o gradiente vai junto. Normalize o alvo e desfaça a conta na saída.

## Normas, histogramas e hooks

Um **hook** é um registro instalado na camada: uma função sua que roda toda vez que os dados passam por ali. Serve para desenhar um **histograma** do que sai de cada uma:

```py
def espiar(nome):
    def registro(modulo, entrada, saida):
        barras = torch.histc(saida, bins=12, min=0, max=1)
        desenho = "".join(" .:-=+*#%@"[int(b)] for b in (barras / barras.max() * 9))
        print(f"{nome:<10} [{desenho}] entre exemplos: desvio {saida.std(0).mean():.4f}")

    return registro

rede = rede_funda(nn.Sigmoid, camadas=5)
ganchos = [
    m.register_forward_hook(espiar(f"camada {i // 2 + 1}"))
    for i, m in enumerate(rede)
    if isinstance(m, nn.Sigmoid)
]
_ = rede(x)
for g in ganchos:
    g.remove()  # desinstale ao terminar
```

```text
camada 1   [  .-*%@*-.  ] entre exemplos: desvio 0.1341
camada 2   [    -*@-    ] entre exemplos: desvio 0.0184
camada 3   [    :@*=.   ] entre exemplos: desvio 0.0026
camada 4   [    :#@:    ] entre exemplos: desvio 0.0004
camada 5   [    :@@:    ] entre exemplos: desvio 0.0001
```

O desenho é o histograma, de 0 à esquerda até 1 à direita: `@` é onde há mais valores. O **desvio entre exemplos** diz o quanto a camada muda de um exemplo para outro. Ele despenca a cada camada. No fim, os 128 exemplos dão **quase a mesma saída**: a informação sobre quem é quem morreu no caminho.

> [!sim] A ordem da investigação
>
> 1. Olhe um lote com os olhos. 2. Confira a perda inicial. 3. Decore [32 exemplos](/conceitos/pratica-interromper-e-retomar). 4. Meça normas por camada. 5. Só então mexa na arquitetura.

> [!nao] Cortar gradiente para esconder defeito
>
> O corte segura um tranco ocasional. Se ele age em **todos** os passos, a taxa está alta ou os dados estão fora de escala. Anote a norma antes do corte e veja com que frequência ela passa do limite.

> [!atencao] Perda parada em um valor conhecido é uma pista
>
> Ficou em ln(número de classes)? A rede está chutando por igual: rótulos embaralhados, taxa alta demais ou entrada zerada. Ficou na perda de prever sempre a média? A mesma suspeita, versão regressão.
