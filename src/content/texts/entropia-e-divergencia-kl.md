> [!definicao]
>
> A **teoria da informação** mede **dúvida** com um número. A **entropia** é o tamanho da dúvida antes de ver a resposta. Ela aparece nas árvores de decisão, na escolha de atributos e na perda de quase todo classificador.

> [!analogia] O jogo Cara a Cara
>
> Há 16 rostos no tabuleiro, e você faz perguntas de sim ou não. “É homem?” corta metade: 8. Outra boa pergunta: 4, 2, 1. Foram **4 perguntas**. Se o seu amigo **sempre** escolhe a mesma carta, você não precisa perguntar nada. Dúvida é isso: **quantas perguntas boas faltam**.

```animacao
cara-a-cara-ml
```

## Entropia e surpresa

“Fez sol no deserto” não é notícia. “Nevou no deserto” é. A **surpresa** cresce quando a chance diminui:

```text
surpresa = −log₂(chance)        em bits, que são perguntas de sim ou não
```

Chance de 1 em 16 dá 4 bits: as quatro perguntas do jogo. A **entropia** é a surpresa **média**, cada uma pesada pela sua chance.

```py
import numpy as np

def entropia(p):
    p = np.array(p, dtype=float)
    p = p[p > 0]                        # chance zero não contribui
    return -(p * np.log2(p)).sum()

print("16 rostos iguais:      ", round(entropia([1/16] * 16), 2))
print("moeda honesta:         ", round(entropia([0.5, 0.5]), 2))
print("moeda viciada, 90/10:  ", round(entropia([0.9, 0.1]), 2))
print("resultado já conhecido:", abs(round(entropia([1.0]), 2)))
```

```text
16 rostos iguais:       4.0
moeda honesta:          1.0
moeda viciada, 90/10:   0.47
resultado já conhecido: 0.0
```

Mais espalhado, mais dúvida. Uma [árvore de decisão](/conceitos/arvores-de-decisao) usa isso para escolher perguntas: fica com a que mais **reduz** a entropia.

Em ML, costuma-se usar o log natural em vez da base 2. A unidade muda de *bit* para *nat*, e as comparações continuam iguais.

## Entropia cruzada e divergência KL

O mundo segue uma distribuição `p`. O seu modelo acredita em outra, `q`. A **entropia cruzada** (*cross-entropy*) é a surpresa média de quem vive em `p` e acredita em `q`:

```text
H(p, q) = −Σ p × log(q)          Σ é “some para todas as opções”
```

Ela tem duas partes: a dúvida que já existia e o **excesso** por acreditar errado. Esse excesso é a **divergência KL**.

```text
entropia cruzada = entropia do mundo + divergência KL
```

```py
def cruzada(p, q):
    return -(np.array(p) * np.log2(q)).sum()

mundo = [0.7, 0.2, 0.1]                 # dúvida, defeito, cobrança
crencas = {"certa": [0.7, 0.2, 0.1], "em cima do muro": [1/3, 1/3, 1/3], "trocada": [0.1, 0.2, 0.7]}
for nome, q in crencas.items():
    h = cruzada(mundo, q)
    print(f"{nome:<16} cruzada {h:.2f} = {entropia(mundo):.2f} + KL {h - entropia(mundo):.2f}")
```

```text
certa            cruzada 1.16 = 1.16 + KL 0.00
em cima do muro  cruzada 1.58 = 1.16 + KL 0.43
trocada          cruzada 2.84 = 1.16 + KL 1.68
```

A KL é **zero** quando a crença é igual ao mundo e **nunca** é negativa. Treinar um classificador é diminuir a entropia cruzada. Como a dúvida do mundo não depende do modelo, isso é o mesmo que diminuir a KL.

Cuidado: a KL **não é uma distância**. Trocar a ordem muda o valor:

```py
kl = lambda p, q: cruzada(p, q) - entropia(p)
a, b = [0.98, 0.02], [0.5, 0.5]
print("KL(a, b):", round(kl(a, b), 2), "| KL(b, a):", round(kl(b, a), 2))
```

```text
KL(a, b): 0.86 | KL(b, a): 1.84
```

O segundo caso é pior porque a crença `a` diz “isto quase nunca acontece”, e acontece metade das vezes. Quem dá chance quase zero a algo que acontece leva uma surpresa enorme. Se der chance **zero**, a KL é infinita.

## Informação mútua

**Informação mútua** é quanto da dúvida sobre uma coisa **some** quando você descobre outra.

```text
informação mútua = dúvida sobre Y − dúvida sobre Y sabendo X
```

É zero quando as duas são independentes. E, ao contrário da [correlação](/conceitos/estatistica-descritiva-para-ml), enxerga relações de **qualquer forma**:

```py
from sklearn.feature_selection import mutual_info_regression

rng = np.random.default_rng(0)
x = rng.uniform(-1, 1, 3000)
alvos = {"parábola": x**2 + rng.normal(0, 0.05, 3000), "nada a ver": rng.normal(size=3000)}
for nome, y in alvos.items():
    im = mutual_info_regression(x.reshape(-1, 1), y, random_state=0)[0]
    print(f"{nome:<11} correlação {np.corrcoef(x, y)[0, 1]:5.2f} | informação mútua {im:.2f}")
```

```text
parábola    correlação -0.01 | informação mútua 1.62
nada a ver  correlação -0.02 | informação mútua 0.02
```

A correlação não viu a parábola, e a informação mútua viu. Por isso, ela serve para [escolher atributos](/conceitos/selecao-de-atributos).

| Medida | Pergunta |
| --- | --- |
| Entropia | Quanta dúvida existe? |
| Entropia cruzada | Quanto o meu modelo se surpreende? |
| Divergência KL | Quanto disso é culpa do modelo? |
| Informação mútua | Quanto esta pista ajuda? |

> [!nao] Comparar informação mútua como se fosse nota de 0 a 1
>
> Ela não tem teto fixo e, com medidas contínuas, é **estimada**: varia com a amostra. Use para ordenar candidatos, e não para dizer “80% de informação”.

> [!atencao] Ser previsível também é informação
>
> Um texto em português tem entropia bem menor que letras sorteadas: depois de “q” quase sempre vem “u”. É essa sobra que os compactadores de arquivo aproveitam e que um modelo de linguagem aprende.
