> [!analogia] O elástico e os alfinetes
>
> Estique um pano com desenhos. Quase toda seta muda de direção, mas algumas só ficam **mais compridas ou mais curtas**, sem virar. São os autovetores, e o quanto esticaram é o autovalor. Quem conhece essas direções entende o puxão inteiro.

```figura
titulo: Gire a seta até ela não virar
plano: -4.4 4.4 -4.4 4.4
altura: igual
controle: g 0 180 20 5
leitura: seta a {g}°
seta verde: 0 0 cos(g*pi/180) sen(g*pi/180)
seta ambar: 0 0 3*cos(g*pi/180)+sen(g*pi/180) cos(g*pi/180)+3*sen(g*pi/180)
```

## Um exercício feito do começo ao fim

Uma matriz que não está na lista: **ache os autovalores e os autovetores de $A = \begin{pmatrix} 1 & 2 \\ 4 & 3 \end{pmatrix}$.** Autovetor é a seta que só estica: $A\vec{v} = \lambda\vec{v}$.

```conta
Autovalores e autovetores, do começo
\det(A - \lambda I) = 0 | $A - \lambda I$ tem de levar um vetor não nulo ao zero, e por isso o determinante dela é zero
(1 - \lambda)(3 - \lambda) - 8 = 0 | tire $\lambda$ da diagonal e abra o $2 \times 2$
\lambda^2 - 4\lambda - 5 = 0 | $3 - 4\lambda + \lambda^2 - 8$; repare: 4 é o traço, e $-5$, o determinante
\lambda = 5 \ \text{ ou } \ \lambda = -1 | dois números com soma 4 e produto $-5$
-4x + 2y = 0 \Rightarrow (1, 2) | com $\lambda = 5$, a primeira linha de $A - 5I$ é $(-4, 2)$
2x + 2y = 0 \Rightarrow (1, -1) | com $\lambda = -1$, a primeira linha de $A + I$ é $(2, 2)$
A(1, 2) = (1 + 4,\ 4 + 6) = (5, 10) | prova real: é $5$ vezes $(1, 2)$
A(1, -1) = (1 - 2,\ 4 - 3) = (-1, 1) | e este é $-1$ vez $(1, -1)$
```

## Fácil

**1.** $(1, 1)$ é autovetor de $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Multiplique e veja se a seta só esticou:
>
> $$
> \begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}\begin{pmatrix} 1 \\ 1 \end{pmatrix} = \begin{pmatrix} 3 + 1 \\ 1 + 3 \end{pmatrix} = \begin{pmatrix} 4 \\ 4 \end{pmatrix}
> $$
>
> $(4, 4) = 4(1, 1)$: a direção é a mesma. **Sim**, com autovalor 4.

**2.** Quais são os autovalores de $\begin{pmatrix} 5 & 0 \\ 0 & -1 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Na diagonal, cada eixo vive sozinho. $(1, 0) \to (5, 0) = 5(1, 0)$ e $(0, 1) \to (0, -1) = -1(0, 1)$.
>
> Os autovalores são $5$ e $-1$, lidos na própria diagonal.

**3.** E os de $\begin{pmatrix} 2 & 9 \\ 0 & 7 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> A matriz é triangular. Calcule $\det(A - \lambda I)$:
>
> $$
> (2 - \lambda)(7 - \lambda) - 9 \cdot 0 = 0
> $$
>
> O 9 é multiplicado por zero e some. Sobram $\lambda = 2$ e $\lambda = 7$, a diagonal.

**4.** $A\vec{v} = -2\vec{v}$. Quanto é $A(3\vec{v})$? E $A^3\vec{v}$?

> [!resposta] Ver a resolução
>
> A matriz deixa o número sair: $A(3\vec{v}) = 3A\vec{v} = 3(-2\vec{v}) = -6\vec{v}$.
>
> No cubo, aplique três vezes. Cada vez multiplica por $-2$: $\vec{v} \to -2\vec{v} \to 4\vec{v} \to -8\vec{v}$.
>
> $A^3\vec{v} = (-2)^3\vec{v} = -8\vec{v}$.

**5.** Uma matriz tem autovalor 0. Ela tem inversa?

> [!resposta] Ver a resolução
>
> Autovalor 0 quer dizer $A\vec{v} = 0\vec{v} = \vec{0}$, com $\vec{v}$ não nulo.
>
> Então $\vec{v}$ e $\vec{0}$ vão para o mesmo lugar, e não há como voltar sabendo de qual dos dois se saiu. **Não** tem inversa.
>
> Pelo determinante dá no mesmo: $\det(A - 0I) = \det A = 0$.

## Médio

**6.** Ache os autovalores de $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> No $2 \times 2$, a equação é $\lambda^2 - (\text{traço})\lambda + \det = 0$.
>
> Traço: $4 + 3 = 7$. Determinante: $4 \cdot 3 - 1 \cdot 2 = 10$.
>
> $$
> \lambda^2 - 7\lambda + 10 = 0
> $$
>
> Dois números com soma 7 e produto 10: $\lambda = 5$ e $\lambda = 2$.

**7.** Ache os autovetores dela.

> [!resposta] Ver a resolução
>
> Resolva $(A - \lambda I)\vec{v} = \vec{0}$ para cada autovalor.
>
> **$\lambda = 5$:** $A - 5I = \begin{pmatrix} -1 & 1 \\ 2 & -2 \end{pmatrix}$. A primeira linha diz $-x + y = 0$, e a segunda repete. Então $y = x$: $(1, 1)$.
>
> **$\lambda = 2$:** $A - 2I = \begin{pmatrix} 2 & 1 \\ 2 & 1 \end{pmatrix}$. Diz $2x + y = 0$, então $y = -2x$: $(1, -2)$.
>
> Prova real: $A(1, 1) = (5, 5)$ e $A(1, -2) = (4 - 2,\ 2 - 6) = (2, -4)$.

**8.** Quais são os autovalores de $A - 3I$, $A^2$ e $A^{-1}$, com essa mesma $A$?

> [!resposta] Ver a resolução
>
> Seja $\vec{v}$ um autovetor com $A\vec{v} = \lambda\vec{v}$. Os de $A$ são 5 e 2.
>
> $(A - 3I)\vec{v} = \lambda\vec{v} - 3\vec{v} = (\lambda - 3)\vec{v}$: dá $2$ e $-1$.
>
> $A^2\vec{v} = A(\lambda\vec{v}) = \lambda^2\vec{v}$: dá $25$ e $4$.
>
> Para a inversa, aplique $A^{-1}$ em $A\vec{v} = \lambda\vec{v}$: $\vec{v} = \lambda A^{-1}\vec{v}$, então $A^{-1}\vec{v} = \frac{1}{\lambda}\vec{v}$: dá $\frac{1}{5}$ e $\frac{1}{2}$.
>
> Os autovetores são os mesmos nos três casos.

**9.** Ache os autovalores de $\begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$. O que isso diz?

> [!resposta] Ver a resolução
>
> Traço $0$ e determinante $0 \cdot 0 - (-1) \cdot 1 = 1$:
>
> $$
> \lambda^2 + 1 = 0 \Rightarrow \lambda^2 = -1
> $$
>
> Nenhum número real serve. São $\lambda = i$ e $\lambda = -i$.
>
> Isso diz que **nenhuma direção real** fica no lugar. Faz sentido: a matriz é o giro de $90°$, e toda seta vira.

**10.** Ache os autovalores e autoespaços de $\begin{pmatrix} 2 & 0 & 0 \\ 0 & 3 & 1 \\ 0 & 1 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> A matriz é feita de dois blocos: o 2 sozinho e $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$. Cada um se resolve à parte.
>
> O bloco tem traço 6 e determinante 8: $\lambda = 4$ e $\lambda = 2$. Os vetores são $(1, 1)$ e $(1, -1)$, que no espaço viram $(0, 1, 1)$ e $(0, 1, -1)$.
>
> O 2 sozinho dá $\lambda = 2$ em $(1, 0, 0)$.
>
> **$\lambda = 4$:** a reta de $(0, 1, 1)$. **$\lambda = 2$:** o plano de $(1, 0, 0)$ e $(0, 1, -1)$.
>
> Prova real do traço: $4 + 2 + 2 = 8 = 2 + 3 + 3$.

## Difícil

**11.** Para que $k$ a matriz $\begin{pmatrix} 1 & k \\ 1 & 1 \end{pmatrix}$ tem autovalores reais e diferentes?

> [!resposta] Ver a resolução
>
> Abra $\det(A - \lambda I)$:
>
> $$
> (1 - \lambda)^2 - k = 0 \Rightarrow (1 - \lambda)^2 = k
> $$
>
> Tire a raiz: $1 - \lambda = \pm\sqrt{k}$, então $\lambda = 1 \pm \sqrt{k}$.
>
> Reais e diferentes pede raiz real e não nula: **$k > 0$**.
>
> $k = 0$ dá $\lambda = 1$ repetido, e $k < 0$ dá um par complexo. Exemplo: $k = 4$ dá $3$ e $-1$.

**12.** Monte a matriz com autovalor 1 em $(1, 1)$ e 3 em $(1, -1)$.

> [!resposta] Ver a resolução
>
> As colunas são $A(1, 0)$ e $A(0, 1)$. Escreva cada um com os autovetores.
>
> $(1, 0) = \frac{1}{2}(1, 1) + \frac{1}{2}(1, -1)$. Cada parte é multiplicada pelo seu autovalor, 1 e 3:
>
> $$
> \frac{1}{2}(1, 1) + \frac{3}{2}(1, -1) = (2, -1)
> $$
>
> $(0, 1) = \frac{1}{2}(1, 1) - \frac{1}{2}(1, -1)$ vai para $\frac{1}{2}(1, 1) - \frac{3}{2}(1, -1) = (-1, 2)$.
>
> A matriz é $\begin{pmatrix} 2 & -1 \\ -1 & 2 \end{pmatrix}$. Prova real: traço $4 = 1 + 3$ e determinante $3 = 1 \cdot 3$.

**13.** Com Cayley-Hamilton, escreva $A^2$ e $A^{-1}$ para $A = \begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Traço 5 e determinante $4 - 6 = -2$: o polinômio é $\lambda^2 - 5\lambda - 2$.
>
> Cayley-Hamilton: a matriz cumpre a própria equação, com $I$ no termo solto: $A^2 - 5A - 2I = 0$.
>
> **Quadrado:** $A^2 = 5A + 2I = \begin{pmatrix} 5+2 & 10 \\ 15 & 20+2 \end{pmatrix} = \begin{pmatrix} 7 & 10 \\ 15 & 22 \end{pmatrix}$.
>
> **Inversa:** multiplique $A^2 = 5A + 2I$ por $A^{-1}$: $A = 5I + 2A^{-1}$. Isole:
>
> $$
> A^{-1} = \frac{A - 5I}{2} = \begin{pmatrix} -2 & 1 \\ \frac{3}{2} & -\frac{1}{2} \end{pmatrix}
> $$
>
> Prova real, linha 1 de $A$ com coluna 1: $-2 + 3 = 1$.

**14.** Ache os autovalores da matriz $4 \times 4$ toda de 1. E se somar 2 na diagonal?

> [!resposta] Ver a resolução
>
> Teste o vetor de 1: cada casa do produto é $1 + 1 + 1 + 1 = 4$. Então $(1, 1, 1, 1) \to 4(1, 1, 1, 1)$: autovalor **4**.
>
> Todas as linhas são iguais: posto 1, e nulidade $4 - 1 = 3$. São três direções que vão para zero: autovalor **0**, três vezes.
>
> Prova real: a soma $4 + 0 + 0 + 0$ é o traço, 4.
>
> **Somar $2I$:** $(A + 2I)\vec{v} = \lambda\vec{v} + 2\vec{v}$. Cada autovalor ganha 2: $6, 2, 2, 2$.

**15.** Qual é o polinômio mínimo da diagonal $2, 2, 5$?

> [!resposta] Ver a resolução
>
> O polinômio mínimo é o menor que zera a matriz. Teste $(\lambda - 2)(\lambda - 5)$ com a matriz no lugar de $\lambda$.
>
> $A - 2I$ tem diagonal $0, 0, 3$. $\ A - 5I$ tem diagonal $-3, -3, 0$.
>
> O produto tem diagonal $0 \cdot (-3),\ 0 \cdot (-3),\ 3 \cdot 0$: tudo zero. Serve.
>
> Um fator só não chega: nenhum dos dois é zero sozinho. O mínimo é $(\lambda - 2)(\lambda - 5)$, sem repetir o 2, porque a matriz é diagonal.

## Muito difícil

**16.** Mostre que $AB$ e $BA$ (quadradas) têm os mesmos autovalores.

> [!resposta] Ver a resolução
>
> Seja $AB\vec{v} = \lambda\vec{v}$, com $\vec{v} \ne \vec{0}$ e $\lambda \ne 0$. Multiplique à esquerda por $B$:
>
> $$
> BA(B\vec{v}) = \lambda(B\vec{v})
> $$
>
> Então $B\vec{v}$ é autovetor de $BA$ com o mesmo $\lambda$, desde que não seja zero. E não é: se fosse, $AB\vec{v} = \vec{0}$, e daria $\lambda\vec{v} = \vec{0}$.
>
> **E o zero?** Zero é autovalor quando o determinante é zero, e $\det AB = \det A \det B = \det BA$. Ou os dois têm, ou nenhum.
>
> Trocando os papéis de $A$ e $B$ vale a volta: os autovalores são os mesmos.

**17.** Ache os autovalores da matriz que faz a fila andar: $\begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> A matriz leva $(x, y, z)$ em $(y, z, x)$. Três passos voltam ao começo: $A^3 = I$.
>
> Se $A\vec{v} = \lambda\vec{v}$, então $A^3\vec{v} = \lambda^3\vec{v} = \vec{v}$, e $\lambda^3 = 1$.
>
> As três raízes cúbicas de 1 são $1$, $\omega$ e $\omega^2$, com $\omega = -\frac{1}{2} + \frac{\sqrt{3}}{2}i$: os cantos de um triângulo no círculo, a $120°$ um do outro.
>
> **Autovetor:** teste $(1, \lambda, \lambda^2)$. A fila anda e vira $(\lambda, \lambda^2, 1)$. Como $1 = \lambda^3$, isso é $\lambda(1, \lambda, \lambda^2)$. Serve para os três.
>
> É a base da transformada de Fourier. Com $\lambda = 1$, o vetor é $(1, 1, 1)$, que não muda quando a fila anda.

**18.** Por que toda rotação do espaço tem um eixo?

> [!resposta] Ver a resolução
>
> O polinômio característico de uma matriz real $3 \times 3$ tem grau 3. Um cúbico sempre cruza o zero, porque vai de um infinito ao outro: há pelo menos um autovalor **real**.
>
> Rotação não estica, então todo autovalor tem módulo 1. O real é $1$ ou $-1$.
>
> O produto dos três é o determinante, que na rotação é 1.
>
> **Se os outros dois são complexos**, formam um par conjugado, com produto $\lvert \lambda \rvert^2 = 1$. Então o real é $1$.
>
> **Se os três são reais**, são $\pm 1$ com produto 1: ou $1, 1, 1$ ou $1, -1, -1$. Nos dois casos há um 1.
>
> Autovalor 1 é $A\vec{v} = \vec{v}$: uma direção que não se mexe, o **eixo**. É o teorema de Euler, da bola que volta ao centro do campo.

**19.** $AB = BA$, e $A$ tem todos os autovalores diferentes. Mostre que os autovetores de $A$ também são de $B$.

> [!resposta] Ver a resolução
>
> Seja $A\vec{v} = \lambda\vec{v}$. Aplique $A$ em $B\vec{v}$ e use $AB = BA$:
>
> $$
> A(B\vec{v}) = B(A\vec{v}) = \lambda(B\vec{v})
> $$
>
> Então $B\vec{v}$ também está no autoespaço de $\lambda$.
>
> Como os $n$ autovalores de $A$ são diferentes, cada autoespaço é uma reta só, a de $\vec{v}$.
>
> Estar nela é ser múltiplo de $\vec{v}$: $B\vec{v} = \mu\vec{v}$. Pronto: $\vec{v}$ é autovetor de $B$.
>
> Matrizes que comutam dividem direções. Na física quântica, é o que permite medir duas coisas ao mesmo tempo.

**20.** Ache uma matriz real $2 \times 2$, só com inteiros, que não é $I$ e cumpre $A^3 = I$.

> [!resposta] Ver a resolução
>
> $A^3 = I$ obriga $\lambda^3 = 1$. Para não ser $I$ e ter só números reais, os autovalores têm de ser o par $\omega$ e $\omega^2$.
>
> Soma: $1 + \omega + \omega^2 = 0$, então $\omega + \omega^2 = -1$. Produto: $\omega \cdot \omega^2 = \omega^3 = 1$.
>
> Procure uma matriz de inteiros com traço $-1$ e determinante 1. Com $0$ e $-1$ na diagonal, os outros dois têm produto $-1$:
>
> $$
> \begin{pmatrix} 0 & -1 \\ 1 & -1 \end{pmatrix}
> $$
>
> **Conferência** por Cayley-Hamilton: $A^2 + A + I = 0$, então $A^2 = -A - I$.
>
> Multiplique por $A$: $A^3 = -A^2 - A = (A + I) - A = I$.
>
> É um giro de $120°$ visto em uma malha de triângulos.

## Errou algum? Volte aqui

- **1, 2, 4, 7 e 12:** [Autovalores e autovetores, com desenho](/conceitos/autovalores-e-autovetores)
- **3, 6 e 11:** [Polinômio característico](/conceitos/polinomio-caracteristico)
- **10 e 14:** [Autoespaços e multiplicidade](/conceitos/autoespacos-e-multiplicidade)
- **5, 8 e 16:** [Propriedades dos autovalores](/conceitos/propriedades-dos-autovalores)
- **9, 17 e 20:** [Autovalores complexos](/conceitos/autovalores-complexos)
- **18 e 19:** [Subespaços invariantes](/conceitos/subespacos-invariantes)
- **13:** [Teorema de Cayley-Hamilton](/conceitos/teorema-de-cayley-hamilton)
- **15:** [Polinômio mínimo](/conceitos/polinomio-minimo)
