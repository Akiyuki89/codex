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

## De onde vem a fórmula

A seta $(a, b)$ anda $a$ de lado e $b$ para cima. Os dois pedaços fazem um canto reto, e a seta fecha o triângulo.

```conta
O tamanho da seta, por Pitágoras
\lVert \vec{v} \rVert^2 = |a|^2 + |b|^2 | hipotenusa ao quadrado é a soma dos quadrados dos catetos
\lVert \vec{v} \rVert^2 = a^2 + b^2 | o quadrado já apaga o sinal: $(-6)^2 = 6^2 = 36$
\lVert \vec{v} \rVert = \sqrt{a^2 + b^2} | tire a raiz, e fique com a positiva: é um tamanho
```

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

```conta
De $A = (1, 2)$ a $B = (7, 10)$, das duas maneiras
B - A = (7 - 1,\; 10 - 2) = (6, 8) | a seta que liga os pontos
\lVert (6, 8) \rVert = \sqrt{36 + 64} = 10 | o módulo dela
\sqrt{(7 - 1)^2 + (10 - 2)^2} = 10 | a fórmula da distância: são as mesmas subtrações
```

## Propriedades

- **Nunca negativo:** $\lVert \vec{v} \rVert \geq 0$, e só é zero para $\vec{0}$.
- **Escala:** $\lVert k\vec{v} \rVert = |k| \lVert \vec{v} \rVert$.
- **Oposto:** $\lVert -\vec{v} \rVert = \lVert \vec{v} \rVert$. A volta tem o tamanho da ida.
- **Soma:** $\lVert \vec{u} + \vec{v} \rVert \leq \lVert \vec{u} \rVert + \lVert \vec{v} \rVert$. É a [desigualdade triangular](/conceitos/desigualdade-de-cauchy-schwarz): cortar caminho nunca é mais longo.

A segunda propriedade economiza conta. $(300, 400)$ é $100 \cdot (3, 4)$, então mede $100 \cdot 5 = 500$. Ninguém precisou elevar 300 ao quadrado.

```conta
Por que a escala sai da raiz
\lVert k\vec{v} \rVert = \sqrt{(ka)^2 + (kb)^2} | as duas componentes foram multiplicadas por $k$
= \sqrt{k^2(a^2 + b^2)} | ponha $k^2$ em evidência
= |k|\sqrt{a^2 + b^2} | $\sqrt{k^2}$ é o $k$ sem o sinal
= |k| \lVert \vec{v} \rVert | o que sobrou é o tamanho original
```

## Achar uma componente

**$\vec{v} = (k, 12)$ tem módulo 13. Quanto vale $k$?**

```conta
Do módulo para a componente
\sqrt{k^2 + 12^2} = 13 | a fórmula do módulo, igualada a 13
k^2 + 144 = 169 | eleve os dois lados ao quadrado: a raiz some
k^2 = 25 | tire 144 dos dois lados
k = 5 \quad\text{ou}\quad k = -5 | os dois têm quadrado 25
```

São duas setas, uma para cada lado, com o mesmo tamanho.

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

Para $(3, 4)$, as três dão $\sqrt{9 + 16} = 5$, $3 + 4 = 7$ e $4$, o maior dos dois. Todas são réguas honestas, e cada problema pede a sua. O assunto continua em [Normas](/conceitos/normas-de-vetores).

## Treine

**1.** Módulo de $(9, -12)$.

> [!resposta] Ver a resposta
>
> $$
> \sqrt{9^2 + (-12)^2} = \sqrt{81 + 144} = \sqrt{225} = 15
> $$
>
> Atalho: $(9, -12)$ é $3 \cdot (3, -4)$, e $3 \cdot 5 = $ **15**.

**2.** Módulo de $(1, 1)$.

> [!resposta] Ver a resposta
>
> $$
> \sqrt{1^2 + 1^2} = \sqrt{1 + 1} = \sqrt{2}
> $$
>
> Perto de **1,41**: a diagonal do quadradinho de lado 1.

**3.** Qual é maior: $(6, 5)$ ou $(7, 3)$?

> [!resposta] Ver a resposta
>
> Compare os quadrados, sem raiz:
>
> $6^2 + 5^2 = 36 + 25 = 61$.
>
> $7^2 + 3^2 = 49 + 9 = 58$.
>
> $61 > 58$: o primeiro, **$(6, 5)$**, é maior.
