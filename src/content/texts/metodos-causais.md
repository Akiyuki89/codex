> [!definicao]
>
> **Métodos causais** são contas para estimar o efeito de uma ação **quando não houve sorteio**. Cada um corrige a comparação de um jeito e cobra uma **hipótese** em troca. Se a hipótese for falsa, o número sai errado com a mesma cara de certo.

> [!analogia] Os riscos no batente da porta
>
> Todo ano, a mãe risca a altura dos dois filhos no batente. Lia entrou na natação e cresceu 8 cm. A natação fez isso? Beto **não** nadou e cresceu 6 cm. Então, uns 6 viriam de qualquer jeito, e sobram **2** para explicar. A conta só vale se os dois vinham **crescendo no mesmo ritmo** antes. Os riscos antigos mostram isso.

```animacao
riscos-no-batente-ml
```

## Propensity score: dar peso a quem é raro

O **escore de propensão** é a chance de uma pessoa receber o tratamento, dado o que se sabe dela. Se usuários ativos têm 80% de chance de ganhar o atendimento, um ativo **sem** atendimento é raro (20%) e valioso: ele mostra como os ativos ficam sem ajuda. A **ponderação** (*IPW*) dá a ele peso 1 ÷ 0,20 = 5.

```py
import numpy as np, pandas as pd
from sklearn.linear_model import LogisticRegression

rng = np.random.default_rng(733)

n = 20_000
ativo = rng.random(n) < 0.5
chance = np.where(ativo, 0.8, 0.2)  # ativos ganham mais atendimento
tratado = rng.random(n) < chance
nota = 5 + 3 * ativo + 1.0 * tratado + rng.normal(0, 1, n)  # efeito verdadeiro: 1,0

X = ativo.reshape(-1, 1).astype(float)
e = LogisticRegression().fit(X, tratado).predict_proba(X)[:, 1]  # escore estimado
peso = np.where(tratado, 1 / e, 1 / (1 - e))

print("diferença simples:", round(nota[tratado].mean() - nota[~tratado].mean(), 2))
print(
    "com os pesos:",
    round(
        np.average(nota[tratado], weights=peso[tratado])
        - np.average(nota[~tratado], weights=peso[~tratado]),
        2,
    ),
)
print(
    "ativos entre tratados e não tratados:",
    ativo[tratado].mean().round(2),
    ativo[~tratado].mean().round(2),
)
print(
    "depois dos pesos:",
    np.average(ativo[tratado], weights=peso[tratado]).round(2),
    np.average(ativo[~tratado], weights=peso[~tratado]).round(2),
)
```

```text
diferença simples: 2.8
com os pesos: 0.99
ativos entre tratados e não tratados: 0.8 0.2
depois dos pesos: 0.51 0.5
```

Os pesos deixaram os dois grupos com a mesma proporção de ativos, e o efeito verdadeiro apareceu. Confira sempre esse **equilíbrio**. Olhe também os pesos: com chance de 1%, uma única pessoa pesa 100 e manda no resultado. Isso é falta de [sobreposição](/conceitos/inferencia-causal).

O escore só corrige o que está **na tabela**. Um confundidor que ninguém registrou continua lá.

## Diferenças em diferenças

A loja do Centro ganhou uma vitrine nova em julho. A do Bairro não ganhou. Compare a **mudança** de cada uma:

```py
v = pd.DataFrame(
    {
        "mês": ["abr", "mai", "jun", "jul", "ago"],
        "centro": [100, 104, 108, 122, 126],
        "bairro": [60, 64, 68, 72, 76],
    }
)
antes, depois = v[v["mês"].isin(["abr", "mai", "jun"])], v[v["mês"].isin(["jul", "ago"])]
mudou = {loja: float(depois[loja].mean() - antes[loja].mean()) for loja in ("centro", "bairro")}
print(mudou, "| efeito:", mudou["centro"] - mudou["bairro"])
print(
    "subida por mês, antes da vitrine:",
    v["centro"].diff()[1:3].tolist(),
    v["bairro"].diff()[1:3].tolist(),
)
```

```text
{'centro': 20.0, 'bairro': 10.0} | efeito: 10.0
subida por mês, antes da vitrine: [4.0, 4.0] [4.0, 4.0]
```

O Centro sempre vendeu mais, e tudo bem: a conta desconta o **nível**. O que ela exige são **tendências paralelas**: sem a vitrine, as duas subiriam no mesmo ritmo. A última linha mostra que era assim **antes**. Isso apoia a hipótese e não a prova: um festival no Centro em agosto estragaria tudo.

## Uplift: em quem funciona?

O efeito raramente é igual para todos. Quando ele muda de pessoa para pessoa, é **heterogêneo**. **Uplift** é a estimativa do efeito em cada tipo de pessoa.

O jeito mais direto usa **dois modelos**, um treinado só com tratados e outro só com não tratados. O uplift é a diferença entre os palpites. Aqui, os dados vêm de um sorteio:

```py
novato = rng.random(n) < 0.4
risco_base = np.where(novato, 0.30, 0.60)                 # chance de sair, sem ligação
ligou = rng.random(n) < 0.5                               # sorteado
queda = np.where(novato, 0.15, 0.0)                       # a ligação só ajuda novatos
saiu = rng.random(n) < risco_base - queda * ligou

Z = novato.reshape(-1, 1).astype(float)
com = LogisticRegression().fit(Z[ligou], saiu[ligou])
sem = LogisticRegression().fit(Z[~ligou], saiu[~ligou])
for nome, z in (("novato", 1.0), ("antigo", 0.0)):
    r, c = sem.predict_proba([[z]])[0, 1], com.predict_proba([[z]])[0, 1]
    print(f"{nome}: risco sem ligação {r:.2f} | com ligação {c:.2f} | uplift {r - c:+.2f}")
```

```text
novato: risco sem ligação 0.31 | com ligação 0.15 | uplift +0.16
antigo: risco sem ligação 0.60 | com ligação 0.61 | uplift -0.01
```

Um modelo de risco mandaria ligar para os **antigos**, que saem mais. A ligação não muda nada neles. Vale ligar para os **novatos**. Risco diz quem está mal; uplift diz quem **você consegue ajudar**.

## Qual usar?

| Situação | Caminho | Hipótese que você assume |
| --- | --- | --- |
| Dá para sortear | [Experimento A/B](/conceitos/experimentos-ab) | Pouca coisa além de não haver interferência |
| Você sabe como as pessoas foram escolhidas | Propensity score | Todos os confundidores estão na tabela |
| Mudou num lugar e não no outro, com histórico | Diferenças em diferenças | Tendências paralelas |
| Tem dados de um sorteio e quer escolher alvos | Uplift | A mesma do sorteio, e amostra grande |

> [!sim] Tente derrubar o próprio resultado
>
> Repita a conta num mês em que **nada** mudou, ou numa medida que a ação não pode afetar. Se aparecer efeito, o método está enganando você.

> [!nao] Escolha o método pelo número que agrada
>
> Se duas contas honestas discordam, mostre as duas. A discordância é informação.

> [!atencao] Não existe acerto por pessoa no uplift
>
> Ninguém vê os dois futuros da mesma pessoa, e por isso não há gabarito individual. Avalia-se por **faixas**: ordene pelo uplift previsto e confira, num sorteio reservado, se a diferença entre tratados e não tratados é maior no topo.
