> [!definicao]
>
> Uma **trilha de Euler** usa **todas as arestas** do grafo, cada uma **uma vez**. Se termina onde começou, é um **circuito de Euler**. Em um grafo conexo, o circuito existe se **todos** os graus são pares; a trilha aberta, se há exatamente **dois** ímpares.

> [!analogia] A casinha sem tirar o lápis
>
> Aquele desafio da escola: desenhar o envelope com telhado sem levantar o lápis. Uns acertam na sorte, outros nunca. O segredo é **onde começar**: em uma das duas pontas com número ímpar de riscos.

```figura
titulo: A casinha
plano: -1 4 -0.75 4.95
altura: igual
eixos: nenhum
passo: Os graus: só os dois de baixo são ímpares.
segmento neutro: 0.42 0 2.58 0
segmento neutro: 3 0.42 3 2.18
segmento neutro: 2.58 2.6 0.42 2.6
segmento neutro: 0 2.18 0 0.42
segmento neutro: 0.32 0.28 2.68 2.32
segmento neutro: 2.68 0.28 0.32 2.32
segmento neutro: 0.29 2.91 1.21 3.89
segmento neutro: 1.79 3.89 2.71 2.91
disco ambar: 0 0 0.42 | 3
disco ambar: 3 0 0.42 | 3
disco verde: 3 2.6 0.42 | 4
disco verde: 0 2.6 0.42 | 4
disco verde: 1.5 4.2 0.42 | 2
passo: Comece embaixo: riscos 1, 2 e 3.
segmento verde: 0.42 0 2.58 0
segmento verde: 3 0.42 3 2.18
segmento neutro: 2.58 2.6 0.42 2.6
segmento neutro: 0 2.18 0 0.42
segmento neutro: 0.32 0.28 2.68 2.32
segmento neutro: 2.68 0.28 0.32 2.32
segmento neutro: 0.29 2.91 1.21 3.89
segmento verde: 1.79 3.89 2.71 2.91
texto verde: 1.5 0.34 | 1
texto verde: 3.34 1.3 | 2
texto verde: 2.5 3.63 | 3
disco ambar: 0 0 0.42 | a
disco verde: 3 0 0.42 | b
disco verde: 3 2.6 0.42 | c
disco verde: 0 2.6 0.42 | d
disco verde: 1.5 4.2 0.42 | e
passo: Riscos 4 e 5.
segmento verde: 0.42 0 2.58 0
segmento verde: 3 0.42 3 2.18
segmento neutro: 2.58 2.6 0.42 2.6
segmento ambar: 0 2.18 0 0.42
segmento neutro: 0.32 0.28 2.68 2.32
segmento neutro: 2.68 0.28 0.32 2.32
segmento ambar: 0.29 2.91 1.21 3.89
segmento verde: 1.79 3.89 2.71 2.91
texto ambar: 0.34 1.3 | 5
texto ambar: 0.5 3.63 | 4
disco ambar: 0 0 0.42 | a
disco verde: 3 0 0.42 | b
disco verde: 3 2.6 0.42 | c
disco verde: 0 2.6 0.42 | d
disco verde: 1.5 4.2 0.42 | e
passo: Riscos 6, 7 e 8. Acabou no outro ímpar.
segmento verde: 0.42 0 2.58 0
segmento verde: 3 0.42 3 2.18
segmento lilas: 2.58 2.6 0.42 2.6
segmento verde: 0 2.18 0 0.42
segmento lilas: 0.32 0.28 2.68 2.32
segmento lilas: 2.68 0.28 0.32 2.32
segmento verde: 0.29 2.91 1.21 3.89
segmento verde: 1.79 3.89 2.71 2.91
disco ambar: 0 0 0.42 | a
disco ambar: 3 0 0.42 | b
disco verde: 3 2.6 0.42 | c
disco verde: 0 2.6 0.42 | d
disco verde: 1.5 4.2 0.42 | e
```

```conta
Os graus decidem por onde começar
\deg(a) = 3 | $b$, $d$ e $c$: **ímpar**
\deg(b) = 3 | $a$, $c$ e $d$: **ímpar**
\deg(c) = \deg(d) = 4 | pares
\deg(e) = 2 | o bico do telhado: par
\frac{3 + 3 + 4 + 4 + 2}{2} = 8 | o número de riscos, pelo aperto de mãos
```

O percurso: $a, b, c, e, d, a, c, d, b$. Os riscos são $ab$, $bc$, $ce$, $ed$, $da$, $ac$, $cd$ e $db$: os 8, sem repetir.

## O teste

| Graus ímpares | O que dá |
| --- | --- |
| 0 | circuito, de qualquer lugar |
| 2 | trilha, de um ímpar ao outro |
| 4 ou mais | nada |

E o grafo tem de ser **conexo** (sem contar vértices isolados).

## Por que os pares bastam

Saia andando sem repetir arestas. Como todo grau é par, em todo vértice a que você **chega** sobra uma aresta para sair, exceto onde começou. Então você só para no começo: fechou um circuito. Se ficaram arestas de fora, algum vértice do circuito tem delas; faça ali um **desvio**, outro circuito, e encaixe no primeiro. Repita até acabar. É o método de **Hierholzer**, de 1873. $\blacksquare$

Veja o encaixe em uma gravata-borboleta: os triângulos $a, b, c$ e $c, d, e$, grudados em $c$.

```conta
Hierholzer em um grafo pequeno
2, \; 2, \; 4, \; 2, \; 2 | os graus de $a, b, c, d, e$: todos pares
a, b, c, a | saia andando: fechou, com 3 das 6 arestas
c: \; 4 - 2 = 2 | o $c$ ainda tem 2 arestas sem uso
c, d, e, c | o desvio a partir dele: as outras 3
a, b, [c, d, e, c], a | troque o $c$ pelo desvio inteiro
3 + 3 = 6 | todas as arestas, uma vez cada: **circuito**
```

## Para que serve

- **Caminhão de lixo e varredor:** passar por toda **rua**.
- **Plotter e corte a laser:** traçar tudo levantando a ferramenta o mínimo.
- **Ler DNA:** remontar o texto a partir de pedaços que se sobrepõem.

> [!atencao] E quando não dá?
>
> O carteiro tem de passar por todas as ruas de qualquer jeito. Então **repita** algumas, as mais curtas que emparelhem os vértices ímpares. É o **problema do carteiro chinês**, proposto por Guan Meigu em 1960.

> [!sim] Quantas vezes levanto o lápis?
>
> Com $2k$ vértices ímpares, em um grafo conexo, bastam $k$ traços. Cada traço tem duas pontas, e cada vértice ímpar precisa ser ponta de algum: $2k \div 2 = k$. A cruz “+” tem 4 pontas de grau 1 e um centro de grau 4: $4 \div 2 = 2$ traços.

> [!nao] Euler é para arestas
>
> Passar por todos os **vértices** é outro problema, o [ciclo de Hamilton](/conceitos/ciclo-de-hamilton). Parecem irmãos; um é fácil, o outro é um pesadelo.

## Treine

**1.** $K_5$ tem circuito de Euler?

> [!resposta] Ver a resposta
>
> Cada um se liga aos outros 4: grau 4, par.
>
> Nenhum ímpar e conexo: **sim**. São $\frac{5 \cdot 4}{2} = 10$ riscos.

**2.** E $K_4$?

> [!resposta] Ver a resposta
>
> Cada um se liga aos outros 3: grau 3, e são quatro vértices.
>
> Quatro ímpares: **não**.

**3.** Para quais $n$ o $K_n$ tem circuito de Euler?

> [!resposta] Ver a resposta
>
> O grau de todos é $n - 1$.
>
> Ele é par quando $n$ é **ímpar**: 3, 5, 7…
