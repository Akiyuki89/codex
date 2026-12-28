> [!definicao]
>
> **Análise de sobrevivência** estuda o **tempo até um evento**: cancelar, voltar, quebrar, pagar. O nome veio da medicina. O que ela tem de especial é saber lidar com quem **ainda não teve** o evento quando você parou de olhar.

> [!analogia] As lâmpadas acesas
>
> Você acendeu cem lâmpadas para saber quanto duram. Depois de um mês, sessenta queimaram, e quarenta **ainda estão acesas**. Quanto dura uma lâmpada? Se você só conta as queimadas, joga fora **justo as melhores**. Se anota “queimou hoje” nas acesas, mente. O certo é anotar: “esta durou **mais de 30 dias**”. Não é tudo, e é bastante coisa.

```animacao
lampadas-acesas-ml
```

## Tempo até um evento e censura

Cada caso vira dois números: **quanto tempo** foi observado e se o evento **aconteceu** (1) ou não (0). O 0 é a **censura**. Vamos inventar um mundo em que sabemos a verdade e comparar os atalhos:

```py
import numpy as np, pandas as pd

rng = np.random.default_rng(36)
n = 2000
plano = rng.integers(0, 2, n)
uso = rng.normal(size=n)  # plano anual ou mensal; quanto usa
real = rng.exponential(120 * np.exp(0.7 * plano + 0.4 * uso))  # dias até cancelar, a verdade
entrou = rng.uniform(0, 180, n)
visto = 180 - entrou  # a pesquisa acaba no dia 180
tempo, evento = np.minimum(real, visto), (real <= visto).astype(int)
print(
    "cancelaram:", f"{evento.mean():.0%} | ainda ativos (censurados): {1 - evento.mean():.0%}"
)
print(
    "mediana verdadeira:",
    round(np.median(real)),
    "dias | só quem cancelou:",
    round(np.median(tempo[evento == 1])),
    "| fingindo que os ativos cancelaram hoje:",
    round(np.median(tempo)),
)
```

```text
cancelaram: 41% | ainda ativos (censurados): 59%
mediana verdadeira: 107 dias | só quem cancelou: 34 | fingindo que os ativos cancelaram hoje: 50
```

A verdade é 107 dias. Só com quem cancelou, 34. Fingindo que os ativos cancelaram hoje, 50. Os dois atalhos erram **para o mesmo lado**: fazem parecer que os clientes vão embora muito antes.

A censura só é honesta quando **não tem a ver com o risco**. “A pesquisa acabou” serve. “Paramos de ligar para quem reclamava” não serve, porque quem sumiu era justamente quem ia cancelar.

## Kaplan–Meier e riscos proporcionais de Cox

O **Kaplan–Meier** anda dia a dia: dos que **ainda estavam sendo vistos**, quantos tiveram o evento hoje? Multiplica as sobras. Quem foi censurado no dia 30 ajuda até o dia 30 e sai, sem contar como evento.

```py
def km(tempo, evento, dia):
    s = 1.0
    for t in np.unique(tempo[(evento == 1) & (tempo <= dia)]):
        s *= 1 - (tempo[evento == 1] == t).sum() / (tempo >= t).sum()
    return s

from statsmodels.duration.survfunc import SurvfuncRight

sf = SurvfuncRight(tempo, evento)
for dia in (30, 90, 150):
    print(
        f"ainda ativos no dia {dia:3}: na mão {km(tempo, evento, dia):.2f} | statsmodels {sf.surv_prob[sf.surv_times <= dia][-1]:.2f} | verdade {(real > dia).mean():.2f}"
    )
print(
    "mediana estimada:", round(sf.quantile(0.5)), "dias | verdadeira:", round(np.median(real))
)
```

```text
ainda ativos no dia  30: na mão 0.80 | statsmodels 0.80 | verdade 0.80
ainda ativos no dia  90: na mão 0.55 | statsmodels 0.55 | verdade 0.55
ainda ativos no dia 150: na mão 0.39 | statsmodels 0.39 | verdade 0.40
mediana estimada: 108 dias | verdadeira: 107
```

Com 59% dos casos censurados, a curva acertou quase em cheio: 108 dias, contra 107 de verdade. E são só multiplicações.

E o que **mexe** no tempo? O modelo de **Cox** compara riscos: “por ter isto, o risco de cancelar **a cada dia** é multiplicado por quanto?”. Ele supõe que essa multiplicação é a mesma no começo e no fim: são os **riscos proporcionais**.

```py
from statsmodels.duration.hazard_regression import PHReg

X = np.c_[plano, uso]
tr = np.arange(n) < 1400
cox = PHReg(tempo[tr], X[tr], status=evento[tr]).fit()
for nome, b, se in zip(["plano anual", "uso (um desvio a mais)"], cox.params, cox.bse):
    print(
        f"{nome:23} risco x {np.exp(b):.2f} (de {np.exp(b - 1.96 * se):.2f} a {np.exp(b + 1.96 * se):.2f})"
    )
print("verdade: ", np.exp(-0.7).round(2), "e", np.exp(-0.4).round(2))
```

```text
plano anual             risco x 0.51 (de 0.43 a 0.61)
uso (um desvio a mais)  risco x 0.64 (de 0.59 a 0.70)
verdade:  0.5 e 0.67
```

O plano anual corta o risco de cada dia **pela metade** (x 0,51), perto do 0,50 que nós escondemos nos dados. Com risco acima de 1, a pista apressa o evento. Abaixo, segura. Confira a suposição desenhando a curva de Kaplan–Meier de cada grupo: se elas se **cruzam**, o risco não é proporcional.

## Índice de concordância e horizonte

Como dar nota a um modelo desses? O **índice de concordância** (C) pega pares e pergunta: quem o modelo achou mais arriscado cancelou **antes**? É 0,5 no acaso e 1 no perfeito. Um par só entra se der para saber quem veio primeiro: se o caso censurado parou de ser visto **antes** do outro cancelar, não dá.

```py
def concordancia(tempo, evento, risco):
    ok = total = 0.0
    for i in np.flatnonzero(evento):
        d = tempo > tempo[i]
        total += d.sum()
        ok += (risco[i] > risco[d]).sum() + 0.5 * (risco[i] == risco[d]).sum()
    return ok / total

te = ~tr
risco = X[te] @ cox.params
print(
    "concordância: Cox",
    round(concordancia(tempo[te], evento[te], risco), 2),
    "| só o plano",
    round(concordancia(tempo[te], evento[te], -plano[te].astype(float)), 2),
    "| sorteio",
    round(concordancia(tempo[te], evento[te], rng.random(te.sum())), 2),
)
S0 = lambda dia: np.exp(
    -np.interp(dia, *cox.baseline_cumulative_hazard[0][:2])
)  # sobrevivência de um caso com risco zero
for dia in (30, 90):
    p = 1 - S0(dia) ** np.exp(risco)
    print(
        f"cancelam até o dia {dia}: previsto {p.mean():.0%}, verdade {(real[te] <= dia).mean():.0%}"
    )
```

```text
concordância: Cox 0.66 | só o plano 0.59 | sorteio 0.51
cancelam até o dia 30: previsto 19%, verdade 22%
cancelam até o dia 90: previsto 46%, verdade 46%
```

A concordância só fala da **ordem**. Para um prazo (o **horizonte**), confira também se as chances batem: o modelo previu 19% de cancelamento em 30 dias, e a verdade foi 22%. Em 90, acertou os 46%.

> [!sim] Escolha o horizonte pela ação
>
> “Quem vai cancelar em 30 dias” serve para uma ligação esta semana. A curva inteira serve para o orçamento do ano. Diga qual é o prazo antes de treinar.

> [!nao] Prever além do que você viu
>
> Se a pesquisa durou 180 dias, ninguém foi observado no dia 300. A curva pode até ser esticada, e ali ela é palpite, e não dado.

> [!atencao] Quando não precisa de nada disto
>
> Se você viu **todos** os casos por tempo suficiente, não há censura no seu prazo, e um classificador comum resolve. A prática a seguir mostra onde fica essa fronteira.
