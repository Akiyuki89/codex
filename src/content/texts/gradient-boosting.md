> [!definicao]
>
> ***Boosting*** é montar um modelo forte com muitos modelos fracos **em sequência**. O primeiro dá um palpite. O segundo aprende a corrigir o **erro** do primeiro. O terceiro corrige o que ainda sobrou, e assim por diante.

> [!analogia] Minigolfe
>
> A primeira tacada leva a bola para **perto** do buraco. A segunda não recomeça do zero: ela sai **de onde a bola parou** e cobre o que falta. A terceira é um toquinho. Ninguém precisa de uma tacada genial. Precisa de tacadas que olham **quanto ainda falta** e em que direção.

```animacao
minigolfe-ml
```

## AdaBoost e erros ponderados

No [bagging](/conceitos/bagging), as árvores trabalham **em paralelo**, sem se falar. No boosting, em **fila**.

O **AdaBoost** foi o primeiro famoso. Ele treina uma árvore minúscula, muitas vezes de uma pergunta só, e olha quem ela errou. Os errados ganham **mais peso** para a próxima rodada, como a professora que passa mais exercícios do assunto em que a turma foi mal. No fim, todas votam, e as que erraram menos têm voto maior.

```py
import numpy as np
from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier

x = np.arange(10)[:, None]
y = np.array([1, 1, 1, 0, 0, 0, 1, 1, 1, 0])
peso = np.full(10, 0.1)
votos = np.zeros(10)
for rodada in range(1, 4):
    a = DecisionTreeClassifier(max_depth=1).fit(x, y, sample_weight=peso)
    p = a.predict(x)
    erro = peso[p != y].sum()
    voz = np.log((1 - erro) / erro)  # erra pouco, fala alto
    votos += voz * (2 * p - 1)
    print(
        f"rodada {rodada}: errou {np.flatnonzero(p != y).tolist()}, voz {voz:.2f}, juntas erram {((votos > 0) != y).sum()}"
    )
    peso = peso * np.exp(voz * (p != y))
    peso /= peso.sum()
print("sklearn, 3 árvores:", AdaBoostClassifier(n_estimators=3).fit(x, y).score(x, y))
```

```text
rodada 1: errou [6, 7, 8], voz 0.85, juntas erram 3
rodada 2: errou [3, 4, 5], voz 1.30, juntas erram 3
rodada 3: errou [0, 1, 2, 9], voz 1.50, juntas erram 0
sklearn, 3 árvores: 1.0
```

Cada árvore, sozinha, erra 3 ou 4 dos 10. As três juntas não erram nenhum. O ponto fraco é o rótulo **errado**: ele nunca é acertado, ganha cada vez mais peso e sequestra a atenção.

## Gradiente negativo e correções sucessivas

O **gradient boosting** troca o “dar peso” por algo mais direto: a próxima árvore **prevê o erro**. Para o erro ao quadrado, basta o resíduo, real menos previsto:

```py
from sklearn.tree import DecisionTreeRegressor

rng = np.random.default_rng(24)
x = np.sort(rng.uniform(0, 10, 300))
y = 20 + 8 * np.sin(x) + rng.normal(0, 1, 300)
prev = np.full(300, y.mean())
taxa = 0.3  # começa pela média
for i in range(1, 31):
    residuo = y - prev
    arv = DecisionTreeRegressor(max_depth=2).fit(x[:, None], residuo)
    prev += taxa * arv.predict(x[:, None])  # anda só um pedaço
    if i in (1, 2, 5, 10, 30):
        print(
            f"árvore {i:2}: resíduo médio {np.abs(y - prev).mean():.2f} | no ponto x = {x[0]:.2f}: real {y[0]:.1f}, previsto {prev[0]:.1f}"
        )
```

```text
árvore  1: resíduo médio 3.44 | no ponto x = 0.12: real 18.7, previsto 21.9
árvore  2: resíduo médio 2.80 | no ponto x = 0.12: real 18.7, previsto 21.9
árvore  5: resíduo médio 1.90 | no ponto x = 0.12: real 18.7, previsto 21.8
árvore 10: resíduo médio 1.12 | no ponto x = 0.12: real 18.7, previsto 21.1
árvore 30: resíduo médio 0.66 | no ponto x = 0.12: real 18.7, previsto 19.5
```

São seis linhas de código, e isso **é** gradient boosting.

E de onde vem o “gradiente”? Lembre da [descida do gradiente](/conceitos/descida-do-gradiente): para diminuir a perda, ande contra a inclinação. Aqui, o que se ajusta são as **previsões**. A inclinação do erro ao quadrado, em cada exemplo, aponta para longe do valor real, e o **contrário** dela é exatamente o resíduo:

| Perda | Gradiente negativo, o alvo da próxima árvore |
| --- | --- |
| Metade do erro ao quadrado | real − previsto |
| Log loss, para sim ou não | resposta (0 ou 1) − chance prevista |
| Erro absoluto | +1 se faltou, −1 se passou |

Por isso a mesma máquina serve para números, classes, contagens e percentis: troca-se a perda, e o resto não muda.

## Árvores por histogramas

Para escolher um corte, a árvore precisa testar cada valor. Com um milhão de linhas, são até um milhão de testes **por pista e por nó**. O truque é arredondar cada pista para no máximo 255 **faixas**, contar o que há em cada uma (um **histograma**) e testar só as bordas das faixas.

```py
import time
from sklearn.ensemble import GradientBoostingClassifier, HistGradientBoostingClassifier

X = rng.normal(size=(20000, 20))
yy = (X[:, 0] * X[:, 1] + X[:, 2] + rng.normal(0, 1, 20000) > 0).astype(int)
Xt = rng.normal(size=(20000, 20))
yt = (Xt[:, 0] * Xt[:, 1] + Xt[:, 2] + rng.normal(0, 1, 20000) > 0).astype(int)
for nome, m in {
    "valor por valor": GradientBoostingClassifier(n_estimators=60, max_depth=5, random_state=0),
    "por histograma": HistGradientBoostingClassifier(
        max_iter=60, max_leaf_nodes=32, early_stopping=False
    ),
}.items():
    t = time.perf_counter()
    m.fit(X, yy)
    t = time.perf_counter() - t
    print(f"{nome:16} acerto {m.score(Xt, yt):.3f} | {t:.1f} s")
```

```text
valor por valor  acerto 0.772 | 7.7 s
por histograma   acerto 0.781 | 0.1 s
```

O acerto fica igual, e o tempo despenca. Perder um pouco de precisão no corte não faz falta, porque a árvore seguinte conserta. As bibliotecas modernas usam essa ideia, e com ela vem outra vantagem: os valores **vazios** ganham uma faixa só deles, e não é preciso preenchê-los.

> [!sim] Pense nele para tabelas
>
> Em dados de linhas e colunas, de tamanho médio, o boosting está quase sempre entre os melhores. É o candidato natural depois da regressão logística.

> [!nao] Pôr árvores fundas
>
> Cada peça deve ser **fraca**. Quem faz o trabalho é a fila. Árvores fundas decoram na primeira tacada, e não sobra o que corrigir.

> [!atencao] Bagging ou boosting?
>
> O bagging junta modelos que **exageram** e apaga o exagero. O boosting junta modelos **simplórios** e soma até ficarem espertos. Daí a diferença prática: mais árvores nunca atrapalham a floresta, e **atrapalham** o boosting, que uma hora começa a corrigir o ruído. Saber parar é o assunto de [controlar o boosting](/conceitos/controlar-o-boosting).
