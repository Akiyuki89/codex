> [!definicao]
>
> **Teorema das quatro cores:** todo grafo **planar** pode ser colorido com no máximo **4 cores**. Em mapas: quatro tintas bastam para que países com fronteira em comum tenham cores diferentes.

> [!analogia] O estojo de lápis
>
> Em 1852, Francis Guthrie coloria o mapa dos condados da Inglaterra e notou que quatro lápis davam conta. Perguntou ao irmão se era sempre assim. O irmão perguntou ao professor. O professor não sabia. Ninguém soube, por **124 anos**.

```figura
titulo: O centro e três vizinhos: quatro cores
plano: 0 10 0 5.6
altura: 250
eixos: nenhum
passo: Um mapa em que todos tocam todos.
poligono verde: 1 0.6 9 0.6 6.2 2 3.8 2
poligono ambar: 1 0.6 3.8 2 5 3.6 5 5.2
poligono lilas: 9 0.6 5 5.2 5 3.6 6.2 2
poligono erro: 3.8 2 6.2 2 5 3.6
passo: O grafo dele é o K₄: três cores não dão.
segmento neutro: 4.67 1.2 2.33 3.3
segmento neutro: 5.33 1.2 7.67 3.3
segmento neutro: 2.45 3.6 7.55 3.6
segmento neutro: 5 1.35 5 2.15
segmento neutro: 2.43 3.46 4.57 2.74
segmento neutro: 7.57 3.46 5.43 2.74
disco verde: 5 0.9 0.45 | a
disco ambar: 2 3.6 0.45 | b
disco lilas: 8 3.6 0.45 | c
disco erro: 5 2.6 0.45 | d
```

## Do mapa ao grafo

Cada país vira um vértice; cada fronteira, uma aresta. Esse grafo é sempre [planar](/conceitos/grafos-planares). Colorir o mapa é [colorir o grafo](/conceitos/coloracao-de-grafos).

> [!atencao] Encostar em um ponto não conta
>
> Países que só se tocam em um **ponto**, como fatias de pizza no centro, podem ter a mesma cor. E cada país tem de ser **um pedaço só**: com o Alasca separado, a regra muda.

## Seis cores, com prova curta

Todo grafo planar tem um vértice de grau **5 ou menos** (consequência da [fórmula de Euler](/conceitos/formula-de-euler-para-grafos)). Por indução:

### 1. Tire esse vértice

o resto é planar e menor: sai com 6 cores

### 2. Devolva

ele tem no máximo 5 vizinhos, que usam no máximo 5 cores

### 3. Sobra uma

pinte-o com ela $\blacksquare$

Com um pouco mais de esperteza, prova-se com **cinco** (Heawood, 1890). De cinco para quatro, foi quase um século.

## A história das provas

- **1879:** Alfred Kempe publica uma prova. Todos aplaudem.
- **1890:** Percy Heawood acha um **erro** nela. Passou 11 anos sem ninguém notar.
- **1976:** Kenneth Appel e Wolfgang Haken reduzem o problema a 1.936 casos (depois, menos) e um computador confere, em mais de mil horas.
- **2005:** Georges Gonthier refaz tudo em um programa que **verifica a própria lógica** passo a passo.

> [!nao] Isso é uma prova?
>
> Muitos matemáticos torceram o nariz: ninguém consegue ler os casos todos. O debate mudou o que se entende por [demonstração](/conceitos/o-que-e-uma-demonstracao). Hoje quase ninguém duvida do resultado.

> [!sim] Quatro são o teto, não o preço
>
> Muitos mapas saem com 3. Saber se um grafo **planar** qualquer sai com 3 é um problema difícil de verdade; com 4, a resposta é sempre sim.

> [!atencao] Só no plano (e na esfera)
>
> Em uma rosquinha, há mapas que precisam de **7** cores.

## Treine

**1.** Um tabuleiro de xadrez, como mapa, precisa de quantas cores?

> [!resposta] Ver a resposta
>
> **2**

**2.** Um país rodeado por 5 vizinhos em anel precisa de quantas?

> [!resposta] Ver a resposta
>
> O anel ímpar pede 3, e o centro mais uma: **4**

**3.** O teorema diz que todo grafo sai com 4 cores?

> [!resposta] Ver a resposta
>
> **Não**, só os planares. $K_5$ precisa de 5.
