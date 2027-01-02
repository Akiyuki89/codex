> [!analogia] O kit de temperos
>
> Uma base é o **menor** kit de temperos que faz todos os pratos. Se dá para tirar um frasco e continuar fazendo tudo, ele sobrava: o kit era dependente. Se falta um sabor, o kit não gera. Kits diferentes servem, mas todos têm o mesmo número de frascos. Esse número é a dimensão.

## Um exercício feito do começo ao fim

Uma base que não está na lista: **$(2, 1)$ e $(1, 3)$ formam base do plano? Se sim, ache as coordenadas de $(7, 11)$ nela.**

```conta
Testar a base e achar as coordenadas
\begin{vmatrix} 2 & 1 \\ 1 & 3 \end{vmatrix} = 6 - 1 = 5 | o determinante com os dois vetores não é zero: são independentes
2 \text{ vetores em } \mathbb{R}^2 | o plano tem dimensão 2, e dois independentes já formam **base**
a\,(2, 1) + b\,(1, 3) = (7, 11) | as coordenadas são as quantidades $a$ e $b$ da mistura
2a + b = 7, \quad a + 3b = 11 | uma equação por casa
5b = 15 \Rightarrow b = 3 | o dobro da segunda menos a primeira: $6b - b = 5b$ e $22 - 7 = 15$
a = 11 - 3 \cdot 3 = 2 | volte à segunda equação
2(2, 1) + 3(1, 3) = (7, 11) | prova real: as coordenadas são **$(2, 3)$**
```

## Fácil

**1.** $(1, 3)$ e $(2, 6)$ são independentes?

> [!resposta] Ver a resolução
>
> Dois vetores são dependentes quando um é múltiplo do outro. Compare as casas: $\frac{2}{1} = 2$ e $\frac{6}{3} = 2$.
>
> O número é o mesmo nas duas, então $(2, 6) = 2(1, 3)$: **dependentes**. Os dois estão na mesma reta.

**2.** E $(1, 0)$ e $(1, 1)$?

> [!resposta] Ver a resolução
>
> Se $(1, 1)$ fosse $k(1, 0)$, a segunda casa seria $k \cdot 0 = 0$, e ela é 1. Não há $k$ que sirva.
>
> **Independentes.** O determinante confirma: $1 \cdot 1 - 0 \cdot 1 = 1 \ne 0$.

**3.** Qual é a dimensão de $P_3$, os polinômios de grau até 3?

> [!resposta] Ver a resolução
>
> Todo polinômio de grau até 3 é $a \cdot 1 + bx + cx^2 + dx^3$.
>
> Os blocos são $1$, $x$, $x^2$ e $x^3$, e nenhum é mistura dos outros. São 4: dimensão **4**.
>
> Conte o 1! O número 3 é o maior grau, e a dimensão é o grau mais um.

**4.** Três vetores do plano podem ser independentes?

> [!resposta] Ver a resolução
>
> Três vetores do plano dão $a\vec{u} + b\vec{v} + c\vec{w} = \vec{0}$: são 2 equações (uma por casa) para 3 letras.
>
> Há no máximo 2 pivôs, então sobra uma letra livre, e existe uma mistura que não é toda nula e dá zero.
>
> **Não** podem. A dimensão do plano é 2, e esse é o maior número de independentes.
>
> Exemplo: $(1, 0)$, $(0, 1)$ e $(3, 5)$, com $(3, 5) = 3(1, 0) + 5(0, 1)$.

**5.** Ache as coordenadas de $(5, 3)$ na base $(1, 0)$, $(1, 1)$.

> [!resposta] Ver a resolução
>
> Procure $a(1, 0) + b(1, 1) = (5, 3)$.
>
> Segunda casa: $0 + b = 3$, então $b = 3$. Primeira casa: $a + 3 = 5$, então $a = 2$.
>
> As coordenadas são $(2, 3)$. Prova real: $2(1, 0) + 3(1, 1) = (5, 3)$.

## Médio

**6.** $(1, 1, 0)$, $(0, 1, 1)$ e $(1, 0, 1)$ formam base do espaço?

> [!resposta] Ver a resolução
>
> São três vetores em um espaço de dimensão 3. Falta ver se são independentes, e o determinante diz.
>
> Abra pela primeira linha:
>
> $$
> 1 \begin{vmatrix} 1 & 1 \\ 0 & 1 \end{vmatrix} - 1 \begin{vmatrix} 0 & 1 \\ 1 & 1 \end{vmatrix} + 0
> $$
>
> $$
> = 1 \cdot 1 - 1 \cdot (-1) = 2
> $$
>
> Como $2 \ne 0$, são independentes: **sim**, formam base.

**7.** Ache uma base do plano $x - 2y + z = 0$.

> [!resposta] Ver a resolução
>
> É uma equação para três letras, então duas ficam livres. Isole $x$: $x = 2y - z$.
>
> Os pontos do plano são $(2y - z,\ y,\ z)$. Separe o que é de $y$ e o que é de $z$:
>
> $$
> y(2, 1, 0) + z(-1, 0, 1)
> $$
>
> Base: $(2, 1, 0)$ e $(-1, 0, 1)$. São dois vetores, dimensão 2.
>
> Prova real: $2 - 2 \cdot 1 + 0 = 0$ e $-1 - 0 + 1 = 0$.

**8.** Qual é a dimensão das matrizes simétricas $3 \times 3$?

> [!resposta] Ver a resolução
>
> Na matriz simétrica, o que está embaixo da diagonal copia o que está em cima. Conte só as casas que se escolhem.
>
> Na diagonal, 3. Acima dela, $(1,2)$, $(1,3)$ e $(2,3)$: mais 3. Total: **6**.
>
> Em geral, para tamanho $n$: $n + \frac{n(n - 1)}{2} = \frac{n(n + 1)}{2}$. Com $n = 3$, $\frac{3 \cdot 4}{2} = 6$.

**9.** Escreva a matriz da base $B = \{(2, 1), (1, 1)\}$ e ache as coordenadas de $(5, 3)$ nela.

> [!resposta] Ver a resolução
>
> Os vetores da base entram como **colunas**: $P = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}$. Ela leva as coordenadas na base para o ponto comum.
>
> Para ir ao contrário, use a inversa. O determinante é $2 - 1 = 1$, então $P^{-1} = \begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}$.
>
> $$
> \begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 5 \\ 3 \end{pmatrix} = \begin{pmatrix} 5 - 3 \\ -5 + 6 \end{pmatrix} = \begin{pmatrix} 2 \\ 1 \end{pmatrix}
> $$
>
> Prova real: $2(2, 1) + 1(1, 1) = (5, 3)$.

**10.** Para que $k$ os vetores $(1, k)$ e $(k, 9)$ formam base do plano?

> [!resposta] Ver a resolução
>
> Dois vetores do plano formam base quando o determinante não é zero:
>
> $$
> \begin{vmatrix} 1 & k \\ k & 9 \end{vmatrix} = 9 - k^2
> $$
>
> Ele zera quando $k^2 = 9$, ou seja, $k = 3$ ou $k = -3$.
>
> Formam base para **todo $k$ diferente de 3 e de $-3$**. Com $k = 3$, $(3, 9) = 3(1, 3)$: um é múltiplo do outro.

## Difícil

**11.** Ache a matriz que traduz da base $B = \{(1, 0), (1, 1)\}$ para $C = \{(2, 1), (1, 1)\}$.

> [!resposta] Ver a resolução
>
> Traduza em duas etapas. De $B$ para a base comum: a matriz com os vetores de $B$ em colunas, $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$.
>
> Da comum para $C$: a **inversa** da matriz de $C$. Como $\det \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix} = 1$, ela é $\begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}$.
>
> A primeira etapa fica à direita, porque age primeiro:
>
> $$
> \begin{pmatrix} 1 & -1 \\ -1 & 2 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 0 \\ -1 & 1 \end{pmatrix}
> $$
>
> Confira as colunas. A primeira diz $(1, 0) = 1(2, 1) - 1(1, 1)$: certo. A segunda diz $(1, 1) = 0(2, 1) + 1(1, 1)$: certo.

**12.** Complete $(1, 1, 1)$ e $(0, 1, 2)$ para formar uma base do espaço.

> [!resposta] Ver a resolução
>
> Escreva os dois em linhas e procure a escada. $(1, 1, 1)$ tem pivô na casa 1, e $(0, 1, 2)$ na casa 2.
>
> Falta um pivô na casa 3. O vetor mais direto é $(0, 0, 1)$.
>
> $$
> \begin{vmatrix} 1 & 1 & 1 \\ 0 & 1 & 2 \\ 0 & 0 & 1 \end{vmatrix} = 1 \cdot 1 \cdot 1 = 1
> $$
>
> Não é zero: os três formam base. Há muitas outras respostas: qualquer vetor fora do plano dos dois primeiros.

**13.** Ache as coordenadas de $x^2$ na base $1$, $x - 1$, $(x - 1)^2$.

> [!resposta] Ver a resolução
>
> Escreva $x$ com o $x - 1$ aparecendo: $x = (x - 1) + 1$. Eleve ao quadrado:
>
> $$
> x^2 = (x - 1)^2 + 2(x - 1) + 1
> $$
>
> Leia na ordem da base, $1$, $x - 1$, $(x - 1)^2$: as coordenadas são $(1, 2, 1)$.
>
> Prova real em $x = 3$: $4 + 4 + 1 = 9 = 3^2$.
>
> São os coeficientes de Taylor em 1: $f(1) = 1$, $f'(1) = 2$ e $\frac{f''(1)}{2} = 1$.

**14.** $\vec{u}$, $\vec{v}$, $\vec{w}$ são independentes. E $\vec{u} + \vec{v}$, $\vec{v} + \vec{w}$, $\vec{w} + \vec{u}$? E $\vec{u} - \vec{v}$, $\vec{v} - \vec{w}$, $\vec{w} - \vec{u}$?

> [!resposta] Ver a resolução
>
> **Primeiros.** Faça a mistura dar zero e junte por vetor:
>
> $$
> a(\vec{u} + \vec{v}) + b(\vec{v} + \vec{w}) + c(\vec{w} + \vec{u}) = \vec{0}
> $$
>
> $$
> (a + c)\vec{u} + (a + b)\vec{v} + (b + c)\vec{w} = \vec{0}
> $$
>
> Como $\vec{u}, \vec{v}, \vec{w}$ são independentes, cada parêntese é zero. De $a + c = 0$ e $a + b = 0$ vem $b = c$. Com $b + c = 0$, $2b = 0$.
>
> Então $a = b = c = 0$: **independentes**.
>
> **Segundos.** Some os três: $\vec{u} - \vec{v} + \vec{v} - \vec{w} + \vec{w} - \vec{u} = \vec{0}$.
>
> É uma mistura com $a = b = c = 1$ que dá zero: **dependentes**.

**15.** Tire uma base do gerado por $(1, 2, 0)$, $(2, 4, 0)$, $(0, 1, 1)$, $(1, 3, 1)$.

> [!resposta] Ver a resolução
>
> Passe pelos vetores na ordem e jogue fora quem já é mistura dos anteriores.
>
> $(1, 2, 0)$: fica. $\ (2, 4, 0) = 2(1, 2, 0)$: sai.
>
> $(0, 1, 1)$: tem a última casa 1, e múltiplos do primeiro têm 0 ali. Fica.
>
> $(1, 3, 1) = (1, 2, 0) + (0, 1, 1)$: sai.
>
> Base: $(1, 2, 0)$ e $(0, 1, 1)$. Dimensão 2: o gerado é um plano.

## Muito difícil

**16.** $e^x$, $e^{2x}$ e $e^{3x}$ são independentes? E $1$, $\operatorname{sen}^2 x$ e $\cos^2 x$?

> [!resposta] Ver a resolução
>
> **Exponenciais.** Suponha $ae^x + be^{2x} + ce^{3x} = 0$ para todo $x$. Divida tudo por $e^{3x}$:
>
> $$
> ae^{-2x} + be^{-x} + c = 0
> $$
>
> Faça $x$ crescer sem parar: $e^{-2x}$ e $e^{-x}$ vão a zero, e sobra $c = 0$.
>
> Repita com o que restou, dividindo por $e^{2x}$: $ae^{-x} + b = 0$ dá $b = 0$. Por fim, $ae^x = 0$ dá $a = 0$. Só a mistura nula serve: **independentes**.
>
> **Os outros.** A identidade fundamental é uma mistura que dá zero para todo $x$:
>
> $$
> \operatorname{sen}^2 x + \cos^2 x - 1 = 0
> $$
>
> Os coeficientes são $1$, $1$ e $-1$, e não são nulos: **dependentes**.

**17.** Quadrados mágicos $3 \times 3$ (linhas, colunas e diagonais com a mesma soma) formam um espaço. De que dimensão?

> [!resposta] Ver a resolução
>
> **É espaço:** somando dois mágicos, as filas somam $S_1 + S_2$, todas iguais. Multiplicar por $k$ também mantém.
>
> **Quantas escolhas livres há?** O centro $e$ é um terço da soma (veja os exercícios de primeiros sistemas), então $S = 3e$.
>
> Escolha $e$ e os dois cantos de cima, $a$ e $c$. O resto sai da soma $3e$:
>
> diagonais: os cantos de baixo são $3e - e - a = 2e - a$ e $2e - c$. Linha de cima: o meio é $3e - a - c$. Coluna da esquerda, com $a$ e $2e - c$: o meio é $e - a + c$. Na direita, $e + a - c$. Embaixo, $a + c - e$.
>
> Confira a linha de baixo: $(2e - c) + (a + c - e) + (2e - a) = 3e$.
>
> Três escolhas livres, e nenhuma obriga a outra: dimensão **3**.

**18.** Por que o espaço de **todos** os polinômios não tem base finita?

> [!resposta] Ver a resolução
>
> Suponha que exista uma base com um número finito de polinômios, e seja $n$ o maior grau entre eles.
>
> Somar polinômios e multiplicar por números não cria grau maior: toda mistura tem grau até $n$.
>
> Mas $x^{n+1}$ também é um polinômio, e tem grau $n + 1$. Ele ficaria de fora, e a base não geraria tudo.
>
> Contradição. Nenhuma lista finita serve: a dimensão é infinita.

**19.** $U$ e $W$ são subespaços de $\mathbb{R}^7$, com dimensões 5 e 4. Entre que valores está a dimensão da interseção?

> [!resposta] Ver a resolução
>
> Isole a interseção na fórmula das dimensões:
>
> $$
> \dim(U \cap W) = 5 + 4 - \dim(U + W)
> $$
>
> $U + W$ contém $U$, então tem dimensão pelo menos 5. E está dentro de $\mathbb{R}^7$, então no máximo 7.
>
> Com 7: $9 - 7 = 2$. Com 5: $9 - 5 = 4$.
>
> A interseção vai de **2** a **4**. O 4 acontece quando $W$ está inteiro dentro de $U$.

**20.** As sequências com $a_{n+2} = a_{n+1} + a_n$ formam um espaço. Ache a dimensão, uma base de potências, e escreva Fibonacci nela.

> [!resposta] Ver a resolução
>
> **Dimensão.** Escolhidos $a_0$ e $a_1$, a regra dá $a_2$, depois $a_3$, e assim por diante. Duas escolhas livres: dimensão **2**.
>
> **Base.** Tente $a_n = r^n$: $r^{n+2} = r^{n+1} + r^n$. Divida por $r^n$: $r^2 = r + 1$.
>
> Bhaskara em $r^2 - r - 1 = 0$: $\varphi = \frac{1 + \sqrt{5}}{2}$ e $\psi = \frac{1 - \sqrt{5}}{2}$. A base é $\varphi^n$ e $\psi^n$.
>
> **Fibonacci.** Procure $F_n = A\varphi^n + B\psi^n$. Em $n = 0$: $A + B = 0$, então $B = -A$. Em $n = 1$: $A(\varphi - \psi) = 1$.
>
> Como $\varphi - \psi = \sqrt{5}$, $A = \frac{1}{\sqrt{5}}$:
>
> $$
> F_n = \frac{\varphi^n - \psi^n}{\sqrt{5}}
> $$
>
> Prova real em $n = 2$: $\varphi^2 - \psi^2 = (\varphi + 1) - (\psi + 1) = \sqrt{5}$, e $F_2 = 1$. Uma fórmula com raiz de 5 que só dá inteiros.

## Errou algum? Volte aqui

- **1, 4, 14 e 16:** [Dependência linear: vetores que sobram](/conceitos/dependencia-linear)
- **2 e 6:** [Como testar a independência linear](/conceitos/como-testar-independencia-linear)
- **7, 10, 15 e 20:** [Base de um espaço vetorial](/conceitos/base-de-um-espaco-vetorial)
- **3, 8, 17, 18 e 19:** [Dimensão](/conceitos/dimensao-de-um-espaco-vetorial)
- **5 e 13:** [Coordenadas em uma base](/conceitos/coordenadas-em-uma-base)
- **9 e 11:** [Mudança de base](/conceitos/mudanca-de-base)
- **12:** [Completar e extrair uma base](/conceitos/completar-uma-base)
