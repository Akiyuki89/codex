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

> [!sim] Use a simetria primeiro
>
> Função [par](/conceitos/funcoes-pares-e-impares): só cossenos. Ímpar: só senos. Isso corta metade das integrais.

## Outras ondas

| Onda | Série |
| --- | --- |
| quadrada | $\frac{4}{\pi}\sum \frac{\operatorname{sen} nx}{n}$, $n$ ímpar |
| serra, $x$ | $2\sum \frac{(-1)^{n+1}}{n}\operatorname{sen} nx$ |
| $x^2$ | $\frac{\pi^2}{3} + 4\sum \frac{(-1)^n}{n^2}\cos nx$ |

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

Ponha $x = \frac{\pi}{2}$ na onda quadrada: $1 = \frac{4}{\pi}\left(1 - \frac{1}{3} + \frac{1}{5} - \cdots\right)$. Saiu a [série de $\pi$](/conceitos/teste-de-leibniz). Ponha $x = \pi$ na de $x^2$, e sai $\sum \frac{1}{n^2} = \frac{\pi^2}{6}$.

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
> Cossenos: é par.

**2.** Qual é o termo $\frac{a_0}{2}$ de $f(x) = 3 + \operatorname{sen} x$?

> [!resposta] Ver a resposta
>
> 3, a média.

**3.** Quem precisa de mais termos para ficar boa: a quadrada ou $x^2$?

> [!resposta] Ver a resposta
>
> A quadrada: os termos caem com $\frac{1}{n}$, e não com $\frac{1}{n^2}$.
