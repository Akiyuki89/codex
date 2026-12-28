> [!definicao]
>
> **Prever em grafos** é responder a uma de três perguntas: que tipo de **nó** é este? Que tipo de **grafo** é este? Estes dois nós vão se **ligar**?

> [!analogia] Apresentar dois amigos
>
> Na festa, você pensa: “a Bia e o Téo vão se dar bem”. Os dois não se conhecem. Você percebeu que eles têm **três amigos em comum** e gostam de trilha. Você previu uma ligação. E, para ter certeza de que é bom nisso, precisaria contar também as duplas que apresentou e **não** deram em nada.

```animacao
apresentar-dois-amigos-ml
```

## Classificar nós, e o grafo inteiro

Temos 600 clientes em três grupos. Clientes do mesmo grupo compram dos mesmos lugares, e isso cria ligações. As colunas de cada cliente são bem **ruidosas**, e só 10 de cada grupo têm rótulo:

```py nos.py
import numpy as np, torch
from torch import nn

rng = np.random.default_rng(763)
torch.manual_seed(0)

n = 600
y = np.repeat([0, 1, 2], 200)
mesma = y[:, None] == y
A = np.triu(rng.random((n, n)) < np.where(mesma, 0.03, 0.004), 1)
A = torch.tensor(A | A.T, dtype=torch.float32) + torch.eye(n)
X = torch.tensor(rng.normal(size=(n, 8)) + 0.7 * np.eye(3, 8)[y], dtype=torch.float32)
Y = torch.tensor(y)
treino = torch.tensor(
    np.concatenate([rng.choice(np.flatnonzero(y == c), 10, replace=False) for c in range(3)])
)
teste = torch.tensor([i for i in range(n) if i not in set(treino.tolist())])

d = A.sum(1) ** -0.5
P = d[:, None] * A * d  # a média da GCN

class Rede(nn.Module):
    def __init__(self):
        super().__init__()
        self.a, self.b = nn.Linear(8, 16), nn.Linear(16, 3)

    def forward(self, x, P):
        return P @ self.b(torch.relu(P @ self.a(x)))

for nome, mistura in (("sem as ligações", torch.eye(n)), ("com as ligações", P)):
    r = []
    for s in range(10):
        torch.manual_seed(s)
        m = Rede()
        o = torch.optim.Adam(m.parameters(), 0.01, weight_decay=5e-3)
        for _ in range(150):
            o.zero_grad()
            nn.functional.cross_entropy(m(X, mistura)[treino], Y[treino]).backward()
            o.step()
        r.append((m(X, mistura).argmax(1) == Y)[teste].float().mean().item())
    print(f"{nome}: acerto {np.mean(r):.2f} (de {min(r):.2f} a {max(r):.2f})")
```

```text
sem as ligações: acerto 0.47 (de 0.46 a 0.48)
com as ligações: acerto 0.81 (de 0.81 a 0.82)
```

Com a mesma rede e os mesmos 30 rótulos, ouvir os vizinhos fez toda a diferença.

Para classificar o **grafo inteiro**, como “esta molécula é tóxica?”, falta um passo: resumir todos os nós num vetor só, com média ou soma (*pooling*). A soma distingue um grafo pequeno de um grande, e a média, não.

## Prever ligações, e os exemplos que não existem

A nota de um par costuma ser o produto dos vetores dos dois nós. O treino precisa de exemplos positivos, que são as arestas, e de **negativos**: pares sem ligação. Como quase todo par é negativo, sorteia-se alguns. É a **amostragem negativa**.

O sorteio decide a dificuldade da prova. Compare a nota “amigos em comum” contra negativos fáceis e difíceis:

```py links.py
from sklearn.metrics import roc_auc_score

n = 300
g = np.repeat([0, 1, 2], 100)  # uma rede de amizades com três turmas
B = np.triu(rng.random((n, n)) < np.where(g[:, None] == g, 0.20, 0.02), 1).astype(float)
B += B.T
arestas = np.argwhere(np.triu(B))
rng.shuffle(arestas)
prova, base = arestas[:300], arestas[300:]
C = np.zeros((n, n))
C[base[:, 0], base[:, 1]] = 1
C += C.T  # grafo sem as arestas da prova
comum = C @ C  # quantos vizinhos em comum

todos = np.argwhere(np.triu(1 - B, 1))
faceis = todos[rng.choice(len(todos), 300, replace=False)]  # par qualquer
dificeis = todos[comum[todos[:, 0], todos[:, 1]] > 0]  # par com ao menos um amigo em comum
dificeis = dificeis[rng.choice(len(dificeis), 300, replace=False)]

nota = lambda p: comum[p[:, 0], p[:, 1]]
for nome, neg in (("sorteados", faceis), ("difíceis", dificeis)):
    print(
        f"negativos {nome}: AUC {roc_auc_score([1] * 300 + [0] * 300, np.r_[nota(prova), nota(neg)]):.2f}"
    )
```

```text
negativos sorteados: AUC 0.70
negativos difíceis: AUC 0.59
```

Mesmo método, mesmas arestas, e a nota cai bastante quando a prova fica séria. Diga sempre **como** sorteou os negativos. E, antes de contar vizinhos, **tire do grafo** as arestas da prova. Senão, o modelo lê a resposta.

Se a tarefa é recomendar, prefira uma medida de lista, como [recall nos 10 primeiros](/conceitos/qualidade-da-recomendacao), sobre todos os candidatos.

## Três provas diferentes

| Avaliação | No treino, o modelo viu | Responde a |
| --- | --- | --- |
| **Transdutiva** | Todos os nós e ligações, sem alguns rótulos | “Complete os rótulos que faltam aqui” |
| **Indutiva** | Um grafo **sem** os nós de teste | “E um cliente que chega amanhã?” |
| **Temporal** | Só o que existia até uma data | “O que vai acontecer no mês que vem?” |

O experimento dos 600 clientes foi **transdutivo**: os clientes de teste estavam no grafo e ajudaram a passar recado. Se o seu cliente chega sem nenhuma ligação, aquele número não vale para ele.

Na prova temporal, arestas de março não podem ajudar a prever fevereiro. Parece óbvio. O descuido comum é calcular PageRank ou vizinhos em comum no grafo **completo** e só depois cortar pela data.

> [!sim] Tente “amigos em comum” primeiro
>
> É uma linha de código e um baseline difícil de vencer em muitas redes.

> [!nao] Sorteie as arestas da prova ao acaso num grafo que cresce
>
> Você testaria o passado sabendo do futuro. Corte pela data, como em [validação temporal](/conceitos/validacao-temporal).

> [!atencao] Sem ligação pode ser “ainda não”
>
> Um par negativo de hoje pode virar amizade amanhã. Você está tratando como erro algo que talvez seja uma boa recomendação. Por isso, a precisão medida em links costuma ser **pessimista**.
