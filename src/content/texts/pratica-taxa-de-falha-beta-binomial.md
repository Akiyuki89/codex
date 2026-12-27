> [!definicao]
>
> Nesta prática, você estima a **taxa de falha** de serviços de clientes que têm **poucos eventos**. Compara duas contas, mês a mês: a **bruta** (falhas ÷ execuções) e a **beta-binomial**, que mistura os dados do cliente com o que se sabe dos outros.

> [!analogia] O restaurante com uma avaliação só
>
> Um lugar abriu ontem e tem nota **5,0**, de **uma** pessoa. O outro tem **4,6**, de 800 pessoas. Você confia mais no segundo. Na sua cabeça, o 5,0 já virou uns 4,2, porque restaurante comum fica por aí. Quando chegar a 200 avaliações, a nota dele valerá **por si**.

```animacao
restaurante-com-uma-nota-ml
```

## O desafio

Estime a taxa de falha de serviços com poucos eventos por cliente. Compare estimativa bruta e beta-binomial ao longo do tempo.

## 1. Os clientes

São 400 clientes, cada um com uma taxa verdadeira que só a simulação conhece. A maioria falha pouco, e alguns falham bastante. Metade são clientes **antigos**, com histórico. A outra metade é **nova** e será avaliada.

```py falhas.py
import numpy as np, pandas as pd

rng = np.random.default_rng(744)

N, MESES = 400, 12
verdade = rng.beta(1.5, 13.5, N)  # média de 10%, com gente bem acima
por_mes = rng.poisson(
    rng.gamma(2, 2, N)[:, None], (N, MESES)
)  # uns têm 1 execução por mês, outros 10
falhou = rng.binomial(por_mes, verdade[:, None])
antigos, novos = np.arange(N) < 200, np.arange(N) >= 200

print("execuções por mês, por cliente:", np.quantile(por_mes.mean(1), [0.1, 0.5, 0.9]).round(1))
c = np.flatnonzero(novos)[:4]
print(
    pd.DataFrame(
        {
            "execuções no 1º mês": por_mes[c, 0],
            "falhas": falhou[c, 0],
            "taxa verdadeira": verdade[c].round(2),
        }
    ).to_string(index=False)
)
```

```text
execuções por mês, por cliente: [1.2 3.5 8.2]
 execuções no 1º mês  falhas  taxa verdadeira
                   2       2             0.28
                  10       0             0.05
                   0       0             0.05
                   0       0             0.04
```

## 2. Aprender o grupo com os antigos

O “grupo” é uma Beta com dois números, `a` e `b`. Escolhemos os que tornam **mais provável** o histórico dos antigos. Essa mistura de binomial com Beta é a distribuição **beta-binomial**, que dá nome ao método:

```py grupo.py
from scipy.optimize import minimize
from scipy.stats import betabinom

k, n = falhou[antigos].sum(1), por_mes[antigos].sum(1)

def surpresa(log_ab):  # quanto menor, melhor o ajuste
    a, b = np.exp(log_ab)
    return -betabinom.logpmf(k, n, a, b).sum()

a, b = np.exp(minimize(surpresa, x0=[0.0, 2.0], method="Nelder-Mead").x)
print(
    f"a = {a:.2f}, b = {b:.2f} | média do grupo {a / (a + b):.1%} | vale por {a + b:.0f} execuções imaginárias"
)
```

```text
a = 1.59, b = 15.46 | média do grupo 9.3% | vale por 17 execuções imaginárias
```

Usar os dados para escolher o prior chama-se **Bayes empírico**. A última medida é a mais útil: um cliente novo precisa de cerca desse número de execuções para a sua própria história pesar **tanto quanto** a do grupo.

## 3. Mês a mês, com os clientes novos

A cada mês, só entram os eventos que já aconteceram:

```py tempo.py
K, T = falhou[novos].cumsum(1), por_mes[novos].cumsum(1)
real = verdade[novos]
linhas = []
for m in range(MESES):
    tem = T[:, m] > 0  # a bruta não existe sem execução
    bruta = K[tem, m] / T[tem, m]
    suave = (a + K[tem, m]) / (a + b + T[tem, m])
    linhas.append(
        {
            "mês": m + 1,
            "execuções (mediana)": int(np.median(T[:, m])),
            "sem dado": int((~tem).sum()),
            "erro bruta": np.abs(bruta - real[tem]).mean(),
            "erro beta-binomial": np.abs(suave - real[tem]).mean(),
            "erro só o grupo": np.abs(a / (a + b) - real[tem]).mean(),
        }
    )
r = pd.DataFrame(linhas)
print(r[r["mês"].isin([1, 2, 3, 6, 12])].round(3).to_string(index=False))
```

```text
 mês  execuções (mediana)  sem dado  erro bruta  erro beta-binomial  erro só o grupo
   1                    4        19       0.121               0.044            0.053
   2                    8         4       0.094               0.043            0.054
   3                   12         1       0.073               0.039            0.054
   6                   22         0       0.054               0.034            0.054
  12                   44         0       0.037               0.029            0.054
```

“Só o grupo” dá perto de 9% para todo mundo, sem olhar o cliente. Ele entra na disputa porque, no primeiro mês, vence a conta bruta com folga.

## 4. Um cliente de perto

```py cliente.py
from scipy.stats import beta

i = int(np.argmax((K[:, 0] == 0) & (T[:, 0] == 3)))  # o primeiro com 0 falhas em 3 execuções
print(f"taxa verdadeira: {real[i]:.1%}")
for m in (0, 2, 5, 11):
    ka, ta = K[i, m], T[i, m]
    lo, hi = beta.ppf([0.05, 0.95], a + ka, b + ta - ka)
    print(
        f"mês {m + 1:>2}: {ka} em {ta:<3} bruta {ka / ta:>5.1%} | beta-binomial {(a + ka) / (a + b + ta):>5.1%} (90%: {lo:.1%} a {hi:.1%})"
    )
```

```text
taxa verdadeira: 11.2%
mês  1: 0 em 3   bruta  0.0% | beta-binomial  7.9% (90%: 1.1% a 19.5%)
mês  3: 0 em 5   bruta  0.0% | beta-binomial  7.2% (90%: 1.0% a 17.8%)
mês  6: 1 em 9   bruta 11.1% | beta-binomial  9.9% (90%: 2.5% a 20.9%)
mês 12: 2 em 21  bruta  9.5% | beta-binomial  9.4% (90%: 3.1% a 18.2%)
```

No começo, a bruta garante 0% de falha, com três execuções. A beta-binomial responde perto da média do grupo e só se afasta dela quando há motivo.

## 5. Quem são os piores?

A equipe só consegue visitar 20 clientes. Cada conta monta a sua lista no fim do 2º mês. Olhamos este grupo e, para não depender da sorte, mais 500 grupos inventados do mesmo jeito:

```py piores.py
def listas(K, T, real):
    bruta = np.where(T > 0, K / np.maximum(T, 1), -1)
    suave = (a + K) / (a + b + T)
    topo = [np.argsort(-nota, kind="stable")[:20] for nota in (bruta, suave)]
    return [real[t].mean() for t in topo] + [np.median(T[t]) for t in topo]

def outro_grupo(r, n=200):
    v = r.beta(1.5, 13.5, n)
    t = r.poisson(r.gamma(2, 2, n) * 2)
    return r.binomial(t, v), t, v

aqui = listas(K[:, 1], T[:, 1], real)
muitos = np.array([listas(*outro_grupo(np.random.default_rng(s))) for s in range(500)])
print(
    f"taxa verdadeira dos 20 escolhidos, neste grupo: bruta {aqui[0]:.1%} | beta-binomial {aqui[1]:.1%}"
)
print(
    f"média de 500 grupos: bruta {muitos[:, 0].mean():.1%} | beta-binomial {muitos[:, 1].mean():.1%}"
)
print(
    f"a beta-binomial escolheu melhor em {(muitos[:, 1] > muitos[:, 0]).mean():.0%} dos grupos"
)
print(
    f"execuções por escolhido (mediana): bruta {muitos[:, 2].mean():.0f} | beta-binomial {muitos[:, 3].mean():.0f}"
)
```

```text
taxa verdadeira dos 20 escolhidos, neste grupo: bruta 20.8% | beta-binomial 18.3%
média de 500 grupos: bruta 18.2% | beta-binomial 19.0%
a beta-binomial escolheu melhor em 73% dos grupos
execuções por escolhido (mediana): bruta 5 | beta-binomial 9
```

Neste grupo, a lista **bruta** foi melhor. Quem parasse aqui concluiria o contrário do que acontece na maioria das vezes: em cerca de três de cada quatro grupos, a beta-binomial escolhe melhor. A vantagem na lista é pequena, de menos de um ponto. A lista bruta prefere quem tem poucas execuções, em que duas falhas já dão 100%.

## O que concluir

- No começo, a conta bruta erra mais que **ignorar o cliente** e responder a média do grupo.
- Para **estimar a taxa**, a beta-binomial foi a melhor em todos os meses mostrados, e a vantagem encolhe conforme os dados chegam.
- Para **ordenar os piores**, o ganho é menor e nem sempre aparece. Um grupo só não bastaria para decidir.
- O intervalo de 90% diz se já dá para agir. Largo demais, a resposta certa é esperar.

## Limitação

Os clientes foram sorteados de uma Beta, a **mesma** família que o modelo supõe. É a situação ideal. Se houver dois tipos bem separados de cliente, puxar todos para o meio prejudica os dois tipos. Também supusemos que a taxa de cada um **não muda** com o tempo: um cliente que piorou ontem seria percebido com atraso. E o puxão pode ser injusto com quem é bom de verdade e tem poucos dados.

## Vá além

1. Dê um peso menor aos meses antigos. Um cliente que piora no mês 7 é notado mais cedo?
2. Separe os clientes por plano e aprenda um grupo para cada um.
3. Refaça com o modelo hierárquico do [PyMC](/conceitos/modelagem-bayesiana). O resultado muda?

> [!atencao] É uma soma, e cabe no SQL
>
> Com `a` e `b` em mãos, a estimativa é `(a + falhas) / (a + b + execucoes)`. Sai numa coluna do relatório, sem servidor de modelo. Recalcule `a` e `b` de vez em quando.
