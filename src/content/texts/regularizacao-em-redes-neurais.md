> [!definicao]
>
> **Regularização** é tudo o que dificulta a vida da rede no treino para que ela **aprenda o padrão** em vez de **decorar os exemplos**. A **normalização**, prima dela, mantém os números das camadas em uma faixa saudável.

> [!analogia] O vôlei com desfalque
>
> A técnica tira **dois jogadores sorteados** a cada treino. Ninguém pode depender só do craque, e todo mundo aprende a receber, levantar e atacar. No dia do jogo, entram **todos**, e o time está mais forte. Isso é o dropout.

```animacao
volei-com-desfalque-ml
```

## Dropout e weight decay

O **dropout** zera uma parte dos valores, sorteada a cada passo. Só no treino:

```py
import torch
from torch import nn

torch.manual_seed(7)
drop = nn.Dropout(0.5)
x = torch.ones(8)
drop.train()
print("treino 1:", drop(x).tolist())
print("treino 2:", drop(x).tolist())
drop.eval()
print("previsão:", drop(x).tolist())
```

```text
treino 1: [2.0, 2.0, 0.0, 0.0, 0.0, 0.0, 2.0, 0.0]
treino 2: [0.0, 0.0, 2.0, 2.0, 2.0, 2.0, 2.0, 0.0]
previsão: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0]
```

Os que sobraram viraram 2, e não 1. Com metade desligada, a soma cairia pela metade; dobrar os restantes mantém a média igual nos dois modos. Valores entre 0,1 e 0,3 são um começo comum. Esqueceu o `rede.eval()`? A previsão vai sair sorteada.

O **weight decay** (decaimento dos pesos) encolhe cada peso um pouquinho a cada passo. Peso só fica grande se os dados insistirem. É a ideia da [ridge](/conceitos/regularizacao-ridge-e-lasso):

```py
torch.manual_seed(0)
w0 = torch.tensor([4.0, -2.0, 0.5])
for decay in (0.0, 0.1):
    w = nn.Parameter(w0.clone())
    otim = torch.optim.AdamW([w], lr=0.1, weight_decay=decay)
    for _ in range(100):
        otim.zero_grad()
        (w * 0).sum().backward()
        otim.step()  # gradiente zero: só o decaimento age
    print(f"decay {decay}: {[round(v, 3) for v in w.tolist()]}")
```

```text
decay 0.0: [4.0, -2.0, 0.5]
decay 0.1: [1.464, -0.732, 0.183]
```

Use **`AdamW`**. No `Adam` comum, o decaimento entra misturado com o gradiente e perde força nos pesos que se mexem muito. É costume deixar biases e normalizações **fora** do decaimento.

## BatchNorm e LayerNorm

As duas deixam os números com média perto de 0 e desvio perto de 1, o que ajuda o treino a andar. A diferença é **com quem** cada número é comparado.

```text
              coluna 1   coluna 2   coluna 3
exemplo 1        ·          ·          ·     ← LayerNorm: a linha, um exemplo só
exemplo 2        ·          ·          ·
exemplo 3        ·          ·          ·
                 ↑ BatchNorm: a coluna, o lote inteiro
```

```py
x = torch.tensor([[1.0, 10.0, 100.0], [2.0, 20.0, 200.0], [3.0, 30.0, 300.0]])
arruma = lambda t: [[round(v, 2) for v in linha] for linha in t.tolist()]
print("BatchNorm:", arruma(nn.BatchNorm1d(3)(x)))
print("LayerNorm:", arruma(nn.LayerNorm(3)(x)))
```

```text
BatchNorm: [[-1.22, -1.22, -1.22], [0.0, -0.0, -0.0], [1.22, 1.22, 1.22]]
LayerNorm: [[-0.81, -0.6, 1.41], [-0.81, -0.6, 1.41], [-0.81, -0.6, 1.41]]
```

Na BatchNorm, as três colunas ficaram na mesma escala. Na LayerNorm, cada linha foi arrumada por conta própria, e as três saíram iguais: aqui, uma linha é múltiplo da outra.

| | BatchNorm | LayerNorm |
| --- | --- | --- |
| Depende do lote? | Sim. Sofre com lotes pequenos | Não |
| Muda entre treino e previsão? | Sim: guarda médias para usar no `eval()` | Não |
| Onde aparece | Redes de imagem | [Transformers](/conceitos/bloco-transformer) e sequências |

## Aumento de dados e early stopping

**Aumento de dados** (*data augmentation*) cria versões novas do mesmo exemplo: empurrar a foto um pixel, mudar o brilho, somar ruído. A regra é uma só: **a resposta certa não pode mudar**. Um gato espelhado continua gato. Um “6” de cabeça para baixo vira “9”.

**Early stopping** (parada antecipada) é parar quando a validação deixa de melhorar. Vamos treinar com só 200 dígitos, para a rede ter vontade de decorar:

```py
from sklearn.datasets import load_digits

X, y = load_digits(return_X_y=True)
X, y = torch.tensor(X / 16, dtype=torch.float32), torch.tensor(y)
ordem = torch.randperm(len(X), generator=torch.Generator().manual_seed(1))
Xt, yt, Xv, yv = X[ordem[:200]], y[ordem[:200]], X[ordem[200:]], y[ordem[200:]]

def empurrar(x):  # desloca cada imagem até 1 pixel
    img = nn.functional.pad(x.view(-1, 8, 8), (1, 1, 1, 1))
    cantos = torch.randint(0, 3, (len(x), 2)).tolist()
    return torch.stack([im[a : a + 8, b : b + 8] for im, (a, b) in zip(img, cantos)]).flatten(1)

torch.manual_seed(9)
Xtorto = empurrar(Xv)  # validação fora do centro

def treinar(aumentar, paciencia=15, limite=300):
    torch.manual_seed(0)
    rede = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, 10))
    otim = torch.optim.AdamW(rede.parameters(), lr=3e-3)
    melhor = (9.0, 0, 0.0)
    for epoca in range(1, limite + 1):
        for i in torch.randperm(200).split(32):
            perda = nn.functional.cross_entropy(
                rede(empurrar(Xt[i]) if aumentar else Xt[i]), yt[i]
            )
            otim.zero_grad()
            perda.backward()
            otim.step()
        with torch.no_grad():
            z = rede(Xv)
            v = nn.functional.cross_entropy(z, yv).item()
        if v < melhor[0]:
            torto = (rede(Xtorto).argmax(1) == yv).float().mean().item()
            melhor = (v, epoca, (z.argmax(1) == yv).float().mean().item(), torto)
        elif epoca - melhor[1] >= paciencia:
            break
    return melhor, epoca

for nome, a in [("sem aumento", False), ("com aumento", True)]:
    (v, ep, acerto, torto), parou = treinar(a)
    print(
        f"{nome}: melhor época {ep:3}, parou na {parou:3} | acerto no centro {acerto:.1%} | fora do centro {torto:.1%}"
    )
```

```text
sem aumento: melhor época  39, parou na  54 | acerto no centro 92.7% | fora do centro 37.0%
com aumento: melhor época 154, parou na 169 | acerto no centro 91.9% | fora do centro 89.6%
```

O resultado ensina algo. Com a validação de sempre, em que todo dígito está **centralizado**, o aumento não ajudou. Quando os dígitos chegam um pouco fora do lugar, ele faz toda a diferença. Aumento de dados vale a pena quando imita uma variação que **vai acontecer de verdade**.

A **paciência** é quantas épocas esperar sem melhora. Curta demais, para em um soluço da curva. Longa demais, gasta máquina à toa. Guarde o [melhor checkpoint](/conceitos/checkpoints-no-pytorch), e não o último.

> [!sim] Comece sem regularização nenhuma
>
> Primeiro faça a rede **conseguir** decorar o treino. Depois acrescente uma trava por vez e olhe a validação. Travar uma rede que nem aprendeu só piora.

> [!atencao] Mais dados valem mais que qualquer truque
>
> Dropout e companhia são remendos para a falta de exemplos. Se der para rotular mais algumas centenas de casos reais, meça primeiro o que elas trazem com uma [curva de aprendizado](/conceitos/curvas-de-aprendizado-e-ablacao).
