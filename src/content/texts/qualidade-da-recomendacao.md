> [!definicao]
>
> Medir recomendação é responder a três perguntas: a lista **acertou**? Ela **vale a pena** (é variada, traz novidade, usa o catálogo)? E o teste foi **honesto**, sem espiar o futuro?

> [!analogia] O DJ da festa
>
> O DJ que toca só os dez maiores sucessos “acerta” sempre: alguém dança. Na terceira vez da mesma música, a pista esvazia. O bom acerta a **ordem** (a melhor na hora certa), **varia** e arrisca uma que você não conhecia. E há o DJ trapaceiro, que diz ter adivinhado a música do bis, porque já tinha visto a lista.

```animacao
dj-da-festa-ml
```

## Recall@K e NDCG@K por usuário

- **Recall@K**: do que a pessoa quis depois, que parte estava nos K mostrados?
- **NDCG@K**: o mesmo, dando mais valor ao **topo**. Um acerto na posição 1 vale 1. Na 2, 0,63. Na 10, 0,29. A soma é dividida pela melhor lista possível, então vai de 0 a 1.

```py
import numpy as np

def recall_k(lista, quis, K=5):
    return len(set(lista[:K]) & quis) / len(quis)

def ndcg_k(lista, quis, K=5):
    ganho = sum(1 / np.log2(p + 2) for p, x in enumerate(lista[:K]) if x in quis)
    return ganho / sum(1 / np.log2(p + 2) for p in range(min(K, len(quis))))

quis = {"a", "b"}
for nome, l in {
    "acertos no topo": "abxyz",
    "acertos no fim": "xyzab",
    "um acerto só, no topo": "axyzw",
}.items():
    print(f"{nome:22} recall@5 {recall_k(l, quis):.2f} | NDCG@5 {ndcg_k(l, quis):.2f}")
```

```text
acertos no topo        recall@5 1.00 | NDCG@5 1.00
acertos no fim         recall@5 1.00 | NDCG@5 0.50
um acerto só, no topo  recall@5 0.50 | NDCG@5 0.61
```

Para o recall, as duas primeiras são iguais. Para quem está rolando a tela no celular, não.

Calcule **por pessoa** e depois tire a média. Se juntar tudo num monte só, quem compra cem itens por mês decide a nota de todos.

## Diversidade, novidade e cobertura

- **Diversidade**: os itens da lista são diferentes **entre si**?
- **Novidade**: são itens que a pessoa provavelmente **não conhecia**? Mede-se por quão pouco famosos são.
- **Cobertura**: que parte do **catálogo** aparece para alguém?

```py
rng = np.random.default_rng(35)
nu, ni = 600, 300
tema = rng.integers(0, 6, ni)
gosto = rng.dirichlet(np.full(6, 0.3), nu)
fama = rng.normal(0, 1.2, ni)
pega = np.argsort(-(fama + np.log(gosto[:, tema] + 0.02) + rng.gumbel(size=(nu, ni))), axis=1)[
    :, :12
]
R, alvo = np.zeros((nu, ni)), [set(l[8:].tolist()) for l in (rng.permutation(p) for p in pega)]
for u in range(nu):
    R[u, [x for x in pega[u] if x not in alvo[u]]] = 1

def topo(N, K=10):
    return np.argsort(-np.where(R > 0, -np.inf, N), axis=1)[:, :K]

def variar(N, peso=0.7, K=10):  # a cada escolha, desconta tema repetido
    N = np.where(R > 0, -np.inf, N / N.max(axis=1, keepdims=True))
    L = []
    for u in range(nu):
        cand = np.argsort(-N[u])[:50]
        conta = np.zeros(6)
        l = []
        for _ in range(K):
            s = [-np.inf if c in l else N[u, c] - peso * conta[tema[c]] / K for c in cand]
            c = int(cand[int(np.argmax(s))])
            l.append(c)
            conta[tema[c]] += 1
        L.append(l)
    return np.array(L)

n = np.sqrt(R.sum(axis=0)) + 1e-9
S = (R.T @ R) / np.outer(n, n)
np.fill_diagonal(S, 0)
q = R.sum(axis=0)
prob = (q + 1) / nu
listas = {
    "popularidade": topo(np.tile(q, (nu, 1))),
    "item a item": topo(R @ S),
    "item a item, variando": variar(R @ S),
    "sorteio": topo(rng.random((nu, ni))),
}
print(f"{'':22} recall  NDCG  temas na lista  novidade  cobertura")
for nome, L in listas.items():
    rec = np.mean([recall_k(l.tolist(), a, 10) for l, a in zip(L, alvo)])
    nd = np.mean([ndcg_k(l.tolist(), a, 10) for l, a in zip(L, alvo)])
    print(
        f"{nome:22} {rec:.3f}  {nd:.3f} {np.mean([len(set(tema[l])) for l in L]):10.1f} {-np.log2(prob[L]).mean():13.1f} {len(np.unique(L)) / ni:10.0%}"
    )
```

```text
                       recall  NDCG  temas na lista  novidade  cobertura
popularidade           0.211  0.186        5.3           2.8         5%
item a item            0.300  0.264        3.7           3.5        71%
item a item, variando  0.263  0.241        5.6           3.2        63%
sorteio                0.032  0.024        5.0           6.0       100%
```

- A **popularidade** acerta 21%, e usa **5%** do catálogo. O resto da loja não existe para ninguém.
- O **item a item** acerta mais e mostra 71%, mas a lista fica repetitiva: 3,7 temas, contra 5,3.
- Descontar temas repetidos leva a lista a 5,6 temas e custa um pedaço do acerto (de 0,300 para 0,263).
- O **sorteio** é campeão de novidade e cobertura, e não serve para nada. Nenhuma dessas medidas vale **sozinha**.

## Separação temporal e itens disponíveis

Sortear as interações escondidas deixa o modelo ver o **futuro**: ele treina com dezembro e “adivinha” novembro. Corte por **data**. E recomende só o que **existia e estava à venda** naquele dia:

```py
dias = 300
itens = 200
nasce = np.sort(rng.integers(0, dias - 30, itens))
E = []  # cada item chega num dia e perde a graça em semanas
for dia in range(dias):
    vivos = np.flatnonzero(nasce <= dia)
    p = np.exp(-(dia - nasce[vivos]) / 15)
    E += [(dia, x) for x in rng.choice(vivos, 40, p=p / p.sum())]
E = np.array(E)
corte = 270

def acerto(treino, teste, oferece, K=10):
    c = np.bincount(E[treino, 1], minlength=itens).astype(float)
    c[~oferece] = -1
    return np.isin(E[teste, 1], np.argsort(-c)[:K]).mean()

sorteio = rng.random(len(E)) < 0.9
todos = np.ones(itens, bool)
antes, depois = E[:, 0] < corte, E[:, 0] >= corte
recente = (E[:, 0] >= corte - 14) & antes
a_venda = nasce >= corte - 45  # o resto já saiu de catálogo
print(
    f"o mais popular, com sorteio: {acerto(sorteio, ~sorteio, todos):.1%} | com corte por data: {acerto(antes, depois, todos):.1%}"
)
print(
    f"com corte por data: só o que está à venda {acerto(antes, depois, a_venda):.1%} | e popular dos últimos 14 dias {acerto(recente, depois, a_venda):.1%}"
)
```

```text
o mais popular, com sorteio: 8.2% | com corte por data: 0.0%
com corte por data: só o que está à venda 12.4% | e popular dos últimos 14 dias 44.8%
```

Com o corte por data, os mais populares **de todos os tempos** acertam zero: já saíram de moda. O sorteio escondia isso, dando 8,2%. Bastou respeitar o que está à venda e olhar só os últimos 14 dias para chegar a 44,8%. Nenhum modelo novo: só o **calendário**.

> [!sim] Leia vinte listas com os seus olhos
>
> Pegue vinte pessoas, ponha o histórico ao lado da recomendação e leia. Em dez minutos você acha o defeito que nenhuma média mostrou.

> [!nao] Escolher só pelo recall do histórico
>
> O histórico foi escrito pela vitrine **antiga**. Um modelo que sugere coisas novas é punido por acertar o que ninguém teve a chance de clicar. A resposta final vem de um [teste A/B](/conceitos/experimentos-ab).

> [!atencao] Combine antes o que não pode piorar
>
> “O recall sobe, e a cobertura não cai abaixo de 40%.” Com a regra escrita antes, ninguém troca a loja inteira por meio ponto de acerto.
