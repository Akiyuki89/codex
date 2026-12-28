> [!definicao]
>
> Ordenar milhões de itens com capricho para cada visita é caro. Então se faz em **duas etapas**: primeiro, um método barato separa algumas dezenas de **candidatos**. Depois, outro mais caprichoso os [ordena](/conceitos/learning-to-rank). Este artigo é sobre a primeira.

> [!analogia] A livreira do bairro
>
> Você entra, e ela já sabe. Não leu tudo. Ela junta pistas: “este está **vendendo muito**”, “você levou dois de **mistério**”, “quem levou aquele **também levou este**”. Em dez segundos, põe oito livros no balcão, de uma loja com cinco mil. Escolher **um** dos oito é outra conversa. O trabalho dela foi não deixar o seu livro na estante.

```animacao
livreira-do-bairro-ml
```

## Popularidade e conteúdo

Uma loja com 800 pessoas e 400 itens. Cada pessoa tem 20 interações: escondemos 5 e medimos quantas delas aparecem nos 10 recomendados (o [recall@10](/conceitos/qualidade-da-recomendacao)).

```py loja.py
import numpy as np

rng = np.random.default_rng(35)
nu, ni = 800, 400
tema = rng.integers(0, 8, ni)
gosto = rng.dirichlet(np.full(8, 0.25), nu)  # cada pessoa gosta de poucos temas
fama = rng.normal(0, 1, ni)
oculto = (
    rng.normal(size=(nu, 6)) @ rng.normal(0, 0.6, (ni, 6)).T
)  # afinidades que ninguém anotou
ordem = np.argsort(
    -(fama + 1.3 * np.log(gosto[:, tema] + 0.02) + oculto + rng.gumbel(size=(nu, ni))), axis=1
)[:, :20]
R, teste = np.zeros((nu, ni)), np.zeros((nu, ni), bool)
for u in range(nu):
    o = rng.permutation(ordem[u])
    R[u, o[5:]] = 1
    teste[u, o[:5]] = True

def recall(notas, K=10):
    top = np.argsort(-np.where(R > 0, -np.inf, notas), axis=1)[
        :, :K
    ]  # nunca recomende o que ela já tem
    return round(float(np.take_along_axis(teste, top, 1).sum(axis=1).mean() / 5), 3)

popular = np.tile(R.sum(axis=0), (nu, 1))
T = np.eye(8)[tema]
print(
    "ao acaso",
    recall(rng.random((nu, ni))),
    "| popularidade",
    recall(popular),
    "| mesmo tema, mais populares primeiro",
    recall(R @ T @ T.T + 0.001 * popular),
)
```

```text
ao acaso 0.029 | popularidade 0.115 | mesmo tema, mais populares primeiro 0.244
```

A popularidade já é quatro vezes melhor que o acaso, sem saber nada da pessoa. Olhar o tema que ela prefere dobra o acerto de novo.

## Filtragem colaborativa e fatoração de matrizes

A **filtragem colaborativa** ignora o tema. Ela só usa a tabela de quem mexeu com o quê. No jeito **item a item**, dois itens são parentes quando andam com as **mesmas pessoas**.

A **fatoração** resume: cada pessoa ganha uma lista curta de números (`P`), cada item também (`Q`), e a afinidade é o produto das duas. É o [SVD](/conceitos/svd-e-minimos-quadrados) com outro nome. Ninguém diz o que cada número significa.

```py loja.py
norma = np.sqrt(R.sum(axis=0)) + 1e-9
S = (R.T @ R) / np.outer(norma, norma)
np.fill_diagonal(S, 0)  # cosseno entre itens
U, s, Vt = np.linalg.svd(R, full_matrices=False)
print(
    "item a item",
    recall(R @ S),
    "| fatoração:",
    {k: recall(U[:, :k] * s[:k] @ Vt[:k]) for k in (4, 16, 64)},
)
```

```text
item a item 0.326 | fatoração: {4: 0.187, 16: 0.307, 64: 0.201}
```

Sem saber de tema nenhum, os dois passam do conteúdo. A tabela de quem pegou o quê revela até as afinidades que **ninguém anotou**. E o tamanho da lista importa: com 4 números falta detalhe, e com 64 a fatoração decora o ruído.

## ALS, BPR e redes de duas torres

O SVD trata cada zero como “não gostou”. Os três a seguir pensam melhor nisso.

**ALS** dá **peso** maior ao que aconteceu e peso pequeno aos zeros. Fixa os itens e acha as pessoas com uma conta direta, depois inverte. Vai e volta umas dez vezes:

```py loja.py
def als(k=16, alfa=10, reg=5, voltas=10):
    r = np.random.default_rng(0)
    P, Q = r.normal(0, 0.1, (nu, k)), r.normal(0, 0.1, (ni, k))
    for _ in range(voltas):
        for A, B, M in ((P, Q, R), (Q, P, R.T)):  # uma vez as pessoas, outra os itens
            base = B.T @ B + reg * np.eye(k)
            for i in range(len(A)):
                j = np.flatnonzero(M[i])
                A[i] = np.linalg.solve(
                    base + alfa * B[j].T @ B[j], (1 + alfa) * B[j].sum(axis=0)
                )
    return P @ Q.T

print("ALS", recall(als()))
```

```text
ALS 0.342
```

**BPR** nem tenta acertar um número. Ele sorteia pares e pede só a **ordem**: “o que ela pegou deve ficar acima de um que ela não pegou”.

**Duas torres** são duas redes: uma transforma a **pessoa** em vetor, a outra transforma o **item**. Como a torre do item pode ler as **características**, ela dá vetor até ao que acabou de chegar. Treinamos as duas ideias em PyTorch:

```py loja.py
import torch
from torch import nn

torch.manual_seed(0)
torch.set_num_threads(4)
u, i = map(torch.tensor, np.nonzero(R))
Rt = torch.tensor(R, dtype=torch.float32)
Tt = torch.tensor(T, dtype=torch.float32)
P, Q, b = (
    nn.Parameter(torch.randn(nu, 16) * 0.1),
    nn.Parameter(torch.randn(ni, 16) * 0.1),
    nn.Parameter(torch.zeros(ni)),
)
op = torch.optim.Adam([P, Q, b], lr=0.01, weight_decay=1e-4)
for passo in range(1500):
    m = torch.randint(len(u), (1024,))
    a, p = u[m], i[m]
    n = torch.randint(ni, (1024,))
    vale = Rt[a, n] == 0  # o par: pegou x não pegou
    dif = (P[a] * (Q[p] - Q[n])).sum(1) + b[p] - b[n]
    perda = -nn.functional.logsigmoid(dif)[vale].mean()
    op.zero_grad()
    perda.backward()
    op.step()
print("BPR", recall((P @ Q.T + b).detach().numpy()))

torre = lambda n: nn.Sequential(nn.Linear(n, 64), nn.ReLU(), nn.Linear(64, 32))
unit = lambda v: nn.functional.normalize(v, dim=1)

def treinar(pista, itens, passos=600):
    torch.manual_seed(0)
    tp, ti = torre(pista.shape[1]), torre(pista.shape[1])
    op = torch.optim.Adam([*tp.parameters(), *ti.parameters()], lr=0.003)
    ok = torch.isin(i, itens)
    uu, ii = u[ok], i[ok]
    base = torch.zeros_like(Rt)
    base[uu, ii] = 1
    freq = torch.log(base.sum(0) + 1)
    pessoa = lambda h: unit(
        tp(h @ pista / h.sum(1, keepdim=True).clamp(min=1))
    )  # a pessoa é a média do que ela pegou
    for _ in range(passos):
        m = torch.randint(len(uu), (512,))
        a, p = uu[m], ii[m]
        h = base[a].clone()
        h[torch.arange(512), p] = 0
        nota = (
            pessoa(h) @ unit(ti(pista[p])).T / 0.2 - freq[p]
        )  # os outros do lote são os negativos
        nota = nota.masked_fill(
            (base[a][:, p] > 0) & ~torch.eye(512, dtype=bool), -1e9
        )  # menos os que ela também pegou
        perda = nn.functional.cross_entropy(nota, torch.arange(512))
        op.zero_grad()
        perda.backward()
        op.step()
    with torch.no_grad():
        return (pessoa(base) @ unit(ti(pista)).T).numpy()

todos = torch.arange(ni)
tudo = torch.cat([torch.eye(ni), Tt], 1)
print(
    "duas torres (item e tema):",
    {f"{k} passos": recall(treinar(tudo, todos, k)) for k in (300, 600, 1500)},
)
```

```text
BPR 0.331
duas torres (item e tema): {'300 passos': 0.332, '600 passos': 0.309, '1500 passos': 0.116}
```

ALS, BPR, duas torres e o velho item a item ficaram **colados**, entre 0,33 e 0,34. Com 12 mil interações, a rede não tem de onde tirar vantagem. E ela pede cuidado: com 1500 passos no lugar de 300, **decorou** e caiu para 0,12. Num projeto de verdade, escolha onde parar com um pedaço de [validação](/conceitos/treino-validacao-e-teste), e não com o teste, como fizemos aqui para mostrar a queda.

E o item que **acabou de chegar**? Escondemos 80 itens do treino e perguntamos se eles são oferecidos às pessoas certas:

```py loja.py
novos = np.arange(320, 400)
velhos = torch.arange(320)
quem = R[:, novos].sum(axis=1) > 0

def auc_novos(N):
    a = N[quem][:, novos]
    r = R[quem][:, novos] > 0
    return round(
        float(
            np.mean(
                [
                    (l[g][:, None] > l[~g]).mean() + 0.5 * (l[g][:, None] == l[~g]).mean()
                    for l, g in zip(a, r)
                ]
            )
        ),
        2,
    )

R0 = R.copy()
R0[:, novos] = 0
n0 = np.sqrt(R0.sum(axis=0)) + 1e-9
print(
    "itens novos, 0,5 é acaso: item a item",
    auc_novos(R0 @ ((R0.T @ R0) / np.outer(n0, n0))),
    "| duas torres com tema",
    auc_novos(treinar(Tt, velhos)),
)
```

```text
itens novos, 0,5 é acaso: item a item 0.5 | duas torres com tema 0.79
```

O número é a chance de o item que a pessoa pegou ficar acima de um que ela não pegou. O item a item dá 0,5: para ele, item sem história **não existe**. As torres que leem o tema chegam a 0,79 com itens que nunca viram. É aqui que elas se pagam.

> [!sim] Misture as fontes
>
> Alguns dos populares, alguns do mesmo tema, alguns do item a item. Tire os repetidos e passe para a etapa de ordenar. Uma fonte cobre o buraco da outra.

> [!nao] Pular para as duas torres
>
> Elas pedem muito dado, uma busca por vetores e gente para manter. Item a item cabe numa consulta SQL e, em catálogo pequeno, costuma ser difícil de bater.

> [!atencao] O candidato que faltou não volta
>
> A segunda etapa só ordena o que recebeu. Se o item certo não estava entre os candidatos, nenhum modelo caprichoso o salva. Por isso, nesta etapa, meça **recall**, e com K grande.
