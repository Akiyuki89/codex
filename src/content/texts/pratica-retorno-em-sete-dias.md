> [!definicao]
>
> Vamos prever a **volta** de quem fez a primeira compra, de dois jeitos: **classificar** “volta em sete dias?” e **estimar o tempo** até a volta. O centro da prática é uma pergunta só: o que cada um faz com uma observação **censurada**?

> [!analogia] Os livros emprestados
>
> A bibliotecária quer saber que parte dos livros volta em sete dias. O que saiu há um mês já tem resposta. E o que saiu **anteontem** e ainda não voltou? Não é “atrasado”. É **cedo para dizer**. Chamar de atrasado é injusto. Fingir que não existe também distorce, se ela contar os que saíram anteontem e **já voltaram**. Ela anota na ficha: “fora há dois dias”. E isso basta.

```animacao
livros-emprestados-ml
```

## O desafio

São 60 dias de primeiras compras, numa loja que cresce: há muito mais gente **recente**. Hoje é o dia 60. O time quer duas coisas: uma lista de quem deve receber um cupom (quem **não** deve voltar em sete dias) e a data em que vale a pena mandar um lembrete.

## 1. O que se sabe hoje

```py retorno.py
import numpy as np, pandas as pd

rng = np.random.default_rng(3636)

def gente(n, dia_max=60, cresce=True):
    d = pd.DataFrame(
        {"valor": rng.normal(size=n), "app": rng.integers(0, 2, n), "frete": rng.normal(size=n)}
    )
    d["dia"] = dia_max * (np.sqrt(rng.random(n)) if cresce else rng.random(n))
    d["volta"] = (
        rng.weibull(1.2, n) * 14 * np.exp(-0.5 * d.valor - 0.7 * d.app + 0.4 * d.frete)
    )  # dias até voltar, a verdade
    return d

d = gente(3000)
hoje = 60
d["visto"] = hoje - d.dia
d["evento"] = (d.volta <= d.visto).astype(int)
d["tempo"] = np.minimum(d.volta, d.visto)
sem = (d.evento == 0) & (d.visto < 7)
print(
    "voltaram:",
    int(d.evento.sum()),
    "| censurados:",
    int((d.evento == 0).sum()),
    "| destes, vistos por menos de 7 dias:",
    int(sem.sum()),
)
print(d.loc[sem, ["dia", "visto", "evento", "tempo"]].head(3).round(1).to_string(index=False))
```

```text
voltaram: 2072 | censurados: 928 | destes, vistos por menos de 7 dias: 496
 dia  visto  evento  tempo
57.4    2.6       0    2.6
55.5    4.5       0    4.5
54.5    5.5       0    5.5
```

As três pessoas da tabela são a questão toda. A primeira foi vista por 2,6 dias e não voltou. Se voltará em sete, **ninguém sabe ainda**.

## 2. Três jeitos de contar os recentes

Que parte volta em sete dias? Só porque o mundo é inventado, temos a resposta verdadeira:

```py retorno.py
from statsmodels.duration.survfunc import SurvfuncRight

v7 = (d.volta <= 7).mean()
y = ((d.evento == 1) & (d.tempo <= 7)).astype(int)
maduro = d.visto >= 7
sf = SurvfuncRight(d.tempo, d.evento)
kmv = 1 - sf.surv_prob[sf.surv_times <= 7][-1]
print(f"verdade                                          {v7:.1%}")
print(f"errado 1: censurado vira “não voltou”            {y.mean():.1%}  com {len(d)} pessoas")
print(
    f"errado 2: tira só os recentes que não voltaram   {y[~sem].mean():.1%}  com {int((~sem).sum())}"
)
print(
    f"certo: só quem foi visto por 7 dias ou mais      {y[maduro].mean():.1%}  com {int(maduro.sum())}"
)
print(f"certo: Kaplan–Meier, com todos                   {kmv:.1%}  com {len(d)}")
```

```text
verdade                                          50.3%
errado 1: censurado vira “não voltou”            45.0%  com 3000 pessoas
errado 2: tira só os recentes que não voltaram   54.0%  com 2504
certo: só quem foi visto por 7 dias ou mais      50.6%  com 2334
certo: Kaplan–Meier, com todos                   50.4%  com 3000
```

- **Errado 1**: chamar “ainda não” de “não” derruba a taxa em cinco pontos.
- **Errado 2** é o traiçoeiro. Parece cuidadoso, só que tira os recentes que **não** voltaram e deixa os recentes que **já** voltaram. A taxa sobe quase quatro.
- **Certo**: a mesma regra para todos. Ou só entra quem foi visto pelos sete dias inteiros, ou se usa o tempo de cada um.

## 3. As duas tarefas como modelos

O teste são 3000 pessoas novas, acompanhadas até o fim:

```py retorno.py
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import brier_score_loss, roc_auc_score
from statsmodels.duration.hazard_regression import PHReg

cols = ["valor", "app", "frete"]
te = gente(3000)
r7 = (te.volta <= 7).astype(int)

def clas(m):
    return LogisticRegression().fit(d.loc[m, cols], y[m]).predict_proba(te[cols])[:, 1]

cox = PHReg(d.tempo, d[cols], status=d.evento).fit()
H = cox.baseline_cumulative_hazard[0]
ate = lambda dia: 1 - np.exp(
    -np.interp(dia, H[0], H[1]) * np.exp(te[cols].to_numpy() @ cox.params)
)  # chance de voltar até aquele dia
for nome, p in {
    "classificação, censurado = 0": clas(d.dia >= 0),
    "classificação, só maduros": clas(maduro),
    "Cox, todos": ate(7),
}.items():
    print(
        f"{nome:29} AUC {roc_auc_score(r7, p):.3f} | Brier {brier_score_loss(r7, p):.4f} | previsto {p.mean():.1%}, verdade {r7.mean():.1%}"
    )
```

```text
classificação, censurado = 0  AUC 0.767 | Brier 0.1997 | previsto 46.0%, verdade 52.5%
classificação, só maduros     AUC 0.767 | Brier 0.1962 | previsto 51.8%, verdade 52.5%
Cox, todos                    AUC 0.768 | Brier 0.1954 | previsto 51.8%, verdade 52.5%
```

Surpresa: a **ordem** das pessoas (AUC) é igual nos três, até no rótulo errado. Quem só quer a lista dos menos prováveis não notaria nada. A diferença está nas **chances**: com o rótulo errado, o modelo prevê 46%, e a verdade é 52,5%. E o Cox empata com a classificação bem-feita: para sete dias, com tantos dados maduros, ele não traz vantagem.

## 4. O que só o tempo responde

```py retorno.py
for dia in (3, 7, 14, 30):
    print(
        f"volta até o dia {dia:2}: Cox {ate(dia).mean():.0%} | verdade {(te.volta <= dia).mean():.0%}"
    )
perfil = pd.DataFrame(
    {"valor": [1.0, -1.0], "app": [1, 0], "frete": [-1.0, 1.0]},
    index=["compra alta, no app", "compra baixa, no site"],
)
for nome, l in perfil.iterrows():
    s = np.exp(-H[1] * np.exp(l.to_numpy() @ cox.params))
    m = H[0][s <= 0.5]
    print(
        f"{nome:22} metade volta até o dia {m[0]:.0f}"
        if len(m)
        else f"{nome:22} metade ainda não voltou no dia {H[0].max():.0f}, o fim do que vimos"
    )
```

```text
volta até o dia  3: Cox 27% | verdade 27%
volta até o dia  7: Cox 52% | verdade 52%
volta até o dia 14: Cox 72% | verdade 74%
volta até o dia 30: Cox 91% | verdade 92%
compra alta, no app    metade volta até o dia 2
compra baixa, no site  metade volta até o dia 25
```

Aqui a sobrevivência se paga. O **mesmo** modelo responde a qualquer prazo dentro do que foi visto. E dá o que a classificação não dá: a data do lembrete. Dia 2 para uns, dia 25 para outros.

## O que concluir

- **O cupom** é uma decisão com prazo fixo. Use a classificação, com gente vista por pelo menos sete dias. É simples e acertou igual.
- **O lembrete** pergunta “quando?”. Use a sobrevivência.
- A pessoa vista por 3 dias, na classificação, **fica de fora**. Na sobrevivência, ela **entra** dizendo “até o dia 3, não”.
- Quanto maior o prazo em relação ao histórico, mais gente a classificação perde, e mais a sobrevivência vale a pena.

## Limitação

Inventamos um mundo em que o Cox está **certo** por construção: riscos proporcionais e censura só pelo calendário. Na vida real, uma promoção muda o ritmo no meio, e quem apaga a conta some por um motivo ligado ao que você quer prever. E supusemos que todo mundo volta algum dia. Muita gente **nunca** volta.

## Vá além

1. Troque o prazo para 30 dias. Quantas pessoas a classificação perde agora?
2. Treine com 300 pessoas em vez de 3000. A distância entre os dois métodos aumenta?
3. Faça o frete pesar só na primeira semana. O Cox percebe que a suposição quebrou?

> [!atencao] Escreva a tarefa numa frase com prazo
>
> “Entre quem comprou, quem volta em até 7 dias?” já diz que ninguém visto por 3 dias pode entrar no treino. Metade dos rótulos errados nasce de uma frase sem prazo.
