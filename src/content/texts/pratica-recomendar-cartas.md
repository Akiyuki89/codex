> [!definicao]
>
> Vamos recomendar **cartas ausentes** da coleção de cada pessoa, com um modelo **item a item**, contra o **ranking de popularidade**, com corte por data. E vamos contar a verdade sobre os **usuários novos**.

> [!analogia] A troca de figurinhas
>
> No recreio, o esperto não oferece a figurinha mais famosa: essa todo mundo já tem. Ele espia o álbum, vê que faltam **duas do seu time** e oferece uma delas. Com o colega que chegou hoje, de álbum vazio, não há o que espiar. Aí, sim, ele mostra as mais queridas da turma. E pergunta: “qual é o seu time?”.

```animacao
troca-de-figurinhas-ml
```

## O desafio

Uma loja tem 360 cartas em 12 séries e 3000 colecionadores. Até o dia do corte, vemos as coleções. Depois dele, vemos que cartas cada um buscou. Sugira 10 cartas por pessoa. O recall@10 precisa ganhar do ranking de popularidade, e os usuários novos precisam aparecer no relatório.

## 1. As coleções

```py cartas.py
import numpy as np, pandas as pd

rng = np.random.default_rng(3535)
np_, nc = 3000, 360
serie = np.repeat(np.arange(12), 30)
fama = rng.normal(0, 0.8, nc)
lanc = np.where(serie >= 10, rng.integers(150, 200, nc), 0)  # duas séries recentes
chegou = rng.integers(0, 240, np_)
gosto = rng.dirichlet(np.full(12, 0.15), np_)
ritmo = rng.gamma(1.5, 0.08, np_)
linhas = []
for p in range(np_):
    tem = np.zeros(nc, bool)
    for dia in np.flatnonzero(rng.random(240 - chegou[p]) < ritmo[p]) + chegou[p]:
        n_ = (
            np.log(gosto[p, serie] + 0.01)
            + fama
            + 0.8 * np.log1p(np.bincount(serie[tem], minlength=12)[serie])
        )  # quem começou uma série quer fechá-la
        n_[tem | (lanc > dia)] = -np.inf
        c = int(np.argmax(n_ + rng.gumbel(size=nc)))
        tem[c] = True
        linhas.append((p, c, dia))
d = pd.DataFrame(linhas, columns=["pessoa", "carta", "dia"])
corte = 200
antes, depois = d[d.dia < corte], d[d.dia >= corte]
R = np.zeros((np_, nc), np.float32)
R[antes.pessoa, antes.carta] = 1
tinha = R.sum(axis=1).astype(int)
alvo = depois.groupby("pessoa").carta.apply(set)
print(
    len(antes),
    "cartas antes do corte |",
    len(alvo),
    "pessoas buscaram algo depois | sem nenhuma carta antes:",
    int((tinha[alvo.index] == 0).sum()),
)
```

```text
30815 cartas antes do corte | 2588 pessoas buscaram algo depois | sem nenhuma carta antes: 499
```

## 2. Popularidade contra item a item

```py cartas.py
n = np.sqrt(R.sum(axis=0)) + 1e-9
S = (R.T @ R) / (np.outer(n, n) * (1 + 10 / (R.T @ R + 1)))
np.fill_diagonal(S, 0)  # desconfia de pares raros
fama_ = np.tile(R.sum(axis=0), (np_, 1))
item = R @ S

def lista(N, K=10):
    return np.argsort(-np.where(R > 0, -np.inf, N), axis=1)[:, :K]  # só cartas ausentes

L = {"popularidade": lista(fama_), "item a item": lista(item)}
faixa = pd.cut(
    tinha[alvo.index], [-1, 0, 3, 10, 999], labels=["0 cartas", "1 a 3", "4 a 10", "11 ou mais"]
)
rec = pd.DataFrame(
    {
        k: [len(set(l[p].tolist()) & a) / min(10, len(a)) for p, a in alvo.items()]
        for k, l in L.items()
    },
    index=alvo.index,
)
t = rec.groupby(faixa, observed=True).mean().round(3)
t.insert(0, "pessoas", pd.Series(faixa).value_counts())
t.loc["todos"] = [len(rec), *rec.mean().round(3)]
print(t.to_string())
```

```text
            pessoas  popularidade  item a item
0 cartas        499         0.103        0.032
1 a 3           420         0.103        0.263
4 a 10          672         0.093        0.351
11 ou mais      997         0.062        0.411
todos          2588         0.085        0.298
```

Na média, 0,298 contra 0,085: três vezes melhor. Agora leia **por linha**. Quanto mais cartas, mais o modelo sabe. E, com zero cartas, ele é **pior que a popularidade** (0,032 contra 0,103). São 499 pessoas, quase uma em cada cinco, escondidas atrás de uma média bonita.

## 3. A cobertura, para pessoas e para cartas

Um modelo “atende” alguém quando tem **alguma evidência** sobre a pessoa. Quem tem zero cartas recebe nota zero para tudo, e a lista sai na ordem do catálogo, sem sentido nenhum:

```py cartas.py
ativos = chegou < corte
novo = ativos & (tinha <= 3)
atende = item.max(axis=1) > 0
print(
    "pessoas que o item a item atende: todas",
    f"{atende[ativos].mean():.0%} | novas (até 3 cartas)",
    f"{atende[novo].mean():.0%} | sem nenhuma",
    f"{atende[ativos & (tinha == 0)].mean():.0%}",
)
for k, l in L.items():
    print(
        f"{k:13} cartas do catálogo que aparecem para alguém: {len(np.unique(l[ativos & atende])) / nc:.0%} | das séries recentes: {len(set(np.unique(l[ativos & atende])) & set(np.flatnonzero(serie >= 10))) / 60:.0%}"
    )
```

```text
pessoas que o item a item atende: todas 90% | novas (até 3 cartas) 69% | sem nenhuma 0%
popularidade  cartas do catálogo que aparecem para alguém: 6% | das séries recentes: 0%
item a item   cartas do catálogo que aparecem para alguém: 94% | das séries recentes: 65%
```

O modelo atende 90% de todos e só **69%** dos novos. E a popularidade tem o seu próprio buraco: mostra 6% das cartas e **nenhuma** das séries recentes, que ainda não tiveram tempo de juntar fama.

## 4. O plano B, escrito

```py cartas.py
def misto(m):  # quanto mais cartas, mais o gosto pesa
    w = (tinha / (tinha + m))[:, None]
    pos = lambda N: N / (N.max(axis=1, keepdims=True) + 1e-9)
    return lista(w * pos(item) + (1 - w) * pos(fama_))

r = lambda l: pd.Series(
    [len(set(l[p].tolist()) & a) / min(10, len(a)) for p, a in alvo.items()], index=alvo.index
)
print(
    pd.DataFrame(
        {f"misto, m={m}": r(misto(m)).groupby(faixa, observed=True).mean() for m in (1, 3, 10)}
    )
    .round(3)
    .T.to_string()
)
f = r(misto(3))
dif = (f - rec["popularidade"]).to_numpy()
b = [rng.choice(dif, len(dif)).mean() for _ in range(2000)]
print(
    "misto (m=3) para todos:",
    round(f.mean(), 3),
    "| ganho sobre a popularidade:",
    f"+{dif.mean():.3f}, entre {np.quantile(b, 0.025):.3f} e {np.quantile(b, 0.975):.3f}",
)
```

```text
             0 cartas  1 a 3  4 a 10  11 ou mais
misto, m=1      0.103  0.275   0.353       0.413
misto, m=3      0.103  0.223   0.366       0.414
misto, m=10     0.103  0.157   0.309       0.407
misto (m=3) para todos: 0.311 | ganho sobre a popularidade: +0.226, entre 0.214 e 0.237
```

Quem tem zero cartas voltou a receber as populares (0,103). Quem tem muitas continuou com o modelo. No meio, o `m` pesa: com 10, os de 1 a 3 cartas perdem muito, porque o sistema demora a acreditar no gosto deles.

## O que concluir

- O item a item ganhou da popularidade com folga, para quem tem **pelo menos uma** carta.
- Para usuários novos, a resposta honesta é: 31% deles não têm evidência nenhuma, e recebem a lista das populares. Diga isso no relatório.
- Uma mistura com peso pela quantidade de cartas junta os dois mundos, numa linha de código.
- Cobertura de cartas também conta: sem ela, as séries novas nunca seriam mostradas pelo ranking.

## Limitação

Fomos nós que fabricamos o desejo de **fechar séries**, e o item a item adora isso. Na vida real, preço, estoque e moda também mandam. O teste também não sabe o que as pessoas fariam **se vissem** a lista: isso só um teste no ar responde. E escolhemos o `m` olhando o mesmo período do teste. Num projeto de verdade, use um mês para escolher e outro para conferir.

## Vá além

1. Para quem tem zero cartas, pergunte “qual é a sua série?” (use a série de maior `gosto`) e recomende as populares dela. Quanto o recall sobe?
2. Limite a lista a 4 cartas da mesma série. O que acontece com o acerto e com a cobertura?
3. Troque o corte para o dia 160. As séries recentes ainda aparecem?

> [!atencao] Mostre o motivo na tela
>
> “Faltam 4 cartas para fechar a série Dragões” vale mais que “recomendado para você”. A pessoa entende, confia e, se estiver errado, sabe dizer por quê.
