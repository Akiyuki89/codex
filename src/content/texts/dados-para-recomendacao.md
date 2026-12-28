> [!definicao]
>
> Um **sistema de recomendação** escolhe, entre milhares de itens, uns poucos para **cada pessoa**. Os dados dele são rastros: quem viu, clicou, comprou, voltou. O trabalho começa em entender o que esses rastros **dizem** e o que eles **calam**.

> [!analogia] O prato devolvido
>
> No restaurante, quase ninguém preenche a ficha de avaliação. Mas o garçom olha o **prato**: vazio, gostou. Pela metade, talvez. E o prato que **nunca foi pedido**? Pode ser ruim. Pode ser que esteja na última página do cardápio, onde ninguém chega. Tirar da cozinha por falta de pedidos, sem olhar em que página ele estava, é injusto com o prato.

```animacao
prato-devolvido-ml
```

## Feedback explícito e implícito

- **Explícito**: a pessoa **disse**. Nota, curtida, “não quero ver isto”. É claro e raro, e quem se dá ao trabalho costuma ter amado ou odiado.
- **Implícito**: a pessoa **fez**. Clique, tempo de leitura, compra. É farto e ambíguo: clicar por engano também é clicar.

```py
import numpy as np, pandas as pd

ev = pd.DataFrame(
    [
        ("ana", "dragão", "viu"),
        ("ana", "dragão", "clicou"),
        ("ana", "dragão", "comprou"),
        ("ana", "fada", "viu"),
        ("bia", "dragão", "viu"),
        ("bia", "fada", "viu"),
        ("bia", "fada", "clicou"),
        ("bia", "fada", "devolveu"),
    ],
    columns=["quem", "carta", "fez"],
)
peso = {"viu": 0, "clicou": 1, "comprou": 5, "devolveu": -4}  # decisão sua, e não da matemática
t = ev.assign(forca=ev.fez.map(peso)).groupby(["quem", "carta"]).forca.sum().unstack()
print(t)
```

```text
carta  dragão  fada
quem               
ana         6     0
bia         0    -3
```

A Bia clicou na fada e depois **devolveu**. Um sistema que só conta cliques diria que ela gostou. Quando dá, use o sinal que fica **mais perto do que importa**: compra mantida vale mais que clique.

## Exposição, popularidade e negativos amostrados

Só ganha clique quem **aparece na tela**. E quem ganha clique aparece mais. Veja 50 itens **igualmente bons**, com uma vitrine que mostra os mais clicados:

```py
rng = np.random.default_rng(35)
chance = 0.10  # todos agradam 10% das pessoas
cliques, visto = np.ones(50), np.ones(50) * 10
for visita in range(5000):
    vitrine = np.argsort(-(cliques + rng.random(50)))[:5]  # os 5 mais clicados
    visto[vitrine] += 1
    cliques[vitrine] += rng.random(5) < chance
o = np.argsort(-cliques)
print("os 5 primeiros ficaram com", f"{cliques[o[:5]].sum() / cliques.sum():.0%} dos cliques")
print(
    "item mais clicado :",
    int(cliques[o[0]]),
    "cliques | por vez que apareceu:",
    f"{cliques[o[0]] / visto[o[0]]:.0%}",
)
print("itens que mal apareceram (até 20 vezes):", int((visto <= 20).sum()), "de 50")
```

```text
os 5 primeiros ficaram com 98% dos cliques
item mais clicado : 510 cliques | por vez que apareceu: 10%
itens que mal apareceram (até 20 vezes): 45 de 50
```

Cinco itens levaram 98% dos cliques, e 45 mal foram vistos. Só que todos eram **iguais**: o mais clicado agrada os mesmos 10% que qualquer outro. A sorte dos primeiros minutos virou fama. É o prato da última página do cardápio.

Por isso, guarde a **exposição**: o que foi mostrado, em que posição, a que horas. Sem ela, não dá para separar “não gostou” de “não viu”.

Para treinar, o modelo precisa de contraexemplos. Com milhares de itens, sorteiam-se alguns por pessoa: são os **negativos amostrados**. Ajuda no treino. Na **avaliação**, engana:

```py
nota_certo = rng.normal(2.0, 1, 2000)
outros = rng.normal(0, 1, (2000, 5000))  # o item certo e 5 mil outros
for n in (20, 100, 5000):
    pos = (outros[:, :n] > nota_certo[:, None]).sum(axis=1)
    print(f"contra {n:4} itens: o certo está entre os 10 primeiros em {(pos < 10).mean():.0%}")
```

```text
contra   20 itens: o certo está entre os 10 primeiros em 97%
contra  100 itens: o certo está entre os 10 primeiros em 75%
contra 5000 itens: o certo está entre os 10 primeiros em 19%
```

O modelo é **o mesmo** nas três linhas. Contra 20 sorteados, parece ótimo (97%). Contra a loja inteira, que é onde ele vai trabalhar, acerta 19%. Avalie sempre contra o catálogo todo, ou diga em voz alta quantos negativos usou.

## Partida a frio de itens e usuários

**Partida a frio** (*cold start*) é não ter rastro nenhum. São dois problemas diferentes:

- **Usuário novo**: mostre o popular **do contexto dele** (país, página de origem, estação). Pergunte pouco: três toques em “de quais destas você gosta?” já mudam a lista.
- **Item novo**: ninguém clicou, porque ninguém viu. Use as **características** dele (tema, preço, texto) para achar quem gosta de parecidos, e reserve um pedaço da vitrine para testar novidades.

```py
from collections import Counter

hist = {"ana": ["fogo", "fogo", "dragão"], "bia": ["água"], "novo": []}
popular = ["fogo", "planta", "água"]

def recomendar(quem, minimo=2):
    h = hist.get(quem, [])
    return (
        ("popular", popular)
        if len(h) < minimo
        else ("gosto", [tema for tema, _ in Counter(h).most_common()])
    )

for q in ("ana", "bia", "novo"):
    print(f"{q:4}", recomendar(q))
```

```text
ana  ('gosto', ['fogo', 'dragão'])
bia  ('popular', ['fogo', 'planta', 'água'])
novo ('popular', ['fogo', 'planta', 'água'])
```

Com um clique só, a Bia ainda recebe o popular. O `minimo` é uma escolha: baixo demais, um toque sem querer vira personalidade.

> [!sim] Comece a guardar a exposição hoje
>
> É uma linha por item mostrado: quem, o quê, posição, hora. Não dá para recuperar depois, e quase toda melhoria futura vai pedir.

> [!nao] Tratar todo “não clicou” como “não gostou”
>
> O item da posição 40 não foi rejeitado. Ele não foi **visto**. Só conte como negativo o que passou pela tela.

> [!atencao] Recomendação mexe com o próprio dado
>
> O modelo escolhe o que aparece, o que aparece vira clique, e o clique treina o próximo modelo. Deixe uma fatia pequena das telas com itens sorteados: é a única parte do histórico que não foi escrita por você.
