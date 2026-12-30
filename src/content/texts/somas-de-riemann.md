> [!definicao]
>
> Uma **soma de Riemann** aproxima a área embaixo de uma curva por **retângulos**. A integral é o limite dessa soma quando os retângulos ficam infinitamente finos:

$$
\int_a^b f(x)\, dx = \lim_{n \to \infty} \sum_{k=1}^{n} \verde{f(x_k)} \cdot \ambar{\Delta x} \qquad \Delta x = \frac{b - a}{n}
$$

> [!analogia] A foto em pixels
>
> Uma foto digital é feita de quadradinhos. Com 20, você vê borrões. Com 20 mil, reconhece o rosto. Com 20 milhões, nem percebe que há quadradinhos. Os retângulos são os **pixels** da área.

```figura
titulo: Aumente n e escolha onde medir a altura
plano: -0.2 2.2 -0.3 4.3
altura: 290
marcas: 0.5 1
controle: n 2 60 4 1
controle: onde 0 1 0 0.5
leitura: soma = {soma(((k-1+onde)*2/n)^2*2/n,1,n)}   área exata = {8/3}
retangulos lilas: x^2 0 2 n onde
curva verde: x^2 0 2.08
```

Em **onde**, 0 mede a altura na **esquerda** de cada pedaço, 0,5 no **meio** e 1 na **direita**.

## Com quatro retângulos

**$f(x) = x^2$ de 0 a 2.**

### 1. Largura

$\Delta x = \frac{2 - 0}{4} = 0,5$

### 2. Pontos da direita

$0,5$; $1$; $1,5$; $2$

### 3. Alturas

$0,25$; $1$; $2,25$; $4$

### 4. Some e multiplique

$7,5 \cdot 0,5 = 3,75$

Pela esquerda, as alturas são $0$, $0,25$, $1$ e $2,25$, e a soma dá $1,75$. A área exata, $\frac{8}{3} \approx 2,67$, está **entre** as duas.

| Escolha | Em função crescente |
| --- | --- |
| esquerda | dá **menos** |
| direita | dá **mais** |
| meio | erra pouco |

## Levar até o infinito

Agora com $n$ retângulos, para chegar ao valor **exato**. $\Delta x = \frac{2}{n}$, e o ponto da direita do $k$-ésimo pedaço é $x_k = \frac{2k}{n}$:

$$
\sum_{k=1}^{n} \left(\frac{2k}{n}\right)^2 \cdot \frac{2}{n} = \frac{8}{n^3}\sum_{k=1}^{n} k^2
$$

A [soma dos quadrados](/conceitos/somatorios) tem fórmula, $\frac{n(n+1)(2n+1)}{6}$. Então:

$$
\frac{8}{n^3} \cdot \frac{n(n + 1)(2n + 1)}{6} \;\to\; \frac{8 \cdot 2}{6} = \frac{8}{3}
$$

No limite, só importam os termos de maior grau: $2n^3$ em cima, $n^3$ embaixo.

## Reconhecer uma integral disfarçada

Às vezes o caminho é o contrário. **Quanto é $\lim_{n \to \infty} \sum_{k=1}^{n} \frac{1}{n}\sqrt{\frac{k}{n}}$?**

- $\frac{1}{n}$ é a largura: intervalo de tamanho 1.
- $\frac{k}{n}$ é o $x$, que vai de 0 a 1.
- A altura é $\sqrt{x}$.

É $\int_0^1 \sqrt{x}\, dx = \frac{2}{3}$. A soma assustadora virou uma linha.

> [!nao] Esquecer a largura
>
> Somar só as alturas não dá área. $0,25 + 1 + 2,25 + 4 = 7,5$ é uma pilha de alturas. Falta multiplicar por $0,5$.

> [!atencao] Abaixo do eixo, o retângulo é negativo
>
> A altura $f(x_k)$ leva o sinal junto. A soma já desconta sozinha.

## Quando o limite existe

Se $f$ é **contínua** em $[a, b]$, o limite existe e é o mesmo para qualquer escolha de pontos. Alguns saltos também não atrapalham: um degrau tem largura zero e não contribui com área.

## Indo mais fundo: por que as sobras somem

Em uma função crescente, a diferença entre a soma da direita e a da esquerda pode ser empilhada em uma coluna só:

```figura
titulo: Todas as sobras cabem em uma coluna
plano: -0.3 5.2 -0.3 4.4
altura: 260
marcas: 0 0
curva verde: 0.25*x^2 0 4
passo: As sobras, em cada pedaço.
retangulo ambar: 0 0 1 0.25
retangulo ambar: 1 0.25 1 0.75
retangulo ambar: 2 1 1 1.25
retangulo ambar: 3 2.25 1 1.75
passo: Deslize todas para a direita: uma torre de largura Δx.
retangulo ambar: 4.1 0 1 0.25
retangulo ambar: 4.1 0.25 1 0.75
retangulo ambar: 4.1 1 1 1.25
retangulo ambar: 4.1 2.25 1 1.75
```

A torre tem altura $f(b) - f(a)$, que é fixa, e largura $\Delta x$, que vai a **zero**. O erro total é menor que ela:

$$
\text{erro} \le \big(f(b) - f(a)\big) \cdot \Delta x \;\to\; 0
$$

As duas somas são espremidas para o mesmo número, e é o [teorema do confronto](/conceitos/teorema-do-confronto) que termina a prova. Foi **Bernhard Riemann**, em 1854, quem deu a essa ideia a forma cuidadosa que leva seu nome.

## Treine

**1.** Aproxime $\int_0^3 x\, dx$ com 3 retângulos, pela direita. Qual é o exato?

> [!resposta] Ver a resposta
>
> $1 + 2 + 3 = 6$. O exato é $4,5$.

**2.** E pelo meio?

> [!resposta] Ver a resposta
>
> $0,5 + 1,5 + 2,5 = 4,5$. Em retas, o ponto do meio acerta em cheio.

**3.** Que integral é $\lim \sum_{k=1}^{n} \left(1 + \frac{2k}{n}\right)^3 \cdot \frac{2}{n}$?

> [!resposta] Ver a resposta
>
> $x = 1 + \frac{2k}{n}$ vai de 1 a 3: $\int_1^3 x^3\, dx$.
