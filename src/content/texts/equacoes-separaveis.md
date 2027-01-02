> [!definicao]
>
> Uma equação é **separável** se dá para escrever $y' = g(x)\, h(y)$. Então, junte cada letra de um lado:

$$
\frac{dy}{h(y)} = g(x)\, dx \qquad\Rightarrow\qquad \int \frac{dy}{h(y)} = \int g(x)\, dx
$$

> [!analogia] Separar a roupa antes de lavar
>
> Brancas em um cesto, coloridas no outro. Misturadas, não dá para lavar direito. Separadas, cada cesto vai para a máquina com o programa dele, e acabou. A máquina é a integral. O trabalho está em **separar**.

```figura
titulo: Uma família de soluções de y' = −x/y
plano: -3.4 3.4 -2.6 2.6
altura: igual
controle: r 0.6 2.4 1.5 0.1
leitura: x² + y² = {r^2}
direcoes neutro: -x/(y+0.0001) 0.55
circulo verde: 0 0 r
```

## O roteiro

**$y' = xy$, $y(0) = 3$.**

### 1. Escreva dy/dx

$\frac{dy}{dx} = xy$

### 2. Separe

$\frac{dy}{y} = x\, dx$

### 3. Integre os dois lados

$\ln \lvert y \rvert = \frac{x^2}{2} + C$

### 4. Isole y

$y = A e^{x^2/2}$

### 5. Condição inicial

$A = 3$: $y = 3e^{x^2/2}$

```conta
Cada passo, com o motivo
\frac{dy}{dx} = xy \Rightarrow \frac{dy}{y} = x\, dx | divida por $y$ e multiplique por $dx$: cada letra no seu lado
\int \frac{dy}{y} = \int x\, dx | integre os dois lados
\ln\lvert y \rvert = \frac{x^2}{2} + C | a integral de $\frac{1}{y}$ é o logaritmo; um $C$ só
\lvert y \rvert = e^{x^2/2 + C} = e^C \cdot e^{x^2/2} | a exponencial desfaz o logaritmo; soma no expoente vira produto
y = A\, e^{x^2/2} | $\pm e^C$ é um número qualquer: chame de $A$
3 = A \cdot e^0 = A | a condição $y(0) = 3$
y = 3e^{x^2/2} | a resposta
```

```conta
A prova real
y' = 3e^{x^2/2} \cdot \frac{2x}{2} | cadeia: a derivada de $\frac{x^2}{2}$ é $x$
= x \cdot 3e^{x^2/2} | arrume a ordem
= x\, y | é o lado direito da equação
y(0) = 3e^0 = 3 | e a partida também confere
```

> [!sim] Um C só
>
> Cada integral daria a sua constante, mas a diferença de duas constantes é uma constante. E $e^{x^2/2 + C} = e^C \cdot e^{x^2/2}$: o $e^C$ vira um $A$ que **multiplica**.

## O que dá e o que não dá

| Equação | Separa? |
| --- | --- |
| $y' = x^2 y$ | sim |
| $y' = e^{x + y}$ | sim: $e^x \cdot e^y$ |
| $y' = xy + x$ | sim: $x(y + 1)$ |
| $y' = x + y$ | **não** |

Fatore antes de desistir. Só **produto** separa. Soma, não.

```conta
Fatorar e resolver $y' = xy + x$
\frac{dy}{dx} = x(y + 1) | ponha $x$ em evidência: agora é produto
\frac{dy}{y + 1} = x\, dx | cada letra no seu lado
\ln\lvert y + 1 \rvert = \frac{x^2}{2} + C | integre
y + 1 = A e^{x^2/2} | aplique a exponencial e chame $\pm e^C$ de $A$
y = A e^{x^2/2} - 1 | isole o $y$
y' = xA e^{x^2/2} = x(y + 1) | prova real: $Ae^{x^2/2}$ é o próprio $y + 1$
```

## O café que esfria

A **lei de Newton**: a velocidade com que a temperatura cai é proporcional à **diferença** para o ambiente.

$$
T' = -k(T - A) \qquad\Rightarrow\qquad T = A + (T_0 - A)e^{-kt}
$$

```conta
De onde vem a fórmula do resfriamento
\frac{dT}{T - A} = -k\, dt | separe: divida por $T - A$
\ln(T - A) = -kt + C | integre; o café está mais quente que a sala, então $T - A$ é positivo
T - A = B e^{-kt} | exponencial dos dois lados, com $B = e^C$
T_0 - A = B | em $t = 0$, a temperatura é $T_0$
T = A + (T_0 - A)e^{-kt} | ponha o $B$ e passe o $A$
```

**Café a 90 °C, sala a 25 °C. Em 5 minutos, 70 °C. E em 15?**

```conta
Com números
T = 25 + 65e^{-kt} | $A = 25$ e $T_0 - A = 90 - 25 = 65$
70 = 25 + 65e^{-5k} \Rightarrow e^{-5k} = \frac{45}{65} | use a medida de 5 minutos: passe o 25 e divida por 65
\frac{45}{65} \approx 0,692 | a cada 5 minutos, a diferença fica 0,692 do que era
e^{-15k} = (e^{-5k})^3 = 0,692^3 \approx 0,332 | 15 minutos são três vezes 5: nem foi preciso achar o $k$
T = 25 + 65 \cdot 0,332 \approx 46,6 | em graus, depois de 15 minutos
```

```figura
titulo: Cai rápido no começo e devagar no fim
plano: -2 32 -8 100
altura: 290
marcas: 5 20
controle: t0 40 95 90 5
leitura: começa em {t0} °C; em 15 min: {25+(t0-25)*0.3318} °C
tracejado neutro: 0 25 32 25 | sala @ 28 15
curva verde: 25+(t0-25)*exp(-0.07354*x) 0 32
ponto ambar: 0 t0
ponto ambar: 15 25+(t0-25)*0.3318
```

> [!nao] Perder a solução que foi dividida
>
> Em $y' = xy$, você dividiu por $y$. Mas $y = 0$ **também** é solução. Em $y' = y(3 - y)$, dividir perde $y = 0$ e $y = 3$. Anote os zeros de $h(y)$ antes de dividir.

> [!nao] Isolar cedo demais ou esquecer o C
>
> $\ln \lvert y \rvert = \frac{x^2}{2}$ sem $C$ leva a $y = e^{x^2/2}$, e nenhuma condição inicial encaixa depois.

> [!atencao] Pode deixar implícita?
>
> Em $y' = -\frac{x}{y}$, sai $x^2 + y^2 = C$. Isolar $y$ traria uma raiz com $\pm$. A forma implícita é uma resposta válida.

## Por que é permitido “partir” o dy/dx

Parece trapaça. É a [regra da cadeia](/conceitos/regra-da-cadeia) disfarçada, com uma [substituição](/conceitos/integracao-por-substituicao):

```conta
O que o atalho esconde
y' = g(x)\, h(y) | a equação separável
\frac{y'(x)}{h(y(x))} = g(x) | divida por $h(y)$, onde ele não é zero
\int \frac{y'(x)}{h(y(x))}\, dx = \int g(x)\, dx | integre os dois lados na letra $x$
u = y(x),\quad du = y'(x)\, dx | substituição à esquerda
\int \frac{du}{h(u)} = \int g(x)\, dx | é a mesma conta de “passar o $dx$”
```

O “truque” é só um atalho de escrita.

## Indo mais fundo: que horas foi o crime?

A série policial tem fundo de verdade. O corpo humano está a cerca de 37 °C, e depois da morte esfria, em um ambiente a, digamos, 21 °C. O perito chega às 22 h e mede 29,4 °C. Uma hora depois, 28,4 °C.

```conta
Resolver para trás no tempo
29,4 - 21 = 8,4 \qquad 28,4 - 21 = 7,4 | a diferença para o ambiente, às 22 h e às 23 h
7,4 = 8,4\, e^{-k \cdot 1} | uma hora de resfriamento
e^{k} = \frac{8,4}{7,4} \Rightarrow k = \ln 1,135 \approx 0,127 | isole e aplique o logaritmo
8,4 = (37 - 21)\, e^{-kt} = 16e^{-kt} | da morte até as 22 h: a diferença era 16
e^{kt} = \frac{16}{8,4} \Rightarrow kt = \ln 1,905 \approx 0,644 | isole do mesmo jeito
t = \frac{0,644}{0,127} \approx 5,1 \text{ horas} | divida pelo $k$
```

Por volta das **17 h**. Na vida real, roupas, peso, vento e umidade mudam o $k$, e a temperatura demora um pouco para começar a cair. Por isso, peritos usam versões corrigidas da fórmula e informam uma **faixa** de horário. Mas a base é esta: uma equação separável, resolvida para trás no tempo.

## Treine

**1.** $y' = 2y$, $y(0) = 5$.

> [!resposta] Ver a resposta
>
> Separe: $\frac{dy}{y} = 2\, dx$. Integre: $\ln\lvert y \rvert = 2x + C$.
>
> $y = Ae^{2x}$, e $y(0) = A = 5$.
>
> **$y = 5e^{2x}$**. Prova: $y' = 10e^{2x} = 2y$.

**2.** $y' = \frac{x^2}{y}$.

> [!resposta] Ver a resposta
>
> Multiplique por $y$ e por $dx$: $y\, dy = x^2\, dx$.
>
> Integre os dois lados: **$\frac{y^2}{2} = \frac{x^3}{3} + C$**.
>
> Prova: derivando em $x$, $y\,y' = x^2$, que é a equação.

**3.** $y' = y^2$, $y(0) = 1$.

> [!resposta] Ver a resposta
>
> Separe: $y^{-2}\, dy = dx$. Integre: $-\frac{1}{y} = x + C$.
>
> Em $x = 0$, $y = 1$: $-1 = C$.
>
> $-\frac{1}{y} = x - 1$, ou $\frac{1}{y} = 1 - x$.
>
> **$y = \frac{1}{1 - x}$**.
