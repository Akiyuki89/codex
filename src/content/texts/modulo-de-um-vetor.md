> [!definicao]
>
> O **módulo** de um vetor, ou **norma**, é o tamanho da seta:

$$
\lVert \vec{v} \rVert = \sqrt{a^2 + b^2} \qquad \text{para } \vec{v} = (a, b)
$$

> [!analogia] O velocímetro
>
> O velocímetro mostra 80, e não diz se você vai para a praia ou para a serra. Ele pega a velocidade, que é uma seta, e mostra só o **tamanho**. O módulo é o velocímetro do vetor: esquece o rumo e responde “quanto”.

```figura
titulo: Todas estas setas têm módulo 5
plano: -6 6 -5.6 5.6
altura: igual
controle: g 0 360 53 1
leitura: ({5*cos(g*pi/180)}; {5*sen(g*pi/180)})   módulo = 5
circulo neutro: 0 0 5
seta verde: 0 0 5*cos(g*pi/180) 5*sen(g*pi/180)
seta lilas: 0 0 4 3
seta lilas: 0 0 -3 4
seta lilas: 0 0 0 -5
```

As pontas das setas de mesmo módulo formam um **círculo**. Componentes bem diferentes, mesmo tamanho.

## Passo a passo

**$\vec{v} = (-6, 8)$.**

### 1. Quadrados

$36$ e $64$

### 2. Some

$100$

### 3. Raiz

$\lVert \vec{v} \rVert = 10$

O sinal de menos sumiu no quadrado. Andar 6 para a esquerda gasta o mesmo que andar 6 para a direita.

> [!nao] Some antes, raiz depois
>
> $\sqrt{36 + 64} = 10$. Quem tira a raiz de cada um acha $6 + 8 = 14$, que é o tamanho do caminho pelas quinas.

## É a mesma fórmula da distância

A distância de $A$ a $B$ é o tamanho da seta que vai de um ao outro:

$$
d(A, B) = \lVert B - A \rVert
$$

São duas ideias com uma conta só. Se você sabe uma, sabe as duas.

## Propriedades

- **Nunca negativo:** $\lVert \vec{v} \rVert \geq 0$, e só é zero para $\vec{0}$.
- **Escala:** $\lVert k\vec{v} \rVert = |k| \lVert \vec{v} \rVert$.
- **Oposto:** $\lVert -\vec{v} \rVert = \lVert \vec{v} \rVert$. A volta tem o tamanho da ida.
- **Soma:** $\lVert \vec{u} + \vec{v} \rVert \leq \lVert \vec{u} \rVert + \lVert \vec{v} \rVert$. É a [desigualdade triangular](/conceitos/desigualdade-de-cauchy-schwarz): cortar caminho nunca é mais longo.

A segunda propriedade economiza conta. $(300, 400)$ é $100 \cdot (3, 4)$, então mede $100 \cdot 5 = 500$. Ninguém precisou elevar 300 ao quadrado.

## Achar uma componente

**$\vec{v} = (k, 12)$ tem módulo 13. Quanto vale $k$?**

$k^2 + 144 = 169$, então $k^2 = 25$ e $k = \pm 5$. São duas setas, uma para cada lado, com o mesmo tamanho.

> [!sim] Ternas para reconhecer de longe
>
> $(3, 4) \to 5$, $(5, 12) \to 13$, $(8, 15) \to 17$, $(7, 24) \to 25$. E os múltiplos delas.

## Trabalhe com o quadrado

Em conta de letra, a raiz atrapalha. Prefira

$$
\lVert \vec{v} \rVert^2 = a^2 + b^2
$$

Para comparar dois tamanhos, comparar os quadrados dá a mesma resposta, sem raiz nenhuma.

## Indo mais fundo: outras réguas

Este módulo é a régua do passarinho, em linha reta. Existem outras:

- **do táxi:** $|a| + |b|$, andando por quarteirões;
- **do rei do xadrez:** o maior entre $|a|$ e $|b|$, porque o rei anda na diagonal de graça.

Para $(3, 4)$, as três dão 5, 7 e 4. Todas são réguas honestas, e cada problema pede a sua. O assunto continua em [Normas](/conceitos/normas-de-vetores).

## Treine

**1.** Módulo de $(9, -12)$.

> [!resposta] Ver a resposta
>
> $15$. É $3 \cdot (3, -4)$.

**2.** Módulo de $(1, 1)$.

> [!resposta] Ver a resposta
>
> $\sqrt{2} \approx 1,41$: a diagonal do quadradinho.

**3.** Qual é maior: $(6, 5)$ ou $(7, 3)$?

> [!resposta] Ver a resposta
>
> Quadrados: $61$ e $58$. O primeiro.
