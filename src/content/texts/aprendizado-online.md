> [!definicao]
>
> No **aprendizado online**, o modelo aprende **um exemplo por vez**, ou um punhado, à medida que chegam. Ele não precisa guardar nem reler os dados antigos. O treino comum, que usa a base inteira de uma vez, chama-se *batch* (em lote).

> [!analogia] A banca de jornal
>
> O dono da banca precisa encomendar jornais para amanhã. Ele não refaz as contas dos últimos dez anos toda noite. Lembra do número de ontem e **ajusta um pouco**: sobrou, pede menos; faltou, pede mais. Quando abre uma escola na esquina, em uma semana a encomenda já se acertou sozinha.

```animacao
banca-de-jornal-ml
```

## partial_fit: treinar aos pedaços

No scikit-learn, alguns modelos têm o método `partial_fit`. Ele dá **mais uns passos** a partir de onde parou, em vez de recomeçar como o `fit`.

```py
import numpy as np
from sklearn.linear_model import SGDClassifier
rng = np.random.default_rng(742)

def lote(dia, n=200):
    """O gosto do público vira do avesso no dia 30."""
    X = rng.normal(size=(n, 2))
    peso = np.array([2.0, -1.0]) if dia < 30 else np.array([-2.0, -1.0])
    return X, (rng.random(n) < 1 / (1 + np.exp(-X @ peso))).astype(int)

novo = lambda: SGDClassifier(loss="log_loss", learning_rate="constant", eta0=0.02, random_state=0)
congelado, online = novo(), novo()
notas = []
for dia in range(60):
    X, y = lote(dia)
    if dia >= 10: notas.append((dia, congelado.score(X, y), online.score(X, y)))   # 1º prevê
    if dia < 10: congelado.partial_fit(X, y, classes=[0, 1])
    online.partial_fit(X, y, classes=[0, 1])                                        # 2º aprende

notas = np.array(notas)
for nome, a, b in (("dias 10 a 29", 10, 30), ("dias 30 a 34", 30, 35), ("dias 35 a 59", 35, 60)):
    m = notas[(notas[:, 0] >= a) & (notas[:, 0] < b)].mean(0)
    print(f"{nome}: congelado {m[1]:.2f} | online {m[2]:.2f}")
```

```text
dias 10 a 29: congelado 0.79 | online 0.79
dias 30 a 34: congelado 0.37 | online 0.66
dias 35 a 59: congelado 0.35 | online 0.79
```

`classes=[0, 1]` é obrigatório na primeira chamada: o modelo não tem como adivinhar que rótulos ainda vão aparecer.

Até o dia 29, os dois empatam. Depois da virada, o congelado passou a errar mais que uma moeda. O online tropeçou por alguns dias e se recuperou. A taxa de aprendizado **constante** é o que permite isso: se ela encolher com o tempo, o modelo fica teimoso.

## River: um exemplo de cada vez

O **River** é uma biblioteca feita para fluxo. Cada exemplo é um **dicionário**, e o método é `learn_one`:

```py fluxo_river.py
import random
from river import compose, linear_model, metrics, preprocessing

random.seed(74)
def chamados(n):
    for i in range(n):
        x = {"tamanho": random.randint(10, 900), "madrugada": random.random() < 0.2}
        yield x, random.random() < (0.7 if x["madrugada"] else 0.1) + 0.0002 * x["tamanho"]

modelo = preprocessing.StandardScaler() | linear_model.LogisticRegression()
nota = metrics.ROCAUC()
for i, (x, urgente) in enumerate(chamados(5000), 1):
    p = modelo.predict_proba_one(x)[True]        # 1º prevê
    nota.update(urgente, p)                      # 2º anota
    modelo.learn_one(x, urgente)                 # 3º aprende
    if i in (50, 500, 5000): print(i, nota)
```

```text
50 ROCAUC: 46.43%
500 ROCAUC: 74.90%
5000 ROCAUC: 73.89%
```

O próprio `StandardScaler` aprende a média aos poucos. Nada foi guardado além de uns poucos números, e dá para rodar isso num fluxo que nunca acaba.

## Avaliar antes de aprender, e a resposta que demora

A ordem dentro do laço é a avaliação: **prever, anotar, aprender** (*test-then-train* ou *prequencial*). Cada exemplo serve de teste enquanto ainda é inédito, e de treino logo depois. Inverta as linhas e a nota infla.

Falta um detalhe do mundo real. Você só sabe se um cliente saiu **em 14 dias** depois de 14 dias. Guarde a previsão numa fila de espera e aprenda quando a resposta chegar:

```py
from collections import deque

def simular(espera, dias=60):
    m, fila, notas = novo(), deque(), []
    for dia in range(dias):
        X, y = lote(dia)
        if hasattr(m, "coef_"): notas.append((dia, m.score(X, y)))
        fila.append((X, y))
        if len(fila) > espera: m.partial_fit(*fila.popleft(), classes=[0, 1])
    return np.mean([s for d, s in notas if 30 <= d < 50])

for espera in (0, 7, 14):
    print(f"resposta em {espera:>2} dias: acerto nos 20 dias após a virada {simular(espera):.2f}")
```

```text
resposta em  0 dias: acerto nos 20 dias após a virada 0.76
resposta em  7 dias: acerto nos 20 dias após a virada 0.60
resposta em 14 dias: acerto nos 20 dias após a virada 0.45
```

Quem avalia como se a resposta fosse imediata promete um modelo que não terá. O River faz essa simulação com `evaluate.progressive_val_score(..., moment=..., delay=...)`.

## Quando usar

| Use | Prefira treinar de novo, em lote |
| --- | --- |
| Os dados não cabem na memória | Cabem, e o treino leva minutos |
| O padrão muda em horas ou dias | Muda em meses |
| Um exemplo errado faz pouco estrago | Alguém pode envenenar o fluxo de propósito |

> [!sim] Guarde uma cópia boa
>
> Salve o modelo a cada dia. Se um lote defeituoso entrar, volte à cópia de ontem em vez de esperar que ele desaprenda.

> [!nao] Comece por aqui
>
> Re-treinar toda noite com os últimos 90 dias resolve a maioria dos casos e é bem mais fácil de testar.

> [!atencao] Ele esquece, para o bem e para o mal
>
> A mesma pressa que acompanha a mudança apaga padrões raros, como a Black Friday do ano passado. Uma saída é manter dois modelos, um lento e um rápido, e acompanhar qual deles está acertando.
