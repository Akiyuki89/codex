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

Comece com $n$ pontos soltos: $n$ ilhas. Cada aresta junta **no máximo** duas ilhas em uma. Para sair de $n$ e chegar em 1, são ao menos $n - 1$. $\blacksquare$

Conexo com **exatamente** $n - 1$: é uma [árvore](/conceitos/o-que-e-uma-arvore).

E quantas arestas **garantem** que é conexo? Mais do que $\binom{n-1}{2}$. Com $\binom{n-1}{2}$, dá para ter um grupo todo ligado e um excluído.

## Achar as ilhas

### 1. Pinte um vértice

qualquer um

### 2. Pinte os vizinhos dos pintados

e os vizinhos deles

### 3. Quando a tinta parar

você tem uma componente; se sobrou gente, troque de cor e recomece

Se você pinta por ondas (primeiro os a 1 passo, depois os a 2…), é a **busca em largura**, e de brinde saem as distâncias. Se vai fundo por um corredor até travar e volta, é a **busca em profundidade**.

> [!atencao] Desenho espalhado não é desconexo
>
> Pontos longe um do outro no papel podem estar ligados. E pontos amontoados podem não ter nenhuma aresta. Siga as linhas.

> [!sim] Grau alto garante
>
> Se todo vértice tem grau ao menos $\frac{n-1}{2}$, o grafo é conexo. Dois vértices sem ligação direta teriam vizinhos demais para não terem **um em comum**.

## Treine

**1.** Quantas componentes tem um grafo com 6 vértices e nenhuma aresta?

> [!resposta] Ver a resposta
>
> **6**

**2.** Um grafo com 10 vértices e 8 arestas pode ser conexo?

> [!resposta] Ver a resposta
>
> **Não**: precisa de pelo menos 9.

**3.** Com 7 vértices, quantas arestas garantem que é conexo?

> [!resposta] Ver a resposta
>
> Mais que $\binom{6}{2} = 15$: **16**
