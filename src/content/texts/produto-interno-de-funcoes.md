> [!definicao]
>
> No espaço das [funções](/conceitos/polinomios-e-funcoes-como-vetores) contínuas de $a$ a $b$, o produto interno usual é

$$
\langle f, g \rangle = \int_a^b f(x)\,g(x)\,dx
$$

> [!analogia] Duas pessoas batendo palma
>
> Uma bate devagar, outra bate depressa. Anote $+1$ quando as duas concordam e $-1$ quando discordam. Se os ritmos não têm nada a ver, no fim os acordos e os desacordos **se cancelam**. O total zero diz: ritmos independentes. A integral faz essa contagem, instante por instante.

```figura
titulo: As áreas se cancelam
plano: 0 6.2832 -1.4 1.4
altura: 260
eixos: x
marcas: pi
controle: n 1 4 2 1
controle: m 1 4 1 1
leitura: sen({n}x) vezes sen({m}x). Com números diferentes, a área total é 0
curva neutro: sen(n*x)
curva neutro: sen(m*x)
area verde: sen(n*x)*sen(m*x) 0 6.2832
curva ambar: sen(n*x)*sen(m*x)
```

## Por que integral?

Uma função é uma lista **sem fim**, um valor para cada $x$. O produto interno de listas soma os produtos casa a casa. Com infinitas casas, soma vira [integral](/conceitos/integral-definida). Nada mais mudou.

```conta
A lista virando integral: $x$ e $x^2$, de 0 a 1
(0,25; \; 0,5; \; 0,75; \; 1) | a função $x$, anotada em 4 pontos
(0,0625; \; 0,25; \; 0,5625; \; 1) | a função $x^2$, nos mesmos pontos
0,0156 + 0,125 + 0,4219 + 1 \approx 1,5625 | casa com casa, e some
1,5625 \cdot 0,25 \approx 0,39 | cada ponto representa uma faixa de largura 0,25
\int_0^1 x^3\,dx = \frac{1}{4} | com mais e mais pontos, o valor se aproxima da integral, 0,25
```

## Um cálculo

**$f(x) = x$ e $g(x) = x^2$, de $-1$ a $1$.**

### 1. Multiplique

$x \cdot x^2 = x^3$

### 2. Integre

$\int_{-1}^{1} x^3\,dx = 0$

### 3. Conclua

São **ortogonais**

---

```conta
A integral que deu zero
\int_{-1}^{1} x^3\,dx = \left[\frac{x^4}{4}\right]_{-1}^{1} | a primitiva de $x^3$
= \frac{1^4}{4} - \frac{(-1)^4}{4} | em cima menos embaixo
= \frac{1}{4} - \frac{1}{4} = 0 | as áreas dos dois lados se cancelam
```

E o “tamanho” de $f(x) = x$? $\lVert f \rVert^2 = \int_{-1}^{1} x^2\,dx = \frac{2}{3}$.

```conta
O tamanho de $f(x) = x$
\int_{-1}^{1} x \cdot x\,dx = \left[\frac{x^3}{3}\right]_{-1}^{1} | a função com ela mesma
= \frac{1}{3} - \left(-\frac{1}{3}\right) = \frac{2}{3} | em cima menos embaixo
\lVert f \rVert = \sqrt{\frac{2}{3}} \approx 0,816 | tamanho é a raiz
```

> [!nao] O intervalo faz parte
>
> De $0$ a $1$, $\int x^3\,dx = \frac{1}{4}$: as **mesmas** funções deixam de ser ortogonais. Diga sempre em que intervalo.

> [!nao] Não procure o ângulo reto no gráfico
>
> Os gráficos de $x$ e $x^2$ não se cruzam a 90° por causa disso. A perpendicularidade está no espaço das funções, e não no papel.

## As ondas

De $0$ a $2\pi$, com $n$ e $m$ inteiros positivos:

| Par | Produto interno |
| --- | --- |
| $\operatorname{sen}(nx)$, $\operatorname{sen}(mx)$, $n \neq m$ | $0$ |
| $\cos(nx)$, $\cos(mx)$, $n \neq m$ | $0$ |
| $\operatorname{sen}(nx)$, $\cos(mx)$ | $0$ |
| cada uma consigo mesma | $\pi$ |

Duas linhas da tabela, calculadas. A ferramenta é transformar [produto em soma](/conceitos/soma-e-diferenca-de-angulos):

```conta
$\operatorname{sen}(3x)$ contra $\operatorname{sen}(2x)$
\operatorname{sen}(3x)\operatorname{sen}(2x) = \frac{\cos(x) - \cos(5x)}{2} | a diferença e a soma: $3 - 2 = 1$ e $3 + 2 = 5$
\int_0^{2\pi} \cos(x)\,dx = \left[\operatorname{sen}(x)\right]_0^{2\pi} = 0 | uma volta inteira: sobe e desce igual
\int_0^{2\pi} \cos(5x)\,dx = \left[\frac{\operatorname{sen}(5x)}{5}\right]_0^{2\pi} = 0 | cinco voltas inteiras: também zero
\frac{0 - 0}{2} = 0 | **ortogonais**
```

```conta
$\operatorname{sen}(2x)$ com ela mesma
\operatorname{sen}^2(2x) = \frac{1 - \cos(4x)}{2} | agora a diferença é $2 - 2 = 0$, e $\cos 0 = 1$
\int_0^{2\pi} \frac{1}{2}\,dx = \frac{2\pi}{2} = \pi | a parte do 1
\int_0^{2\pi} \frac{\cos(4x)}{2}\,dx = 0 | a parte que oscila some
\pi - 0 = \pi | o tamanho ao quadrado de cada onda
```

É uma [base ortogonal](/conceitos/bases-ortonormais) feita de ondas. E, em base ortogonal, achar cada coordenada é só um produto interno:

$$
b_n = \frac{\langle f, \operatorname{sen}(nx) \rangle}{\langle \operatorname{sen}(nx), \operatorname{sen}(nx) \rangle} = \frac{1}{\pi}\int_0^{2\pi} f(x)\operatorname{sen}(nx)\,dx
$$

Eis a fórmula dos coeficientes de [Fourier](/conceitos/series-de-fourier), que costuma cair do céu. É uma [projeção](/conceitos/projecao-de-um-vetor-em-outro): quanto da onda $n$ há dentro de $f$?

```conta
Testar em $f(x) = 5\operatorname{sen}(x) - 2\operatorname{sen}(3x)$
\langle f, \operatorname{sen}(3x) \rangle = 5 \cdot 0 - 2 \cdot \pi | ondas diferentes dão 0; a onda 3 com ela mesma dá $\pi$
b_3 = \frac{-2\pi}{\pi} = -2 | divida pelo tamanho ao quadrado: achou o coeficiente
b_1 = \frac{5\pi}{\pi} = 5 \quad b_2 = \frac{0}{\pi} = 0 | os outros saem do mesmo jeito
```

## A melhor aproximação

**Que múltiplo de $x$ mais se parece com $\operatorname{sen} x$ de $-\frac{\pi}{2}$ a $\frac{\pi}{2}$?** Projete:

$$
k = \frac{\int x\operatorname{sen} x\,dx}{\int x^2\,dx} = \frac{2}{\pi^3/12} \approx 0,774
$$

```conta
O número de cima
\int x\operatorname{sen} x\,dx = -x\cos x + \int \cos x\,dx | por partes: $u = x$ e $dv = \operatorname{sen} x\,dx$
= -x\cos x + \operatorname{sen} x | a primitiva
x = \frac{\pi}{2}: \; -\frac{\pi}{2} \cdot 0 + 1 = 1 | em cima: $\cos\frac{\pi}{2} = 0$
x = -\frac{\pi}{2}: \; \frac{\pi}{2} \cdot 0 - 1 = -1 | embaixo
1 - (-1) = 2 | o numerador
```

```conta
O número de baixo e a divisão
\int_{-\pi/2}^{\pi/2} x^2\,dx = \left[\frac{x^3}{3}\right]_{-\pi/2}^{\pi/2} | o tamanho de $x$ ao quadrado
= \frac{\pi^3}{24} + \frac{\pi^3}{24} = \frac{\pi^3}{12} | $\left(\frac{\pi}{2}\right)^3 = \frac{\pi^3}{8}$, dividido por 3
k = 2 \cdot \frac{12}{\pi^3} = \frac{24}{\pi^3} | dividir é multiplicar pelo inverso
k \approx \frac{24}{31,006} \approx 0,774 | $\pi^3 \approx 31,006$
```

Taylor daria $k = 1$, ótimo **perto** do zero. A projeção dá 0,774, melhor **no intervalo todo**. São perguntas diferentes.

## Polinômios que não se atrapalham

$1$ e $x^2$ não são ortogonais de $-1$ a $1$: $\int x^2 = \frac{2}{3}$. Aplicando [Gram-Schmidt](/conceitos/processo-de-gram-schmidt) a $1, x, x^2$, saem

$$
1, \qquad x, \qquad x^2 - \tfrac{1}{3}
$$

```conta
De onde sai o $\frac{1}{3}$
\langle x^2, 1 \rangle = \int_{-1}^{1} x^2\,dx = \frac{2}{3} | quanto $x^2$ tem da função 1
\langle 1, 1 \rangle = \int_{-1}^{1} 1\,dx = 2 | o tamanho ao quadrado da função 1
\frac{2/3}{2} = \frac{1}{3} | a sombra de $x^2$ na função 1
\langle x^2, x \rangle = \int_{-1}^{1} x^3\,dx = 0 | com $x$ não há sombra
x^2 - \frac{1}{3} | tire a sombra: o que sobra é ortogonal às duas
\int_{-1}^{1} \left(x^2 - \frac{1}{3}\right)dx = \frac{2}{3} - \frac{2}{3} = 0 | confere com a função 1
```

São os polinômios de **Legendre**, a menos de um fator. Servem para ajustar curvas sem que um coeficiente atrapalhe o outro.

## Treine

**1.** $\langle 1, x \rangle$ de $-1$ a $1$.

> [!resposta] Ver a resposta
>
> $$
> \int_{-1}^{1} 1 \cdot x\,dx = \left[\frac{x^2}{2}\right]_{-1}^{1} = \frac{1}{2} - \frac{1}{2} = 0
> $$
>
> Ortogonais.

**2.** Tamanho da função constante $1$ de $0$ a $4$.

> [!resposta] Ver a resposta
>
> $\int_0^4 1 \cdot 1\,dx = \left[x\right]_0^4 = 4$.
>
> Tamanho: $\sqrt{4} = 2$.

**3.** Uma função par e uma ímpar, de $-a$ a $a$. O que se pode dizer?

> [!resposta] Ver a resposta
>
> Chame de $f$ a par e de $g$ a ímpar: $f(-x)g(-x) = f(x) \cdot (-g(x)) = -f(x)g(x)$.
>
> O produto é ímpar: a área de um lado cancela a do outro, e a integral é zero.
>
> **Sempre** ortogonais.
