> [!definicao]
>
> **Incerteza** é o tamanho da dúvida que acompanha um palpite. Ela tem duas origens: o **acaso** do mundo (*aleatória*) e a **falta de exemplos** do modelo (*epistêmica*, ou incerteza do modelo).

> [!analogia] O dado e a caixa fechada
>
> Um dado comum na sua mão: você não sabe o que vai sair, e jogar mil vezes não muda isso. É o **acaso**. Agora, uma caixa fechada com um dado dentro, de **quantas faces ninguém contou**. Aí a dúvida é **sua**: cada jogada revela um pouco, e depois de cem você já sabe que é de 8 faces. Sobra só o acaso.

```animacao
dado-na-caixa-fechada-ml
```

## Duas dúvidas, dois remédios

| | Aleatória | Do modelo |
| --- | --- | --- |
| Vem de | Sorte, medida com ruído, informação que falta | Poucos exemplos daquele tipo |
| Mais exemplos | Não resolvem | Resolvem |
| O que fazer | Aceitar, ou medir **outra coisa** | Coletar, ou pedir ajuda a uma pessoa |

Um jeito prático de separar as duas é treinar **vários modelos** com sorteios diferentes dos dados. Onde eles **discordam**, faltam exemplos. Onde todos concordam em “50%”, é acaso:

```py
import numpy as np
from sklearn.tree import DecisionTreeClassifier

rng = np.random.default_rng(743)

x = np.concatenate(
    [rng.uniform(0, 1, 900), rng.uniform(2, 3, 12)]
)  # quase nada entre 2 e 3, nada depois
y = (rng.random(len(x)) < np.where(x < 0.5, 0.05, 0.5)).astype(
    int
)  # de 0,5 em diante, é cara ou coroa

modelos = []
for _ in range(200):
    i = rng.integers(0, len(x), len(x))  # sorteio com repetição
    modelos.append(
        DecisionTreeClassifier(max_depth=3, min_samples_leaf=5, random_state=0).fit(
            x[i, None], y[i]
        )
    )

for ponto, nome in (
    (0.2, "muitos exemplos, padrão claro"),
    (0.8, "muitos exemplos, cara ou coroa"),
    (2.5, "12 exemplos"),
):
    p = np.array([m.predict_proba([[ponto]])[0, 1] for m in modelos])
    print(
        f"{nome:<31} palpite {p.mean():.2f} | acaso {(p * (1 - p)).mean():.2f} | discordância {p.std():.2f}"
    )
```

```text
muitos exemplos, padrão claro   palpite 0.05 | acaso 0.05 | discordância 0.03
muitos exemplos, cara ou coroa  palpite 0.49 | acaso 0.24 | discordância 0.07
12 exemplos                     palpite 0.59 | acaso 0.21 | discordância 0.17
```

Os dois últimos têm palpite perto de meio a meio e pedem ações opostas. No segundo, coletar mais do mesmo é inútil. No terceiro, é o que resolve.

## Verificação preditiva posterior

Depois de ajustar um modelo, peça que ele **invente** dados e pergunte: “isso se parece com o que eu vi?”. A ideia chama-se *posterior predictive check*.

Um exemplo com falhas por dia. O modelo candidato, o **Poisson**, supõe que toda a variação vem do acaso em torno de uma média fixa:

```py
falhas = np.array([0, 1, 0, 2, 0, 0, 14, 1, 0, 3, 0, 0, 11, 1, 0, 2, 0, 0, 1, 9])
# posterior da média: Gama(1 + soma, 0,1 + dias), com um prior bem fraco
medias = rng.gamma(1 + falhas.sum(), 1 / (0.1 + len(falhas)), 10_000)
inventados = rng.poisson(medias[:, None], (10_000, len(falhas)))

for nome, medida in (
    ("média", np.mean),
    ("maior dia", np.max),
    ("dias sem falha", lambda a, axis=None: (np.asarray(a) == 0).sum(axis)),
):
    sim = medida(inventados, axis=1)
    print(
        f"{nome:<15} real {float(medida(falhas)):>5.2f} | inventados de {np.quantile(sim, 0.025):.2f} a {np.quantile(sim, 0.975):.2f}"
    )
```

```text
média           real  2.25 | inventados de 1.45 a 3.30
maior dia       real 14.00 | inventados de 3.00 a 8.00
dias sem falha  real 10.00 | inventados de 0.00 a 6.00
```

A **média** bate, e por ela o modelo passaria. Mas ele nunca inventa um dia de 14 falhas, nem tantos dias zerados. Falta algo nele: há dias calmos e dias de crise. Escolha para conferir a medida que **importa para a decisão**, e não a que o modelo já usou para se ajustar.

## Escolher o que rotular

Rotular custa tempo de gente. O [aprendizado ativo](/conceitos/amostragem-do-dataset) (*active learning*) escolhe os exemplos em que o modelo tem mais dúvida e pede a resposta só deles:

```py
from sklearn.datasets import load_digits
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split

X, alvo = load_digits(return_X_y=True)
X = X / 16
A, T, ya, yt = train_test_split(X, alvo, test_size=600, random_state=0, stratify=alvo)

def rodar(duvida, semente):
    r = np.random.default_rng(semente)
    tem = list(r.choice(len(A), 30, replace=False))
    acerto = []
    for _ in range(6):
        m = LogisticRegression(max_iter=500).fit(A[tem], ya[tem])
        acerto.append(m.score(T, yt))
        p = np.sort(m.predict_proba(A), axis=1)
        ordem = (
            p[:, -1] - p[:, -2] if duvida else r.random(len(A))
        )  # margem entre os dois favoritos
        ordem[tem] = np.inf
        tem += list(np.argsort(ordem)[:30])
    return acerto

print("rótulos:   ", [30 * k for k in range(1, 7)])
for nome, d in (("sorteio", False), ("mais dúvida", True)):
    print(f"{nome:<11}", np.mean([rodar(d, s) for s in range(10)], axis=0).round(3))
```

```text
rótulos:    [30, 60, 90, 120, 150, 180]
sorteio     [0.7   0.82  0.865 0.891 0.908 0.918]
mais dúvida [0.7   0.845 0.905 0.924 0.94  0.953]
```

Com a mesma quantidade de rótulos, escolher pela dúvida acertou mais. A vantagem não é garantida em toda base: compare sempre com o sorteio.

> [!sim] Dê uma saída para o “não sei”
>
> Se a discordância passar de um limite, mande o caso para uma pessoa. O modelo pode ser útil em 80% dos casos e honesto nos outros 20%.

> [!nao] Trate a probabilidade como prova de conhecimento
>
> Longe dos exemplos de treino, muitos modelos respondem 0,99 com a mesma tranquilidade. A nota diz o que o modelo acha, e não se ele já viu algo parecido.

> [!atencao] A base escolhida pela dúvida não serve de teste
>
> Ela é cheia de casos difíceis de propósito. Medir nela faz o modelo parecer péssimo. Reserve antes uma amostra **sorteada** para o teste e não deixe a escolha encostar nela.
