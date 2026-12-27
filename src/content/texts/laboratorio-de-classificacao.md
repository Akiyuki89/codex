> [!definicao]
>
> Neste laboratório, você prevê quais contas vão **parar de usar** um sistema nos próximos 14 dias. A disputa é entre uma **regra de recência**, de uma linha, e um **modelo treinado**. Vence quem compensar.

> [!analogia] O atalho com pedágio
>
> O caminho de sempre leva 30 minutos e é de graça. O atalho leva **27** e cobra pedágio. Ele é mais rápido, sem discussão. Mas vale? Se levasse **15**, valeria. A pergunta não é só “qual é o melhor”. É “**quanto** melhor, e quanto custa”.

```animacao
atalho-com-pedagio-ml
```

## O desafio

Execute o laboratório de classificação. Troque a referência por uma regra de recência e verifique se o modelo compensa a complexidade.

## 1. O uso diário

Cada linha é uma conta, cada coluna é um dia, e o valor diz se houve uso. Cada conta tem seu **ritmo**, e algumas vão embora no caminho:

```py lab.py
import numpy as np, pandas as pd

rng = np.random.default_rng(19)
CONTAS, DIAS, H = 4000, 160, 14  # H: horizonte de 14 dias
ritmo = rng.beta(1.5, 2.5, CONTAS).clip(0.08)  # chance de usar em um dia
saida = rng.exponential(200, CONTAS)  # dia em que a conta larga o sistema
usou = (rng.random((CONTAS, DIAS)) < ritmo[:, None]) & (np.arange(DIAS) < saida[:, None])
erros = (
    rng.poisson(
        0.05 + 0.25 * ((saida[:, None] - np.arange(DIAS)).clip(0, 99) < 20), (CONTAS, DIAS)
    )
    * usou
)
print("uso médio por dia:", usou.mean().round(3))
```

```text
uso médio por dia: 0.264
```

## 2. As janelas

Escolhemos três datas de **corte**. Para cada uma, os atributos vêm dos 30 dias **anteriores**, e o rótulo, dos 14 **seguintes**:

```text
treino      [ 30 dias de pistas ][ 14 de rótulo ]
validação                        [corte = dia 116] ...
             dia 72 ─── 102 ─────── 116 ──────── 130 ──────── 144
             pistas    corte do    corte da     corte do      fim
                       treino      validação    teste
```

```py lab.py
def montar(corte):
    antes, depois = usou[:, corte - 30:corte], usou[:, corte:corte + H]
    ativa = antes.any(axis=1)                            # só contas vivas entram
    t = pd.DataFrame({
        "recencia": antes[:, ::-1].argmax(axis=1),       # dias desde o último uso
        "dias_30": antes.sum(axis=1), "dias_7": antes[:, -7:].sum(axis=1),
        "erros_30": erros[:, corte - 30:corte].sum(axis=1),
        "parou": (~depois.any(axis=1)).astype(int),
    })
    t["atraso_relativo"] = t["recencia"] * t["dias_30"] / 30   # recência ÷ intervalo normal
    return t[ativa]

treino, valid, teste = montar(102), montar(116), montar(130)
for nome, t in [("treino", treino), ("validação", valid), ("teste", teste)]:
    print(f"{nome:10} {len(t)} contas | pararam: {t['parou'].mean():.1%}")
```

```text
treino     2743 contas | pararam: 16.8%
validação  2561 contas | pararam: 16.9%
teste      2410 contas | pararam: 17.5%
```

**Por que duas lacunas de 14 dias?** O rótulo do treino só fica pronto no dia 116. Se a validação começasse no dia 105, o treino já saberia o que aconteceu até o 116, e isso ainda seria futuro para ela. O mesmo vale entre validação e teste.

## 3. A referência e o modelo

A equipe só consegue ligar para **200 contas** por ciclo. A métrica natural é: das 200 escolhidas, **quantas** iam mesmo parar? Chama-se precisão no topo 200.

```py lab.py
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

pistas = ["recencia", "dias_30", "dias_7", "erros_30", "atraso_relativo"]

def acertos(y, nota, k=200):
    return int(np.asarray(y)[np.argsort(-np.asarray(nota), kind="stable")[:k]].sum())

candidatos = {
    "logística": make_pipeline(StandardScaler(), LogisticRegression()),
    "boosting": HistGradientBoostingClassifier(max_iter=80, learning_rate=0.05, random_state=0),
}
notas = {
    "sorteio": lambda t: np.random.default_rng(0).random(len(t)),
    "regra: recência": lambda t: t["recencia"],
}
for nome, m in candidatos.items():
    m.fit(treino[pistas], treino["parou"])
    notas[nome] = lambda t, m=m: m.predict_proba(t[pistas])[:, 1]

for nome, f in notas.items():
    n = f(valid)
    print(
        f"{nome:16} acertos em 200: {acertos(valid['parou'], n):3} | precisão média: {average_precision_score(valid['parou'], n):.3f}"
    )
```

```text
sorteio          acertos em 200:  30 | precisão média: 0.170
regra: recência  acertos em 200: 152 | precisão média: 0.642
logística        acertos em 200: 176 | precisão média: 0.764
boosting         acertos em 200: 181 | precisão média: 0.748
```

A **precisão média** resume a fila inteira, e não só o topo. Está em [curvas ROC e precisão–recall](/conceitos/curvas-roc-e-precisao-recall).

## 4. A diferença é maior que a sorte?

Um punhado de contas a mais pode ser acaso. Sorteamos as contas da validação de novo, mil vezes, e olhamos a diferença em cada sorteio. É o [bootstrap](/conceitos/amostragem-e-bootstrap):

```py lab.py
y = valid["parou"].to_numpy()
a = np.asarray(notas["logística"](valid))
b = np.asarray(notas["regra: recência"](valid))
r = np.random.default_rng(1)
difs = []
for _ in range(1000):
    i = r.integers(0, len(y), len(y))
    difs.append(acertos(y[i], a[i]) - acertos(y[i], b[i]))
print("logística − regra, em 200 ligações:", np.percentile(difs, [2.5, 50, 97.5]).round(0))
```

```text
logística − regra, em 200 ligações: [11. 22. 33.]
```

## 5. Uma olhada no teste, no fim

Congelada a escolha, abrimos o teste **uma vez**:

```py lab.py
for nome in ("regra: recência", "logística"):
    print(f"{nome:16} acertos em 200, no teste: {acertos(teste['parou'], notas[nome](teste))}")
```

```text
regra: recência  acertos em 200, no teste: 153
logística        acertos em 200, no teste: 182
```

## O que concluir

- O sorteio acerta 30 em 200. A regra de uma linha pula para 152. **O maior ganho veio de graça.**
- A logística acerta 176: 24 contas a mais com o mesmo esforço de ligação. O intervalo do bootstrap, de 11 a 33, fica longe do zero, e o teste confirmou.
- O boosting fez 181 no topo, e a logística ganhou na precisão média. A diferença é pequena demais para escolher por ela. Fique com a mais leve.
- **Compensa?** São umas 24 contas certas a mais por ciclo. Se cada uma vale R$ 100, o ganho é de R$ 2.400 por ciclo. Se manter o modelo custa mais que isso, a regra vence, mesmo com nota menor.

## Limitação

O mundo é inventado, e nele quem para **para de vez**. Clientes de verdade voltam, tiram férias e mudam de plano. Só há **um** corte de validação e um de teste: repita com várias datas antes de prometer um número. E acertar quem vai parar não prova que ligar **evita** a parada. Isso é outra pergunta, a de [experimentos A/B](/conceitos/experimentos-ab).

## Vá além

1. Troque 200 ligações por 50 e por 800. A vantagem do modelo aumenta ou some?
2. Tire a pista `atraso_relativo`. O boosting sente falta? E a logística?
3. Faça uma regra melhor, com **duas** condições, e veja quanto do ganho do modelo ela captura.

> [!atencao] A regra pode ser o produto
>
> Se a diferença for pequena, publique a regra. Ela vai ao ar hoje, cabe num `WHERE` e ensina quanto vale o problema. O modelo entra depois, se a conta fechar.
