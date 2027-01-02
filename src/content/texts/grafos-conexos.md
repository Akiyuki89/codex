> [!definicao]
>
> Um grafo é **conexo** se há um **caminho** entre quaisquer dois vértices. Se não é, ele se divide em **componentes conexas**: os pedaços máximos em que todos se alcançam.

> [!analogia] O arquipélago
>
> De carro, você chega a qualquer lugar da **sua** ilha. Às outras, não. Cada ilha é uma componente. Construir uma ponte entre duas ilhas faz delas uma só. Construir uma ponte dentro da mesma ilha só encurta caminho.

```figura
titulo: Um grafo, três ilhas
plano: -0.75 7.35 -0.35 4.75
altura: igual
eixos: nenhum
passo: Oito vértices. Quantos pedaços?
segmento neutro: 0.32 3.2 1.28 3.8
segmento neutro: 0.32 2.8 1.28 2.2
segmento neutro: 1.6 3.62 1.6 2.38
segmento neutro: 4.18 3.6 5.22 3.6
segmento neutro: 5.43 3.26 4.87 2.14
segmento neutro: 3.97 3.26 4.53 2.14
disco neutro: 0 3 0.38 | a
disco neutro: 1.6 4 0.38 | b
disco neutro: 1.6 2 0.38 | c
disco neutro: 3.8 3.6 0.38 | d
disco neutro: 5.6 3.6 0.38 | e
disco neutro: 4.7 1.8 0.38 | f
disco neutro: 3 0.4 0.38 | g
disco neutro: 6.6 0.6 0.38 | h
passo: Quatro componentes: dois triângulos e dois sozinhos.
segmento verde: 0.32 3.2 1.28 3.8
segmento verde: 0.32 2.8 1.28 2.2
segmento verde: 1.6 3.62 1.6 2.38
segmento ambar: 4.18 3.6 5.22 3.6
segmento ambar: 5.43 3.26 4.87 2.14
segmento ambar: 3.97 3.26 4.53 2.14
disco verde: 0 3 0.38 | a
disco verde: 1.6 4 0.38 | b
disco verde: 1.6 2 0.38 | c
disco ambar: 3.8 3.6 0.38 | d
disco ambar: 5.6 3.6 0.38 | e
disco ambar: 4.7 1.8 0.38 | f
disco lilas: 3 0.4 0.38 | g
disco erro: 6.6 0.6 0.38 | h
```

## Por que os pedaços são bem definidos

“Há caminho de $u$ a $v$” é uma [relação de equivalência](/conceitos/relacao-de-equivalencia): de você até você (parado), ida e volta, e emendando caminhos. As componentes são as [classes](/conceitos/classes-de-equivalencia). Por isso elas nunca se cruzam.

## Quantas arestas são precisas

**Um grafo conexo com $n$ vértices tem ao menos $n - 1$ arestas.**

```conta
Conte as ilhas
n | sem arestas, cada ponto é uma ilha
n - 1 | uma aresta junta **no máximo** duas ilhas em uma
n - m | depois de $m$ arestas, sobram pelo menos essas
n - m \le 1 | conexo quer dizer uma ilha só
m \ge n - 1 | passe o $m$ e o 1 de lado $\blacksquare$
```

Na figura: 8 vértices e 6 arestas. A conta $8 - 6 = 2$ promete **ao menos** 2 ilhas. São 4, porque duas arestas foram gastas dentro de ilhas já prontas, fechando os triângulos.

Conexo com **exatamente** $n - 1$: é uma [árvore](/conceitos/o-que-e-uma-arvore).

E quantas arestas **garantem** que é conexo? Mais do que $\binom{n-1}{2}$. Com $\binom{n-1}{2}$, dá para ter um grupo todo ligado e um excluído.

```conta
Por que esse é o limite
a \;\text{ e }\; n - a | suponha dois pedaços, com esses tamanhos
a(n - a) | as arestas que **faltam**: nenhuma liga um pedaço ao outro
a(n - a) \ge n - 1 | o menor valor é com $a = 1$: um excluído sozinho
m \le \frac{n(n-1)}{2} - (n - 1) | o máximo de arestas, menos as que faltam
m \le \frac{(n-1)(n - 2)}{2} | ponha $n - 1$ em evidência: $\frac{n}{2} - 1 = \frac{n-2}{2}$
m \le \binom{n-1}{2} | passou disso, **não cabe** em dois pedaços
```

Com $n = 5$: um $K_4$ e um excluído usam $\frac{4 \cdot 3}{2} = 6$ arestas. Com 7, é conexo na certa.

## Achar as ilhas

### 1. Pinte um vértice

qualquer um

### 2. Pinte os vizinhos dos pintados

e os vizinhos deles

### 3. Quando a tinta parar

você tem uma componente; se sobrou gente, troque de cor e recomece

```conta
A tinta na figura
a \to b, c | comece em $a$: os dois vizinhos ficam pintados
b, c \to \text{ninguém novo} | a tinta parou: 1ª ilha, $\{a, b, c\}$
d \to e, f | outra cor, começando em $d$
\{d, e, f\} | a 2ª ilha
g \to \text{ninguém} | a 3ª ilha, $\{g\}$
h \to \text{ninguém} | a 4ª ilha, $\{h\}$: **quatro componentes**
```

Se você pinta por ondas (primeiro os a 1 passo, depois os a 2…), é a **busca em largura**, e de brinde saem as distâncias. Se vai fundo por um corredor até travar e volta, é a **busca em profundidade**.

> [!atencao] Desenho espalhado não é desconexo
>
> Pontos longe um do outro no papel podem estar ligados. E pontos amontoados podem não ter nenhuma aresta. Siga as linhas.

> [!sim] Grau alto garante
>
> Se todo vértice tem grau ao menos $\frac{n-1}{2}$, o grafo é conexo. Dois vértices sem ligação direta teriam vizinhos demais para não terem **um em comum**.

```conta
Por que tem de haver um em comum
\deg(u) \ge \frac{n-1}{2}, \quad \deg(v) \ge \frac{n-1}{2} | dois vértices que **não** são vizinhos
\deg(u) + \deg(v) \ge n - 1 | some
n - 2 | os outros vértices, onde moram todos esses vizinhos
n - 1 > n - 2 | vizinhos demais para os lugares: **algum é dos dois**
```

## Treine

**1.** Quantas componentes tem um grafo com 6 vértices e nenhuma aresta?

> [!resposta] Ver a resposta
>
> Nenhuma aresta junta ninguém: cada ponto é uma ilha. $6 - 0 =$ **6**

**2.** Um grafo com 10 vértices e 8 arestas pode ser conexo?

> [!resposta] Ver a resposta
>
> Cada aresta tira no máximo uma ilha: $10 - 8 = 2$ ilhas, no mínimo.
>
> **Não**: precisa de pelo menos $10 - 1 = 9$.

**3.** Com 7 vértices, quantas arestas garantem que é conexo?

> [!resposta] Ver a resposta
>
> Com $\binom{6}{2} = \frac{6 \cdot 5}{2} = 15$ ainda dá para deixar um de fora.
>
> Com mais uma, não: **16**
