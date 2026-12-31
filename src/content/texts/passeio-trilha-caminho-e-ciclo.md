> [!definicao]
>
> Um **passeio** é uma sequência de vértices em que cada um é vizinho do próximo. Uma **trilha** não repete **arestas**. Um **caminho** não repete **vértices**. Um **ciclo** volta ao começo sem repetir mais nada.

> [!analogia] Andar no shopping
>
> **Passeio:** você entra e sai das mesmas lojas, vai e volta. **Trilha:** nunca passa duas vezes no mesmo **corredor**. **Caminho:** nunca passa duas vezes no mesmo **lugar**. **Ciclo:** dá a volta e termina no carro, sem repetir nada.

```figura
titulo: O mesmo lugar, quatro andanças
plano: -0.75 7.95 -0.55 4.55
altura: igual
eixos: nenhum
passo: Passeio A, B, C, B, D: usa B–C duas vezes.
segmento verde: 0.34 2.25 2.06 3.55
segmento neutro: 0.34 1.75 2.06 0.45
segmento erro: 2.4 3.38 2.4 0.62
segmento verde: 2.74 3.55 4.46 2.25
segmento neutro: 2.74 0.45 4.46 1.75
segmento neutro: 5.22 2 6.78 2
disco verde: 0 2 0.42 | A
disco verde: 2.4 3.8 0.42 | B
disco verde: 2.4 0.2 0.42 | C
disco verde: 4.8 2 0.42 | D
disco neutro: 7.2 2 0.42 | E
passo: Trilha B, A, C, B, D: repete o vértice B, mas nenhuma aresta.
segmento verde: 0.34 2.25 2.06 3.55
segmento verde: 0.34 1.75 2.06 0.45
segmento verde: 2.4 3.38 2.4 0.62
segmento verde: 2.74 3.55 4.46 2.25
segmento neutro: 2.74 0.45 4.46 1.75
segmento neutro: 5.22 2 6.78 2
disco verde: 0 2 0.42 | A
disco erro: 2.4 3.8 0.42 | B
disco verde: 2.4 0.2 0.42 | C
disco verde: 4.8 2 0.42 | D
disco neutro: 7.2 2 0.42 | E
passo: Caminho A, C, D, E: nada se repete.
segmento neutro: 0.34 2.25 2.06 3.55
segmento verde: 0.34 1.75 2.06 0.45
segmento neutro: 2.4 3.38 2.4 0.62
segmento neutro: 2.74 3.55 4.46 2.25
segmento verde: 2.74 0.45 4.46 1.75
segmento verde: 5.22 2 6.78 2
disco verde: 0 2 0.42 | A
disco neutro: 2.4 3.8 0.42 | B
disco verde: 2.4 0.2 0.42 | C
disco verde: 4.8 2 0.42 | D
disco verde: 7.2 2 0.42 | E
passo: Ciclo A, B, D, C e de volta a A.
segmento ambar: 0.34 2.25 2.06 3.55
segmento ambar: 0.34 1.75 2.06 0.45
segmento neutro: 2.4 3.38 2.4 0.62
segmento ambar: 2.74 3.55 4.46 2.25
segmento ambar: 2.74 0.45 4.46 1.75
segmento neutro: 5.22 2 6.78 2
disco ambar: 0 2 0.42 | A
disco ambar: 2.4 3.8 0.42 | B
disco ambar: 2.4 0.2 0.42 | C
disco ambar: 4.8 2 0.42 | D
disco neutro: 7.2 2 0.42 | E
```

## A escada

| | Repete aresta? | Repete vértice? |
| --- | --- | --- |
| Passeio | pode | pode |
| Trilha | **não** | pode |
| Caminho | **não** | **não** |

Todo caminho é trilha, e toda trilha é passeio. Um ciclo tem ao menos **3** vértices em um grafo simples.

## Comprimento

É o número de **arestas**, não de vértices. O caminho $A, C, D, E$ tem comprimento 3.

A **distância** entre dois vértices é o comprimento do **menor** caminho. De $A$ a $E$: 3. A maior distância do grafo é o **diâmetro**.

## Se dá para ir, dá para ir sem repetir

**Se há um passeio de $u$ a $v$, há um caminho de $u$ a $v$.**

Pegue o passeio mais **curto** de todos. Se ele passasse duas vezes por um vértice $x$, daria para cortar a volta entre as duas passagens, e ficaria mais curto. Contradição. Logo, não repete ninguém. É o [princípio do extremo](/conceitos/principio-do-extremo). $\blacksquare$

## Contar passeios

O número de passeios de comprimento $k$ de $u$ a $v$ está na casa $(u, v)$ da [matriz de adjacência](/conceitos/matriz-de-adjacencia) elevada a $k$.

> [!atencao] Os nomes mudam de livro para livro
>
> Alguns chamam de “caminho” o que aqui é passeio, e de “caminho simples” o que aqui é caminho. Antes de comparar respostas, confira a definição.

> [!sim] Grau 2 ou mais dá ciclo
>
> Se todo vértice tem grau pelo menos 2, há um ciclo. Ande sem voltar pela mesma aresta: você nunca trava, e como os vértices são finitos, uma hora pisa em um já visitado.

## Treine

**1.** $A, B, D, C, B$ é caminho?

> [!resposta] Ver a resposta
>
> **Não**: repete B. É trilha.

**2.** Qual a distância de A a D?

> [!resposta] Ver a resposta
>
> **2**

**3.** Qual o maior caminho possível em um grafo com $n$ vértices?

> [!resposta] Ver a resposta
>
> $n - 1$ arestas: passa por todos uma vez.
