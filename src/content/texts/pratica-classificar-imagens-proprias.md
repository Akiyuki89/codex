> [!definicao]
>
> Nesta prática, você treina um classificador de **categorias** com fotos dos seus próprios itens, garante que **fotos do mesmo objeto** não fiquem dos dois lados da divisão e testa o modelo com **outra luz**.

> [!analogia] O álbum de figurinhas
>
> Você tem dez figurinhas **repetidas** do mesmo jogador. Mostra nove a um amigo e pergunta quem é o da décima. Ele acerta! Isso prova que ele sabe reconhecer **atacantes**? Não: ele reconheceu **aquele rosto**. A prova justa usa um atacante que ele nunca viu.

```animacao
album-de-figurinhas-ml
```

## O desafio

Classifique imagens próprias de itens por categoria. Separe fotos do mesmo item físico no mesmo grupo e teste variações de luz.

## 1. Organizar as fotos

```arvore
fotos/
├── caneca/
│   ├── item-01/          # a caneca azul, 6 fotos dela
│   └── item-02/          # outra caneca
├── carta/
└── miniatura/
```

A pasta do **item** é a parte importante: é ela que diz quais fotos são do mesmo objeto. Para o exemplo rodar em qualquer lugar, vamos **desenhar** fotos falsas. Com as suas, pule este passo e mantenha as pastas.

```py fotos.py
import numpy as np
from pathlib import Path
from PIL import Image, ImageDraw

rng = np.random.default_rng(41)

def foto(categoria, cor, fundo, tam):
    """Desenha um item com posição e luz um pouco diferentes a cada foto."""
    im = Image.new("RGB", (32, 32), tuple(fundo))
    d = ImageDraw.Draw(im)
    x, y = 16 + rng.integers(-3, 4, 2)
    if categoria == "caneca":
        d.rectangle([x - tam, y - tam, x + tam - 3, y + tam], fill=tuple(cor))
        d.ellipse([x + tam - 5, y - 4, x + tam + 3, y + 4], outline=tuple(cor), width=2)
    elif categoria == "carta":
        d.rectangle([x - tam + 2, y - tam - 2, x + tam - 2, y + tam + 2], fill=tuple(cor))
    else:
        d.ellipse([x - 4, y - tam - 3, x + 4, y - tam + 5], fill=tuple(cor))
        d.polygon([(x, y - tam), (x - tam, y + tam), (x + tam, y + tam)], fill=tuple(cor))
    a = np.asarray(im).astype(float) * rng.uniform(0.9, 1.1) + rng.normal(0, 12, (32, 32, 3))
    return Image.fromarray(a.clip(0, 255).astype("uint8"))

for categoria in ("caneca", "carta", "miniatura"):
    for item in range(1, 13):
        pasta = Path("fotos", categoria, f"item-{item:02}")
        pasta.mkdir(parents=True)
        cor, fundo, tam = (
            rng.integers(0, 256, 3),
            rng.integers(0, 256, 3),
            int(rng.integers(6, 10)),
        )
        for n in range(6):
            foto(categoria, cor, fundo, tam).save(pasta / f"{n}.png")
print(
    len(list(Path("fotos").rglob("*.png"))),
    "fotos de",
    len(list(Path("fotos").glob("*/*"))),
    "itens",
)
```

```text
216 fotos de 36 itens
```

Cada item tem cor, fundo e tamanho próprios, como na vida real: a **sua** caneca azul em cima da **sua** mesa.

## 2. Ler e dividir de dois jeitos

```py treino.py
import torch
from torch import nn
from sklearn.model_selection import GroupShuffleSplit, ShuffleSplit

arquivos = sorted(Path("fotos").rglob("*.png"))
nomes = sorted({a.parts[-3] for a in arquivos})
X = torch.stack(
    [
        torch.from_numpy(np.asarray(Image.open(a).convert("RGB").resize((32, 32))).copy())
        for a in arquivos
    ]
)
X = X.permute(0, 3, 1, 2).float() / 255  # (fotos, cor, altura, largura)
y = torch.tensor([nomes.index(a.parts[-3]) for a in arquivos])
item = ["/".join(a.parts[-3:-1]) for a in arquivos]  # caneca/item-01

divisoes = {
    "foto a foto": ShuffleSplit(5, test_size=0.25, random_state=0),
    "por item": GroupShuffleSplit(5, test_size=0.25, random_state=0),
}
partes = lambda nome: list(divisoes[nome].split(X, y, item if nome == "por item" else None))

for nome in divisoes:
    tr, te = partes(nome)[0]
    repetidos = {item[i] for i in tr} & {item[i] for i in te}
    print(
        f"{nome:<12} treino {len(tr)} | teste {len(te)} | itens nos dois lados: {len(repetidos)}"
    )
```

```text
foto a foto  treino 162 | teste 54 | itens nos dois lados: 32
por item     treino 162 | teste 54 | itens nos dois lados: 0
```

## 3. Treinar e comparar

```py treino.py
def luz(x, brilho=(0.4, 1.4), contraste=(0.6, 1.3)):
    """Sorteia brilho e contraste para cada foto do lote."""
    b = torch.empty(len(x), 1, 1, 1).uniform_(*brilho)
    c = torch.empty(len(x), 1, 1, 1).uniform_(*contraste)
    m = x.mean((1, 2, 3), keepdim=True)
    return (((x - m) * c + m) * b).clamp(0, 1)

def treinar(tr, variar_luz, passos=250):
    torch.manual_seed(0)
    b = lambda e, s: [
        nn.Conv2d(e, s, 3, padding=1),
        nn.BatchNorm2d(s),
        nn.ReLU(),
        nn.MaxPool2d(2),
    ]
    rede = nn.Sequential(
        *b(3, 16), *b(16, 32), *b(32, 32), nn.Flatten(), nn.Dropout(0.3), nn.Linear(32 * 16, 3)
    )
    otim = torch.optim.AdamW(rede.parameters(), lr=2e-3)
    for _ in range(passos):
        i = torch.tensor(tr)[torch.randint(0, len(tr), (32,))]
        xb = luz(X[i]) if variar_luz else X[i]
        otim.zero_grad()
        nn.functional.cross_entropy(rede(xb * 2 - 1), y[i]).backward()
        otim.step()
    return rede.eval()

@torch.inference_mode()
def acerto(rede, te, muda=lambda x: x):
    return (rede(muda(X[te]) * 2 - 1).argmax(1) == y[te]).float().mean().item()

for nome in divisoes:
    notas = [acerto(treinar(tr, False), te) for tr, te in partes(nome)]
    print(
        f"{nome:<12} acerto médio {np.mean(notas):.1%} | por divisão:",
        " ".join(f"{n:.0%}" for n in notas),
    )
```

```text
foto a foto  acerto médio 100.0% | por divisão: 100% 100% 100% 100% 100%
por item     acerto médio 61.9% | por divisão: 59% 69% 52% 56% 74%
```

Foto a foto, **100%**. Por item, pouco mais de **60%**. O primeiro número é a figurinha repetida: a rede decorou “fundo verde com coisa roxa é a carta 7”. O segundo é o que vai acontecer com um item que ela nunca viu. Só ele interessa.

## 4. Mudar a luz

O teste usa os mesmos itens novos, com a foto escurecida ou estourada:

```py treino.py
luzes = {
    "normal": lambda x: x,
    "escura (35%)": lambda x: x * 0.35,
    "estourada (180%)": lambda x: (x * 1.8).clamp(0, 1),
    "amarelada": lambda x: x * torch.tensor([1.0, 0.85, 0.5]).view(3, 1, 1),
}
r = {True: [], False: []}
for tr, te in partes("por item"):
    for variar in r:
        rede = treinar(tr, variar)
        r[variar].append([acerto(rede, te, f) for f in luzes.values()])
print(f"{'luz no teste':<18} treino comum | treino com luz variada")
for nome, a, b in zip(luzes, np.mean(r[False], 0), np.mean(r[True], 0)):
    print(f"{nome:<18} {a:12.1%} | {b:.1%}")
```

```text
luz no teste       treino comum | treino com luz variada
normal                    61.9% | 77.0%
escura (35%)              28.5% | 69.6%
estourada (180%)          51.5% | 73.7%
amarelada                 50.4% | 68.9%
```

Duas lições de uma vez. O modelo treinado com luz variada caiu **pouco** no escuro, enquanto o comum foi parar no nível de quem chuta entre três categorias. E ele ganhou também na **luz normal**: variar o brilho atrapalhou a decoreba de cores e empurrou a rede para a **forma**.

## O que concluir

- A divisão por item mudou a conclusão de “está pronto” para “ainda erra muito”. O modelo era o mesmo.
- O aumento de dados certo imita o que muda na vida real. Aqui, a luz.
- Com nota por divisão variando tanto, uma única divisão poderia contar qualquer história. Use várias e mostre a faixa.

## Limitação

As fotos são desenhos: três formas com cor chapada. Fotos de verdade têm sombra, reflexo e objetos cobertos, e pedem um modelo [pré-treinado](/conceitos/cnn-resnet-e-vision-transformer). Mesmo com fotos reais, 36 itens dão um teste de 9 itens por divisão: um item a mais ou a menos mexe vários pontos na nota.

## Vá além

1. Tire 6 fotos de 10 objetos seus, monte as pastas e troque só o passo 1.
2. Fotografe todas as canecas sobre a mesma mesa e as cartas sobre outra. O modelo aprende a categoria ou a **mesa**? Teste trocando os fundos.
3. Acrescente “amarelada” ao treino e veja se a última linha melhora sem piorar as outras.
