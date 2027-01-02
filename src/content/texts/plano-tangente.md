> [!definicao]
>
> O **plano tangente** ao gráfico de $f$ no ponto $(a, b)$ é o plano que tem ali a mesma altura e as mesmas duas inclinações:

$$
z = f(a, b) + \verde{f_x(a, b)}(x - a) + \lilas{f_y(a, b)}(y - b)
$$

> [!analogia] A prancha no morro
>
> Encoste uma prancha rígida no lado de um morro. Ela toca em **um** ponto e fica inclinada como o terreno ali. Uma inclinação só não basta para dizer como ela está: ela pode subir para o norte **e** descer para o leste. São duas inclinações. Por isso, duas derivadas parciais.

```figura
titulo: A prancha se inclina conforme o lugar
plano: -3.4 3.4 -2 3.6
altura: igual
eixos: nenhum
controle: a -1.4 1.4 0.8 0.2
controle: b -1.4 1.4 0.6 0.2
leitura: inclinação em x: {-0.6*a}   em y: {-0.6*b}
superficie neutro: 2.2-0.3*(x^2+y^2) -2 2 -2 2
poligono3 verde: a-0.8 b-0.8 2.2-0.3*(a^2+b^2)+0.48*(a+b) a+0.8 b-0.8 2.2-0.3*(a^2+b^2)-0.48*(a-b) a+0.8 b+0.8 2.2-0.3*(a^2+b^2)-0.48*(a+b) a-0.8 b+0.8 2.2-0.3*(a^2+b^2)+0.48*(a-b)
ponto3 ambar: a b 2.2-0.3*(a^2+b^2)
```

No topo, em $(0, 0)$, a prancha fica **deitada**: as duas inclinações são zero.

## De onde vem a fórmula

```conta
O plano com a altura e as inclinações certas
z = \ambar{A} + \verde{B}(x - a) + \lilas{C}(y - b) | todo plano que não é em pé se escreve assim; faltam três números
x = a,\; y = b: \; z = \ambar{A} | os parênteses zeram: $A$ é a altura no ponto
\ambar{A} = f(a, b) | a altura precisa ser a da superfície
\frac{\partial z}{\partial x} = \verde{B} \qquad \frac{\partial z}{\partial y} = \lilas{C} | as inclinações do plano, derivando a primeira linha
\verde{B} = f_x(a, b) \qquad \lilas{C} = f_y(a, b) | elas precisam ser as da superfície
z = f(a, b) + \verde{f_x}(x - a) + \lilas{f_y}(y - b) | ponha os três números no lugar
```

## Achar o plano

**$f(x, y) = x^2 + 3xy$, em $(1, 2)$.**

### 1. Altura

$f(1, 2) = 1 + 6 = 7$

### 2. Inclinações

$f_x = 2x + 3y = 8$ e $f_y = 3x = 3$

### 3. Monte

$z = 7 + 8(x - 1) + 3(y - 2)$

### 4. Arrume

$z = 8x + 3y - 7$

```conta
As contas do meio
f(1, 2) = 1^2 + 3 \cdot 1 \cdot 2 = 1 + 6 = 7 | a altura no ponto
f_x = 2x + 3y = 2 \cdot 1 + 3 \cdot 2 = 8 | derive em $x$ e ponha o ponto
f_y = 3x = 3 \cdot 1 = 3 | em $y$: $x^2$ some, e $3xy$ vira $3x$
z = 7 + 8(x - 1) + 3(y - 2) | altura, mais inclinação vezes quanto andou em cada direção
= 7 + 8x - 8 + 3y - 6 | abra os parênteses
= 8x + 3y - 7 | junte os números: $7 - 8 - 6 = -7$
```

Confira no ponto: $8 \cdot 1 + 3 \cdot 2 - 7 = 7$. O plano passa onde devia.

## Aproximar

Perto do ponto, use o plano no lugar da função. **$f(1,1;\; 1,9)$?**

```conta
Trocar a superfície pelo plano
x - a = 1,1 - 1 = 0,1 | quanto andou em $x$
y - b = 1,9 - 2 = -0,1 | quanto andou em $y$: para trás
7 + 8 \cdot 0,1 + 3 \cdot (-0,1) | altura, mais cada inclinação vezes o passo
= 7 + 0,8 - 0,3 = 7,5 | a aproximação
1,1^2 + 3 \cdot 1,1 \cdot 1,9 = 1,21 + 6,27 = 7,48 | o valor exato, para comparar
```

Erro de dois centésimos, com uma conta de cabeça.

**$\sqrt{3,02^2 + 3,97^2}$?** Perto de $(3, 4)$, onde vale $\sqrt{9 + 16} = 5$.

```conta
Aproximar uma raiz feia
f = \sqrt{x^2 + y^2} = (x^2 + y^2)^{1/2} | escreva a raiz como potência
f_x = \frac{1}{2}(x^2 + y^2)^{-1/2} \cdot 2x = \frac{x}{\sqrt{x^2 + y^2}} | cadeia; o 2 cancela com o $\frac{1}{2}$
f_x(3, 4) = \frac{3}{5} = 0,6 \qquad f_y(3, 4) = \frac{4}{5} = 0,8 | em $y$ a conta é a mesma, com $y$ em cima
dx = 3,02 - 3 = 0,02 \qquad dy = 3,97 - 4 = -0,03 | os dois passos
5 + 0,6 \cdot 0,02 + 0,8 \cdot (-0,03) | altura mais as duas correções
= 5 + 0,012 - 0,024 = 4,988 | a calculadora dá 4,98812
```

## O vetor normal

Reescreva o plano: $f_x(x - a) + f_y(y - b) - (z - c) = 0$. O vetor **perpendicular** a ele é:

$$
\vec{n} = (f_x,\; f_y,\; -1)
$$

```conta
Por que esse vetor é perpendicular ao plano
\vec{u} = (1,\; 0,\; f_x) | um passo no plano: ande 1 em $x$ e suba $f_x$
\vec{w} = (0,\; 1,\; f_y) | outro passo no plano: ande 1 em $y$ e suba $f_y$
\vec{n} \cdot \vec{u} = f_x \cdot 1 + f_y \cdot 0 + (-1) \cdot f_x = 0 | produto escalar zero: 90 graus
\vec{n} \cdot \vec{w} = f_x \cdot 0 + f_y \cdot 1 + (-1) \cdot f_y = 0 | perpendicular às duas direções, e portanto ao plano todo
```

No exemplo de cima, $\vec{n} = (8, 3, -1)$. Do ponto $(1, 2, 7)$ do plano até $(2, 2, 15)$, que também é dele, o passo é $(1, 0, 8)$. Conta: $8 + 0 - 8 = 0$.

É a ele que um jogo em 3D recorre para saber quanta luz bate em cada ponto de uma superfície.

## Superfície dada por F(x, y, z) = k

Quando o $z$ não está isolado, como na esfera, o normal é o [gradiente](/conceitos/gradiente-de-uma-funcao) $(F_x, F_y, F_z)$.

```conta
O plano tangente à esfera $x^2 + y^2 + z^2 = 14$ em $(1, 2, 3)$
(F_x, F_y, F_z) = (2x,\; 2y,\; 2z) | derive em cada letra, com as outras paradas
\text{no ponto: } (2, 4, 6) | troque por 1, 2 e 3: é o vetor normal
2(x - 1) + 4(y - 2) + 6(z - 3) = 0 | todo passo dentro do plano é perpendicular ao normal
2x + 4y + 6z - 2 - 8 - 18 = 0 | abra os parênteses
2x + 4y + 6z = 28 | passe o $-28$ para o outro lado
x + 2y + 3z = 14 | divida tudo por 2
```

O ponto confere: $1 + 4 + 9 = 14$.

> [!nao] Deixar x e y dentro das inclinações
>
> $7 + (2x + 3y)(x - 1) + \ldots$ **não é plano**: tem $x^2$. Calcule as parciais **no ponto** antes de montar.

> [!atencao] Encostar em um ponto só
>
> O plano pode cortar a superfície em outro lugar. Em uma sela, corta até no próprio ponto de contato. O que o define é a **inclinação**, e não “tocar sem cruzar”.

## Indo mais fundo: o que é ser diferenciável

Dizer que $f$ é **diferenciável** em um ponto é dizer que o plano tangente é uma aproximação **boa de verdade**: o erro some mais rápido que a distância.

$$
\lim_{(x, y) \to (a, b)} \frac{f(x, y) - \text{plano}(x, y)}{\text{distância até } (a, b)} = 0
$$

É o jeito maduro de definir derivada. “Derivada é um número” serve para uma variável. A ideia que sobrevive em qualquer dimensão é outra: **derivar é achar a melhor aproximação linear**. Em uma variável, ela é uma reta, descrita por um número. Em duas, um plano, descrito por dois. Em mais, por uma tabela de números, a **matriz jacobiana**. Tudo o que é curvo, visto de perto o bastante, é plano. O Cálculo é o estudo do que se ganha com isso.

## Treine

**1.** Plano tangente a $z = x^2 + y^2$ em $(1, 1)$.

> [!resposta] Ver a resposta
>
> Altura: $1 + 1 = 2$. Inclinações: $f_x = 2x = 2$ e $f_y = 2y = 2$.
>
> $z = 2 + 2(x - 1) + 2(y - 1)$.
>
> Abra: $2 + 2x - 2 + 2y - 2$, que dá **$z = 2x + 2y - 2$**.

**2.** Onde o plano tangente a $z = x^2 - 4x + y^2$ é horizontal?

> [!resposta] Ver a resposta
>
> Horizontal quer dizer as duas inclinações iguais a zero.
>
> $f_x = 2x - 4 = 0$ dá $x = 2$.
>
> $f_y = 2y = 0$ dá $y = 0$.
>
> Em **$(2, 0)$**, onde a altura é $4 - 8 + 0 = -4$.

**3.** Estime $f(2,1;\; 0,9)$ se $f(2, 1) = 10$, $f_x = 3$ e $f_y = -2$.

> [!resposta] Ver a resposta
>
> Passos: $dx = 2,1 - 2 = 0,1$ e $dy = 0,9 - 1 = -0,1$.
>
> $$
> 10 + 3 \cdot 0,1 + (-2) \cdot (-0,1)
> $$
>
> $10 + 0,3 + 0,2$ = **10,5**. Menos com menos deu mais.
