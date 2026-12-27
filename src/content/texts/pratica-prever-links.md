> [!definicao]
>
> Nesta prática, coleções e itens formam um **grafo bipartido**: dois tipos de nó, e ligações só entre tipos diferentes. Você prevê que itens cada coleção vai ganhar **depois** de uma data, sem usar nada posterior a ela, e compara com indicar **os mais populares**.

> [!analogia] O clube do livro
>
> No clube, cada pessoa anota o que leu. Você quer adivinhar a próxima leitura da Nara. Dá para chutar o **mais lido** da cidade. Ou seguir as linhas: Nara leu este livro, **Ivo também leu**, e Ivo adorou aquele outro. O que não vale é espiar a ficha da Nara do mês que vem.

```animacao
clube-do-livro-ml
```

## O desafio

Modele coleções e itens como grafo bipartido. Preveja links futuros sem usar arestas posteriores ao corte e compare com popularidade.

## 1. As coleções

São 500 coleções e 300 itens. Cada coleção tem um tema favorito, e alguns itens são famosos em qualquer tema. Cada linha é “esta coleção ganhou este item no dia tal”.

```py colecoes.py
import numpy as np, pandas as pd
rng = np.random.default_rng(764)
C, I, TEMAS = 500, 300, 10

tema_c, tema_i = rng.integers(TEMAS, size=C), rng.integers(TEMAS, size=I)
fama = rng.lognormal(0, 1.0, I)
linhas = []
for c in range(C):
    gosto = fama * np.where(tema_i == tema_c[c], 8, 1)
    itens = rng.choice(I, rng.integers(8, 25), replace=False, p=gosto / gosto.sum())
    linhas += [(c, i, dia) for i, dia in zip(itens, np.sort(rng.integers(0, 180, len(itens))))]
d = pd.DataFrame(linhas, columns=["colecao", "item", "dia"])

CORTE = 150
antes, depois = d[d["dia"] < CORTE], d[d["dia"] >= CORTE]
print(len(d), "arestas |", len(antes), "antes do dia 150 |", len(depois), "depois")
```

```text
7921 arestas | 6585 antes do dia 150 | 1336 depois
```

## 2. A prova

Para cada coleção, o modelo lista 10 itens que ela **ainda não tem**. A nota é a parte dos itens futuros que apareceu na lista (*recall em 10*).

```py colecoes.py
def matriz(t):
    M = np.zeros((C, I))
    M[t["colecao"], t["item"]] = 1
    return M

M, F = matriz(antes), matriz(depois)

def recall10(nota, tem=M, futuro=F):
    nota = np.where(tem == 1, -np.inf, nota)  # não recomende o que já tem
    topo = np.argsort(-nota, axis=1)[:, :10]
    acertos = np.take_along_axis(futuro, topo, 1).sum(1)
    return (acertos / np.maximum(futuro.sum(1), 1))[futuro.sum(1) > 0]

print(
    "coleções com algo depois do corte:",
    (F.sum(1) > 0).sum(),
    "| itens futuros por coleção:",
    F.sum(1)[F.sum(1) > 0].mean().round(1),
)
```

```text
coleções com algo depois do corte: 457 | itens futuros por coleção: 2.9
```

## 3. Três adversários sem treino

- **Sorteio**, para ter o piso.
- **Popularidade**: os itens com mais ligações até o corte.
- **Caminhos de três passos**: minha coleção → um item → outra coleção que o tem → um item dela. Itens famosos são descontados, para não vencerem só por fama.

```py colecoes.py
grau_c, grau_i = np.maximum(M.sum(1), 1), np.maximum(M.sum(0), 1)
N = M / np.sqrt(grau_c)[:, None] / np.sqrt(grau_i)  # ligação dividida pelo grau dos dois lados
caminhos = N @ N.T @ N

resultados = {
    "sorteio": recall10(rng.random((C, I))),
    "popularidade": recall10(np.tile(M.sum(0), (C, 1))),
    "caminhos de 3 passos": recall10(caminhos),
}
for nome, r in resultados.items():
    print(f"{nome:<22} recall em 10: {r.mean():.3f}")
```

```text
sorteio                recall em 10: 0.024
popularidade           recall em 10: 0.176
caminhos de 3 passos   recall em 10: 0.203
```

## 4. Uma rede em grafo

O **LightGCN** é uma GNN enxuta para recomendação. Cada nó tem um vetor aprendido. As camadas só fazem a **média dos vizinhos**, e o resultado é a média de todas as rodadas. O treino usa pares: um item que a coleção **tem** deve ter nota maior que um **sorteado**. O `freio` é a [regularização](/conceitos/regularizacao-em-redes-neurais), que impede os vetores de crescerem até decorar.

```py lightgcn.py
import torch
from torch import nn

def treinar(M, freio, semente, camadas=2, dim=32, passos=300):
    torch.manual_seed(semente)
    g_c, g_i = np.maximum(M.sum(1), 1), np.maximum(M.sum(0), 1)
    N = torch.tensor(M / np.sqrt(g_c)[:, None] / np.sqrt(g_i), dtype=torch.float32)
    c0, i0 = nn.Parameter(torch.randn(C, dim) * 0.1), nn.Parameter(torch.randn(I, dim) * 0.1)
    otim = torch.optim.Adam([c0, i0], lr=0.01)
    pares = torch.tensor(np.argwhere(M == 1))
    tem = torch.tensor(M)

    def vetores():
        cs, its = [c0], [i0]
        for _ in range(camadas):
            cs.append(N @ its[-1])
            its.append(N.T @ cs[-2])
        return sum(cs) / len(cs), sum(its) / len(its)

    for _ in range(passos):
        lote = pares[torch.randint(len(pares), (1024,))]
        dela, falso = lote[:, 1], torch.randint(I, (1024,))
        vale = tem[lote[:, 0], falso] == 0  # negativo sorteado, se não for dela
        vc, vi = vetores()
        q = vc[lote[:, 0]]
        margem = (q * vi[dela]).sum(1) - (q * vi[falso]).sum(1)
        tamanho = sum(v.pow(2).sum(1).mean() for v in (c0[lote[:, 0]], i0[dela], i0[falso]))
        perda = -nn.functional.logsigmoid(margem[vale]).mean() + freio * tamanho
        otim.zero_grad()
        perda.backward()
        otim.step()
    with torch.no_grad():
        vc, vi = vetores()
        return (vc @ vi.T).numpy()

# o freio é escolhido num mês ANTERIOR ao corte: treina até o dia 120, confere de 120 a 150
M1, F1 = matriz(antes[antes["dia"] < 120]), matriz(antes[antes["dia"] >= 120])
valida = {
    f: float(np.mean([recall10(treinar(M1, f, s), M1, F1).mean() for s in range(3)]))
    for f in (0, 0.001, 0.01, 0.1)
}
print("recall na validação, por freio:", {f: round(v, 3) for f, v in valida.items()})
freio = max(valida, key=valida.get)

notas = [recall10(treinar(M, freio, s)) for s in range(3)]
resultados["LightGCN"] = np.mean(notas, axis=0)
print(
    f"freio escolhido: {freio} | no teste, três sementes:",
    [round(float(n.mean()), 3) for n in notas],
)
```

```text
recall na validação, por freio: {0: 0.167, 0.001: 0.172, 0.01: 0.192, 0.1: 0.169}
freio escolhido: 0.01 | no teste, três sementes: [0.221, 0.227, 0.227]
```

## 5. A diferença é maior que o acaso?

Sorteie as **coleções** com repetição, mil vezes, e veja o vaivém da diferença para a popularidade:

```py incerteza.py
for nome in ("caminhos de 3 passos", "LightGCN"):
    dif = resultados[nome] - resultados["popularidade"]
    s = [rng.choice(dif, len(dif)).mean() for _ in range(1000)]
    print(
        f"{nome:<22} ganho sobre a popularidade {dif.mean():+.3f} (95%: {np.quantile(s, 0.025):+.3f} a {np.quantile(s, 0.975):+.3f})"
    )
dif = resultados["LightGCN"] - resultados["caminhos de 3 passos"]
s = [rng.choice(dif, len(dif)).mean() for _ in range(1000)]
print(
    f"LightGCN menos caminhos: {dif.mean():+.3f} (95%: {np.quantile(s, 0.025):+.3f} a {np.quantile(s, 0.975):+.3f})"
)
```

```text
caminhos de 3 passos   ganho sobre a popularidade +0.027 (95%: -0.001 a +0.049)
LightGCN               ganho sobre a popularidade +0.049 (95%: +0.025 a +0.074)
LightGCN menos caminhos: +0.022 (95%: +0.003 a +0.040)
```

## 6. O erro que passa despercebido

Alguém montou o grafo com **todas** as arestas e só separou o futuro na hora de medir. Mesmo modelo, mesmo freio:

```py vazou.py
print(
    "LightGCN com as arestas futuras no grafo:",
    recall10(treinar(matriz(d), freio, 0)).mean().round(3),
)
```

```text
LightGCN com as arestas futuras no grafo: 0.312
```

## O que concluir

- A popularidade sozinha acerta sete vezes mais que o sorteio. Quem não a colocasse na tabela acharia qualquer modelo excelente.
- Seguir três passos no grafo ganhou um pouco da popularidade, e o intervalo **encosta no zero**: por esta amostra, ainda pode ser sorte.
- O LightGCN ganhou da popularidade com intervalo longe do zero, e dos caminhos por pouco. Se o ganho paga a manutenção de um modelo treinado é outra conta.
- Sem o freio certo, o LightGCN ficou **abaixo** da popularidade na validação. A rede não ganha sozinha.
- Com as arestas futuras, a nota subiu mais que com qualquer melhoria honesta. Um salto desses pede investigação, e não comemoração.

## Limitação

O gosto de cada coleção é fixo e gira em torno de um tema só, o que ajuda qualquer método baseado em vizinhos. Coleção nova e item recém-lançado não têm ligação nenhuma: os caminhos e o LightGCN ficam sem nada para dizer. Para a coleção nova, sobra a popularidade. Para o item novo, só as características dele. E foi um corte só. Repita em três ou quatro datas.

## Vá além

1. Use só as ligações dos últimos 60 dias para a popularidade. Ela melhora?
2. Troque o número de camadas para 0, 1 e 3. Com 0, sobra a [fatoração de matrizes](/conceitos/gerar-candidatos-em-recomendacao).
3. Separe a nota por tamanho de coleção. Quem tem poucos itens sofre mais?

> [!atencao] O grafo vaza por dentro
>
> Numa tabela, basta conferir as colunas. No grafo, a informação do futuro chega **pelo vizinho do vizinho**. Construa a matriz com a tabela já cortada, numa função que só recebe `antes`, e o vazamento fica impossível.
