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

## Um cálculo

**$f(x) = x$ e $g(x) = x^2$, de $-1$ a $1$.**

### 1. Multiplique

$x \cdot x^2 = x^3$

### 2. Integre

$\int_{-1}^{1} x^3\,dx = 0$

### 3. Conclua

São **ortogonais**

E o “tamanho” de $f(x) = x$? $\lVert f \rVert^2 = \int_{-1}^{1} x^2\,dx = \frac{2}{3}$.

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

É uma [base ortogonal](/conceitos/bases-ortonormais) feita de ondas. E, em base ortogonal, achar cada coordenada é só um produto interno:

$$
b_n = \frac{\langle f, \operatorname{sen}(nx) \rangle}{\langle \operatorname{sen}(nx), \operatorname{sen}(nx) \rangle} = \frac{1}{\pi}\int_0^{2\pi} f(x)\operatorname{sen}(nx)\,dx
$$

Eis a fórmula dos coeficientes de [Fourier](/conceitos/series-de-fourier), que costuma cair do céu. É uma [projeção](/conceitos/projecao-de-um-vetor-em-outro): quanto da onda $n$ há dentro de $f$?

## A melhor aproximação

**Que múltiplo de $x$ mais se parece com $\operatorname{sen} x$ de $-\frac{\pi}{2}$ a $\frac{\pi}{2}$?** Projete:

$$
k = \frac{\int x\operatorname{sen} x\,dx}{\int x^2\,dx} = \frac{2}{\pi^3/12} \approx 0,774
$$

Taylor daria $k = 1$, ótimo **perto** do zero. A projeção dá 0,774, melhor **no intervalo todo**. São perguntas diferentes.

## Polinômios que não se atrapalham

$1$ e $x^2$ não são ortogonais de $-1$ a $1$: $\int x^2 = \frac{2}{3}$. Aplicando [Gram-Schmidt](/conceitos/processo-de-gram-schmidt) a $1, x, x^2$, saem

$$
1, \qquad x, \qquad x^2 - \tfrac{1}{3}
$$

São os polinômios de **Legendre**, a menos de um fator. Servem para ajustar curvas sem que um coeficiente atrapalhe o outro.

## Treine

**1.** $\langle 1, x \rangle$ de $-1$ a $1$.

> [!resposta] Ver a resposta
>
> $\int_{-1}^{1} x\,dx = 0$: ortogonais.

**2.** Tamanho da função constante $1$ de $0$ a $4$.

> [!resposta] Ver a resposta
>
> $\sqrt{\int_0^4 1\,dx} = 2$.

**3.** Uma função par e uma ímpar, de $-a$ a $a$. O que se pode dizer?

> [!resposta] Ver a resposta
>
> O produto é ímpar, e a integral é zero: **sempre** ortogonais.
