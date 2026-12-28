> [!definicao]
>
> Uma **árvore de decisão** é uma sequência de perguntas de **sim ou não**. Cada resposta leva a outra pergunta, até uma **folha**, que dá o palpite. Treinar é descobrir **quais** perguntas fazer, em **que ordem** e **onde parar**.

> [!analogia] Separar a roupa suja
>
> “É branca?” Vai para um cesto. “Não é branca: é delicada?” Vai para outro. Duas perguntas, e o monte está dividido em pilhas em que tudo se lava **igual**. Ninguém começa perguntando “tem botão?”, porque isso não separa nada. E ninguém continua até ter **uma pilha para cada meia**.

```animacao
separar-a-roupa-ml
```

## Partições recursivas

*Recursivo* quer dizer “faça de novo dentro de cada parte”. A árvore divide o monte em dois. Depois, trata cada metade como um monte novo e divide outra vez.

```py
import numpy as np
from sklearn.tree import DecisionTreeClassifier, export_text

rng = np.random.default_rng(23)
dias = rng.integers(0, 40, 800)
chamados = rng.integers(0, 8, 800)
sai = np.where(dias > 20, 0.85, np.where(chamados > 5, 0.7, 0.1))  # a regra do mundo, com acaso
y = (rng.random(800) < sai).astype(int)
X = np.column_stack([dias, chamados])

m = DecisionTreeClassifier(max_depth=2, random_state=0).fit(X, y)
print(
    export_text(
        m,
        feature_names=["dias_parado", "chamados"],
        class_names=["fica", "sai"],
        show_weights=True,
    )
)
```

```text
|--- dias_parado <= 20.50
|   |--- chamados <= 5.50
|   |   |--- weights: [289.00, 31.00] class: fica
|   |--- chamados >  5.50
|   |   |--- weights: [25.00, 70.00] class: sai
|--- dias_parado >  20.50
|   |--- chamados <= 5.50
|   |   |--- weights: [52.00, 243.00] class: sai
|   |--- chamados >  5.50
|   |   |--- weights: [6.00, 84.00] class: sai
```

Leia de cima para baixo. As perguntas que ela achou são as do mundo: parado há mais de 20 dias? Se não, tem mais de 5 chamados? Os `weights` mostram quantos exemplos de cada classe caíram na folha.

Repare no que ela faz de graça: usa a pista “chamados” **só** para quem não está parado. É uma [interação](/conceitos/engenharia-de-atributos), que a regressão logística não vê sozinha. E a escala não importa, porque “maior que 20” não muda se você padronizar.

## Gini, entropia e redução de variância

Como ela escolhe a pergunta? Precisa de uma nota para a **mistura** de um monte. Um monte só de brancas tem mistura zero. Meio a meio é a pior.

O **Gini** é a chance de errar se você sortear uma peça e chutar a cor na proporção do monte:

```text
Gini = 1 − Σ (fração de cada classe)²

10 fica, 0 sai:   1 − (1² + 0²)     = 0        puro
 5 fica, 5 sai:   1 − (0,5² + 0,5²) = 0,5      o mais misturado
 9 fica, 1 sai:   1 − (0,9² + 0,1²) = 0,18
```

A **entropia** mede a mesma coisa em perguntas que faltam, como em [entropia](/conceitos/entropia-e-divergencia-kl). As duas quase sempre escolhem igual. Para cada pergunta possível, a árvore calcula **quanto a mistura cai**:

```py
def gini(v):
    p = np.bincount(v, minlength=2) / len(v)
    return 1 - (p**2).sum()

def queda(pista, corte):
    e, d = y[pista <= corte], y[pista > corte]
    return gini(y) - (len(e) * gini(e) + len(d) * gini(d)) / len(y)

for nome, pista in (("dias", dias), ("chamados", chamados)):
    q = {c: queda(pista, c) for c in range(pista.max())}
    melhor = max(q, key=q.get)
    print(f"melhor corte em {nome}: > {melhor}, a mistura cai {q[melhor]:.3f}")
print(
    "a árvore escolheu:",
    ["dias", "chamados"][m.tree_.feature[0]],
    ">",
    int(m.tree_.threshold[0]),
)
```

```text
melhor corte em dias: > 20, a mistura cai 0.183
melhor corte em chamados: > 5, a mistura cai 0.053
a árvore escolheu: dias > 20
```

Em **regressão**, não há classes para misturar. A medida é a **variância**: o quanto os valores do monte estão espalhados. A melhor pergunta junta números parecidos, e a folha responde a **média** deles.

Ela é **gulosa**: escolhe a melhor pergunta **agora**, sem pensar nas próximas. É rápido e nem sempre dá a melhor árvore possível.

## Folhas, profundidade e poda

Se deixar, ela pergunta até cada folha ter um exemplo só. Há duas formas de segurar:

- **Parar antes:** `max_depth` (quantas perguntas seguidas) e `min_samples_leaf` (o menor tamanho de uma folha).
- **Podar depois:** crescer tudo e cortar os galhos que ajudam pouco. O `ccp_alpha` é o preço de cada folha.

```py
from sklearn.model_selection import train_test_split

Xa, Xv, ya, yv = train_test_split(X, y, random_state=0)
for nome, cfg in {
    "sem limite": {},
    "profundidade 2": {"max_depth": 2},
    "folha com 30": {"min_samples_leaf": 30},
    "podada": {"ccp_alpha": 0.005},
}.items():
    a = DecisionTreeClassifier(random_state=0, **cfg).fit(Xa, ya)
    print(
        f"{nome:15} {a.get_n_leaves():3} folhas | treino {a.score(Xa, ya):.3f} | validação {a.score(Xv, yv):.3f}"
    )
```

```text
sem limite      138 folhas | treino 0.905 | validação 0.765
profundidade 2    4 folhas | treino 0.850 | validação 0.880
folha com 30     14 folhas | treino 0.850 | validação 0.880
podada            3 folhas | treino 0.850 | validação 0.880
```

Sem limite, ela abriu 138 folhas para copiar o **acaso** do treino, e perdeu na validação. (Não chegou a 100% no treino porque há contas idênticas com destinos diferentes, e nenhuma pergunta as separa.) As outras três empatam. A podada chegou ao mesmo lugar com três folhas, uma para cada situação do mundo.

> [!sim] Mostre a árvore a quem entende do assunto
>
> Três perguntas cabem numa folha de papel. O especialista confere em um minuto, e às vezes a árvore vira a própria [regra do produto](/conceitos/baseline-em-ml).

> [!nao] Confiar numa árvore só para casos parecidos
>
> Os cortes são degraus. Parado há 20 dias dá 10% de risco, e há 21 dias, 85%. Ninguém muda tanto em um dia.

> [!atencao] Uma árvore é instável
>
> Troque 5% dos exemplos, e a primeira pergunta pode mudar, e com ela a árvore inteira. Isso é um defeito para explicar e uma **matéria-prima** excelente: junte muitas árvores diferentes e elas se corrigem. É o [bagging](/conceitos/bagging).
