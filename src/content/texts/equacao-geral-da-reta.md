> [!definicao]
>
> A **equação geral** da reta é

$$
ax + by + c = 0
$$

com $a$ e $b$ não os dois zero. O vetor $\vec{n} = (a, b)$ é **perpendicular** à reta.

> [!analogia] O cabo de vassoura e o rodo
>
> Segure um rodo pelo cabo. O cabo aponta para um lado, e a borracha fica **atravessada**, em ângulo reto com ele. Quem sabe para onde o cabo aponta sabe como está a borracha. Na equação geral, $(a, b)$ é o cabo e a reta é a borracha. O $c$ diz até onde você empurrou o rodo.

```figura
titulo: A seta (a, b) aponta, a reta atravessa
plano: -5 5 -4.4 4.4
altura: igual
controle: g 0 180 53 1
controle: d -3 3 2 0.5
leitura: {cos(g*pi/180)}x + {sen(g*pi/180)}y − ({d}) = 0
seta lilas: 0 0 1.6*cos(g*pi/180) 1.6*sen(g*pi/180)
tracejado neutro: 0 0 d*cos(g*pi/180) d*sen(g*pi/180)
segmento verde: d*cos(g*pi/180)-9*sen(g*pi/180) d*sen(g*pi/180)+9*cos(g*pi/180) d*cos(g*pi/180)+9*sen(g*pi/180) d*sen(g*pi/180)-9*cos(g*pi/180)
ponto ambar: d*cos(g*pi/180) d*sen(g*pi/180)
```

## Da reduzida para a geral

**$y = \frac{2}{3}x - 4$.**

### 1. Tire a fração

$3y = 2x - 12$

### 2. Tudo para um lado

$2x - 3y - 12 = 0$

### 3. Leia

$a = 2$, $b = -3$, $c = -12$

E a volta: isole o $y$.

```conta
Da geral para a reduzida
2x - 3y - 12 = 0 | a forma geral
-3y = -2x + 12 | deixe o $y$ sozinho de um lado; os outros trocam de sinal
y = \frac{-2x + 12}{-3} | divida tudo por $-3$
y = \frac{2}{3}x - 4 | menos com menos dá mais; $12 \div (-3) = -4$
```

Com letras, a mesma conta dá a inclinação de qualquer reta:

```conta
De onde vem $m = -\frac{a}{b}$
ax + by + c = 0 | a forma geral, com $b$ diferente de zero
by = -ax - c | passe $ax$ e $c$ para a direita
y = -\frac{a}{b}x - \frac{c}{b} | divida tudo por $b$
m = -\frac{a}{b} | é o número que multiplica $x$
```

> [!nao] O sinal de menos
>
> Em $2x - 3y - 12 = 0$, $m = -\frac{2}{-3} = \frac{2}{3}$. São **dois** sinais: o da fórmula e o do $b$. Esquecer um deles inverte a reta.

## Por que (a, b) é perpendicular

Pegue dois pontos da reta, $P$ e $Q$. Os dois obedecem à equação.

```conta
Subtrair as duas igualdades
ax_Q + by_Q + c = 0 | $Q$ está na reta
ax_P + by_P + c = 0 | $P$ também está
a(x_Q - x_P) + b(y_Q - y_P) = 0 | primeira menos segunda: o $c$ cancela
(a, b) \cdot (x_Q - x_P,\; y_Q - y_P) = 0 | $x$ com $x$ mais $y$ com $y$: é um produto escalar
(a, b) \cdot \overrightarrow{PQ} = 0 | o segundo par é a seta de $P$ a $Q$
```

Com números, em $2x - 3y - 12 = 0$: $(6, 0)$ e $(0, -4)$ estão na reta. A seta entre eles é $(-6, -4)$, e $2 \cdot (-6) + (-3) \cdot (-4) = -12 + 12 = 0$.

Isso é um [produto escalar](/conceitos/produto-escalar): $(a, b) \cdot \overrightarrow{PQ} = 0$. Zero é ângulo reto. A seta $(a, b)$ é perpendicular a tudo o que anda **dentro** da reta. Ela se chama **vetor normal**.

E uma direção da própria reta? Vire o normal 90°: $(-b, a)$.

## O caso da reta em pé

Com $b = 0$ sobra $ax + c = 0$. Por exemplo, $x - 7 = 0$ é a reta em pé $x = 7$. Aqui ela é um caso comum, sem exceção nenhuma. É a grande vantagem desta forma.

| Falta | A reta |
| --- | --- |
| $a = 0$ | deitada |
| $b = 0$ | em pé |
| $c = 0$ | passa na origem |

## A mesma reta, muitas equações

$2x - 3y - 12 = 0$ e $4x - 6y - 24 = 0$ são a **mesma** reta: a segunda é a primeira vezes 2. Para comparar duas equações, veja se uma é múltipla da outra **inteira**, com o $c$ junto. Se só $a$ e $b$ forem proporcionais, elas são [paralelas](/conceitos/retas-paralelas).

> [!sim] Escolha a mais limpa
>
> Sem frações, sem fator comum, e com $a$ positivo. Fica mais fácil comparar com o gabarito.

## Montar com o normal

**Reta que passa em $(2, 5)$ e tem normal $(3, 4)$.**

```conta
Achar o $c$ que falta
3x + 4y + c = 0 | o normal $(3, 4)$ já dá o $a$ e o $b$
3 \cdot 2 + 4 \cdot 5 + c = 0 | o ponto $(2, 5)$ tem de caber na equação
6 + 20 + c = 0 | faça as multiplicações
c = -26 | passe o 26 para o outro lado
```

Resposta: $3x + 4y - 26 = 0$.

## Indo mais fundo: o valor também informa

Ponha um ponto que **não** está na reta. $(0, 0)$ em $3x + 4y - 26$ dá $-26$. Diferente de zero, negativo. O **sinal** diz de que lado da reta o ponto está. E o **tamanho**, dividido por $\sqrt{a^2 + b^2}$, é a [distância](/conceitos/distancia-de-ponto-a-reta): $\frac{26}{5} = 5,2$. A mesma forma, com uma letra a mais, descreve um [plano no espaço](/conceitos/equacao-do-plano).

## Treine

**1.** Passe para a geral: $y = -2x + 5$.

> [!resposta] Ver a resposta
>
> Passe tudo para a esquerda: $y + 2x - 5 = 0$.
>
> Arrume a ordem: **$2x + y - 5 = 0$**.

**2.** Qual é a inclinação de $5x + 2y - 8 = 0$?

> [!resposta] Ver a resposta
>
> Isole o $y$: $2y = -5x + 8$.
>
> Divida por 2: $y = -\frac{5}{2}x + 4$.
>
> A inclinação é **$-\frac{5}{2}$**, igual a $-\frac{a}{b}$.

**3.** Dê um vetor na direção da reta $x - 4y + 3 = 0$.

> [!resposta] Ver a resposta
>
> O normal é $(1, -4)$.
>
> Vire 90°, trocando os números e o sinal de um: $(4, 1)$.
>
> Confira: $1 \cdot 4 + (-4) \cdot 1 = 0$.
>
> **$(4, 1)$**, ou um múltiplo.
