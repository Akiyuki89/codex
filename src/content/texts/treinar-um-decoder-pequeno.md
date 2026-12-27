> [!definicao]
>
> Aqui você treina, **do zero**, um [decoder](/conceitos/familias-de-transformers) que escreve **letra por letra**, e o compara com o adversário mais humilde possível, o **modelo de bigramas**, que só olha para a letra anterior.

> [!analogia] O bebê que balbucia
>
> Primeiro sai “bababa”: sons soltos. Depois, sílabas da língua que ele ouve em casa. Um dia, “água!”. Meses depois, frases. Ninguém explicou gramática. Você nota o progresso porque ele tenta **a mesma coisa** várias vezes: “qué áua”, “qué água”, “quero água”. E, se ele só repete a propaganda da TV inteira, **decorou**, e não aprendeu a falar.

```animacao
bebe-que-balbucia-ml
```

## O texto e o adversário de bigramas

O texto são recados de uma oficina, montados por sorteio. Cada recado é um **documento**, e o separamos antes de tudo.

```py texto.py
import random, torch
from torch import nn

random.seed(47)
quem, quando = ["ana", "bruno", "carla", "davi", "elisa", "fabio"], [
    "hoje cedo",
    "na terça",
    "depois do almoço",
    "no fim do dia",
    "amanhã",
]
peca, estado = ["o freio", "o pneu", "o farol", "o motor", "o banco"], [
    "faz barulho",
    "está gasto",
    "não funciona",
    "precisa de troca",
]
fim = [
    "ligue antes de mexer",
    "pode trocar sem avisar",
    "mande o preço primeiro",
    "deixe a chave no balcão",
]
recado = (
    lambda: f"{random.choice(quem)} passou {random.choice(quando)}. {random.choice(peca)} {random.choice(estado)}. {random.choice(fim)}.\n"
)
docs = sorted({recado() for _ in range(900)})
random.shuffle(docs)
corte = int(len(docs) * 0.9)
letras = sorted(set("".join(docs)))
num = {c: i for i, c in enumerate(letras)}
treino, valida = (
    torch.tensor([num[c] for d in ds for c in d]) for ds in (docs[:corte], docs[corte:])
)
print(
    len(docs),
    "recados |",
    len(letras),
    "letras diferentes |",
    len(treino),
    "de treino,",
    len(valida),
    "de validação",
)
print(docs[0], end="")
```

```text
752 recados | 28 letras diferentes | 47815 de treino, 5375 de validação
bruno passou hoje cedo. o farol precisa de troca. mande o preço primeiro.
```

O **bigrama** é uma tabela: depois de “q”, quantas vezes veio “u”? Somamos 1 em tudo para nenhum par ter chance zero.

```py texto.py
V = len(letras)
contagem = torch.ones(V, V)
contagem.index_put_((treino[:-1], treino[1:]), torch.ones(len(treino) - 1), accumulate=True)
chance = contagem / contagem.sum(1, keepdim=True)
print(
    f"bigramas: perda na validação {-chance[valida[:-1], valida[1:]].log().mean():.3f} | chute uniforme {torch.log(torch.tensor(float(V))):.3f}"
)

g = torch.Generator().manual_seed(0)
s = [num["a"]]
for _ in range(60):
    s.append(torch.multinomial(chance[s[-1]], 1, generator=g).item())
print(repr("".join(letras[i] for i in s)))
```

```text
bigramas: perda na validação 1.760 | chute uniforme 3.332
'aviro basoca.\nemo destáz nhocãoncir. amarou e fasalcão a ncis'
```

As duplas de letras são plausíveis, e as palavras, inventadas. Uma memória de **uma letra** não vai além disso.

## O decoder, do zero

```py decoder.py
class Bloco(nn.Module):
    def __init__(self, n, cabecas):
        super().__init__()
        self.cabecas, self.n1, self.n2 = cabecas, nn.LayerNorm(n), nn.LayerNorm(n)
        self.qkv, self.saida = nn.Linear(n, 3 * n), nn.Linear(n, n)
        self.mlp = nn.Sequential(nn.Linear(n, 4 * n), nn.GELU(), nn.Linear(4 * n, n))

    def forward(self, x):
        b, t, n = x.shape
        q, k, v = (
            a.view(b, t, self.cabecas, -1).transpose(1, 2)
            for a in self.qkv(self.n1(x)).chunk(3, -1)
        )
        x = x + self.saida(
            nn.functional.scaled_dot_product_attention(q, k, v, is_causal=True)
            .transpose(1, 2)
            .reshape(b, t, n)
        )
        return x + self.mlp(self.n2(x))

class Decoder(nn.Module):
    def __init__(self, vocab, n=64, camadas=2, cabecas=4, janela=64):
        super().__init__()
        self.janela, self.emb, self.pos = (
            janela,
            nn.Embedding(vocab, n),
            nn.Embedding(janela, n),
        )
        self.blocos, self.norma, self.saida = (
            nn.Sequential(*[Bloco(n, cabecas) for _ in range(camadas)]),
            nn.LayerNorm(n),
            nn.Linear(n, vocab),
        )

    def forward(self, ids):
        h = self.emb(ids) + self.pos(torch.arange(ids.shape[1]))
        return self.saida(self.norma(self.blocos(h)))

    @torch.no_grad()
    def escrever(self, comeco, quantas=60, semente=0):
        g = torch.Generator().manual_seed(semente)
        s = [num[c] for c in comeco]
        for _ in range(quantas):
            logits = self(torch.tensor([s[-self.janela :]]))[0, -1]
            s.append(torch.multinomial(logits.softmax(0), 1, generator=g).item())
        return "".join(letras[i] for i in s)

print("pesos:", sum(p.numel() for p in Decoder(V).parameters()))
```

```text
pesos: 107804
```

É o [bloco Transformer](/conceitos/bloco-transformer) duas vezes, com posições aprendidas.

## Curvas e amostras fixas

A cada etapa, três janelas: perda no **treino**, perda na **validação** e uma **amostra** com o mesmo começo e a mesma semente.

```py decoder.py
def lote(dados, n=32, janela=64):
    i = torch.randint(0, len(dados) - janela - 1, (n,))
    return torch.stack([dados[a : a + janela] for a in i]), torch.stack(
        [dados[a + 1 : a + janela + 1] for a in i]
    )

def medir(modelo, dados, vezes=10):
    with torch.no_grad():
        return (
            sum(
                nn.functional.cross_entropy(modelo(x).flatten(0, 1), y.flatten()).item()
                for x, y in (lote(dados) for _ in range(vezes))
            )
            / vezes
        )

def treinar(dados, marcos, mostrar=True):
    torch.manual_seed(47)
    m = Decoder(V)
    otim = torch.optim.AdamW(m.parameters(), lr=3e-3)
    for passo in range(max(marcos) + 1):
        if passo in marcos and mostrar:
            print(
                f"passo {passo:4} | treino {medir(m, dados):.3f} | validação {medir(m, valida):.3f} | {m.escrever('ana ', 44)!r}"
            )
        x, y = lote(dados)
        perda = nn.functional.cross_entropy(m(x).flatten(0, 1), y.flatten())
        otim.zero_grad()
        perda.backward()
        nn.utils.clip_grad_norm_(m.parameters(), 1.0)
        otim.step()
    return m

modelo = treinar(treino, (0, 50, 150, 400, 800))
```

```text
passo    0 | treino 3.468 | validação 3.472 | 'ana tl.iab\ncçcz\nrjhooe\nog iaçt\ncãágjirjlzejáveri'
passo   50 | treino 1.701 | validação 1.709 | 'ana dero bande pr. o de prima po ancir. amaro bi'
passo  150 | treino 0.410 | validação 0.421 | 'ana pncho. oteis de o tr sia. o podeiro preiro e'
passo  400 | treino 0.170 | validação 0.172 | 'ana terça. o farol faz barulho. pode trocar sem '
passo  800 | treino 0.159 | validação 0.164 | 'ana passou na terça. o freio faz barulho. pode t'
```

Olhe as amostras de cima para baixo: ruído, sílabas, palavras, frases. É o bebê. E as duas perdas caíram **juntas**.

## Memorização

Agora treine com só **8 recados** e veja a outra história:

```py decoder.py
poucos = torch.tensor([num[c] for d in docs[:8] for c in d])
decorou = treinar(poucos, (0, 100, 800))

def copiado(texto, fonte):
    """Tamanho do maior trecho do texto que existe, igualzinho, na fonte."""
    return max(
        j - i
        for i in range(len(texto))
        for j in range(i, len(texto) + 1)
        if texto[i:j] in fonte
    )

def novos(m, ds):
    gerados = [l for l in m.escrever("\n", 1200, semente=1).split("\n")[1:-1]]
    return f"{len(gerados)} recados gerados, {sum(l + chr(10) in ds for l in gerados)} são cópias do treino"

print("treinado com muitos:", novos(modelo, set(docs[:corte])))
print("treinado com 8:     ", novos(decorou, set(docs[:8])))
print(
    "maior trecho copiado:", copiado(decorou.escrever("ana ", 150), "".join(docs[:8])), "letras"
)
```

```text
passo    0 | treino 3.485 | validação 3.472 | 'ana tl.iab\ncçcz\nrjhooe\nog iaçt\ncãágjirjlzejáveri'
passo  100 | treino 0.706 | validação 1.448 | 'ana passou ndeu o o o o pneu freunãonhaz ba. ba.'
passo  800 | treino 0.066 | validação 1.264 | 'ana passou amanhã. o banco faz barulho. mande o '
treinado com muitos: 17 recados gerados, 3 são cópias do treino
treinado com 8:      17 recados gerados, 13 são cópias do treino
maior trecho copiado: 147 letras
```

Com 8 recados, a perda de treino foi quase a zero, e a de validação parou longe. Dos 17 recados que esse modelo gerou, 13 são cópias.

E as 3 cópias do modelo treinado com muitos? São esperadas. Os moldes permitem 2.400 recados diferentes, e 676 estão no treino: quem **inventar** direito acerta um deles em cerca de 28% das vezes, ou uns 5 em 17. Antes de gritar “decorou”, calcule quanto se repetiria **por acaso**.

> [!sim] Fixe o começo, a semente e a temperatura das amostras
>
> Amostras com sorteios diferentes não se comparam: uma pode parecer melhor por sorte. Guarde-as em um arquivo, ao lado das perdas.

> [!atencao] Tamanho certo é o que cabe na sua paciência
>
> Antes de aumentar o modelo, confira se o pequeno aprende. Se ele não vence os bigramas, o defeito está nos dados ou no código, e um modelo dez vezes maior só demora mais para mostrar isso.
