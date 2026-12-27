> [!definicao]
>
> **Amostragem** é conhecer o todo por um pedaço. A **população** é tudo o que interessa. A **amostra** é o que você tem na mão. O resto é medir o quanto o pedaço pode estar enganando você.

> [!analogia] Provar a sopa
>
> Para saber se falta sal, basta **uma colher**, seja a panela de 2 ou de 200 litros. Com uma condição: a sopa foi **mexida**. Se o sal está todo no fundo e você prova de cima, uma colher **maior** não ajuda. O problema é de onde ela saiu.

```animacao
provar-a-sopa-ml
```

## População, amostra e viés de seleção

Você quer saber o tempo de espera de **todos** os clientes e só tem os que responderam à pesquisa. Quem ficou irritado responde mais. A amostra está **torta**, e isso se chama **viés de seleção**.

```py
import numpy as np
rng = np.random.default_rng(12)

todos = rng.exponential(10, 200_000)                   # a população
print("verdade:                ", todos.mean().round(2))

acaso = rng.choice(todos, 500, replace=False)
print("500 ao acaso:           ", acaso.mean().round(2))

chance = todos / todos.max()                           # quem esperou mais responde mais
respondeu = todos[rng.random(len(todos)) < chance]
print(f"{len(respondeu)} que responderam:  ", respondeu.mean().round(2))
```

```text
verdade:                 10.01
500 ao acaso:            10.55
16607 que responderam:   20.15
```

Quinhentos **sorteados** chegaram perto. Milhares de **voluntários** erraram feio. Quantidade não conserta viés.

Em ML, a armadilha mais comum é treinar com quem **ficou**, com quem **clicou**, com quem **foi aprovado**, e usar em todo mundo.

## Lei dos grandes números e teorema central do limite

**Lei dos grandes números**: quanto maior a amostra ao acaso, mais a média dela se aproxima da verdadeira.

**Teorema central do limite**: se você tirar muitas amostras e anotar a média de cada uma, essas **médias** formam um sino, a [normal](/conceitos/distribuicoes-de-probabilidade), mesmo que os dados não tenham nada de sino.

```py
for n in (5, 50, 500):
    medias = rng.choice(todos, (5_000, n)).mean(axis=1)      # 5 mil amostras
    print(f"n={n:>3}: as médias ficam em {medias.mean():.1f} ± {medias.std():.2f}")

medias = rng.choice(todos, (20_000, 200)).mean(axis=1)
cont, bordas = np.histogram(medias, bins=9)
for q, b in zip(cont, bordas):
    print(f"{b:5.1f} {'█' * (q // 150)}")
```

```text
n=  5: as médias ficam em 10.1 ± 4.45
n= 50: as médias ficam em 10.0 ± 1.42
n=500: as médias ficam em 10.0 ± 0.46
  7.4 
  8.0 ██
  8.6 ██████████████
  9.2 ███████████████████████████████████
  9.8 ██████████████████████████████████████████
 10.4 ███████████████████████████
 11.0 █████████
 11.6 █
 12.2
```

A espera de cada pessoa tem uma cauda enorme. A **média de 200 pessoas** forma um sino. O teorema pede casos independentes e variância finita. Com caudas muito pesadas, o sino demora a aparecer.

## Erro padrão e bootstrap

O **erro padrão** é o quanto a sua média **balançaria** se você repetisse a coleta. Não precisa repetir: dá para estimar com uma amostra só.

```text
erro padrão da média = desvio padrão ÷ √n
```

A raiz tem um preço. Para o erro cair pela **metade**, você precisa de **quatro** vezes mais dados.

Não confunda: o **desvio padrão** fala do espalhamento das **pessoas**. O **erro padrão** fala da incerteza da **média**.

E para a mediana, o p95, a métrica de um modelo? Nem sempre há fórmula pronta. O **bootstrap** resolve com sorteio. Faça de conta que a sua amostra é a população, e tire dela novas amostras do **mesmo tamanho, com repetição**:

```py
def bootstrap(dados, estatistica, vezes=5_000):
    sorteios = rng.choice(dados, (vezes, len(dados)))  # com repetição
    return estatistica(sorteios, axis=1)

print("erro padrão pela fórmula: ", (acaso.std(ddof=1) / np.sqrt(len(acaso))).round(3))
print("erro padrão por bootstrap:", bootstrap(acaso, np.mean).std().round(3))

medianas = bootstrap(acaso, np.median)
print(
    "mediana:",
    np.median(acaso).round(2),
    "| 95% entre",
    np.quantile(medianas, [0.025, 0.975]).round(2),
)
print("mediana verdadeira:", np.median(todos).round(2))
```

```text
erro padrão pela fórmula:  0.461
erro padrão por bootstrap: 0.459
mediana: 7.19 | 95% entre [6.5  8.23]
mediana verdadeira: 6.96
```

A fórmula e o sorteio concordam. E o bootstrap ainda funcionou para a mediana, sem conta nova.

“Com repetição” é essencial. Sem ela, você tiraria sempre as mesmas 500 pessoas, e nada balançaria.

| O bootstrap | |
| --- | --- |
| Funciona bem para | Médias, medianas, diferenças, métricas de modelo |
| Funciona mal para | Máximo e mínimo, amostras minúsculas |
| Não conserta | Viés de seleção |

> [!nao] Sortear linhas que não são independentes
>
> Se cada cliente tem 50 linhas, sortear **linhas** finge que há 50 vezes mais gente do que há. Sorteie **clientes** e leve todas as linhas de cada um. A [prática deste módulo](/conceitos/pratica-comparar-duas-coortes) mostra o tamanho do estrago.

> [!atencao] O tamanho da panela quase não importa
>
> O que define a precisão é o tamanho da **colher**. Quinhentas pessoas bem sorteadas informam quase o mesmo sobre uma cidade de 100 mil e sobre um país. Vale investir em sortear bem, em vez de tentar alcançar uma porcentagem da população.
