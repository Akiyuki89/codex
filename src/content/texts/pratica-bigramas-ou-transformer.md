> [!definicao]
>
> Nesta prática, você treina um **modelo de caracteres** com os **seus textos** e o compara com **bigramas**, usando a **mesma tokenização** e o **mesmo conjunto reservado**.

> [!analogia] O jogo da forca
>
> A palavra é `_ Q _ _ _ _ _`. Quem só conta letras chuta “a” em qualquer casa, porque é comum. Quem olha a **vizinha** já sabe: depois de Q vem **U**. Quem olha a palavra **toda** e o tema “na oficina” diz: “EQUIPAR!”. Mais contexto, menos chutes. Para a disputa ser justa, todos jogam com a **mesma palavra**.

```animacao
jogo-da-forca-ml
```

## O desafio

Treine um modelo de caracteres em texto próprio. Compare com bigramas usando a mesma tokenização e o mesmo conjunto reservado.

## 1. O texto

Ponha os seus `.txt` na pasta `meus_textos/`, um documento por arquivo: e-mails seus, notas, posts. Para o exemplo rodar em qualquer máquina, criamos um diário fictício:

```py texto.py
import random
from pathlib import Path

random.seed(48)
r = random.choice
partes = {
    "dia": ["segunda", "terça", "quarta", "quinta", "sexta"],
    "tempo": ["choveu muito", "fez sol", "o vento derrubou o vaso", "a rua ficou sem luz"],
    "fez": [
        "consertei a bicicleta",
        "cozinhei feijão",
        "li um capítulo",
        "escrevi para a minha irmã",
        "lavei o quintal",
    ],
    "com": [
        "com calma",
        "na correria",
        "ouvindo rádio",
        "junto com o Pedro",
        "antes do almoço",
    ],
    "fim": [
        "Dormi cedo.",
        "Fiquei contente.",
        "Amanhã continuo.",
        "Preciso comprar café.",
        "O gato sumiu de novo.",
    ],
}
Path("meus_textos").mkdir(exist_ok=True)
for i in range(120):
    linhas = [
        f"Na {r(partes['dia'])} {r(partes['tempo'])}. Eu {r(partes['fez'])} {r(partes['com'])} e depois {r(partes['fez'])}. {r(partes['fim'])}"
        for _ in range(random.randint(2, 5))
    ]
    Path("meus_textos", f"{i:03}.txt").write_text("\n".join(linhas) + "\n", encoding="utf-8")
print(Path("meus_textos/000.txt").read_text(encoding="utf-8"))
```

```text
Na terça o vento derrubou o vaso. Eu lavei o quintal na correria e depois escrevi para a minha irmã. Fiquei contente.
Na terça choveu muito. Eu escrevi para a minha irmã na correria e depois cozinhei feijão. O gato sumiu de novo.
Na sexta fez sol. Eu escrevi para a minha irmã na correria e depois consertei a bicicleta. Dormi cedo.
Na quinta choveu muito. Eu cozinhei feijão junto com o Pedro e depois cozinhei feijão. Fiquei contente.
```

## 2. Dividir por arquivo e tokenizar

```py dados.py
import unicodedata, torch
from torch import nn

docs = [
    unicodedata.normalize("NFC", p.read_text(encoding="utf-8"))
    for p in sorted(Path("meus_textos").glob("*.txt"))
]
random.Random(0).shuffle(docs)
a, b = int(len(docs) * 0.8), int(len(docs) * 0.9)
FIM, DESC = "\x03", "\x00"  # fim de documento e letra desconhecida
letras = [DESC, FIM] + sorted(set("".join(docs[:a])))  # vocabulário só do treino
num = {c: i for i, c in enumerate(letras)}
V = len(letras)
codificar = lambda ds: torch.tensor([num.get(c, 0) for d in ds for c in d + FIM])
treino, valida, teste = codificar(docs[:a]), codificar(docs[a:b]), codificar(docs[b:])
print(f"{V} símbolos | treino {len(treino)} | validação {len(valida)} | teste {len(teste)}")
```

```text
40 símbolos | treino 36454 | validação 4305 | teste 4252
```

O vocabulário sai **só do treino**. Uma letra inédita no teste vira “desconhecida” para os dois modelos.

## 3. Os adversários de tabela

O bigrama olha 1 letra para trás. Vamos incluir versões que olham 2, 4 e 8, para saber se a rede ganha por ser rede ou só por ter **mais memória**.

```py tabelas.py
from collections import Counter, defaultdict

class Tabela:
    """Olha `ordem` letras para trás. Mistura com a tabela menor quando viu pouco aquele contexto."""

    def __init__(self, dados, ordem, forca=1.0):
        d = dados.tolist()
        self.ordem, self.forca = ordem, forca
        self.menor = Tabela(dados, ordem - 1, forca) if ordem else None
        self.vezes = defaultdict(Counter)
        for i in range(ordem, len(d)):
            self.vezes[tuple(d[i - ordem : i])][d[i]] += 1

    def chance(self, antes, prox):
        base = self.menor.chance(antes, prox) if self.menor else 1 / V
        c = self.vezes.get(tuple(antes[len(antes) - self.ordem :]), {})
        return (c.get(prox, 0) + self.forca * base) / (sum(c.values()) + self.forca)

INICIO = 64  # todos são avaliados a partir da mesma letra

def perda_tabela(t, dados):
    d = dados.tolist()
    return -sum(
        torch.log(torch.tensor([t.chance(d[i - 8 : i], d[i]) for i in range(INICIO, len(d))]))
    ).item() / (len(d) - INICIO)

tabelas = {f"olha {k} letra{'s' * (k > 1)}": Tabela(treino, k) for k in (1, 2, 4, 8)}
for nome, t in tabelas.items():
    print(f"{nome:<15} validação {perda_tabela(t, valida):.3f}")
```

```text
olha 1 letra    validação 1.862
olha 2 letras   validação 0.758
olha 4 letras   validação 0.143
olha 8 letras   validação 0.105
```

## 4. O decoder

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
    def __init__(self, n=64, camadas=2):
        super().__init__()
        self.emb, self.pos = nn.Embedding(V, n), nn.Embedding(INICIO, n)
        self.corpo = nn.Sequential(
            *[Bloco(n, 4) for _ in range(camadas)], nn.LayerNorm(n), nn.Linear(n, V)
        )

    def forward(self, ids):
        return self.corpo(self.emb(ids) + self.pos(torch.arange(ids.shape[1])))

@torch.no_grad()
def perda_rede(m, dados):
    """Prevê cada letra, a partir da 64ª, olhando as 64 anteriores."""
    x = dados.unfold(0, INICIO + 1, 1)
    return sum(
        nn.functional.cross_entropy(m(p[:, :-1])[:, -1], p[:, -1], reduction="sum").item()
        for p in x.split(256)
    ) / len(x)

torch.manual_seed(48)
rede = Decoder()
otim = torch.optim.AdamW(rede.parameters(), lr=3e-3)
melhor = (9.0, None)
for passo in range(1, 601):
    i = torch.randint(0, len(treino) - INICIO - 1, (32,))
    x = torch.stack([treino[k : k + INICIO + 1] for k in i])
    perda = nn.functional.cross_entropy(rede(x[:, :-1]).flatten(0, 1), x[:, 1:].flatten())
    otim.zero_grad()
    perda.backward()
    nn.utils.clip_grad_norm_(rede.parameters(), 1.0)
    otim.step()
    if passo % 100 == 0:
        v = perda_rede(rede, valida)
        print(f"passo {passo}: treino {perda.item():.3f} | validação {v:.3f}")
        if v < melhor[0]:
            melhor = (v, {k: p.clone() for k, p in rede.state_dict().items()})
rede.load_state_dict(melhor[1])
```

```text
passo 100: treino 1.232 | validação 1.664
passo 200: treino 0.295 | validação 0.324
passo 300: treino 0.179 | validação 0.137
passo 400: treino 0.154 | validação 0.116
passo 500: treino 0.161 | validação 0.103
passo 600: treino 0.151 | validação 0.103
```

## 5. Abrir o teste, uma vez

```py final.py
from math import exp, log

notas = {n: perda_tabela(t, teste) for n, t in tabelas.items()} | {
    "decoder": perda_rede(rede, teste)
}
print(f"{'modelo':<15}{'perda':>7}{'perplexidade':>14}{'bits/letra':>12}")
for n, p in notas.items():
    print(f"{n:<15}{p:>7.3f}{exp(p):>14.2f}{p / log(2):>12.2f}")
```

```text
modelo           perda  perplexidade  bits/letra
olha 1 letra     1.858          6.41        2.68
olha 2 letras    0.756          2.13        1.09
olha 4 letras    0.136          1.15        0.20
olha 8 letras    0.104          1.11        0.15
decoder          0.103          1.11        0.15
```

A rede deixou os bigramas muito para trás: de 6,41 para 1,11 de perplexidade. E **empatou** com a tabela que olha 8 letras.

## O que concluir

- “Ganhou dos bigramas” é verdade e diz pouco. A maior parte do ganho veio de ter **mais memória**, e não de ser um Transformer.
- Neste texto, feito de pedaços que se repetem, 8 letras quase sempre bastam para saber em que pedaço se está. A rede não tem o que acrescentar.
- A tabela só acerta contextos que **já viu**. Em texto livre, a maioria dos contextos de 8 letras é inédita, e é aí que se espera a vantagem da rede, que generaliza. Este experimento **não** mostra isso: teste com os seus textos.
- Todos usaram os mesmos símbolos, o mesmo teste e a mesma letra de partida. Sem isso, a tabela final não valeria nada.

## Limitação

O diário é **montado por moldes**, e os mesmos pedaços de frase aparecem no treino e no teste. Isso ajuda muito os dois modelos. Com os seus textos, espere perdas bem maiores e uma vantagem diferente. Foi uma semente só, e o modelo é minúsculo: ele aprende a **forma** do texto, e não sabe nada do mundo.

## Vá além

1. Rode com os seus textos. O decoder passa a tabela de 8? E as de 4 e 2?
2. Dobre a janela para 128. A validação melhora, ou o texto não tem dependências tão longas?
3. Gere 10 linhas e marque quais já existiam no treino, como no [artigo anterior](/conceitos/treinar-um-decoder-pequeno).
