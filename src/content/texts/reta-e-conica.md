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

Com $n = 2$: $2x^2 + 8x = 0$, $x = 0$ ou $-4$. Pontos $(0, 2)$ e $(-4, 0)$ ✓.

> [!nao] Volte à reta para achar o y
>
> Com o $x$ na mão, use a **reta**, não a cônica. A cônica tem $y^2$ e devolve dois valores, um deles falso.

## Quando o quadrado some

Pode acontecer de os termos em $x^2$ se cancelarem. Sobra uma equação do 1º grau: **um** corte, e não é tangente.

- **Hipérbole** com reta paralela a uma [assíntota](/conceitos/assintotas-da-hiperbole). Em $x^2 - y^2 = 1$ com $y = x + 1$: $-2x - 1 = 1$, $x = -1$.
- **Parábola** com reta paralela ao eixo. Em $y = x^2$, a vertical $x = 3$ corta uma vez só.

O segundo corte “foi para o infinito”.

> [!nao] Um ponto não quer dizer tangente
>
> Em círculo e elipse, sim. Em parábola e hipérbole, confira se o termo ao quadrado sobreviveu.

## Meio da corda sem achar as pontas

A soma das raízes de $ax^2 + bx + c$ é $-\frac{b}{a}$, então o meio tem $x_M = -\frac{b}{2a}$. No exemplo: $x_M = -\frac{4n}{4} = -n$, e $y_M = \frac{-n}{2} + n = \frac{n}{2}$.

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

Com $n = 2$: $\Delta = 64$, então $\sqrt{1,25} \cdot \frac{8}{2} = 2\sqrt{5}$. Direto: de $(0, 2)$ a $(-4, 0)$, $\sqrt{20}$ ✓.

> [!sim] Achar o centro de uma elipse sem nome
>
> Trace duas cordas paralelas e ligue os meios. Faça de novo em outra direção. Os dois diâmetros se cruzam no **centro**. Funciona em um prato oval, com régua.

## Treine

**1.** $y = x$ corta $x^2 + 3y^2 = 4$ onde?

> [!resposta] Ver a resposta
>
> $4x^2 = 4$: $(1, 1)$ e $(-1, -1)$.

**2.** Para que $n$ a reta $y = 2x + n$ encosta em $y = x^2$?

> [!resposta] Ver a resposta
>
> $x^2 - 2x - n = 0$, $\Delta = 4 + 4n = 0$: $n = -1$.

**3.** $y = x$ corta $x^2 - y^2 = 1$?

> [!resposta] Ver a resposta
>
> $0 = 1$: **nunca**. É a assíntota.
