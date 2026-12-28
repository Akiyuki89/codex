> [!definicao]
>
> Um modelo dá **notas**, e notas formam uma **fila**. As curvas **ROC** e **precisão–recall** avaliam a fila inteira, sem escolher um corte. Elas respondem: “os casos certos estão no começo?”.

> [!analogia] A caça aos ovos de Páscoa
>
> Há 10 ovos escondidos em 100 lugares. Um mapa bom diz **por onde começar**. Você olha o primeiro lugar da lista, o segundo, o terceiro… Se os ovos aparecem logo, o mapa é bom. Se aparecem no mesmo ritmo de quem procura **ao acaso**, o mapa é um enfeite. Você não precisa decidir antes em quantos lugares vai olhar.

```animacao
caca-aos-ovos-ml
```

## Curvas ROC e precisão–recall

Ande pela fila, da maior nota para a menor. A cada passo, marque um ponto:

| Curva | Eixo de baixo | Eixo de cima |
| --- | --- | --- |
| **ROC** | Fatia dos **negativos** já incomodados (FPR) | Fatia dos **positivos** já achados (recall) |
| **Precisão–recall** | Fatia dos positivos já achados (recall) | Quantos dos avisados eram positivos (precisão) |

Oito casos, na ordem da nota. Os positivos são três:

```py
import numpy as np
from sklearn.metrics import average_precision_score, roc_auc_score

nota = np.array([.95, .90, .80, .70, .60, .40, .30, .10])
real = np.array([1,   0,   1,   0,   0,   1,   0,   0])
print("olhados  achados  recall  precisão  negativos incomodados")
for k in range(1, 9):
    vp = real[:k].sum()
    print(f"{k:>5} {vp:>8} {vp / 3:>8.2f} {vp / k:>8.2f} {(k - vp) / 5:>14.2f}")
```

```text
olhados  achados  recall  precisão  negativos incomodados
    1        1     0.33     1.00           0.00
    2        1     0.33     0.50           0.20
    3        2     0.67     0.67           0.20
    4        2     0.67     0.50           0.40
    5        2     0.67     0.40           0.60
    6        3     1.00     0.50           0.60
    7        3     1.00     0.43           0.80
    8        3     1.00     0.38           1.00
```

Na ROC, bom é **subir antes de andar para a direita**. O sorteio anda na diagonal.

## ROC-AUC, AP e integração da curva PR

**AUC** é a área debaixo da curva ROC, e tem uma leitura ótima: sorteie um positivo e um negativo. Qual é a chance de o positivo ter a nota **maior**?

```py
pares = [(p > n) + 0.5 * (p == n) for p in nota[real == 1] for n in nota[real == 0]]
print(
    "pares certos:",
    sum(pares),
    "de",
    len(pares),
    "=",
    round(np.mean(pares), 3),
    "| sklearn:",
    round(roc_auc_score(real, nota), 3),
)
```

```text
pares certos: 11.0 de 15 = 0.733 | sklearn: 0.733
```

0,5 é o sorteio, e 1 é a fila perfeita.

A **precisão média** (AP, *average precision*) resume a outra curva. Cada vez que você **acha** um positivo, anote a precisão naquele momento. A média das anotações é a AP:

```py
prec = [real[: k + 1].mean() for k in range(8) if real[k] == 1]
print(
    "precisão em cada achado:",
    np.round(prec, 2),
    "| AP:",
    round(np.mean(prec), 3),
    "| sklearn:",
    round(average_precision_score(real, nota), 3),
)
```

```text
precisão em cada achado: [1.   0.67 0.5 ] | AP: 0.722 | sklearn: 0.722
```

Há quem calcule a área da curva PR ligando os pontos com retas (`auc(recall, precision)`). Isso inventa pontos que não existem e costuma sair **otimista**. Prefira a AP, que anda em degraus.

E o sorteio, quanto faz de AP? A **prevalência**. Com 1% de positivos, a referência é 0,01, e não 0,5. É aqui que as duas curvas se separam:

```py
rng = np.random.default_rng(25)

def mundo(positivos, negativos):
    y = np.r_[np.ones(positivos), np.zeros(negativos)]
    return y, np.r_[rng.normal(1.8, 1, positivos), rng.normal(0, 1, negativos)]

for pos, neg in ((5000, 5000), (500, 49500)):
    y, s = mundo(pos, neg)
    topo = np.argsort(-s)[:pos]
    print(
        f"{pos / (pos + neg):.0%} de positivos: ROC-AUC {roc_auc_score(y, s):.3f} | AP {average_precision_score(y, s):.3f} | precisão nos {pos} primeiros {y[topo].mean():.2f}"
    )
```

```text
50% de positivos: ROC-AUC 0.902 | AP 0.904 | precisão nos 5000 primeiros 0.82
1% de positivos: ROC-AUC 0.904 | AP 0.230 | precisão nos 500 primeiros 0.29
```

O modelo é o **mesmo**, com a mesma AUC. Com 1% de positivos, sete em cada dez avisos do topo são falsos, e só a AP mostra. A ROC mede a fatia dos negativos incomodados. 5% parece pouco, e de 49.500 são 2.475 pessoas.

## Precisão no topo, lift e ganho acumulado

Se a equipe só atende 500 casos, o resto da fila **não importa**. Três medidas respondem isso:

- **Precisão no topo k** (*precision@k*): dos k primeiros, quantos eram?
- **Lift**: quantas vezes isso é melhor que sortear k casos?
- **Ganho acumulado**: que fatia de **todos** os positivos está nos k primeiros?

```py
y, s = mundo(500, 49500)
y = y[np.argsort(-s)]
print("topo    precisão   lift    ganho acumulado")
for k in (100, 500, 2500, 5000, 25000):
    print(
        f"{k:<7} {y[:k].mean():>7.2f} {y[:k].mean() / y.mean():>7.1f}x {y[:k].sum() / y.sum():>12.0%}"
    )
```

```text
topo    precisão   lift    ganho acumulado
100        0.50    50.0x          10%
500        0.27    26.6x          27%
2500       0.11    10.6x          53%
5000       0.07     6.8x          68%
25000      0.02     1.9x          97%
```

Leia a linha do topo 5.000: olhando **10%** da base, você acha a maioria dos positivos. Essa frase convence mais uma diretoria que qualquer AUC.

> [!sim] Escolha pela pergunta
>
> Fila com espaço limitado: precisão no topo. Classe rara, sem corte definido: AP. Comparar ordenação com classes equilibradas: ROC-AUC.

> [!nao] Comparar AP de bases diferentes
>
> A AP sobe com a prevalência. 0,30 numa base com 1% de positivos é melhor que 0,60 numa com 50%.

> [!atencao] A fila não sabe quanto vale
>
> Todas essas medidas usam só a **ordem**. Se você somar 10 a todas as notas, nada muda. Elas não dizem se um 0,8 quer dizer 80%. Para isso existe a [calibração](/conceitos/calibracao-de-probabilidades).
