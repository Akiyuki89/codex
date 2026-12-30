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

**Confira:** $y' = 3e^{x^2/2} \cdot x = xy$. Certo.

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

## O café que esfria

A **lei de Newton**: a velocidade com que a temperatura cai é proporcional à **diferença** para o ambiente.

$$
T' = -k(T - A) \qquad\Rightarrow\qquad T = A + (T_0 - A)e^{-kt}
$$

**Café a 90 °C, sala a 25 °C. Em 5 minutos, 70 °C. E em 15?**

- A diferença começa em 65 e passa a 45: fator $\frac{45}{65} \approx 0,692$ a cada 5 minutos.
- Em 15 minutos, três fatores: $65 \cdot 0,692^3 \approx 21,6$.
- Temperatura: $25 + 21,6 \approx 46,6$ °C.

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

Parece trapaça. É a [regra da cadeia](/conceitos/regra-da-cadeia) disfarçada: $\frac{y'}{h(y)} = g(x)$, integre em $x$ dos dois lados, e à esquerda faça a [substituição](/conceitos/integracao-por-substituicao) $u = y(x)$, com $du = y'\, dx$. O “truque” é só um atalho de escrita.

## Indo mais fundo: que horas foi o crime?

A série policial tem fundo de verdade. O corpo humano está a cerca de 37 °C, e depois da morte esfria, em um ambiente a, digamos, 21 °C. O perito chega às 22 h e mede 29,4 °C. Uma hora depois, 28,4 °C.

- Diferenças: de 8,4 para 7,4 em uma hora. $k = \ln\frac{8,4}{7,4} \approx 0,127$.
- Da morte até as 22 h: a diferença foi de 16 para 8,4. $t = \frac{\ln(16/8,4)}{0,127} \approx 5,1$ horas.

Por volta das **17 h**. Na vida real, roupas, peso, vento e umidade mudam o $k$, e a temperatura demora um pouco para começar a cair. Por isso, peritos usam versões corrigidas da fórmula e informam uma **faixa** de horário. Mas a base é esta: uma equação separável, resolvida para trás no tempo.

## Treine

**1.** $y' = 2y$, $y(0) = 5$.

> [!resposta] Ver a resposta
>
> $y = 5e^{2x}$.

**2.** $y' = \frac{x^2}{y}$.

> [!resposta] Ver a resposta
>
> $\frac{y^2}{2} = \frac{x^3}{3} + C$.

**3.** $y' = y^2$, $y(0) = 1$.

> [!resposta] Ver a resposta
>
> $-\frac{1}{y} = x - 1$: $y = \frac{1}{1 - x}$.
