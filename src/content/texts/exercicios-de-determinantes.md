> [!analogia] O carimbo de borracha
>
> Desenhe um quadradinho em uma folha de borracha e puxe a folha com a matriz. O quadradinho vira um paralelogramo. O determinante é a **área nova**. Se deu 3, tudo triplicou. Se deu negativo, a folha também virou do avesso. Se deu zero, a borracha foi amassada em uma linha.

```figura
titulo: A área é o determinante
plano: -1 7 -0.6 4.6
altura: igual
controle: a -1 3 1 0.5
leitura: colunas (3, {a}) e (1, 2): determinante {6-a}
poligono verde: 0 0 3 a 4 a+2 1 2
seta ambar: 0 0 3 a
seta lilas: 0 0 1 2
```

## Um exercício feito do começo ao fim

Um determinante que não está na lista: **calcule $\begin{vmatrix} 1 & 2 & 0 \\ 3 & 1 & 4 \\ 2 & 5 & 1 \end{vmatrix}$** abrindo pela primeira linha, que tem um zero.

```conta
Abrir pela primeira linha
+\;1 \qquad -\;2 \qquad +\;0 | os sinais da primeira linha alternam: mais, menos, mais
\begin{vmatrix} 1 & 4 \\ 5 & 1 \end{vmatrix} = 1 - 20 = -19 | cubra a linha e a coluna do **1** e calcule o que sobra
\begin{vmatrix} 3 & 4 \\ 2 & 1 \end{vmatrix} = 3 - 8 = -5 | cubra a linha e a coluna do **2**
1 \cdot (-19) - 2 \cdot (-5) + 0 | cada número vezes o seu determinante menor; o zero some
-19 + 10 = -9 | menos vezes menos dá mais: $-2 \cdot (-5) = +10$
```

## Fácil

**1.** Calcule $\begin{vmatrix} 5 & 2 \\ 3 & 4 \end{vmatrix}$.

> [!resposta] Ver a resolução
>
> No $2 \times 2$, multiplique a diagonal que desce e tire a que sobe.
>
> $$
> 5 \cdot 4 - 2 \cdot 3 = 20 - 6 = 14
> $$

**2.** Calcule $\begin{vmatrix} 2 & 7 & 1 \\ 0 & -3 & 5 \\ 0 & 0 & 4 \end{vmatrix}$ de cabeça.

> [!resposta] Ver a resolução
>
> Abaixo da diagonal só há zeros: a matriz é **triangular**. Abra pela primeira coluna, que só tem o 2:
>
> $$
> 2 \begin{vmatrix} -3 & 5 \\ 0 & 4 \end{vmatrix} = 2(-3 \cdot 4 - 5 \cdot 0)
> $$
>
> Sobrou o produto da diagonal: $2 \cdot (-3) \cdot 4 = -24$. O 7, o 1 e o 5 nem entraram na conta.

**3.** Uma matriz tem duas linhas iguais. Qual é o determinante?

> [!resposta] Ver a resolução
>
> Trocar duas linhas muda o sinal do determinante: $d$ vira $-d$.
>
> Se as duas linhas são iguais, a troca não muda a matriz, e o determinante tem de continuar $d$.
>
> Juntando, $d = -d$, então $2d = 0$ e $d = 0$. O determinante é **zero**.
>
> Confira em um caso pequeno: $\begin{vmatrix} 3 & 5 \\ 3 & 5 \end{vmatrix} = 15 - 15 = 0$.

**4.** Qual é a área do paralelogramo de $(3, 1)$ e $(1, 2)$?

> [!resposta] Ver a resolução
>
> A área é o módulo do determinante com as duas setas nas linhas:
>
> $$
> \begin{vmatrix} 3 & 1 \\ 1 & 2 \end{vmatrix} = 3 \cdot 2 - 1 \cdot 1 = 5
> $$
>
> Confira no desenho: o paralelogramo cabe em um retângulo de $4 \times 3 = 12$. Fora dele sobram dois retângulos de área 1, dois triângulos de área $1,5$ e dois de área 1, total 7. E $12 - 7 = 5$.

**5.** $\det A = 4$. Quanto valem $\det A^{-1}$, $\det A^T$ e $\det A^2$?

> [!resposta] Ver a resolução
>
> O determinante do produto é o produto dos determinantes. Disso saem as três.
>
> **Inversa:** $AA^{-1} = I$, então $4 \cdot \det A^{-1} = 1$, e $\det A^{-1} = \frac{1}{4}$.
>
> **Transposta:** deitar a matriz não muda o determinante: $4$.
>
> **Quadrado:** $\det(A \cdot A) = 4 \cdot 4 = 16$.

## Médio

**6.** Calcule $\begin{vmatrix} 2 & 1 & 3 \\ 0 & -1 & 4 \\ 1 & 2 & 1 \end{vmatrix}$.

> [!resposta] Ver a resolução
>
> Abra pela primeira linha, com os sinais $+$, $-$, $+$. Para cada número, cubra a linha e a coluna dele.
>
> O 2: $\begin{vmatrix} -1 & 4 \\ 2 & 1 \end{vmatrix} = -1 - 8 = -9$. O 1: $\begin{vmatrix} 0 & 4 \\ 1 & 1 \end{vmatrix} = 0 - 4 = -4$. O 3: $\begin{vmatrix} 0 & -1 \\ 1 & 2 \end{vmatrix} = 0 + 1 = 1$.
>
> $$
> 2 \cdot (-9) - 1 \cdot (-4) + 3 \cdot 1
> $$
>
> $$
> = -18 + 4 + 3 = -11
> $$

**7.** Calcule $\begin{vmatrix} 2 & 0 & 0 & 1 \\ 0 & 3 & 0 & 0 \\ 1 & 0 & 4 & 2 \\ 0 & 0 & 0 & 5 \end{vmatrix}$.

> [!resposta] Ver a resolução
>
> Abra pela linha com mais zeros, a última. Só o 5 conta, e a casa $(4, 4)$ tem sinal $+$, porque $4 + 4$ é par.
>
> $$
> 5 \begin{vmatrix} 2 & 0 & 0 \\ 0 & 3 & 0 \\ 1 & 0 & 4 \end{vmatrix}
> $$
>
> Esse é triangular: acima da diagonal só há zeros. Vale $2 \cdot 3 \cdot 4 = 24$.
>
> Resultado: $5 \cdot 24 = 120$.

**8.** Resolva $3x + 2y = 7$ e $x - 4y = -7$ por Cramer.

> [!resposta] Ver a resolução
>
> $D$ usa os números das letras: $3 \cdot (-4) - 2 \cdot 1 = -12 - 2 = -14$.
>
> Em $D_x$, a coluna do $x$ dá lugar ao lado direito:
>
> $$
> \begin{vmatrix} 7 & 2 \\ -7 & -4 \end{vmatrix} = -28 + 14 = -14
> $$
>
> Em $D_y$, é a coluna do $y$:
>
> $$
> \begin{vmatrix} 3 & 7 \\ 1 & -7 \end{vmatrix} = -21 - 7 = -28
> $$
>
> Divida: $x = \frac{-14}{-14} = 1$ e $y = \frac{-28}{-14} = 2$.
>
> Prova real: $3 + 4 = 7$ e $1 - 8 = -7$.

**9.** Calcule $\begin{vmatrix} 1 & 2 & 3 \\ 2 & 5 & 3 \\ 1 & 0 & 8 \end{vmatrix}$ escalonando.

> [!resposta] Ver a resolução
>
> Tirar um múltiplo de uma linha de outra **não muda** o determinante. Leve a matriz à escada.
>
> $L_2 - 2L_1 = (2, 5, 3) - (2, 4, 6) = (0, 1, -3)$. $\ L_3 - L_1 = (1, 0, 8) - (1, 2, 3) = (0, -2, 5)$.
>
> $L_3 + 2L_2 = (0, -2, 5) + (0, 2, -6) = (0, 0, -1)$.
>
> $$
> \begin{vmatrix} 1 & 2 & 3 \\ 0 & 1 & -3 \\ 0 & 0 & -1 \end{vmatrix} = 1 \cdot 1 \cdot (-1) = -1
> $$

**10.** Para que $x$ se anula $\begin{vmatrix} x & 2 \\ 8 & x \end{vmatrix}$?

> [!resposta] Ver a resolução
>
> Abra: $x \cdot x - 2 \cdot 8 = x^2 - 16$.
>
> Iguale a zero: $x^2 = 16$. Dois números têm quadrado 16: $x = 4$ e $x = -4$.
>
> Confira com $x = -4$: $(-4)(-4) - 16 = 0$.

## Difícil

**11.** Que figura é $\begin{vmatrix} x & y & 1 \\ 1 & 2 & 1 \\ 4 & 3 & 1 \end{vmatrix} = 0$?

> [!resposta] Ver a resolução
>
> Abra pela primeira linha, com $x$, $y$ e $1$:
>
> $$
> x \begin{vmatrix} 2 & 1 \\ 3 & 1 \end{vmatrix} - y \begin{vmatrix} 1 & 1 \\ 4 & 1 \end{vmatrix} + \begin{vmatrix} 1 & 2 \\ 4 & 3 \end{vmatrix} = 0
> $$
>
> Os menores valem $2 - 3 = -1$, $\ 1 - 4 = -3$ e $3 - 8 = -5$. Fica:
>
> $$
> -x + 3y - 5 = 0
> $$
>
> É uma equação do primeiro grau em $x$ e $y$: uma **reta**.
>
> Por onde passa? $(1, 2)$: $-1 + 6 - 5 = 0$. $(4, 3)$: $-4 + 9 - 5 = 0$. É a reta pelos dois pontos. Faz sentido: colocar um deles na primeira linha cria duas linhas iguais, e o determinante zera.

**12.** Um triângulo de área 6 passa por uma matriz de determinante $-3$. Que área tem depois?

> [!resposta] Ver a resolução
>
> O determinante é quanto a área é multiplicada, com um sinal. O tamanho vem do módulo:
>
> $$
> 6 \cdot \lvert -3 \rvert = 6 \cdot 3 = 18
> $$
>
> A área nova é **18**. O sinal menos diz só que a figura virou do avesso, como no espelho.
>
> Vale para o triângulo porque ele é metade de um paralelogramo, e a metade estica junto.

**13.** Calcule $\begin{vmatrix} 1 & 2 & 4 \\ 1 & 3 & 9 \\ 1 & 5 & 25 \end{vmatrix}$ sem abrir.

> [!resposta] Ver a resolução
>
> As linhas são $(1, t, t^2)$, com $t = 2$, $3$ e $5$. Esse desenho se chama Vandermonde, e o determinante é o produto de todas as diferenças, o maior índice menos o menor:
>
> $$
> (3 - 2)(5 - 2)(5 - 3) = 1 \cdot 3 \cdot 2 = 6
> $$
>
> **De onde vem:** tire a primeira linha das outras: $(0, 1, 5)$ e $(0, 3, 21)$. Abrindo, $1 \cdot 21 - 5 \cdot 3 = 6$. Bateu.

**14.** Mostre que toda matriz antissimétrica ($A^T = -A$) de tamanho 3 tem determinante zero. E de tamanho 2?

> [!resposta] Ver a resolução
>
> Duas regras: $\det A^T = \det A$, e multiplicar uma matriz $3 \times 3$ por $-1$ muda o sinal das **três** linhas, o que multiplica o determinante por $(-1)^3 = -1$.
>
> Como $A^T = -A$:
>
> $$
> \det A = \det A^T = \det(-A) = -\det A
> $$
>
> Um número igual ao próprio oposto é zero.
>
> **Tamanho 2:** agora $(-1)^2 = 1$, e a conta diz só que $\det A = \det A$. Nada obriga.
>
> Exemplo: $\begin{vmatrix} 0 & 1 \\ -1 & 0 \end{vmatrix} = 0 + 1 = 1$, que não é zero.

**15.** $A$ e $B$ são $3 \times 3$, com $\det A = 2$ e $\det B = -3$. Quanto é $\det(2A^{-1}B^T)$?

> [!resposta] Ver a resolução
>
> Separe em pedaços, porque o determinante do produto é o produto dos determinantes.
>
> O 2 multiplica as três linhas, e cada uma põe um 2 para fora: $2^3 = 8$.
>
> $\det A^{-1} = \frac{1}{\det A} = \frac{1}{2}$. $\ \det B^T = \det B = -3$.
>
> $$
> 8 \cdot \frac{1}{2} \cdot (-3) = -12
> $$
>
> Confira com matrizes diagonais: $A$ com $2, 1, 1$ e $B$ com $-3, 1, 1$. O produto tem diagonal $-3, 2, 2$, e $-3 \cdot 2 \cdot 2 = -12$.

## Muito difícil

**16.** Uma matriz $n \times n$ tem $a$ na diagonal e $b$ no resto. Ache o determinante. Teste com $a = 5$, $b = 2$, $n = 3$.

> [!resposta] Ver a resolução
>
> **Passo 1.** Some todas as linhas na primeira (isso não muda o determinante). Em cada coluna há um $a$ e $n - 1$ números $b$, então a primeira linha fica toda igual a $a + (n - 1)b$.
>
> **Passo 2.** Ponha esse número em evidência. A primeira linha vira $(1, 1, \ldots, 1)$.
>
> **Passo 3.** Tire $b$ vezes ela de cada uma das outras. Onde havia $b$ fica $0$, e onde havia $a$ fica $a - b$.
>
> Sobrou uma matriz triangular, com diagonal $1, a - b, \ldots, a - b$ ($n - 1$ vezes). O determinante é:
>
> $$
> (a - b)^{n-1}\big(a + (n - 1)b\big)
> $$
>
> **Teste:** $a = 5$, $b = 2$, $n = 3$: $3^2 \cdot (5 + 4) = 9 \cdot 9 = 81$.
>
> Direto: $5(25 - 4) - 2(10 - 4) + 2(4 - 10) = 105 - 12 - 12 = 81$.

**17.** $D_n$ é o determinante com 2 na diagonal e $-1$ logo ao lado dela, dos dois lados. Ache $D_n$.

> [!resposta] Ver a resolução
>
> Abra pela primeira linha, que só tem o 2 e o $-1$.
>
> O 2 deixa a mesma matriz com um tamanho a menos: $2D_{n-1}$.
>
> O $-1$ da casa $(1, 2)$ tem sinal $-$, e isso dá $+1$ vezes um menor. Nesse menor, a primeira coluna só tem um $-1$ no alto. Abrindo por ela, sobra $-D_{n-2}$.
>
> $$
> D_n = 2D_{n-1} - D_{n-2}
> $$
>
> Comece: $D_1 = 2$ e $D_2 = 2 \cdot 2 - (-1)(-1) = 3$. Depois $D_3 = 2 \cdot 3 - 2 = 4$ e $D_4 = 2 \cdot 4 - 3 = 5$.
>
> Parece $D_n = n + 1$, e a regra confirma: $2(n) - (n - 1) = n + 1$.
>
> Essa matriz descreve molas em fila e barras quentes.

**18.** $A$ só tem números inteiros. Quando $A^{-1}$ também só tem inteiros?

> [!resposta] Ver a resolução
>
> **Se as duas são inteiras:** os determinantes são feitos de somas e produtos de inteiros, logo são inteiros. E o produto deles é $\det(AA^{-1}) = 1$.
>
> Dois inteiros com produto 1 são $1 \cdot 1$ ou $(-1)(-1)$. Então $\det A = \pm 1$.
>
> **Ao contrário:** a inversa é a matriz dos cofatores, transposta, dividida por $\det A$. Os cofatores são inteiros. Dividir por $\pm 1$ não cria fração, e a inversa é inteira.
>
> Logo acontece **exatamente** quando $\det A = \pm 1$. Exemplo: $\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}$, de determinante 1, tem inversa $\begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}$.

**19.** Qual é o maior determinante de uma $3 \times 3$ só com $1$ e $-1$?

> [!resposta] Ver a resolução
>
> **Teto.** O determinante é o volume da caixa formada pelas linhas, que não passa do produto dos comprimentos. Cada linha mede $\sqrt{1 + 1 + 1} = \sqrt{3}$:
>
> $$
> (\sqrt{3})^3 = 3\sqrt{3} \approx 5,2
> $$
>
> **Só múltiplos de 4.** Some a primeira linha às outras duas, o que não muda o determinante. Como $\pm 1 \pm 1$ dá $0$ ou $\pm 2$, as duas linhas ficam só com números pares. Tire um 2 de cada: $2 \cdot 2 = 4$ vezes um inteiro.
>
> Múltiplo de 4 que não passa de $5,2$: no máximo **4**.
>
> **E chega lá:**
>
> $$
> \begin{vmatrix} 1 & 1 & 1 \\ 1 & -1 & 1 \\ 1 & 1 & -1 \end{vmatrix}
> $$
>
> $= 1(1 - 1) - 1(-1 - 1) + 1(1 + 1) = 0 + 2 + 2 = 4$.

**20.** 204, 527 e 255 são múltiplos de 17. Sem calcular, mostre que $\begin{vmatrix} 2 & 0 & 4 \\ 5 & 2 & 7 \\ 2 & 5 & 5 \end{vmatrix}$ também é.

> [!resposta] Ver a resolução
>
> Os números 204, 527 e 255 são as linhas lidas de uma vez: $204 = 2 \cdot 100 + 0 \cdot 10 + 4$.
>
> Some à terceira coluna 100 vezes a primeira e 10 vezes a segunda. Somar múltiplos de outras colunas não muda o determinante:
>
> $$
> \begin{vmatrix} 2 & 0 & 204 \\ 5 & 2 & 527 \\ 2 & 5 & 255 \end{vmatrix}
> $$
>
> Agora $204 = 17 \cdot 12$, $\ 527 = 17 \cdot 31$ e $255 = 17 \cdot 15$. Ponha 17 em evidência nessa coluna:
>
> $$
> 17 \begin{vmatrix} 2 & 0 & 12 \\ 5 & 2 & 31 \\ 2 & 5 & 15 \end{vmatrix}
> $$
>
> O que sobrou só tem inteiros, então é um inteiro. O determinante é 17 vezes ele: **múltiplo de 17**.
>
> Conferindo: $2(30 - 155) + 12(25 - 4) = -250 + 252 = 2$, e $17 \cdot 2 = 34$.

## Errou algum? Volte aqui

- **4 e 12:** [O que o determinante mede](/conceitos/o-que-o-determinante-mede)
- **1, 6 e 10:** [Calcular determinantes 2×2 e 3×3](/conceitos/calcular-determinantes)
- **7, 17 e 18:** [Cofatores e teorema de Laplace](/conceitos/cofatores-e-teorema-de-laplace)
- **3, 5, 11, 14, 15, 19 e 20:** [Propriedades dos determinantes](/conceitos/propriedades-dos-determinantes)
- **2, 9 e 16:** [Determinante por escalonamento](/conceitos/determinante-por-escalonamento)
- **8:** [Regra de Cramer](/conceitos/regra-de-cramer)
- **13:** [Determinante de Vandermonde](/conceitos/determinante-de-vandermonde)
