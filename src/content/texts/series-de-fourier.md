> [!definicao]
>
> Uma função que se repete a cada $2\pi$ pode ser escrita como **soma de ondas simples**:

$$
f(x) = \frac{a_0}{2} + \sum_{n=1}^{\infty} \left(a_n\cos nx + b_n\operatorname{sen} nx\right)
$$

> [!analogia] A receita da vitamina
>
> Provando uma vitamina, um bom paladar diz: muita banana, um pouco de mamão, uma pitada de canela. A série de Fourier faz isso com ondas: devolve a **receita**, quanto de cada frequência há ali. O seu ouvido já faz isso. É por ele que você distingue um violão de uma flauta tocando a mesma nota: as receitas são diferentes.

```figura
titulo: Senos construindo uma onda quadrada
plano: -4 7 -1.7 1.7
altura: 290
marcas: 1 1
controle: n 1 25 1 1
leitura: {n} senos somados
segmento neutro: -3.1416 -1 0 -1
segmento neutro: 0 1 3.1416 1
segmento neutro: 3.1416 -1 6.2832 -1
curva verde: soma(4/pi*sen((2*k-1)*x)/(2*k-1),1,n)
```

## Achar os ingredientes

$$
a_n = \frac{1}{\pi}\int_{-\pi}^{\pi} f(x)\cos nx\, dx \qquad b_n = \frac{1}{\pi}\int_{-\pi}^{\pi} f(x)\operatorname{sen} nx\, dx
$$

**Por que funciona?** Ondas de frequências diferentes não se misturam:

$$
\int_{-\pi}^{\pi} \operatorname{sen} mx\,\operatorname{sen} nx\, dx = 0 \qquad (m \ne n)
$$

```conta
Ondas diferentes dão zero; a mesma onda dá $\pi$
\operatorname{sen} mx\operatorname{sen} nx = \frac{\cos(m - n)x - \cos(m + n)x}{2} | produto vira soma
\int_{-\pi}^{\pi}\cos kx\, dx = \left[\frac{\operatorname{sen} kx}{k}\right]_{-\pi}^{\pi} = 0 | com $k$ inteiro e diferente de zero, $\operatorname{sen} k\pi = 0$
m \ne n: \; \int_{-\pi}^{\pi}\operatorname{sen} mx\operatorname{sen} nx\, dx = 0 | os dois cossenos somem
m = n: \; \int_{-\pi}^{\pi}\operatorname{sen}^2 nx\, dx = \int_{-\pi}^{\pi}\frac{1 - \cos 2nx}{2}\, dx | agora $\cos 0x = 1$, que não some
= \frac{2\pi}{2} = \pi | sobra metade do comprimento do intervalo
```

```conta
Pescar só o $b_3$
f = b_1\operatorname{sen} x + b_2\operatorname{sen} 2x + b_3\operatorname{sen} 3x + \cdots | a receita que não conhecemos
\int_{-\pi}^{\pi} f\operatorname{sen} 3x\, dx = 0 + 0 + b_3 \cdot \pi + 0 + \cdots | multiplique por $\operatorname{sen} 3x$ e integre
b_3 = \frac{1}{\pi}\int_{-\pi}^{\pi} f\operatorname{sen} 3x\, dx | divida por $\pi$: eis o $\frac{1}{\pi}$ da fórmula
```

Multiplicar por $\operatorname{sen} 3x$ e integrar **apaga** todas as outras e deixa só a quantidade da frequência 3. É um ímã que atrai um metal só.

## A onda quadrada

**$f = 1$ de 0 a $\pi$, e $-1$ de $-\pi$ a 0.**

### 1. Simetria

Ímpar: todos os $a_n$ são zero

### 2. Monte

$b_n = \frac{2}{\pi}\int_0^{\pi} \operatorname{sen} nx\, dx$

### 3. Integre

$\frac{2}{n\pi}(1 - \cos n\pi)$

### 4. Separe

$n$ par: 0. $n$ ímpar: $\frac{4}{n\pi}$

$$
\frac{4}{\pi}\left(\operatorname{sen} x + \tfrac{\operatorname{sen} 3x}{3} + \tfrac{\operatorname{sen} 5x}{5} + \cdots\right)
$$

```conta
A conta do $b_n$
b_n = \frac{1}{\pi}\int_{-\pi}^{\pi} f\operatorname{sen} nx\, dx = \frac{2}{\pi}\int_0^{\pi} 1 \cdot \operatorname{sen} nx\, dx | ímpar vezes ímpar é par: dobre a metade direita
= \frac{2}{\pi}\left[-\frac{\cos nx}{n}\right]_0^{\pi} | a integral do seno é menos cosseno
= \frac{2}{\pi} \cdot \frac{-\cos n\pi + 1}{n} | em cima menos embaixo; $\cos 0 = 1$
n \text{ par}: \; \cos n\pi = 1 \Rightarrow b_n = 0 | $1 - 1 = 0$
n \text{ ímpar}: \; \cos n\pi = -1 \Rightarrow b_n = \frac{4}{n\pi} | $1 + 1 = 2$, vezes $\frac{2}{n\pi}$
```

```conta
Com números, em $x = \frac{\pi}{2}$, onde $f = 1$
b_1 \approx 1,273 \quad b_3 \approx 0,424 \quad b_5 \approx 0,255 \quad b_7 \approx 0,182 | $\frac{4}{\pi} \approx 1,273$, dividido por 1, 3, 5 e 7
\operatorname{sen}\frac{\pi}{2} = 1 \quad \operatorname{sen}\frac{3\pi}{2} = -1 \quad \operatorname{sen}\frac{5\pi}{2} = 1 | o sinal alterna
1,273 - 0,424 = 0,849 | dois termos
0,849 + 0,255 = 1,104 | três
1,104 - 0,182 = 0,922 | quatro: balança em volta de 1, cada vez mais perto
```

> [!sim] Use a simetria primeiro
>
> Função [par](/conceitos/funcoes-pares-e-impares): só cossenos. Ímpar: só senos. Isso corta metade das integrais.

## Outras ondas

| Onda | Série |
| --- | --- |
| quadrada | $\frac{4}{\pi}\sum \frac{\operatorname{sen} nx}{n}$, $n$ ímpar |
| serra, $x$ | $2\sum \frac{(-1)^{n+1}}{n}\operatorname{sen} nx$ |
| $x^2$ | $\frac{\pi^2}{3} + 4\sum \frac{(-1)^n}{n^2}\cos nx$ |

```conta
A serra: $f = x$ de $-\pi$ a $\pi$
b_n = \frac{2}{\pi}\int_0^{\pi} x\operatorname{sen} nx\, dx | $x$ é ímpar: só senos; e $x\operatorname{sen} nx$ é par
= \frac{2}{\pi}\left[-\frac{x\cos nx}{n} + \frac{\operatorname{sen} nx}{n^2}\right]_0^{\pi} | partes, com $u = x$
= \frac{2}{\pi} \cdot \left(-\frac{\pi\cos n\pi}{n}\right) | o seno é zero em $0$ e em $n\pi$
= -\frac{2(-1)^n}{n} = \frac{2(-1)^{n+1}}{n} | $\cos n\pi$ vale $(-1)^n$: alterna
```

```conta
A parábola: $f = x^2$ de $-\pi$ a $\pi$
\frac{a_0}{2} = \frac{1}{2\pi}\int_{-\pi}^{\pi} x^2\, dx = \frac{1}{2\pi} \cdot \frac{2\pi^3}{3} = \frac{\pi^2}{3} | a média da função
a_n = \frac{2}{\pi}\int_0^{\pi} x^2\cos nx\, dx | par: só cossenos
= \frac{2}{\pi}\left(0 - \frac{2}{n}\int_0^{\pi} x\operatorname{sen} nx\, dx\right) | partes, com $u = x^2$; o colchete é zero
= \frac{2}{\pi} \cdot \left(-\frac{2}{n}\right) \cdot \left(-\frac{\pi(-1)^n}{n}\right) | essa integral foi feita na serra
= \frac{4(-1)^n}{n^2} | multiplique
```

Quanto mais **lisa** a função, mais depressa os coeficientes caem. Quinas e saltos pedem muitas frequências altas.

## O que acontece no salto

- No ponto do salto, a série vale a **média** dos dois lados. Na onda quadrada, 0.
- Perto dele, ela **passa do ponto**, em cerca de 9% do salto. Mais termos deixam o bico mais estreito, e não mais baixo. É o **fenômeno de Gibbs**.

> [!atencao] Outro período
>
> Para período $2L$, troque $nx$ por $\frac{n\pi x}{L}$, e $\frac{1}{\pi}$ por $\frac{1}{L}$, integrando de $-L$ a $L$.

> [!nao] Esquecer a metade do a₀
>
> O primeiro termo é $\frac{a_0}{2}$: a **média** da função.

## Presentes inesperados

Ponha $x = \frac{\pi}{2}$ na onda quadrada: $1 = \frac{4}{\pi}\left(1 - \frac{1}{3} + \frac{1}{5} - \cdots\right)$. Multiplique por $\frac{\pi}{4}$, e saiu a [série de $\pi$](/conceitos/teste-de-leibniz): $\frac{\pi}{4} = 1 - \frac{1}{3} + \frac{1}{5} - \cdots$

```conta
Ponha $x = \pi$ na de $x^2$
\pi^2 = \frac{\pi^2}{3} + 4\sum \frac{(-1)^n}{n^2}\cos n\pi | a série, no ponto $x = \pi$
(-1)^n \cdot (-1)^n = 1 | $\cos n\pi$ também alterna: os sinais se anulam
\pi^2 - \frac{\pi^2}{3} = \frac{2\pi^2}{3} = 4\sum \frac{1}{n^2} | passe o terço para a esquerda
\sum \frac{1}{n^2} = \frac{\pi^2}{6} \approx 1,645 | divida por 4
```

## Taylor ou Fourier?

| | Taylor | Fourier |
| --- | --- | --- |
| peças | potências | ondas |
| boa | perto de um ponto | no período inteiro |
| usa | derivadas | integrais |
| aceita saltos | não | sim |

## Indo mais fundo: a briga de 1807 e a sua música

Em 1807, **Joseph Fourier** apresentou à academia de Paris um trabalho sobre calor em que afirmava: **qualquer** função é soma de senos. Lagrange, o maior nome presente, se opôs com firmeza. Como somar curvas lisas e obter uma quina? Os dois tinham um pouco de razão. Descobrir exatamente quando vale ocupou os matemáticos por mais de um século e obrigou a redefinir até o que é “função” e o que é “integral”.

Enquanto isso, a ideia ganhou o mundo. O MP3 corta a música em pedacinhos, acha a receita de frequências de cada um e joga fora as que o ouvido humano não percebe. A foto JPEG faz o mesmo com quadradinhos da imagem. O exame de ressonância magnética mede diretamente a receita, e o computador remonta a imagem do seu joelho. Todo o som e quase toda a imagem que passam por uma tela viajaram em pedaços de seno.

## Treine

**1.** A série de $|x|$ tem senos ou cossenos?

> [!resposta] Ver a resposta
>
> $\lvert -x \rvert = \lvert x \rvert$: a função é par.
>
> Par vezes seno é ímpar, e a integral de $-\pi$ a $\pi$ dá zero: todo $b_n = 0$.
>
> **Só cossenos**, mais a média $\frac{a_0}{2} = \frac{\pi}{2}$.

**2.** Qual é o termo $\frac{a_0}{2}$ de $f(x) = 3 + \operatorname{sen} x$?

> [!resposta] Ver a resposta
>
> $\frac{a_0}{2} = \frac{1}{2\pi}\int_{-\pi}^{\pi}(3 + \operatorname{sen} x)\, dx$.
>
> O seno dá zero em um período inteiro; sobra $\frac{1}{2\pi} \cdot 3 \cdot 2\pi$.
>
> **3**, a média.

**3.** Quem precisa de mais termos para ficar boa: a quadrada ou $x^2$?

> [!resposta] Ver a resposta
>
> Na quadrada, o termo $n = 9$ tem tamanho $\frac{4}{9\pi} \approx 0,14$.
>
> Na de $x^2$, tem $\frac{4}{81} \approx 0,05$.
>
> **A quadrada**: os termos caem com $\frac{1}{n}$, e não com $\frac{1}{n^2}$.
