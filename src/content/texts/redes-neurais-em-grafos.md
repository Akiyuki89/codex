> [!definicao]
>
> Uma **rede neural em grafo** (*GNN*) calcula os números de cada nó a partir dos **vizinhos** dele. Cada camada é uma rodada de conversa. O resultado é um [embedding](/conceitos/embeddings) por nó, que mistura o que ele é com **onde** ele está.

> [!analogia] A fofoca da rua
>
> Na primeira tarde, você conversa só com as **vizinhas de porta**. Na segunda, elas já ouviram as vizinhas **delas**, e você fica sabendo de gente com quem nunca falou. Em duas tardes, a notícia andou duas casas. E se a rua fofocar o mês inteiro, todo mundo acaba contando **a mesma história**, e já não dá para saber quem é quem.

```animacao
fofoca-da-rua-ml
```

## Antes das redes: passear pelo grafo

O **node2vec** solta um caminhante em cada nó. Ele anda ao acaso e anota por onde passou. Nós que aparecem perto nos mesmos passeios recebem vetores parecidos, do jeito que palavras vizinhas ganham [embeddings](/conceitos/embeddings) parecidos. Dois botões regulam o passeio: um segura o caminhante **por perto** e o outro o empurra **para longe**.

Uma versão reduzida, com passeios simples e uma [SVD](/conceitos/svd-e-minimos-quadrados) no lugar da rede de palavras:

```py passeio.py
import numpy as np, networkx as nx

rng = np.random.default_rng(762)
G = nx.karate_club_graph()  # 34 membros de um clube que rachou em dois
lado = np.array([G.nodes[v]["club"] == "Officer" for v in G])
n = len(G)
juntos = np.zeros((n, n))

for inicio in list(G) * 40:  # 40 passeios de 10 passos, por nó
    trilha = [inicio]
    for _ in range(10):
        trilha.append(int(rng.choice(list(G[trilha[-1]]))))
    for i, a in enumerate(trilha):
        for b in trilha[max(0, i - 3) : i]:
            juntos[a, b] += 1
            juntos[b, a] += 1

esperado = juntos.sum(1, keepdims=True) * juntos.sum(0) / juntos.sum()
U, s, _ = np.linalg.svd(np.log(np.maximum(juntos / esperado, 1)))  # quanto mais que o acaso
emb = U[:, :4] * np.sqrt(s[:4])
emb /= np.linalg.norm(emb, axis=1, keepdims=True)
perto = (emb @ emb.T - 2 * np.eye(n)).argmax(1)
print(
    f"o nó mais parecido é do mesmo lado do racha em {(lado == lado[perto]).mean():.0%} dos casos"
)
```

```text
o nó mais parecido é do mesmo lado do racha em 94% dos casos
```

Ninguém contou ao programa que o clube rachou. A limitação: entrou um membro novo, é preciso refazer os passeios.

## Message passing: a conversa

Toda GNN faz o mesmo em cada camada: **receba** mensagens dos vizinhos, **resuma** e **atualize** o seu número. Na mão, com cinco casas em fila e uma novidade na primeira:

```py conversa.py
import torch
A = torch.zeros(5, 5)
for a, b in ((0, 1), (1, 2), (2, 3), (3, 4)): A[a, b] = A[b, a] = 1
A = A + torch.eye(5)                                          # cada um também ouve a si mesmo
media = A / A.sum(1, keepdim=True)

x = torch.tensor([1.0, 0, 0, 0, 0])
for rodada in range(1, 41):
    x = media @ x
    if rodada in (1, 2, 40): print(f"rodada {rodada:>2}:", [round(v, 2) for v in x.tolist()])
```

```text
rodada  1: [0.5, 0.33, 0.0, 0.0, 0.0]
rodada  2: [0.42, 0.28, 0.11, 0.0, 0.0]
rodada 40: [0.15, 0.15, 0.15, 0.15, 0.15]
```

Uma rodada alcança uma casa. Com 40, todas ficam quase iguais. É o **oversmoothing** (suavização demais), e por isso muitas GNNs têm só duas ou três camadas.

## GCN, GraphSAGE e GAT

As três mudam **como resumir** os vizinhos. Os pesos `W` são aprendidos:

```py camadas.py
from torch import nn

class GCN(nn.Module):
    """Média em que nó com muitos vizinhos fala mais baixo."""

    def __init__(self, e, s):
        super().__init__()
        self.W = nn.Linear(e, s, bias=False)

    def forward(self, x, A):  # A já tem a ligação consigo mesmo
        d = A.sum(1) ** -0.5
        return (d[:, None] * A * d) @ self.W(x)

class SAGE(nn.Module):
    """Separa 'eu' de 'média dos vizinhos'. Pode sortear alguns vizinhos."""

    def __init__(self, e, s):
        super().__init__()
        self.eu, self.viz = nn.Linear(e, s), nn.Linear(e, s, bias=False)

    def forward(self, x, A):
        V = A - torch.eye(len(A))
        return self.eu(x) + self.viz(V @ x / V.sum(1, keepdim=True).clamp(min=1))

class GAT(nn.Module):
    """Aprende quanto ouvir cada vizinho."""

    def __init__(self, e, s):
        super().__init__()
        self.W = nn.Linear(e, s, bias=False)
        self.de, self.para = nn.Linear(s, 1, bias=False), nn.Linear(s, 1, bias=False)

    def forward(self, x, A):
        h = self.W(x)
        nota = nn.functional.leaky_relu(self.para(h) + self.de(h).T, 0.2).masked_fill(
            A == 0, -torch.inf
        )
        self.atencao = nota.softmax(1)  # cada linha soma 1
        return self.atencao @ h

torch.manual_seed(0)
x = torch.randn(5, 3)
for C in (GCN, SAGE, GAT):
    camada = C(3, 2)
    print(
        C.__name__,
        tuple(camada(x, A).shape),
        "parâmetros:",
        sum(p.numel() for p in camada.parameters()),
    )
print("quanto o nó 1 ouve cada um:", [round(v, 2) for v in camada.atencao[1].tolist()])
```

```text
GCN (5, 2) parâmetros: 6
SAGE (5, 2) parâmetros: 14
GAT (5, 2) parâmetros: 10
quanto o nó 1 ouve cada um: [0.34, 0.35, 0.32, 0.0, 0.0]
```

| Camada | Resumo dos vizinhos | Bom para |
| --- | --- | --- |
| **GCN** | Média com pesos fixos, dados pelo grau | Começar, em grafo que cabe na memória |
| **GraphSAGE** | Média de uma **amostra** de vizinhos, separada do próprio nó | Grafo enorme e **nós novos** |
| **GAT** | Média com pesos **aprendidos** ([atenção](/conceitos/atencao-em-transformers)) | Vizinhos de importância muito diferente |

O nó 1 só ouve os vizinhos 0 e 2 e a si mesmo. Os outros ficaram com zero.

Os códigos acima usam a matriz inteira, para caber na página. A biblioteca **PyTorch Geometric** traz essas camadas (`GCNConv`, `SAGEConv`, `GATConv`) sobre a lista de arestas, que é o formato [esparso](/conceitos/grafos-para-ml).

> [!sim] Compare com a versão surda
>
> Treine a mesma rede **sem** as ligações. Se der no mesmo, o grafo não está ajudando, e você ganhou um modelo mais barato.

> [!nao] Empilhe dez camadas
>
> Se a informação precisa vir de longe, crie atalhos no grafo ou some uma coluna calculada, como a distância.

> [!atencao] Vizinho diferente também ensina
>
> A média supõe que vizinhos se parecem. Numa rede de golpes, o golpista se liga às **vítimas**, e a média o disfarça. O GraphSAGE sofre menos, porque guarda o próprio nó separado dos vizinhos.
