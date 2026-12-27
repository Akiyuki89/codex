> [!definicao]
>
> Nesta prática, você extrai campos de **30 tickets sintéticos** e mede, **em separado**, três coisas: quantas respostas são **JSON válido**, o **acerto de cada campo** e as **omissões**, os dados que estavam no texto e não vieram.

> [!analogia] O estagiário e as trinta cartas
>
> O estagiário passa 30 cartas para uma ficha. Você confere por cima: todas **preenchidas**, letra bonita, nenhum campo fora do lugar. Parabéns? Compare com as cartas: em uma, o telefone tem **dois números trocados**; em outra, ele deixou o CEP **em branco** e não avisou. Ficha bonita, ficha certa e ficha completa são **três** notas.

```animacao
estagiario-e-as-cartas-ml
```

## O desafio

Extraia campos de 30 tickets sintéticos. Meça JSON válido, acerto por campo e omissões separadamente.

## 1. Os tickets

Vinte seguem os moldes do treino. Dez foram escritos de **outro jeito**, como na vida real.

```py tickets.py
import json, random

LOJAS = [
    "Azul",
    "Brisa",
    "Cometa",
    "Delta",
    "Estrela",
    "Farol",
    "Girassol",
    "Horizonte",
    "Ipê",
    "Jangada",
]
MOLDES = {
    "cliente": ["Aqui é da loja {}.", "Loja {} falando.", "Sou da {}."],
    "codigo": ["Deu {} na tela.", "Aparece {} ao pagar.", "O sistema mostra {}."],
    "valor": ["O pedido é de R$ {}.", "Cobraram R$ {} a mais.", "São R$ {} parados."],
    True: ["É urgente!", "Preciso disso hoje."],
    False: ["Sem pressa.", "Quando der, vejam."],
}
OUTROS = {
    "cliente": ["Bom dia, gerente da {} aqui.", "Escrevo pela {}, de novo."],
    "codigo": ["Desde ontem o caixa trava com {}.", "Código {}, não sei o que é."],
    "valor": ["Prejuízo de {} reais até agora.", "Falta estornar R$ {}."],
    True: ["Loja parada, socorro."],
    False: ["Podem responder na semana que vem."],
}

def ticket(r, moldes=MOLDES):
    c = {
        "cliente": r.choice(LOJAS),
        "codigo": f"ERR_{r.randint(100, 999)}" if r.random() < 0.7 else None,
        "valor": r.randint(10, 9999) if r.random() < 0.6 else None,
        "urgente": r.random() < 0.4,
    }
    frases = [
        r.choice(moldes[k]).format(c[k])
        for k in ("cliente", "codigo", "valor")
        if c[k] is not None
    ] + [r.choice(moldes[c["urgente"]])]
    return " ".join([frases[0]] + r.sample(frases[1:], len(frases) - 1)), c

r = random.Random(1000)
teste = [ticket(r) for _ in range(20)] + [ticket(r, OUTROS) for _ in range(10)]
for t, c in (teste[0], teste[25]):
    print(t, "\n  ", json.dumps(c, ensure_ascii=False))
```

```text
Sou da Girassol. Sem pressa. Aparece ERR_201 ao pagar. O pedido é de R$ 1041. 
   {"cliente": "Girassol", "codigo": "ERR_201", "valor": 1041, "urgente": false}
Bom dia, gerente da Horizonte aqui. Prejuízo de 2070 reais até agora. Podem responder na semana que vem. Desde ontem o caixa trava com ERR_740. 
   {"cliente": "Horizonte", "codigo": "ERR_740", "valor": 2070, "urgente": false}
```

## 2. O modelo

Aqui caberia qualquer LLM. Para rodar sem conta nem download, treinamos um [decoder minúsculo](/conceitos/treinar-um-decoder-pequeno) que lê o ticket e **continua** com o JSON. Ele comete, em miniatura, erros que os grandes também cometem.

```py modelo.py
import re, torch
from torch import nn

cortar = lambda t: re.findall(
    r"\d|\s|[^\W\d]+|[^\w\s]", t
)  # palavras inteiras, números algarismo por algarismo
r = random.Random(48)
treino = [ticket(r) for _ in range(6000)]
textos = [
    (cortar(t + "\n"), cortar(json.dumps(c, ensure_ascii=False) + "\n")) for t, c in treino
]
vocab = ["<pad>", "<?>"] + sorted({p for a, b in textos for p in a + b})
num = {p: i for i, p in enumerate(vocab)}

class Bloco(nn.Module):
    def __init__(self, n, h):
        super().__init__()
        self.h, self.n1, self.n2, self.qkv, self.saida = (
            h,
            nn.LayerNorm(n),
            nn.LayerNorm(n),
            nn.Linear(n, 3 * n),
            nn.Linear(n, n),
        )
        self.mlp = nn.Sequential(nn.Linear(n, 4 * n), nn.GELU(), nn.Linear(4 * n, n))

    def forward(self, x):
        b, t, n = x.shape
        q, k, v = (
            a.view(b, t, self.h, -1).transpose(1, 2) for a in self.qkv(self.n1(x)).chunk(3, -1)
        )
        x = x + self.saida(
            nn.functional.scaled_dot_product_attention(q, k, v, is_causal=True)
            .transpose(1, 2)
            .reshape(b, t, n)
        )
        return x + self.mlp(self.n2(x))

class Decoder(nn.Module):
    def __init__(self, vocab, n=96, camadas=2, janela=160):
        super().__init__()
        self.emb, self.pos = nn.Embedding(vocab, n), nn.Embedding(janela, n)
        self.corpo = nn.Sequential(
            *[Bloco(n, 4) for _ in range(camadas)], nn.LayerNorm(n), nn.Linear(n, vocab)
        )

    def forward(self, ids):
        return self.corpo(self.emb(ids) + self.pos(torch.arange(ids.shape[1])))

torch.manual_seed(48)
random.seed(48)
PASSOS = 1000
rede = Decoder(len(vocab))
otim = torch.optim.AdamW(rede.parameters())
plano = torch.optim.lr_scheduler.OneCycleLR(otim, 3e-3, total_steps=PASSOS)
for passo in range(1, PASSOS + 1):
    lote = random.choices(textos, k=32)
    L = max(len(a) + len(b) for a, b in lote)
    x = torch.zeros(32, L, dtype=torch.long)
    y = torch.full((32, L), -100)
    for i, (a, b) in enumerate(lote):
        s = torch.tensor([num[p] for p in a + b])
        x[i, : len(s)] = s
        y[i, len(a) : len(s)] = s[len(a) :]  # só o JSON conta na perda
    perda = nn.functional.cross_entropy(rede(x[:, :-1]).flatten(0, 1), y[:, 1:].flatten())
    otim.zero_grad()
    perda.backward()
    nn.utils.clip_grad_norm_(rede.parameters(), 1.0)
    otim.step()
    plano.step()
print(f"{len(vocab)} tokens no vocabulário | perda final {perda.item():.3f}")

@torch.no_grad()
def responder(texto, limite=60):
    ids = [num.get(p, 1) for p in cortar(texto + "\n")]
    n = len(ids)
    while len(ids) < n + limite and (len(ids) == n or vocab[ids[-1]] != "\n"):
        ids.append(rede(torch.tensor([ids]))[0, -1].argmax().item())  # greedy
    return "".join(vocab[i] for i in ids[n:]).strip()

print(responder(teste[0][0]))
```

```text
73 tokens no vocabulário | perda final 0.182
{"cliente": "Girassol", "codigo": "ERR_120", "valor": 1401, "urgente": false}
```

## 3. Medir em separado

Para cada campo há **cinco** resultados possíveis, e só dois são bons:

| No texto | Na resposta | Nome |
| --- | --- | --- |
| 42 | 42 | Certo |
| nada | `null` | Certo |
| 42 | `null` | **Omissão** |
| nada | 42 | **Invenção** |
| 42 | 24 | **Troca** |

```py medir.py
from collections import Counter
from pydantic import BaseModel, ConfigDict, ValidationError

class Ficha(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    cliente: str
    codigo: str | None
    valor: int | None
    urgente: bool

def ler(resposta):
    try:
        return Ficha.model_validate_json(resposta).model_dump()
    except ValidationError:
        return None

def tipo(certo, veio):
    return (
        "certo"
        if certo == veio
        else "omissão" if veio is None else "invenção" if certo is None else "troca"
    )

def medir(fichas, casos=teste):
    print(f"JSON válido: {sum(f is not None for f in fichas)} de {len(casos)}")
    for campo in ("cliente", "codigo", "valor", "urgente"):
        c = Counter(tipo(certo[campo], f[campo]) for (_, certo), f in zip(casos, fichas) if f)
        print(
            f"  {campo:<8}"
            + " | ".join(f"{k} {c[k]:2}" for k in ("certo", "omissão", "invenção", "troca"))
        )
    print("  ficha inteira certa:", sum(f == certo for (_, certo), f in zip(casos, fichas)))

respostas = [responder(t) for t, _ in teste]
fichas = [ler(x) for x in respostas]
print("MOLDES CONHECIDOS")
medir(fichas[:20], teste[:20])
print("ESCRITOS DE OUTRO JEITO")
medir(fichas[20:], teste[20:])
```

```text
MOLDES CONHECIDOS
JSON válido: 20 de 20
  cliente certo 20 | omissão  0 | invenção  0 | troca  0
  codigo  certo 12 | omissão  0 | invenção  0 | troca  8
  valor   certo  9 | omissão  0 | invenção  0 | troca 11
  urgente certo 20 | omissão  0 | invenção  0 | troca  0
  ficha inteira certa: 7
ESCRITOS DE OUTRO JEITO
JSON válido: 4 de 10
  cliente certo  0 | omissão  0 | invenção  0 | troca  4
  codigo  certo  2 | omissão  0 | invenção  0 | troca  2
  valor   certo  0 | omissão  0 | invenção  4 | troca  0
  urgente certo  1 | omissão  0 | invenção  0 | troca  3
  ficha inteira certa: 0
```

No primeiro grupo, **100% de JSON válido**, 100% de cliente certo e só 7 fichas inteiras corretas. Quem medisse apenas o formato publicaria isso hoje. No segundo, até o formato quebrou: nas 6 respostas inválidas, nenhum campo foi contado, e é por isso que as linhas somam 4.

Veja alguns erros e uma resposta inválida:

```py medir.py
errados = [(t, c, f) for (t, c), f in zip(teste, fichas) if f and f != c]
for t, c, f in errados[:2] + errados[-1:]:
    print(t, "\n   ", {k: f"{c[k]} -> {f[k]}" for k in c if c[k] != f[k]})
print("inválida:", next(x for x, f in zip(respostas, fichas) if f is None))
```

```text
Sou da Girassol. Sem pressa. Aparece ERR_201 ao pagar. O pedido é de R$ 1041. 
    {'codigo': 'ERR_201 -> ERR_120', 'valor': '1041 -> 1401'}
Sou da Brisa. Aparece ERR_392 ao pagar. Cobraram R$ 5155 a mais. Sem pressa. 
    {'codigo': 'ERR_392 -> ERR_395', 'valor': '5155 -> 8155'}
Escrevo pela Horizonte, de novo. Código ERR_277, não sei o que é. Loja parada, socorro. 
    {'cliente': 'Horizonte -> Jangada', 'valor': 'None -> 7227'}
inválida: {"cliente"cliente": "Estrela", "codigo": null, "valor": 299, "urgente": true}
```

São erros **com cara de certo**: algarismos fora de ordem, um valor inventado para um ticket que não tinha nenhum. Na resposta inválida, ele repetiu “cliente” e se perdeu nas aspas. E a coluna de omissões deu zero: diante de um texto estranho, este modelo não deixa em branco, ele **preenche**.

## 4. Conferir com o texto

A regra da [conferência](/conceitos/saidas-estruturadas-de-llms): código ou valor que não aparece no texto vira dúvida, e vai para uma pessoa.

```py conferir.py
def suspeita(texto, f):
    return (
        f is None
        or (f["codigo"] and f["codigo"] not in texto)
        or (f["valor"] is not None and str(f["valor"]) not in texto)
        or (f["codigo"] is None and "ERR_" in texto)
        or (f["valor"] is None and re.search(r"R\$|reais", texto))
    )

revisao = [i for i, ((t, _), f) in enumerate(zip(teste, fichas)) if suspeita(t, f)]
passou = [i for i in range(30) if i not in revisao]
print(
    f"para revisão: {len(revisao)} | passaram: {len(passou)}, com {sum(fichas[i] != teste[i][1] for i in passou)} erradas"
)

def regra(texto):
    cod, val = re.search(r"ERR_\d{3}", texto), re.search(r"R\$ (\d+)", texto)
    return {
        "cliente": next((l for l in LOJAS if l in texto), None),
        "codigo": cod and cod[0],
        "valor": val and int(val[1]),
        "urgente": any(p in texto for p in ("urgente", "hoje")),
    }

print("\nSÓ COM REGRAS, nos 30")
medir([regra(t) for t, _ in teste])
```

```text
para revisão: 23 | passaram: 7, com 0 erradas

SÓ COM REGRAS, nos 30
JSON válido: 30 de 30
  cliente certo 30 | omissão  0 | invenção  0 | troca  0
  codigo  certo 30 | omissão  0 | invenção  0 | troca  0
  valor   certo 28 | omissão  2 | invenção  0 | troca  0
  urgente certo 27 | omissão  0 | invenção  0 | troca  3
  ficha inteira certa: 25
```

A conferência mandou 23 para revisão, e as 7 que passaram estão **todas certas**. O modelo não melhorou. O que mudou é que os erros deixaram de ser silenciosos.

## O que concluir

- **Formato, acerto e omissão são notas diferentes.** Uma média das três não diria onde mexer.
- As regras ganharam com folga: 25 fichas certas contra 7. E erraram de **outro jeito**: 2 omissões, porque “2070 reais” não tem `R$`, e 3 urgências, porque “socorro” não estava na lista.
- Omissão é honesta: o campo vazio **se vê**. Troca e invenção precisam da comparação com o texto para aparecer.
- Código e valor têm formato fixo: use regra. Urgência depende de entender a frase: aí um modelo de verdade tem o que oferecer.
- Separar os tickets “de outro jeito” foi decisivo. Só com os moldes conhecidos, a queda ficaria escondida.

## Limitação

O modelo é de brinquedo, com vocabulário fechado, e os números dele **não** dizem nada sobre os LLMs que você usaria. O que se transfere é o **método**. Os tickets são sintéticos, com um valor e um código no máximo, e 30 casos dão uma margem larga: um caso vale mais de 3 pontos.

## Vá além

1. Troque `responder` por uma chamada ao seu LLM, com o [prompt](/conceitos/prompts-para-llms) e o esquema, e rode os mesmos 30.
2. Acrescente tickets com **dois** valores. Qual deve sair? Escreva a regra antes de medir.
3. Junte os dois: regra para código e valor, modelo para urgência. Quanto sobra para revisão?
