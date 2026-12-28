> [!definicao]
>
> Um **grafo** é um conjunto de **nós** (as coisas) e de **arestas** (as ligações entre elas). Pessoas e amizades, páginas e links, clientes e produtos. Use quando a pergunta depende de **com quem** algo está ligado.

> [!analogia] Quem tem o telefone de quem
>
> Faltou água na rua, e alguém precisa avisar todo mundo. A lista com nome, idade e número da casa não ajuda. O que ajuda é saber **quem tem o telefone de quem**. No desenho com linhas, aparece tudo: dona Célia fala com metade da rua, e o pessoal do fundo só é alcançado pelo Rui. Se o Rui viajar, ninguém avisa o fundo.

```animacao
telefones-da-rua-ml
```

## Nós, arestas, pesos e direções

```py rua.py
import networkx as nx

G = nx.Graph()  # sem direção: se A fala com B, B fala com A
G.add_weighted_edges_from(
    [
        ("Célia", "Ana", 9),
        ("Célia", "Beto", 4),
        ("Célia", "Davi", 7),
        ("Ana", "Beto", 5),
        ("Davi", "Rui", 2),
        ("Rui", "Fundo", 1),
        ("Rui", "Lia", 6),
        ("Lia", "Fundo", 3),
    ]
)
G.add_edge("Nino", "Olga", weight=8)
print(G.number_of_nodes(), "nós,", G.number_of_edges(), "arestas")
print(
    "vizinhos da Célia:",
    list(G["Célia"]),
    "| ligações por mês com Ana:",
    G["Célia"]["Ana"]["weight"],
)
```

```text
9 nós, 9 arestas
vizinhos da Célia: ['Ana', 'Beto', 'Davi'] | ligações por mês com Ana: 9
```

- **Peso** diz a força da ligação: ligações por mês, valor transferido, distância.
- **Direção** diz o sentido. “Segue”, “paga” e “cita” têm sentido. “É irmão de” não tem. No NetworkX, é `nx.DiGraph()`.

Cuidado com o significado do peso. Um algoritmo de **caminho mais curto** lê peso como **distância**: maior é pior. Se o seu peso é amizade, inverta antes.

## Matriz de adjacência e esparsidade

Para fazer contas, o grafo vira uma tabela quadrada: uma linha e uma coluna por nó, com 1 onde há ligação.

```py rua.py
import numpy as np
nomes = ["Célia", "Ana", "Beto", "Davi"]
A = nx.to_numpy_array(G.subgraph(nomes), nodelist=nomes, weight=None).astype(int)
print(A)
print("quantos amigos cada um tem:", A.sum(1))
print("amigos em comum entre Ana e Beto:", (A @ A)[1, 2])
```

```text
[[0 1 1 1]
 [1 0 1 0]
 [1 1 0 0]
 [1 0 0 0]]
quantos amigos cada um tem: [3 2 2 1]
amigos em comum entre Ana e Beto: 1
```

A multiplicação `A @ A` conta **caminhos de dois passos**. Guarde essa ideia: ela é a base das redes neurais em grafos.

A maioria das casas dessa matriz é zero. Com muitos nós, guardar os zeros é impossível. Uma matriz **esparsa** guarda só o que existe:

```py
from scipy import sparse

rng = np.random.default_rng(76)
n, m = 100_000, 1_000_000  # 100 mil pessoas, 1 milhão de ligações
S = sparse.csr_array(
    (np.ones(m, np.float32), (rng.integers(0, n, m), rng.integers(0, n, m))), shape=(n, n)
)
print(
    f"esparsa: {(S.data.nbytes + S.indices.nbytes + S.indptr.nbytes) / 1e6:.0f} MB | cheia: {n * n * 4 / 1e9:.0f} GB"
)
print(f"casas preenchidas: {S.nnz / n**2:.4%}")
```

```text
esparsa: 13 MB | cheia: 40 GB
casas preenchidas: 0.0100%
```

## Componentes, centralidade e comunidades

**Componentes** são as ilhas: de dentro de uma, não se chega a outra.

**Centralidade** é importância, e há mais de um tipo:

| Medida | Pergunta |
| --- | --- |
| **Grau** | Quantos vizinhos tem? |
| **PageRank** | É apontado por gente importante? |
| **Intermediação** (*betweenness*) | Quantos caminhos passam por ele? |

```py rua.py
print("ilhas:", [sorted(c) for c in nx.connected_components(G)])
rua = G.subgraph(max(nx.connected_components(G), key=len))
grau, ponte, pr = (
    dict(rua.degree()),
    nx.betweenness_centrality(rua),
    nx.pagerank(rua, weight="weight"),
)
print(f"{'':<7}grau  ponte  pagerank")
for v in sorted(rua, key=lambda v: -ponte[v]):
    print(f"{v:<7}{grau[v]:>4}{ponte[v]:>7.2f}{pr[v]:>10.2f}")
```

```text
ilhas: [['Ana', 'Beto', 'Célia', 'Davi', 'Fundo', 'Lia', 'Rui'], ['Nino', 'Olga']]
       grau  ponte  pagerank
Davi      2   0.60      0.12
Célia     3   0.53      0.23
Rui       3   0.53      0.15
Ana       2   0.00      0.16
Beto      2   0.00      0.11
Fundo     2   0.00      0.08
Lia       2   0.00      0.16
```

Célia e Rui têm o mesmo grau. Mas é por **Davi e Rui** que passam os recados entre os dois lados da rua. O Davi tem só dois telefones e é uma das peças mais importantes. O grau sozinho não veria isso.

**Comunidades** são turmas: muitas ligações dentro, poucas para fora. O método de **Louvain** junta nós enquanto isso melhora a divisão:

```py rua.py
turmas = nx.community.louvain_communities(rua, weight="weight", seed=0)
print([sorted(t) for t in turmas], "| modularidade", round(nx.community.modularity(rua, turmas), 2))
```

```text
[['Ana', 'Beto', 'Célia', 'Davi'], ['Fundo', 'Lia', 'Rui']] | modularidade 0.36
```

A **modularidade** compara as ligações dentro das turmas com o que o acaso daria. Perto de zero, a divisão não diz nada. Louvain sorteia a ordem: rode com sementes diferentes e veja se as turmas se mantêm.

> [!sim] Comece usando o grafo como fonte de colunas
>
> Grau, PageRank e tamanho da ilha entram numa tabela comum, e um [boosting](/conceitos/gradient-boosting) aproveita. Muitas vezes, basta.

> [!nao] Transforme tudo em grafo
>
> Se a resposta depende só das colunas da própria linha, as ligações acrescentam trabalho e nenhuma informação.

> [!atencao] O nó famoso estraga a festa
>
> Um nó ligado a quase todo mundo, como “São Paulo” ou “cliente não identificado”, deixa todos a dois passos de todos. Procure os campeões de grau antes de qualquer conta e decida se eles informam algo.
