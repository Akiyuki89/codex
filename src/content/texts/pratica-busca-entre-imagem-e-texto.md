> [!definicao]
>
> Nesta prática, você cria uma **busca cruzada**: escreve uma frase e recebe a imagem, ou mostra a imagem e recebe a frase. As imagens são **suas**, desenhadas por código, e a nota é o **Recall@5** nos dois sentidos.

> [!analogia] O cardápio em outra língua
>
> Você viaja e recebe dois cardápios: um só com **fotos** e outro só com **nomes** numa língua que não conhece. Depois de algumas refeições, já sabe que aquela palavra é “frango” e aquela é “picante”. Então chega um prato **novo**, “frango picante”, e você aponta a foto certa, porque aprendeu as **partes**.

```animacao
cardapio-em-outra-lingua-ml
```

## O desafio

Use imagens próprias e legendas para criar uma busca cruzada. Teste texto para imagem e imagem para texto com Recall@5.

## 1. As imagens e as legendas

Cada desenho tem forma, cor, tamanho e lugar. São 4 × 4 × 2 × 4 = 128 combinações. **32** delas ficam fora do treino: o modelo nunca as verá juntas.

```py desenhos.py
import random, numpy as np, torch
from PIL import Image, ImageDraw

FORMAS = {
    "círculo": ["círculo", "disco"],
    "quadrado": ["quadrado", "bloco"],
    "triângulo": ["triângulo", "cone"],
    "cruz": ["cruz", "sinal de mais"],
}
CORES = {
    "vermelho": (220, 40, 40),
    "azul": (40, 80, 220),
    "verde": (40, 170, 70),
    "amarelo": (235, 200, 40),
}
TAMANHOS = {"pequeno": 5, "grande": 9}
LUGARES = {
    "em cima à esquerda": (10, 10),
    "em cima à direita": (22, 10),
    "embaixo à esquerda": (10, 22),
    "embaixo à direita": (22, 22),
}

def desenhar(forma, cor, tam, lugar, r):
    fundo = r.randint(225, 255)
    im = Image.new("RGB", (32, 32), (fundo,) * 3)
    d = ImageDraw.Draw(im)
    x, y = (v + r.randint(-1, 1) for v in LUGARES[lugar])
    t = TAMANHOS[tam] + r.randint(-1, 0)
    c = tuple(max(0, min(255, v + r.randint(-20, 20))) for v in CORES[cor])
    if forma == "círculo":
        d.ellipse([x - t, y - t, x + t, y + t], fill=c)
    elif forma == "quadrado":
        d.rectangle([x - t, y - t, x + t, y + t], fill=c)
    elif forma == "triângulo":
        d.polygon([(x, y - t), (x - t, y + t), (x + t, y + t)], fill=c)
    else:
        e = t // 3
        d.rectangle([x - t, y - e, x + t, y + e], fill=c)
        d.rectangle([x - e, y - t, x + e, y + t], fill=c)
    return im

def legenda(forma, cor, tam, lugar, r):
    f = r.choice(FORMAS[forma])
    return r.choice(
        [
            f"{f} {cor} {tam} {lugar}",
            f"{lugar}, um {f} {tam} e {cor}",
            f"desenho {tam}: {f} {cor} {lugar}",
        ]
    )

combos = [(f, c, t, l) for f in FORMAS for c in CORES for t in TAMANHOS for l in LUGARES]
random.Random(77).shuffle(combos)
teste, treino = combos[:32], combos[32:]
r = random.Random(0)
print(len(treino), "combinações no treino,", len(teste), "no teste")
for c in teste[:3]:
    print("  ", legenda(*c, r))
```

```text
96 combinações no treino, 32 no teste
   embaixo à direita, um cone pequeno e azul
   em cima à esquerda, um triângulo pequeno e azul
   em cima à direita, um cone grande e vermelho
```

Para usar fotos suas, troque `desenhar` por `Image.open(caminho).convert("RGB").resize((32, 32))` e escreva uma legenda para cada uma. Com poucas dezenas de fotos, o treino do zero não funciona, e o caminho está em “Vá além”.

## 2. As duas redes

```py miniclip.py
from torch import nn
from torch.nn import functional as F
import re

palavras = lambda t: re.findall(r"\w+", t.lower())
vocab = {
    p: i + 1
    for i, p in enumerate(
        sorted(
            {
                p
                for c in treino
                for s in range(12)
                for p in palavras(legenda(*c, random.Random(s)))
            }
        )
    )
}

def textos(ts):
    M = torch.zeros(len(ts), 16, dtype=torch.long)  # 0 = vazio ou palavra desconhecida
    for i, t in enumerate(ts):
        ids = [vocab.get(p, 0) for p in palavras(t)][:16]
        M[i, : len(ids)] = torch.tensor(ids)
    return M

def imagens(ims):
    return (
        torch.tensor(np.stack([np.asarray(im) for im in ims]), dtype=torch.float32).permute(
            0, 3, 1, 2
        )
        / 127.5
        - 1
    )

class MiniClip(nn.Module):
    def __init__(self, dim=64):
        super().__init__()
        c = lambda a, b: nn.Sequential(
            nn.Conv2d(a, b, 3, stride=2, padding=1), nn.BatchNorm2d(b), nn.ReLU()
        )
        self.img = nn.Sequential(
            c(3, 24), c(24, 48), c(48, 64), nn.Flatten(), nn.Linear(64 * 16, dim)
        )
        self.emb = nn.Embedding(len(vocab) + 1, 64, padding_idx=0)
        self.txt = nn.Sequential(nn.Linear(64, 128), nn.ReLU(), nn.Linear(128, dim))
        self.escala = nn.Parameter(torch.tensor(2.0))  # exp(escala) = 1 ÷ temperatura

    def forward(self, x, t):
        return F.normalize(self.img(x), dim=1), F.normalize(self.txt(self.emb(t).sum(1)), dim=1)

torch.manual_seed(77)
modelo = MiniClip()
print(len(vocab), "palavras |", sum(p.numel() for p in modelo.parameters()), "parâmetros")
```

```text
25 palavras | 122913 parâmetros
```

O encoder de texto **soma** os vetores das palavras e ignora a ordem. Para estas legendas, basta.

## 3. O treino

Em cada passo, um lote com desenhos novos. A tabela foto × frase precisa acertar a diagonal nos dois sentidos:

```py miniclip.py
r = random.Random(1)
otim = torch.optim.AdamW(modelo.parameters(), lr=2e-3)
modelo.train()
for passo in range(1, 501):
    lote = r.sample(treino, 64)  # combinações todas diferentes
    a, b = modelo(
        imagens([desenhar(*c, r) for c in lote]), textos([legenda(*c, r) for c in lote])
    )
    tabela = a @ b.T * modelo.escala.exp()
    certo = torch.arange(len(lote))
    perda = (F.cross_entropy(tabela, certo) + F.cross_entropy(tabela.T, certo)) / 2
    otim.zero_grad()
    perda.backward()
    otim.step()
    if passo in (1, 100, 500):
        print(f"passo {passo}: perda {perda.item():.2f}")
```

```text
passo 1: perda 4.30
passo 100: perda 0.25
passo 500: perda 0.01
```

## 4. A busca, nos dois sentidos

A galeria tem as **128** combinações, com desenhos novos. As 32 consultas são só as **inéditas**. No acaso, o Recall@5 é 5 ÷ 128, perto de 4%.

```py buscar.py
modelo.eval()
r = random.Random(2)
todos = teste + treino
ims, legs = [desenhar(*c, r) for c in todos], [legenda(*c, r) for c in todos]
with torch.no_grad():
    A, B = modelo(imagens(ims), textos(legs))
S = A @ B.T

def recall(S, k, n=len(teste)):
    topo = S[:n].topk(k, dim=1).indices
    return (topo == torch.arange(n)[:, None]).any(1).float().mean().item()

for nome, M in (("texto → imagem", S.T), ("imagem → texto", S)):
    print(f"{nome}: Recall@1 {recall(M, 1):.2f} | Recall@5 {recall(M, 5):.2f}")
```

```text
texto → imagem: Recall@1 0.94 | Recall@5 1.00
imagem → texto: Recall@1 0.78 | Recall@5 1.00
```

## 5. Usar e olhar os erros

```py buscar.py
def procurar(frase, k=3):
    with torch.no_grad():
        _, t = modelo(imagens(ims[:1]), textos([frase]))
    return [
        (" ".join(todos[i]), round(v, 2))
        for v, i in zip(*[z.tolist() for z in (A @ t[0]).topk(k)])
    ]

for f in ("disco azul grande embaixo à direita", "algo amarelo", "disco roxo"):
    print(f"{f!r}")
    [print("  ", *x) for x in procurar(f)]

erros = {k: 0 for k in ("forma", "cor", "tamanho", "lugar")}
for i, j in enumerate(S.T[:32].argmax(1).tolist()):
    for nome, x, y in zip(erros, todos[i], todos[j]):
        erros[nome] += x != y
print("\nno 1º lugar, o que saiu trocado em 32 consultas:", erros)
```

```text
'disco azul grande embaixo à direita'
   círculo azul grande embaixo à direita 0.97
   cruz azul grande embaixo à direita 0.56
   quadrado azul grande embaixo à direita 0.54
'algo amarelo'
   círculo amarelo grande embaixo à esquerda 0.63
   quadrado amarelo grande embaixo à esquerda 0.62
   triângulo amarelo grande embaixo à esquerda 0.46
'disco roxo'
   círculo amarelo pequeno embaixo à direita 0.56
   círculo vermelho pequeno embaixo à esquerda 0.54
   círculo verde pequeno embaixo à direita 0.53

no 1º lugar, o que saiu trocado em 32 consultas: {'forma': 2, 'cor': 0, 'tamanho': 1, 'lugar': 0}
```

## O que concluir

- O par certo ficou entre os cinco primeiros em todas as 32 consultas, nos dois sentidos, contra 4% do acaso. E eram combinações **inéditas**: o modelo aprendeu as partes.
- O Recall@1 é mais duro e mostra diferença entre os sentidos. Se a sua tela mostra **uma** resposta, é ele que importa.
- Nas buscas por texto, os poucos erros foram de forma e de tamanho, nunca de cor ou lugar. Num desenho de 10 pixels, um disco e um quadrado se parecem.
- “Disco roxo” devolveu discos de outras cores, com notas perto de 0,55. A palavra não existia no vocabulário e foi ignorada. A busca **sempre** responde algo: defina uma nota mínima para dizer “não encontrei”.

## Limitação

Desenhos de 32 × 32 com um objeto só são um mundo de brinquedo, e as legendas usam um vocabulário fechado. Nada garante que isto funcione em fotos. A galeria também é pequena: com 100 mil imagens, o Recall@5 cairia. E cada imagem tem **uma** legenda certa, enquanto na vida real várias serviriam.

## Vá além

1. Para fotos de verdade, troque as duas redes por um CLIP pronto. Procure um **multilíngue**, com licença compatível, e repita a mesma avaliação com 100 fotos suas.
2. Ponha **dois** objetos por imagem. “Círculo azul e cruz verde” e “círculo verde e cruz azul” têm as mesmas palavras: o encoder que soma vai confundir?
3. Compare com buscar só pelas palavras da legenda ([BM25](/conceitos/bag-of-words-tf-idf-e-bm25)). Quando a imagem já tem uma boa legenda, vale a pena usar o vetor?

> [!atencao] Combinação nova é o teste que importa
>
> Se as mesmas combinações estivessem no treino e no teste, bastaria decorar 128 pares. Separe **combinações**, e não arquivos. Com fotos reais, o equivalente é deixar a mesma cena, tirada de dois ângulos, toda de um lado só.
