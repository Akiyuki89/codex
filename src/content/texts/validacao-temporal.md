> [!definicao]
>
> Na **validação temporal**, o modelo treina com o que veio **antes** e é avaliado com o que veio **depois**. Repete-se isso em várias datas, imitando a vida real: treinar, usar por um tempo, treinar de novo.

> [!analogia] O jornal de amanhã
>
> Se alguém entregasse o jornal de **amanhã** todo dia, você pareceria um gênio da economia. Para descobrir se é bom de verdade, guarde os palpites em envelopes com data e abra **depois**. Embaralhar os dias é deixar o jornal de amanhã em cima da mesa.

```animacao
jornal-de-amanha-ml
```

## Por que não embaralhar

Com o tempo, o mundo muda aos poucos. Se o sorteio põe a terça no treino e a quarta no teste, e de novo a quinta no treino, o modelo só precisa **preencher o buraco** entre dois dias que já viu. Em produção, não existe a quinta.

## Janela móvel e expansiva

Cada rodada tem uma data de corte. Existem dois jeitos de escolher o treino:

```text
expansiva                         móvel (tamanho fixo)
treino treino [teste]             treino treino [teste]
treino treino treino [teste]             treino treino [teste]
treino treino treino treino [teste]             treino treino [teste]
```

```py
import numpy as np
from sklearn.model_selection import TimeSeriesSplit

semanas = np.arange(1, 13)
for nome, corte in (
    ("expansiva", TimeSeriesSplit(n_splits=3, test_size=2)),
    ("móvel", TimeSeriesSplit(n_splits=3, test_size=2, max_train_size=4)),
):
    print(nome)
    for treino, teste in corte.split(semanas):
        print(
            f"  treina nas semanas {semanas[treino][0]:>2} a {semanas[treino][-1]:>2}, testa em {semanas[teste]}"
        )
```

```text
expansiva
  treina nas semanas  1 a  6, testa em [7 8]
  treina nas semanas  1 a  8, testa em [ 9 10]
  treina nas semanas  1 a 10, testa em [11 12]
móvel
  treina nas semanas  3 a  6, testa em [7 8]
  treina nas semanas  5 a  8, testa em [ 9 10]
  treina nas semanas  7 a 10, testa em [11 12]
```

O `TimeSeriesSplit` conta **linhas**, então elas precisam estar em ordem de data e com o mesmo espaçamento. Com muitas contas por semana, corte pela **data**, como faremos adiante.

| | Expansiva | Móvel |
| --- | --- | --- |
| Usa | Todo o passado | Só o recente |
| Boa quando | Há poucos dados, e o mundo é estável | O comportamento muda |
| Risco | Aprender costumes que já acabaram | Esquecer eventos raros, como o Natal |

Qual é melhor no **seu** caso? Um teste em que a regra do mundo vai mudando devagar:

```py
from sklearn.linear_model import LinearRegression

rng = np.random.default_rng(1)
t = np.arange(600)
x = rng.normal(size=600)
y = (1 + t / 200) * x + rng.normal(0, 1, 600)         # o efeito de x cresce com o tempo

def erro(tamanho_max):
    erros = []
    for treino, teste in TimeSeriesSplit(8, test_size=30, max_train_size=tamanho_max).split(t):
        m = LinearRegression().fit(x[treino, None], y[treino])
        erros.append(np.abs(m.predict(x[teste, None]) - y[teste]).mean())
    return np.mean(erros)

for nome, m in (("expansiva", None), ("móvel, 100 últimos", 100), ("móvel, 5 últimos", 5)):
    print(f"{nome:<20} erro {erro(m):.2f}")
```

```text
expansiva            erro 1.30
móvel, 100 últimos   erro 0.86
móvel, 5 últimos     erro 1.13
```

Com um mundo que muda, esquecer ajudou. Esquecer **demais** atrapalhou, porque 5 pontos são poucos.

## Intervalo de segurança entre janelas

O [rótulo](/conceitos/janela-de-observacao-e-horizonte) olha para a frente. “Ficou parado nos 14 dias seguintes”, com corte em 28 de março, usa dados até 11 de abril. Se o teste começa em 1º de abril, o treino **já espiou** 10 dias dele.

A solução é deixar um **intervalo** (*gap*) entre os dois, do tamanho do horizonte:

```text
corte do treino       |<-- 14 dias de rótulo -->|  teste começa aqui
último exemplo ───────┘                         └─── antes disso, ninguém usa
```

```py
for treino, teste in TimeSeriesSplit(n_splits=2, test_size=2, gap=2).split(semanas):
    print("treina até a semana", semanas[treino][-1], "| pula 2 | testa em", semanas[teste])
```

```text
treina até a semana 6 | pula 2 | testa em [ 9 10]
treina até a semana 8 | pula 2 | testa em [11 12]
```

## Rótulos disponíveis na data de treino

É a mesma ideia, vista do calendário. Finja que hoje é a data do treino. Quais exemplos **já têm** resposta?

```py
import pandas as pd

HORIZONTE, ATRASO = pd.Timedelta(days=14), pd.Timedelta(days=2)
exemplos = pd.DataFrame({"corte": pd.date_range("2026-02-02", "2026-05-04", freq="W-MON")})
exemplos["rotulo_pronto"] = exemplos["corte"] + HORIZONTE + ATRASO

for dia in pd.to_datetime(["2026-04-06", "2026-04-20"]):  # dias em que se treina
    treino = exemplos[exemplos["rotulo_pronto"] <= dia]
    teste = exemplos[
        (exemplos["corte"] >= dia) & (exemplos["corte"] < dia + pd.Timedelta(days=14))
    ]
    print(
        "treinando em",
        dia.date(),
        "|",
        len(treino),
        "cortes prontos, o último de",
        treino["corte"].max().date(),
    )
    print("   testa em:", ", ".join(str(c.date()) for c in teste["corte"]))
```

```text
treinando em 2026-04-06 | 7 cortes prontos, o último de 2026-03-16
   testa em: 2026-04-06, 2026-04-13
treinando em 2026-04-20 | 9 cortes prontos, o último de 2026-03-30
   testa em: 2026-04-20, 2026-04-27
```

O último corte de treino é de três semanas antes. **Essa defasagem existe em produção.** Um teste que a ignora supõe um modelo mais atualizado do que você jamais terá.

> [!sim] Mostre a nota de cada período
>
> A média de oito rodadas esconde a de dezembro, que foi péssima. Imprima todas e procure tendência: se a nota cai a cada rodada, o mundo está mudando.

> [!nao] Testar numa semana só
>
> Uma semana boa é sorte ou feriado. Use várias datas de corte.

> [!atencao] Imite a frequência de treino
>
> Se em produção o modelo será treinado uma vez por mês, cada janela de teste deve ter um mês. Avaliar com treino diário e entregar um treino mensal mede um sistema que não existe.
