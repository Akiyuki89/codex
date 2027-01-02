> [!analogia] Tigela, sela ou calha
>
> Ponha uma bolinha no centro da superfície. Se ela fica, é uma **tigela** (positiva definida). Se cai para um lado, mas não para outro, é uma **sela** (indefinida). Se pode rolar em uma linha sem subir nem descer, é uma **calha** (semidefinida). Os sinais dos autovalores dizem qual é.

```figura
titulo: Mude o termo cruzado: tigela, calha, sela
plano: -3.4 3.4 -2.6 3.4
altura: igual
eixos: nenhum
controle: k 0 3 0 0.25
leitura: x² + {k}xy + y², autovalores {1+k/2} e {1-k/2}
superficie3 verde: u v (u^2+k*u*v+v^2)*0.35 -1.8 1.8 -1.8 1.8
```

## Um exercício feito do começo ao fim

Uma forma que não está na lista: **$5x^2 + 4xy + 2y^2$ é positiva definida? Escreva-a como soma de quadrados.**

```conta
Da fórmula à matriz, e da matriz ao veredito
\begin{pmatrix} 5 & 2 \\ 2 & 2 \end{pmatrix} | os quadrados vão para a diagonal; o 4 do $xy$ se divide em 2 e 2
5 > 0, \quad 5 \cdot 2 - 2 \cdot 2 = 6 > 0 | os dois cantos são positivos: **positiva definida**
5x^2 + 4xy = 5\left(x^2 + \tfrac{4}{5}xy\right) | agora complete o quadrado, com o 5 em evidência
5\left(x + \tfrac{2}{5}y\right)^2 = 5x^2 + 4xy + \tfrac{4}{5}y^2 | metade de $\frac{4}{5}$ é $\frac{2}{5}$; abrindo, sobra $\frac{4}{5}y^2$
2y^2 - \tfrac{4}{5}y^2 = \tfrac{6}{5}y^2 | o que ainda falta para chegar ao original
5\left(x + \tfrac{2}{5}y\right)^2 + \tfrac{6}{5}y^2 | soma de quadrados com pesos positivos: só zera na origem
5 + 4 + 2 = 11 = 5 \cdot \tfrac{49}{25} + \tfrac{6}{5} | prova real em $(1, 1)$
```

## Fácil

**1.** Escreva a matriz de $3x^2 + 4xy + y^2$.

> [!resposta] Ver a resolução
>
> Os números dos quadrados vão para a diagonal: 3 e 1. O 4 do $xy$ é dividido entre as duas casas de fora, porque $xy$ aparece duas vezes na conta.
>
> $$
> \begin{pmatrix} 3 & 2 \\ 2 & 1 \end{pmatrix}
> $$
>
> Prova real: $(x, y)$ dos dois lados dá $3x^2 + 2xy + 2yx + y^2 = 3x^2 + 4xy + y^2$.

**2.** Quanto vale a forma de $\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$ em $(1, -1)$?

> [!resposta] Ver a resolução
>
> Primeiro $A\vec{x}$: $(2 \cdot 1 + 1 \cdot (-1),\ 1 \cdot 1 + 3 \cdot (-1)) = (1, -2)$.
>
> Depois o produto com $\vec{x}$: $1 \cdot 1 + (-1)(-2) = 1 + 2 = 3$.
>
> Confira pela fórmula: $2x^2 + 2xy + 3y^2 = 2 - 2 + 3 = 3$.

**3.** $\begin{pmatrix} 1 & 0 \\ 0 & -2 \end{pmatrix}$ é positiva definida?

> [!resposta] Ver a resolução
>
> A forma é $x^2 - 2y^2$. Positiva definida exige valor positivo em **todo** ponto fora da origem.
>
> Em $(1, 0)$: $1$. Em $(0, 1)$: $-2$, negativo. **Não** é.
>
> Como ela dá os dois sinais, é **indefinida**: uma sela.

**4.** E $\begin{pmatrix} 4 & 0 \\ 0 & 7 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> A forma é $4x^2 + 7y^2$. Quadrados nunca são negativos, e os pesos 4 e 7 são positivos.
>
> A soma só é zero se $x = 0$ e $y = 0$. Fora da origem é sempre positiva: **sim**.

**5.** Ache a Cholesky de $\begin{pmatrix} 4 & 0 \\ 0 & 9 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Procure $L$ triangular embaixo, com $LL^T$ igual à matriz. Sendo diagonal, tire a raiz de cada número:
>
> $$
> L = \begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}
> $$
>
> Prova real: $2 \cdot 2 = 4$ e $3 \cdot 3 = 9$.

## Médio

**6.** $\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$ é positiva definida? Teste sem autovalores.

> [!resposta] Ver a resolução
>
> Use os cantos (os menores do canto de cima). Todos precisam ser positivos.
>
> Canto $1 \times 1$: $2 > 0$. Canto $2 \times 2$, o determinante: $2 \cdot 3 - 1 \cdot 1 = 5 > 0$.
>
> **Sim.** Confira completando o quadrado: $2\left(x + \frac{y}{2}\right)^2 + \frac{5}{2}y^2$.

**7.** Escreva $x^2 + 4xy + 7y^2$ como soma de quadrados.

> [!resposta] Ver a resolução
>
> Quem dá o $4xy$? O quadrado $(x + 2y)^2$, porque o termo do meio é $2 \cdot x \cdot 2y$.
>
> $(x + 2y)^2 = x^2 + 4xy + 4y^2$. O original tem $7y^2$, então faltam $3y^2$:
>
> $$
> (x + 2y)^2 + 3y^2
> $$
>
> Zera só com $y = 0$ e $x + 2y = 0$, ou seja, na origem: **positiva definida**.

**8.** Ache a Cholesky de $\begin{pmatrix} 4 & 2 \\ 2 & 10 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Escreva $LL^T$ com letras e compare casa com casa:
>
> $$
> \begin{pmatrix} a & 0 \\ b & c \end{pmatrix}\begin{pmatrix} a & b \\ 0 & c \end{pmatrix} = \begin{pmatrix} a^2 & ab \\ ab & b^2+c^2 \end{pmatrix}
> $$
>
> $a^2 = 4$, então $a = 2$. $\ ab = 2$, então $b = 1$. $\ b^2 + c^2 = 10$, então $c^2 = 9$ e $c = 3$.
>
> $$
> L = \begin{pmatrix} 2 & 0 \\ 1 & 3 \end{pmatrix}
> $$

**9.** $\begin{pmatrix} 2 & -1 & 0 \\ -1 & 2 & -1 \\ 0 & -1 & 2 \end{pmatrix}$ é positiva definida?

> [!resposta] Ver a resolução
>
> Calcule os três cantos.
>
> $1 \times 1$: $2$. $\ 2 \times 2$: $2 \cdot 2 - (-1)(-1) = 3$.
>
> $3 \times 3$, abrindo pela primeira linha: $2(4 - 1) + 1(-2 - 0) + 0 = 6 - 2 = 4$.
>
> $2$, $3$ e $4$ são positivos: **sim**, é positiva definida.

**10.** Ache os semieixos de $x^2 + xy + y^2 = 3$.

> [!resposta] Ver a resolução
>
> O $xy$ se divide em dois: $\begin{pmatrix} 1 & 0,5 \\ 0,5 & 1 \end{pmatrix}$. Os autovetores são as diagonais: $(1, 1)$, com $1 + 0,5 = 1,5$, e $(1, -1)$, com $1 - 0,5 = 0,5$.
>
> Nesses eixos, a equação perde o termo cruzado: $1,5u^2 + 0,5v^2 = 3$.
>
> Semieixo em $u$: faça $v = 0$. $u^2 = \frac{3}{1,5} = 2$, e $u = \sqrt{2} \approx 1,41$.
>
> Semieixo em $v$: faça $u = 0$. $v^2 = \frac{3}{0,5} = 6$, e $v = \sqrt{6} \approx 2,45$.
>
> Prova real: o ponto $(1, 1)$ está a $\sqrt{2}$ da origem, e $1 + 1 + 1 = 3$.

## Difícil

**11.** Ache o maior e o menor valor de $3x^2 + 2xy + 3y^2$ no círculo $x^2 + y^2 = 1$.

> [!resposta] Ver a resolução
>
> A matriz é $\begin{pmatrix} 3 & 1 \\ 1 & 3 \end{pmatrix}$. No círculo de raio 1, a forma varia entre o menor e o maior autovalor.
>
> Traço 6 e determinante 8: $4$ e $2$. O maior valor é **4** e o menor, **2**.
>
> Acontecem nos autovetores, com tamanho 1: $\frac{(1, 1)}{\sqrt{2}}$ e $\frac{(1, -1)}{\sqrt{2}}$.
>
> Prova real em $x = y = \frac{1}{\sqrt{2}}$: $\frac{3}{2} + \frac{2}{2} + \frac{3}{2} = 4$.

**12.** Em um ponto crítico, a hessiana é $\begin{pmatrix} 2 & 3 \\ 3 & 2 \end{pmatrix}$. O que há ali?

> [!resposta] Ver a resolução
>
> No ponto crítico, quem decide é o sinal da forma da hessiana. Traço 4 e determinante $4 - 9 = -5$: autovalores 5 e $-1$.
>
> Um positivo e um negativo: **sela**.
>
> A diagonal positiva engana. Andando nos eixos, a função sobe. Mas em $(1, -1)$ a forma dá $2 - 6 + 2 = -2$: ali ela desce.

**13.** Use a Cholesky do exercício 8 para resolver $A\vec{x} = (8, 22)$.

> [!resposta] Ver a resolução
>
> $A = LL^T$, com $L = \begin{pmatrix} 2 & 0 \\ 1 & 3 \end{pmatrix}$. Resolva em duas etapas.
>
> **Descendo**, $L\vec{y} = (8, 22)$: $2y_1 = 8$ dá $y_1 = 4$. Depois $4 + 3y_2 = 22$ dá $y_2 = 6$.
>
> **Subindo**, $L^T\vec{x} = (4, 6)$: $3x_2 = 6$ dá $x_2 = 2$. Depois $2x_1 + 2 = 4$ dá $x_1 = 1$.
>
> $\vec{x} = (1, 2)$. Prova real: $4 + 4 = 8$ e $2 + 20 = 22$.

**14.** Mostre que $A^TA$ nunca dá valor negativo. Quando é positiva definida?

> [!resposta] Ver a resolução
>
> Agrupe: $\vec{x}^{\,T}A^T = (A\vec{x})^T$. Então
>
> $$
> \vec{x}^{\,T}A^TA\vec{x} = (A\vec{x})^T(A\vec{x}) = \lVert A\vec{x} \rVert^2 \ge 0
> $$
>
> É um tamanho ao quadrado: nunca é negativo.
>
> **Quando é definida?** Precisa dar zero só na origem. Dá zero quando $A\vec{x} = \vec{0}$, isto é, quando $\vec{x}$ está no núcleo.
>
> Núcleo só com o zero é o mesmo que colunas **independentes**. Com colunas dependentes, é só semidefinida.

**15.** $x^2 + y^2 + z^2 - xy - yz - zx$ pode ser negativo?

> [!resposta] Ver a resolução
>
> Multiplique a forma por 2 e reparta os quadrados: $x^2 + x^2 + y^2 + y^2 + z^2 + z^2 - 2xy - 2yz - 2zx$.
>
> Cada trio vira um quadrado perfeito:
>
> $$
> (x - y)^2 + (y - z)^2 + (z - x)^2
> $$
>
> Então a forma é metade disso, e nunca é negativa: **não** pode.
>
> Ela zera quando as três diferenças são zero, $x = y = z$: uma reta inteira. É semidefinida, uma calha.

## Muito difícil

**16.** Para que $k$ a forma $x^2 + y^2 + z^2 + 2k(xy + yz + zx)$ é positiva definida?

> [!resposta] Ver a resolução
>
> A matriz tem 1 na diagonal e $k$ fora: $(1 - k)I + kJ$, com $J$ toda de 1.
>
> Em $(1, 1, 1)$: cada casa dá $1 + 2k$. Autovalor $1 + 2k$.
>
> Nos vetores que somam zero, $J$ dá zero, e sobra $(1 - k)$. Autovalor $1 - k$, duas vezes.
>
> Positiva definida pede os dois positivos: $1 + 2k > 0$ dá $k > -\frac{1}{2}$, e $1 - k > 0$ dá $k < 1$.
>
> $$
> -\frac{1}{2} < k < 1
> $$
>
> Por isso três variáveis não podem ter, todas entre si, correlação menor que $-\frac{1}{2}$: se A foge de B e B foge de C, A e C acabam do mesmo lado.

**17.** Você tem dois sorteios independentes $z_1$ e $z_2$ de variância 1 e quer dois números com correlação $0,8$. Use Cholesky.

> [!resposta] Ver a resolução
>
> Ache a Cholesky da matriz de correlação: $a^2 = 1$, $a = 1$. $\ ab = 0,8$, $b = 0,8$. $\ b^2 + c^2 = 1$, $c^2 = 0,36$ e $c = 0,6$.
>
> $$
> L = \begin{pmatrix} 1 & 0 \\ 0,8 & 0,6 \end{pmatrix}
> $$
>
> Multiplique pelos sorteios: $x = z_1$ e $y = 0,8z_1 + 0,6z_2$.
>
> **Variância de $y$**, com sorteios independentes: $0,8^2 + 0,6^2 = 0,64 + 0,36 = 1$.
>
> **Covariância:** $x$ e $y$ só têm $z_1$ em comum, e dá $1 \cdot 0,8 = 0,8$. Como as variâncias são 1, essa é a correlação.
>
> É assim que simuladores criam dados com relação entre si.

**18.** Sem achar autovalores, diga quantos são positivos e quantos negativos em $\begin{pmatrix} 1 & 2 & 0 \\ 2 & 1 & 2 \\ 0 & 2 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Escalone sem trocar linhas e sem multiplicar linha por número. Pela lei da inércia, os **pivôs** têm os mesmos sinais dos autovalores.
>
> Pivô 1: $1$. $\ L_2 - 2L_1 = (0, 1 - 4, 2) = (0, -3, 2)$. Pivô 2: $-3$.
>
> $L_3 + \frac{2}{3}L_2 = \left(0, 2 - 2, 1 + \frac{4}{3}\right)$. Pivô 3: $\frac{7}{3}$.
>
> Sinais $+$, $-$, $+$: **dois positivos e um negativo**.
>
> Prova real: o produto dos pivôs é $-7$, igual ao determinante. Trocar de letras estica a figura, mas não transforma subida em descida.

**19.** Ache o maior valor de $\dfrac{x^2 + 4xy + 4y^2}{x^2 + 4y^2}$.

> [!resposta] Ver a resolução
>
> O denominador atrapalha por causa do 4. Troque $v = 2y$: $4y^2 = v^2$ e $4xy = 2xv$.
>
> $$
> \frac{x^2 + 2xv + v^2}{x^2 + v^2}
> $$
>
> Agora é um quociente de Rayleigh, com a matriz $\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$. Traço 2 e determinante 0: autovalores 2 e 0.
>
> O máximo é **2**, na direção $(1, 1)$, isto é, $x = v = 2y$.
>
> Prova real em $(2, 1)$: $\frac{4 + 8 + 4}{4 + 4} = \frac{16}{8} = 2$.

**20.** Mostre que a área de $\vec{x}^{\,T}A\vec{x} \le 1$ é $\frac{\pi}{\sqrt{\det A}}$. Use em $\begin{pmatrix} 2 & 1 \\ 1 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Gire para os eixos dos autovetores. Girar não muda área, e a região vira $\lambda_1u^2 + \lambda_2v^2 \le 1$.
>
> É uma elipse. Com $v = 0$, $u = \frac{1}{\sqrt{\lambda_1}}$. Com $u = 0$, $v = \frac{1}{\sqrt{\lambda_2}}$: são os semieixos.
>
> A área da elipse é $\pi$ vezes os dois:
>
> $$
> \frac{\pi}{\sqrt{\lambda_1}\sqrt{\lambda_2}} = \frac{\pi}{\sqrt{\lambda_1\lambda_2}} = \frac{\pi}{\sqrt{\det A}}
> $$
>
> No último passo, o produto dos autovalores é o determinante.
>
> **Uso:** $\det = 2 \cdot 3 - 1 = 5$, e a área é $\frac{\pi}{\sqrt{5}} \approx 1,40$, sem achar nenhum autovalor.

## Errou algum? Volte aqui

- **1, 2, 7, 11 e 19:** [Formas quadráticas](/conceitos/formas-quadraticas)
- **3, 4, 6, 9, 12, 14, 15, 16 e 18:** [Matrizes positivas definidas](/conceitos/matrizes-positivas-definidas)
- **10 e 20:** [Cônicas e quádricas com autovalores](/conceitos/conicas-com-autovalores)
- **5, 8, 13 e 17:** [Decomposição de Cholesky](/conceitos/decomposicao-de-cholesky)
