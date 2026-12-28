> [!definicao]
>
> **Explicação local** é sobre **um** caso: por que a nota desta conta é 0,82? As ferramentas dividem a nota entre as pistas (**SHAP**), imitam o modelo por perto (**LIME**) ou dizem o que mudaria a resposta (**contrafactual**).

> [!analogia] A conta do bar
>
> A mesa deu R$ 180. Dividir por igual é injusto: a Ana só tomou água. E a **porção** que o Beto pediu e todos comeram? O jeito justo é olhar **quanto a conta sobe quando cada um entra**, em todas as ordens possíveis de chegada, e tirar a média. No fim, a soma das partes dá **exatamente** R$ 180. É assim que o SHAP reparte uma previsão.

```animacao
conta-do-bar-ml
```

## Valores SHAP e referência

Comece com dois amigos, para fazer à mão. Sem ninguém, a conta é 20 (a mesa). Só com Ana, 30. Só com Beto, 60. Com os dois, 90:

```text
Ana chega primeiro:  Ana paga 30 − 20 = 10,   Beto paga 90 − 30 = 60
Beto chega primeiro: Beto paga 60 − 20 = 40,  Ana paga 90 − 60 = 30
média:               Ana (10 + 30) ÷ 2 = 20,  Beto (60 + 40) ÷ 2 = 50
confere:             20 da mesa + 20 + 50 = 90
```

São os **valores de Shapley**. No modelo, os amigos são as pistas, e a “mesa vazia” é a **referência**: a previsão média de um grupo de casos. Uma pista “ausente” é preenchida com valores desse grupo.

```py
import numpy as np, pandas as pd, shap
from lightgbm import LGBMClassifier

rng = np.random.default_rng(29)
n = 6000
X = pd.DataFrame(
    {
        "dias_parado": rng.integers(0, 60, n),
        "chamados": rng.poisson(2, n),
        "usuarios": rng.integers(1, 50, n),
        "sorteio": rng.normal(size=n),
    }
)
nota = 0.06 * (X["dias_parado"] - 30) + 0.4 * (X["chamados"] - 2) - 0.03 * (X["usuarios"] - 25)
y = (rng.random(n) < 1 / (1 + np.exp(-nota))).astype(int)
m = LGBMClassifier(
    n_estimators=80, num_leaves=8, learning_rate=0.08, verbose=-1, n_jobs=4, random_state=0
).fit(X, y)

caso = pd.DataFrame({"dias_parado": [50], "chamados": [3], "usuarios": [40], "sorteio": [0.1]})
exp = shap.TreeExplainer(
    m, data=X.sample(100, random_state=0), feature_perturbation="interventional"
)(caso)
print(f"referência: {exp.base_values[0]:+.2f}")
for nome, v in sorted(zip(X.columns, exp.values[0]), key=lambda t: -abs(t[1])):
    print(f"  {nome:12} {v:+.2f}")
print(
    f"soma: {exp.base_values[0] + exp.values[0].sum():+.2f} | nota crua do modelo: {m.predict_proba(caso, raw_score=True)[0]:+.2f} | chance: {m.predict_proba(caso)[0, 1]:.2f}"
)
```

```text
referência: +0.10
  dias_parado  +1.15
  usuarios     -0.52
  chamados     +0.48
  sorteio      +0.03
soma: +1.23 | nota crua do modelo: +1.23 | chance: 0.77
```

Leia assim: “partindo de uma conta média, estar parado há 50 dias empurrou muito para cima, os 3 chamados ajudaram, e ter 40 usuários segurou um pouco”. A soma fecha com a nota do modelo. Os valores estão em **logit**, a escala da [regressão logística](/conceitos/regressao-logistica), e não em pontos percentuais.

Troque a referência e a explicação muda, com o **mesmo** cliente:

```py
parados = X[X["dias_parado"] > 40].sample(100, random_state=0)
e2 = shap.TreeExplainer(m, data=parados, feature_perturbation="interventional")(caso)
print(
    "contra a base toda:    dias_parado",
    exp.values[0][0].round(2),
    "| chamados",
    exp.values[0][1].round(2),
)
print(
    "contra outros parados: dias_parado",
    e2.values[0][0].round(2),
    "| chamados",
    e2.values[0][1].round(2),
)
```

```text
contra a base toda:    dias_parado 1.15 | chamados 0.48
contra outros parados: dias_parado 0.07 | chamados 0.53
```

Comparado com outros parados, os 50 dias não têm nada de especial. As duas estão certas e respondem a **perguntas diferentes**. Escreva sempre: “comparado com quem?”.

## LIME e estabilidade local

O **LIME** tem outra ideia: perto de um ponto, até uma curva parece reta. Ele sorteia casos **vizinhos**, pergunta a nota de cada um ao modelo e ajusta uma regressão linear ali, com mais peso para os mais próximos. A ideia cabe em poucas linhas (é uma versão nossa, sem a biblioteca `lime`):

```py
from sklearn.linear_model import Ridge

def lime_caseiro(caso, semente, vizinhos=300, alcance=0.5):
    r = np.random.default_rng(semente)
    desvio = X.std().to_numpy()
    Z = r.normal(0, 1, (vizinhos, 4))
    V = pd.DataFrame(caso.to_numpy() + Z * desvio, columns=X.columns)
    peso = np.exp(-(Z**2).sum(axis=1) / (2 * alcance**2 * 4))
    return Ridge(1.0).fit(Z, m.predict_proba(V, raw_score=True), sample_weight=peso).coef_

for s in range(3):
    print(f"semente {s}:", dict(zip(X.columns, lime_caseiro(caso, s).round(2).tolist())))
for q in (30, 300, 3000):
    muitos = np.array([lime_caseiro(caso, s, vizinhos=q) for s in range(30)])[:, 0]
    print(
        f"com {q:4} vizinhos, em 30 sorteios, dias_parado vai de {muitos.min():.2f} a {muitos.max():.2f}"
    )
```

```text
semente 0: {'dias_parado': 0.62, 'chamados': 0.45, 'usuarios': -0.33, 'sorteio': 0.01}
semente 1: {'dias_parado': 0.67, 'chamados': 0.41, 'usuarios': -0.28, 'sorteio': 0.0}
semente 2: {'dias_parado': 0.66, 'chamados': 0.45, 'usuarios': -0.34, 'sorteio': -0.03}
com   30 vizinhos, em 30 sorteios, dias_parado vai de 0.27 a 0.66
com  300 vizinhos, em 30 sorteios, dias_parado vai de 0.58 a 0.68
com 3000 vizinhos, em 30 sorteios, dias_parado vai de 0.64 a 0.67
```

As três explicações concordam no essencial, e os números mudam com o sorteio. Com 30 vizinhos, a mesma pista vale de 0,27 a 0,66. Com 3.000, a conta sossega. O **alcance** também é uma escolha sua: vizinhança larga demais explica outro lugar. Antes de confiar num LIME, repita com outra semente.

## Contrafactuais plausíveis e limites causais

O **contrafactual** é a explicação que as pessoas pedem: “**o que** teria de mudar para a resposta ser outra?”. Procure a **menor** mudança que cruza o corte:

```py
def chance(**muda):
    return m.predict_proba(caso.assign(**muda))[0, 1]

print(f"hoje: {chance():.2f}")
for nome, valores in {
    "dias_parado": range(50, -1, -1),
    "chamados": range(3, -1, -1),
    "usuarios": range(40, 200),
}.items():
    achou = next((v for v in valores if chance(**{nome: v}) < 0.5), None)
    print(
        f"mudando só {nome:12}",
        (
            f"→ {achou} (chance {chance(**{nome: achou}):.2f})"
            if achou is not None
            else "→ nenhum valor resolve"
        ),
    )
```

```text
hoje: 0.77
mudando só dias_parado  → 25 (chance 0.49)
mudando só chamados     → nenhum valor resolve
mudando só usuarios     → nenhum valor resolve
```

Zerar os chamados não bastaria, nem com o dobro de usuários. Só os dias parados viram esta nota sozinhos. Antes de entregar isso a alguém, dois filtros:

- **É possível?** “Tenha 10 anos a menos” não é conselho. Só mexa no que a pessoa controla, em valores que existem.
- **Funciona no mundo?** O contrafactual fala do **modelo**. “Se estivesse parado há menos dias, a nota cairia.” Um e-mail que faça o cliente abrir o sistema uma vez zera a pista e pode não mudar em nada a vontade dele de sair. Isso é uma pergunta [causal](/conceitos/inferencia-causal).

| Pergunta | Ferramenta |
| --- | --- |
| Quanto cada pista contribuiu, comparado a um grupo? | SHAP |
| Como o modelo se comporta em volta deste caso? | LIME, ou SHAP com vizinhos de referência |
| O que mudaria a decisão? | Contrafactual |

> [!sim] Traduza para frase
>
> “Parado há 50 dias, contra 30 na média, e com 3 chamados abertos.” A pessoa do atendimento não precisa saber o que é logit.

> [!nao] Usar SHAP para provar que o modelo é justo
>
> Uma pista proibida pode agir **através** de outra, como o CEP. O SHAP mostra a pista usada, e não o que ela representa. Meça a [equidade](/conceitos/equidade-em-modelos) nos resultados.

> [!atencao] Explicação também precisa de teste
>
> Rode com duas sementes e duas referências razoáveis. Se a pista principal troca, não entregue “o motivo”. Diga que há mais de uma leitura.
