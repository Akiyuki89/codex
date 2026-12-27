> [!definicao]
>
> Nesta prática, você faz a rede **memorizar 32 exemplos** para testar o código. Depois, **interrompe** um treino maior, **retoma** do checkpoint e compara com um treino que nunca parou.

> [!analogia] O marcador de página
>
> Você lê um livro e para no meio. Com o **marcador** e as suas **anotações**, continua como se nunca tivesse parado. Só com a lembrança do capítulo, também termina o livro. Mas relê umas páginas, pula outras e chega ao fim por outro caminho.

```animacao
marcador-de-pagina-ml
```

## O desafio

Faça a rede memorizar 32 exemplos. Depois interrompa um treino maior, retome do checkpoint e compare com uma execução contínua.

## 1. Preparar

```py retomar.py
import torch
from torch import nn
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
X, y = torch.tensor(X / 16, dtype=torch.float32), torch.tensor(y)
ordem = torch.randperm(len(X), generator=torch.Generator().manual_seed(0))
Xt, yt, Xv, yv = X[ordem[:1400]], y[ordem[:1400]], X[ordem[1400:]], y[ordem[1400:]]
perda_fn = nn.CrossEntropyLoss()

def criar(semente=39, dropout=0.2, epocas=10):
    torch.manual_seed(semente)
    rede = nn.Sequential(nn.Linear(64, 64), nn.ReLU(), nn.Dropout(dropout), nn.Linear(64, 10))
    otim = torch.optim.Adam(rede.parameters(), lr=3e-3)
    return rede, otim, torch.optim.lr_scheduler.CosineAnnealingLR(otim, T_max=epocas)
```

## 2. Decorar 32 exemplos

Desligue o dropout e insista no mesmo lote:

```py retomar.py
rede, otim, _ = criar(dropout=0.0)
xb, yb = Xt[:32], yt[:32]
for passo in range(301):
    perda = perda_fn(rede(xb), yb)
    otim.zero_grad()
    perda.backward()
    otim.step()
    if passo in (0, 20, 50, 100, 300):
        print(
            f"passo {passo:3}: perda {perda.item():.4f} | acertos {(rede(xb).argmax(1) == yb).sum().item()} de 32"
        )
```

```text
passo   0: perda 2.3071 | acertos 11 de 32
passo  20: perda 1.4644 | acertos 22 de 32
passo  50: perda 0.3017 | acertos 32 de 32
passo 100: perda 0.0280 | acertos 32 de 32
passo 300: perda 0.0032 | acertos 32 de 32
```

A perda começou perto de ln(10) ≈ 2,30, o valor de quem chuta entre dez dígitos, e foi a quase zero. O caminho dados → rede → perda → ajuste **funciona**.

E com um defeito? Vamos embaralhar os rótulos a cada passo, como faria um `Dataset` que devolve o rótulo da linha errada:

```py retomar.py
rede, otim, _ = criar(dropout=0.0)
for passo in range(301):
    perda = perda_fn(rede(xb), yb[torch.randperm(32)])
    otim.zero_grad()
    perda.backward()
    otim.step()
print(f"com rótulos trocados: perda {perda.item():.4f}")
```

```text
com rótulos trocados: perda 2.1992
```

A perda empaca. Nenhuma mensagem de erro apareceu: só este teste denunciou o problema.

## 3. Treino contínuo e treino interrompido

Toda época sorteia uma ordem nova e um dropout novo. O estado precisa cobrir isso.

```py retomar.py
def epocas(rede, otim, plano, de, ate):
    for _ in range(de, ate):
        rede.train()
        for lote in torch.randperm(len(Xt)).split(64):
            perda = perda_fn(rede(Xt[lote]), yt[lote])
            otim.zero_grad()
            perda.backward()
            otim.step()
        plano.step()

def resumo(nome, rede):
    rede.eval()
    with torch.inference_mode():
        z = rede(Xv)
    print(
        f"{nome:<22} perda {perda_fn(z, yv).item():.6f} | acerto {(z.argmax(1) == yv).float().mean().item():.1%}"
    )
    return torch.cat([p.detach().flatten() for p in rede.parameters()])

continuo = criar()
epocas(*continuo, 0, 10)
ref = resumo("contínuo, 10 épocas", continuo[0])

rede, otim, plano = criar()
epocas(rede, otim, plano, 0, 4)
torch.save(
    {
        "epoca": 4,
        "rede": rede.state_dict(),
        "otim": otim.state_dict(),
        "plano": plano.state_dict(),
        "gerador": torch.get_rng_state(),
    },
    "ultimo.pt",
)
_ = resumo("parou na época 4", rede)
del rede, otim, plano  # a luz caiu
```

```text
contínuo, 10 épocas    perda 0.310849 | acerto 93.5%
parou na época 4       perda 0.499962 | acerto 90.4%
```

## 4. Retomar de três jeitos

```py retomar.py
def retomar(partes):
    c = torch.load("ultimo.pt", weights_only=True)
    rede, otim, plano = criar(semente=999)  # programa novo, outra semente
    rede.load_state_dict(c["rede"])
    if "otim" in partes:
        otim.load_state_dict(c["otim"])
    if "plano" in partes:
        plano.load_state_dict(c["plano"])
    if "gerador" in partes:
        torch.set_rng_state(c["gerador"])
    epocas(rede, otim, plano, c["epoca"], 10)
    return rede

for nome, partes in [
    ("estado completo", ("otim", "plano", "gerador")),
    ("sem o gerador", ("otim", "plano")),
    ("só os pesos", ()),
]:
    pesos = resumo(nome, retomar(partes))
    print(
        f"    igual ao contínuo? {torch.equal(ref, pesos)} | maior diferença em um peso: {(ref - pesos).abs().max().item():.4f}"
    )
```

```text
estado completo        perda 0.310849 | acerto 93.5%
    igual ao contínuo? True | maior diferença em um peso: 0.0000
sem o gerador          perda 0.311247 | acerto 93.2%
    igual ao contínuo? False | maior diferença em um peso: 0.0291
só os pesos            perda 0.195696 | acerto 95.2%
    igual ao contínuo? False | maior diferença em um peso: 0.1718
```

## O que concluir

- Com o **estado completo**, o treino retomado é idêntico ao contínuo, peso por peso, até o último dígito.
- **Sem o gerador**, a ordem dos exemplos e o dropout são outros. O resultado é outro treino, tão válido quanto o primeiro.
- **Só com os pesos**, o Adam recomeça sem memória e a taxa volta ao valor inicial.
- Surpresa: a versão “só os pesos” terminou com perda **menor**. A taxa de aprendizado dela voltou ao máximo, e o treino andou mais nas seis épocas finais. Isso não a torna certa: ela seguiu um **plano diferente** do que você escreveu. A pista é que dez épocas eram poucas para este plano.
- Os quatro acertos finais são próximos. Por isso esse defeito passa despercebido: nada quebra, e só a comparação exata o mostra.

## Limitação

A igualdade exata vale para **esta** máquina, com as mesmas versões e threads. Em placa de vídeo, algumas operações somam em ordem variável, e é preciso pedir `torch.use_deterministic_algorithms(True)`, que pode deixar o treino mais lento. E paramos no **fim** de uma época. Parar no meio exige guardar também quais lotes já passaram.

## Vá além

1. Interrompa no meio de uma época. O que mais precisa ir para o checkpoint?
2. Guarde tudo, menos o estado do otimizador. Quanto a perda sobe logo depois de retomar?
3. Escreva a retomada como um teste automático, com 2 épocas e uma parada na primeira.
