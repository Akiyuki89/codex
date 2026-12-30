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

## Aproximar

Perto do ponto, use o plano no lugar da função. **$f(1,1;\; 1,9)$?**

$$
7 + 8 \cdot 0,1 + 3 \cdot (-0,1) = 7,5
$$

O exato: $1,21 + 6,27 = 7,48$. Erro de dois centésimos, com uma conta de cabeça.

**$\sqrt{3,02^2 + 3,97^2}$?** Perto de $(3, 4)$, onde vale 5. As parciais são $\frac{3}{5}$ e $\frac{4}{5}$:

$$
5 + 0,6 \cdot 0,02 + 0,8 \cdot (-0,03) = 4,988
$$

## O vetor normal

Reescreva o plano: $f_x(x - a) + f_y(y - b) - (z - c) = 0$. O vetor **perpendicular** a ele é:

$$
\vec{n} = (f_x,\; f_y,\; -1)
$$

É a ele que um jogo em 3D recorre para saber quanta luz bate em cada ponto de uma superfície.

## Superfície dada por F(x, y, z) = k

Quando o $z$ não está isolado, como na esfera, o normal é o [gradiente](/conceitos/gradiente-de-uma-funcao) $(F_x, F_y, F_z)$.

**$x^2 + y^2 + z^2 = 14$, em $(1, 2, 3)$.** Gradiente: $(2, 4, 6)$. Plano:

$$
2(x - 1) + 4(y - 2) + 6(z - 3) = 0 \quad\Rightarrow\quad x + 2y + 3z = 14
$$

> [!nao] Deixar x e y dentro das inclinações
>
> $z = 7 + (2x + 3y)(x - 1) + \ldots$ **não é plano**: tem $x^2$. Calcule as parciais **no ponto** antes de montar.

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
> $z = 2 + 2(x - 1) + 2(y - 1) = 2x + 2y - 2$.

**2.** Onde o plano tangente a $z = x^2 - 4x + y^2$ é horizontal?

> [!resposta] Ver a resposta
>
> $2x - 4 = 0$ e $2y = 0$: em $(2, 0)$.

**3.** Estime $f(2,1;\; 0,9)$ se $f(2, 1) = 10$, $f_x = 3$ e $f_y = -2$.

> [!resposta] Ver a resposta
>
> $10 + 0,3 + 0,2 = 10,5$.
