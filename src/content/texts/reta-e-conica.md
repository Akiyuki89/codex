> [!definicao]
>
> Para achar onde uma **reta** corta uma **cônica**, isole uma letra na reta e substitua. Sobra uma equação do 2º grau, e o $\Delta$ responde:

| $\Delta$ | Cortes | Nome |
| --- | --- | --- |
| $> 0$ | 2 | secante |
| $= 0$ | 1 | tangente |
| $< 0$ | 0 | exterior |

> [!analogia] A faca e o ovo
>
> Baixe a faca reta sobre um ovo. Longe, não toca. No instante em que encosta, é **um** ponto. Daí em diante, ela entra por um lado e sai pelo outro: **dois**. Três, nunca.

```figura
titulo: Baixe a reta e conte os cortes
plano: -5 5 -3.4 4.4
altura: igual
controle: n -4 4 1 0.25
leitura: y = 0,5x + {n}. Delta tem o sinal de 8 − n² = {8-n*n}
parametrica verde: 4*cos(t) 2*sen(t) 0 6.2832
curva lilas: 0.5*x+n
```

## Passo a passo

**Elipse $\frac{x^2}{16} + \frac{y^2}{4} = 1$ e reta $y = \frac{x}{2} + n$.**

### 1. Tire as frações

$x^2 + 4y^2 = 16$

### 2. Substitua

$2x^2 + 4nx + 4n^2 - 16 = 0$

### 3. Delta

$\Delta = 16n^2 - 8(4n^2 - 16)$

$\Delta = 16(8 - n^2)$

### 4. Leia

corta em dois se $|n| < 2\sqrt{2}$; encosta em $n = \pm 2\sqrt{2}$

As contas do meio:

```conta
Da substituição ao delta
\frac{x^2}{16} + \frac{y^2}{4} = 1 \;\Rightarrow\; x^2 + 4y^2 = 16 | multiplique tudo por 16
x^2 + 4\left(\frac{x}{2} + n\right)^2 = 16 | troque o $y$ pela reta
x^2 + x^2 + 4nx + 4n^2 = 16 | $4\left(\frac{x^2}{4} + nx + n^2\right)$
2x^2 + 4nx + 4n^2 - 16 = 0 | junte e passe o 16
\Delta = (4n)^2 - 4 \cdot 2 \cdot (4n^2 - 16) | $b^2 - 4ac$
\Delta = 16n^2 - 32n^2 + 128 = 16(8 - n^2) | abra e ponha 16 em evidência
```

```conta
Com $n = 2$
2x^2 + 8x + 16 - 16 = 0 | troque o $n$ por 2
2x(x + 4) = 0 | ponha $2x$ em evidência
x = 0 \quad\text{ou}\quad x = -4 | produto zero: um dos fatores é zero
y = \frac{0}{2} + 2 = 2 \qquad y = \frac{-4}{2} + 2 = 0 | volte na **reta**
(0, 2) \quad\text{e}\quad (-4, 0) | os dois cortes
```

> [!nao] Volte à reta para achar o y
>
> Com o $x$ na mão, use a **reta**, não a cônica. A cônica tem $y^2$ e devolve dois valores, um deles falso.

## Quando o quadrado some

Pode acontecer de os termos em $x^2$ se cancelarem. Sobra uma equação do 1º grau: **um** corte, e não é tangente.

- **Hipérbole** com reta paralela a uma [assíntota](/conceitos/assintotas-da-hiperbole). Em $x^2 - y^2 = 1$ com $y = x + 1$: $x^2 - (x^2 + 2x + 1) = 1$, e sobra $-2x - 1 = 1$, $x = -1$.
- **Parábola** com reta paralela ao eixo. Em $y = x^2$, a vertical $x = 3$ corta uma vez só.

O segundo corte “foi para o infinito”.

> [!nao] Um ponto não quer dizer tangente
>
> Em círculo e elipse, sim. Em parábola e hipérbole, confira se o termo ao quadrado sobreviveu.

## Meio da corda sem achar as pontas

```conta
O meio, pela soma das raízes
x_1 = \frac{-b + \sqrt{\Delta}}{2a} \qquad x_2 = \frac{-b - \sqrt{\Delta}}{2a} | as duas raízes de $ax^2 + bx + c = 0$
x_1 + x_2 = \frac{-2b}{2a} = -\frac{b}{a} | some: as raízes de $\Delta$ cancelam
x_M = \frac{x_1 + x_2}{2} = -\frac{b}{2a} | o meio é a média
x_M = -\frac{4n}{2 \cdot 2} = -n | no exemplo, $a = 2$ e $b = 4n$
y_M = \frac{-n}{2} + n = \frac{n}{2} | o meio também está na reta
```

Com $n = 2$: o meio é $(-2, 1)$, e a média de $(0, 2)$ e $(-4, 0)$ também.

Repare: $y_M = -\frac{x_M}{2}$, para **todo** $n$. Os meios das cordas paralelas estão em uma reta pelo centro: um **diâmetro** da elipse.

```figura
titulo: Os meios se alinham
plano: -5 5 -3 3
altura: igual
parametrica neutro: 4*cos(t) 2*sen(t) 0 6.2832
segmento lilas: -3.646 -0.823 1.646 1.823
segmento lilas: -2.828 -1.414 2.828 1.414
segmento lilas: -1.646 -1.823 3.646 0.823
segmento lilas: -4 0 0 2
segmento lilas: 0 -2 4 0
curva ambar: -x/2
ponto verde: -1 0.5
ponto verde: 0 0
ponto verde: 1 -0.5
ponto verde: -2 1
ponto verde: 2 -1
```

## Comprimento da corda

$$
\sqrt{1 + m^2}\;|x_1 - x_2| = \sqrt{1 + m^2}\;\frac{\sqrt{\Delta}}{|a|}
$$

```conta
De onde vem
d = \sqrt{(x_1 - x_2)^2 + (y_1 - y_2)^2} | a distância entre os dois cortes
y_1 - y_2 = m(x_1 - x_2) | os dois estão na reta $y = mx + n$: o $n$ cancela
d = \sqrt{(1 + m^2)(x_1 - x_2)^2} | ponha $(x_1 - x_2)^2$ em evidência
d = \sqrt{1 + m^2}\;|x_1 - x_2| | tire a raiz
|x_1 - x_2| = \frac{2\sqrt{\Delta}}{2|a|} = \frac{\sqrt{\Delta}}{|a|} | subtraia as duas raízes: o $-b$ cancela
```

```conta
Com $n = 2$
\Delta = 16(8 - 4) = 64 | da fórmula do exemplo
d = \sqrt{1 + \frac{1}{4}} \cdot \frac{8}{2} | $m = \frac{1}{2}$, $a = 2$ e $\sqrt{64} = 8$
d = 4\sqrt{1,25} = \sqrt{20} | $4 = \sqrt{16}$ e $16 \cdot 1,25 = 20$
\sqrt{(0 + 4)^2 + (2 - 0)^2} = \sqrt{20} | direto, de $(-4, 0)$ a $(0, 2)$: igual
```

> [!sim] Achar o centro de uma elipse sem nome
>
> Trace duas cordas paralelas e ligue os meios. Faça de novo em outra direção. Os dois diâmetros se cruzam no **centro**. Funciona em um prato oval, com régua.

## Treine

**1.** $y = x$ corta $x^2 + 3y^2 = 4$ onde?

> [!resposta] Ver a resposta
>
> Troque o $y$: $x^2 + 3x^2 = 4$, ou $4x^2 = 4$.
>
> $x^2 = 1$, então $x = \pm 1$, e $y = x$.
>
> **$(1, 1)$ e $(-1, -1)$**.

**2.** Para que $n$ a reta $y = 2x + n$ encosta em $y = x^2$?

> [!resposta] Ver a resposta
>
> $x^2 = 2x + n$, ou $x^2 - 2x - n = 0$.
>
> Encostar é delta zero: $\Delta = (-2)^2 - 4 \cdot 1 \cdot (-n) = 4 + 4n = 0$.
>
> **$n = -1$**.

**3.** $y = x$ corta $x^2 - y^2 = 1$?

> [!resposta] Ver a resposta
>
> Troque: $x^2 - x^2 = 1$, ou $0 = 1$.
>
> Mentira: **nunca** se cruzam. É a assíntota.
