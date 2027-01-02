> [!definicao]
>
> A distância do ponto $P = (x_0, y_0)$ à reta $ax + by + c = 0$ é

$$
d = \frac{|a x_0 + b y_0 + c|}{\sqrt{a^2 + b^2}}
$$

> [!analogia] Do quintal até a rua
>
> Você está no quintal e quer chegar à rua o mais rápido possível. Ninguém vai em diagonal: vai **de frente**, em ângulo reto. A distância até a rua é a desse caminho. Todos os outros são mais longos, mesmo que cheguem à mesma rua.

```figura
titulo: O caminho de frente é o mais curto
plano: -1 9 -1 7
altura: igual
controle: t 0 8 1 0.25
leitura: por aqui: {raiz((6-t)^2+(6-(0.5*t+0.5))^2)}   de frente: {raiz(1.25)*2}
curva neutro: 0.5*x+0.5
ponto verde: 6 6 | P @ 6.4 6.4
tracejado neutro: 6 6 7 4
segmento ambar: 6 6 t 0.5*t+0.5
ponto ambar: t 0.5*t+0.5
```

Procure o menor valor. Ele aparece em $t = 7$, quando o caminho âmbar cobre o tracejado, em ângulo reto.

## Passo a passo

**De $(5, 2)$ até $3x - 4y + 8 = 0$.**

### 1. Troque na equação

$15 - 8 + 8 = 15$

### 2. Tire o sinal

$|15| = 15$

### 3. Tamanho do normal

$\sqrt{9 + 16} = 5$

### 4. Divida

$d = 3$

> [!nao] Forma geral primeiro
>
> Com $y = 2x + 1$ não dá para sair trocando. Escreva $2x - y + 1 = 0$: $a = 2$, $b = -1$, $c = 1$. O $b$ é $-1$, e não 1.

## De onde vem

A seta $\vec{n} = (a, b)$ aponta de frente para a reta. Pegue um ponto $Q$ **qualquer** da reta e ligue até $P$. A distância é a [sombra](/conceitos/projecao-de-um-vetor-em-outro) dessa seta na direção do normal:

$$
d = \frac{|\overrightarrow{QP} \cdot \vec{n}|}{\lVert \vec{n} \rVert}
$$

```conta
Abrir o numerador
\overrightarrow{QP} = (x_0 - x_Q,\; y_0 - y_Q) | chegada menos saída
\overrightarrow{QP} \cdot \vec{n} = a(x_0 - x_Q) + b(y_0 - y_Q) | $x$ com $x$ mais $y$ com $y$
= ax_0 + by_0 - (ax_Q + by_Q) | abra e junte o que é de $Q$
ax_Q + by_Q = -c | $Q$ está na reta: $ax_Q + by_Q + c = 0$
\overrightarrow{QP} \cdot \vec{n} = ax_0 + by_0 + c | menos com menos dá mais: o $Q$ sumiu
d = \frac{|ax_0 + by_0 + c|}{\sqrt{a^2 + b^2}} | divida pelo tamanho do normal
```

O $Q$ some, e por isso podia ser qualquer um. Veja com os números do passo a passo, $P = (5, 2)$ e a reta $3x - 4y + 8 = 0$:

```conta
Com $Q = (0, 2)$, um ponto da reta
3 \cdot 0 - 4 \cdot 2 + 8 = 0 | confira que $Q$ está na reta
\overrightarrow{QP} = (5 - 0,\; 2 - 2) = (5, 0) | a seta de $Q$ até $P$
(5, 0) \cdot (3, -4) = 15 | produto escalar com o normal
d = \frac{15}{5} = 3 | dividido pelo tamanho do normal: a mesma resposta da fórmula
```

## O jeito longo, para comparar

Sem a fórmula, seriam três passos: achar a [perpendicular](/conceitos/retas-perpendiculares) por $P$, achar o cruzamento e medir a distância até ele. Com o mesmo exemplo, $P = (5, 2)$ e $3x - 4y + 8 = 0$:

```conta
Os três passos
4x + 3y + c = 0 \;\Rightarrow\; c = -26 | perpendicular por $P$: vire o normal e faça $4 \cdot 5 + 3 \cdot 2 + c = 0$
3x - 4y = -8 \quad\text{e}\quad 4x + 3y = 26 | o cruzamento está nas duas
9x - 12y = -24 \quad\text{e}\quad 16x + 12y = 104 | a primeira vezes 3, a segunda vezes 4
25x = 80 \;\Rightarrow\; x = 3,2 | some: o $y$ some
y = \frac{3 \cdot 3,2 + 8}{4} = 4,4 | volte na primeira
d = \sqrt{(5 - 3,2)^2 + (2 - 4,4)^2} | distância até o cruzamento
d = \sqrt{3,24 + 5,76} = \sqrt{9} = 3 | $1,8^2 = 3,24$ e $2,4^2 = 5,76$
```

Dá o mesmo número, com o triplo de chances de errar. Use o jeito longo só quando pedirem **o ponto** mais próximo.

## A altura de um triângulo

**$A = (0, 0)$, $B = (8, 6)$, $C = (1, 7)$. Qual é a altura que sai de $C$?**

```conta
Altura e área
m = \frac{6}{8} = \frac{3}{4} | a inclinação da reta $AB$, que passa na origem
y = \frac{3}{4}x \;\Rightarrow\; 3x - 4y = 0 | multiplique por 4 e passe tudo para um lado
h = \frac{|3 \cdot 1 - 4 \cdot 7|}{\sqrt{9 + 16}} | a distância de $C = (1, 7)$ até ela
h = \frac{|3 - 28|}{5} = \frac{25}{5} = 5 | a altura
AB = \sqrt{8^2 + 6^2} = 10 | a base
\text{Área} = \frac{10 \cdot 5}{2} = 25 | base vezes altura, dividido por 2
```

Confira com o xis: $\frac{|8 \cdot 7 - 6 \cdot 1|}{2} = 25$.

> [!sim] Sem as barras, o sinal informa o lado
>
> Dois pontos com sinais iguais estão do **mesmo lado** da reta. Sinais contrários: a reta passa entre eles. Um programa usa isso para saber se você cruzou a linha.

## Ao contrário

**Que pontos do eixo $x$ ficam a 2 da reta $3x + 4y - 6 = 0$?**

```conta
Da distância para o ponto
\frac{|3k + 4 \cdot 0 - 6|}{5} = 2 | o ponto é $(k, 0)$; a distância tem de ser 2
|3k - 6| = 10 | multiplique por 5
3k - 6 = 10 \;\Rightarrow\; k = \frac{16}{3} | primeiro caso: some 6 e divida por 3
3k - 6 = -10 \;\Rightarrow\; k = -\frac{4}{3} | segundo caso: $-10 + 6 = -4$
```

São dois pontos, um de cada lado da reta.

## Onde aparece

O corredor saiu da faixa? O corte da chapa está na tolerância? O dado está longe da linha de tendência? Todas são distâncias de ponto a reta. E o desenho simplificado de uma estrada no mapa também: tira-se o ponto que fica quase em cima da linha entre os vizinhos, porque ninguém nota a falta.

## Treine

**1.** De $(0, 0)$ a $3x + 4y - 20 = 0$.

> [!resposta] Ver a resposta
>
> $$
> d = \frac{|3 \cdot 0 + 4 \cdot 0 - 20|}{\sqrt{9 + 16}} = \frac{20}{5}
> $$
>
> **4**.

**2.** De $(1, 5)$ a $y = 2x - 2$.

> [!resposta] Ver a resposta
>
> Forma geral: $2x - y - 2 = 0$.
>
> $$
> d = \frac{|2 \cdot 1 - 5 - 2|}{\sqrt{4 + 1}} = \frac{5}{\sqrt{5}}
> $$
>
> $\frac{5}{\sqrt{5}} = \sqrt{5}$, perto de **2,24**.

**3.** De $(7, 3)$ a $x = 2$.

> [!resposta] Ver a resposta
>
> A forma geral é $x - 2 = 0$: $a = 1$ e $b = 0$.
>
> $$
> d = \frac{|7 - 2|}{\sqrt{1 + 0}} = 5
> $$
>
> **5**. De olho: é o quanto anda de lado.
