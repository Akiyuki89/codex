> [!analogia] Meia e sapato
>
> Calçar a meia e depois o sapato não é o mesmo que o sapato e depois a meia. Matrizes são **ações**, e multiplicar é fazer uma depois da outra. Por isso $AB$ e $BA$ costumam ser diferentes. E, para desfazer, comece pela última: primeiro sai o sapato.

## Um exercício feito do começo ao fim

Uma conta que não está na lista: **multiplique $A = \begin{pmatrix} 1 & 2 \\ 3 & 0 \end{pmatrix}$ por $B = \begin{pmatrix} 4 & 1 \\ 2 & 5 \end{pmatrix}$**. Cada casa do resultado é uma linha de $A$ vezes uma coluna de $B$.

```conta
Linha vezes coluna, casa por casa
\begin{pmatrix} \verde{1} & \verde{2} \\ 3 & 0 \end{pmatrix}\begin{pmatrix} \ambar{4} & 1 \\ \ambar{2} & 5 \end{pmatrix} | os tamanhos do meio batem (2 e 2), então dá para multiplicar
\verde{1} \cdot \ambar{4} + \verde{2} \cdot \ambar{2} = 8 | linha 1 com coluna 1: primeiro com primeiro, segundo com segundo, e some
1 \cdot 1 + 2 \cdot 5 = 11 | linha 1 com coluna 2: é a casa de cima, à direita
3 \cdot 4 + 0 \cdot 2 = 12 | linha 2 com coluna 1: é a casa de baixo, à esquerda
3 \cdot 1 + 0 \cdot 5 = 3 | linha 2 com coluna 2
AB = \begin{pmatrix} 8 & 11 \\ 12 & 3 \end{pmatrix} | junte as quatro casas, cada uma no seu lugar
```

## Fácil

**1.** Qual é a ordem de $\begin{pmatrix} 1 & 2 & 3 \\ 4 & 5 & 6 \end{pmatrix}$, e quem é $a_{23}$?

> [!resposta] Ver a resolução
>
> A ordem é linhas vezes colunas. Há 2 linhas e 3 colunas: $2 \times 3$.
>
> Em $a_{23}$, o primeiro índice é a linha (2) e o segundo é a coluna (3). A linha 2 é $(4, 5, 6)$, e o terceiro número dela é **6**.

**2.** Calcule $2\begin{pmatrix} 1 & 0 \\ 2 & 3 \end{pmatrix} - \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> O 2 multiplica as quatro casas. Depois, subtraia casa com casa.
>
> $$
> 2M[1 0; 2 3] = \begin{pmatrix} 2 & 0 \\ 4 & 6 \end{pmatrix}
> $$
>
> $$
> \begin{pmatrix} 2-1 & 0-1 \\ 4-1 & 6-1 \end{pmatrix} = \begin{pmatrix} 1 & -1 \\ 3 & 5 \end{pmatrix}
> $$

**3.** $A$ é $3 \times 2$ e $B$ é $2 \times 4$. De que tamanho é $AB$? E $BA$?

> [!resposta] Ver a resolução
>
> Escreva os tamanhos lado a lado. Os números do meio têm de ser iguais, e os de fora dão o tamanho do resultado.
>
> $AB$: $(3 \times 2)(2 \times 4)$. No meio, 2 e 2: pode. De fora, $3 \times 4$.
>
> $BA$: $(2 \times 4)(3 \times 2)$. No meio, 4 e 3: não batem. A linha de $B$ tem 4 números e a coluna de $A$ tem 3, e sobraria um sem par. $BA$ **não existe**.

**4.** Escreva a transposta de $\begin{pmatrix} 1 & 2 \\ 3 & 4 \\ 5 & 6 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Transpor é deitar as colunas: a primeira coluna vira a primeira linha.
>
> Coluna 1: $(1, 3, 5)$. Coluna 2: $(2, 4, 6)$.
>
> $$
> \begin{pmatrix} 1 & 3 & 5 \\ 2 & 4 & 6 \end{pmatrix}
> $$
>
> A matriz $3 \times 2$ virou $2 \times 3$. Confira uma casa: o 4 estava em linha 2, coluna 2, e continuou lá.

**5.** Qual é o traço de $\begin{pmatrix} 4 & 1 \\ 9 & -2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> O traço é a soma da diagonal que desce da esquerda para a direita. Nela estão 4 e $-2$.
>
> $4 + (-2) = 2$. O 1 e o 9 estão fora da diagonal e não entram na conta.

## Médio

**6.** Calcule $AB$ e $BA$, com $A = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$ e $B = \begin{pmatrix} 3 & 1 \\ 4 & 2 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $AB$, linha de $A$ com coluna de $B$. Linha 1: $1 \cdot 3 + 2 \cdot 4 = 11$ e $1 \cdot 1 + 2 \cdot 2 = 5$. Linha 2: $0 \cdot 3 + 1 \cdot 4 = 4$ e $0 \cdot 1 + 1 \cdot 2 = 2$.
>
> $$
> AB = \begin{pmatrix} 11 & 5 \\ 4 & 2 \end{pmatrix}
> $$
>
> $BA$, agora linha de $B$ com coluna de $A$. Linha 1: $3 \cdot 1 + 1 \cdot 0 = 3$ e $3 \cdot 2 + 1 \cdot 1 = 7$. Linha 2: $4 \cdot 1 + 2 \cdot 0 = 4$ e $4 \cdot 2 + 2 \cdot 1 = 10$.
>
> $$
> BA = \begin{pmatrix} 3 & 7 \\ 4 & 10 \end{pmatrix}
> $$
>
> São diferentes. Só o traço é o mesmo: $11 + 2 = 13$ e $3 + 10 = 13$.

**7.** Escreva $\begin{pmatrix} 1 & 4 \\ 2 & 5 \end{pmatrix}$ como uma simétrica mais uma antissimétrica.

> [!resposta] Ver a resolução
>
> Com $A^T = \begin{pmatrix} 1 & 2 \\ 4 & 5 \end{pmatrix}$, a metade da soma é sempre simétrica, e a metade da diferença é sempre antissimétrica.
>
> Soma: $A + A^T = \begin{pmatrix} 2 & 6 \\ 6 & 10 \end{pmatrix}$. A metade é $\begin{pmatrix} 1 & 3 \\ 3 & 5 \end{pmatrix}$.
>
> Diferença: $A - A^T = \begin{pmatrix} 0 & 2 \\ -2 & 0 \end{pmatrix}$. A metade é $\begin{pmatrix} 0 & 1 \\ -1 & 0 \end{pmatrix}$.
>
> Prova real, somando as duas:
>
> $$
> \begin{pmatrix} 1+0 & 3+1 \\ 3-1 & 5+0 \end{pmatrix} = \begin{pmatrix} 1 & 4 \\ 2 & 5 \end{pmatrix}
> $$

**8.** Calcule $A^2$ para $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$. O que há de estranho?

> [!resposta] Ver a resolução
>
> Multiplique $A$ por ela mesma, linha vezes coluna.
>
> Linha 1: $0 \cdot 0 + 1 \cdot 0 = 0$ e $0 \cdot 1 + 1 \cdot 0 = 0$. Linha 2 é toda zero, então dá zero também.
>
> $$
> A^2 = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}
> $$
>
> O estranho: $A$ não é zero, e ao quadrado dá **zero**. Com números, $x^2 = 0$ obriga $x = 0$.

**9.** Ache $X$ em $2X + \begin{pmatrix} 1 & 3 \\ 5 & 1 \end{pmatrix} = 3\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Trate $X$ como a letra de uma equação comum. O lado direito é $\begin{pmatrix} 3 & 3 \\ 3 & 3 \end{pmatrix}$.
>
> Passe a matriz da esquerda para lá, subtraindo casa com casa:
>
> $$
> 2X = \begin{pmatrix} 3-1 & 3-3 \\ 3-5 & 3-1 \end{pmatrix} = \begin{pmatrix} 2 & 0 \\ -2 & 2 \end{pmatrix}
> $$
>
> Divida cada casa por 2: $X = \begin{pmatrix} 1 & 0 \\ -1 & 1 \end{pmatrix}$.
>
> Prova real na casa de baixo, à esquerda: $2 \cdot (-1) + 5 = 3$.

**10.** Dois clientes compram $\begin{pmatrix} 2 & 1 & 0 \\ 0 & 3 & 1 \end{pmatrix}$ (canetas, cadernos, mochilas), com preços 5, 10 e 20. Quanto paga cada um?

> [!resposta] Ver a resolução
>
> Cada linha é um cliente, e os preços ficam em coluna. Multiplicar é fazer quantidade vezes preço e somar.
>
> Cliente 1: $2 \cdot 5 + 1 \cdot 10 + 0 \cdot 20 = 20$. Cliente 2: $0 \cdot 5 + 3 \cdot 10 + 1 \cdot 20 = 50$.
>
> $$
> \begin{pmatrix} 2 & 1 & 0 \\ 0 & 3 & 1 \end{pmatrix}\begin{pmatrix} 5 \\ 10 \\ 20 \end{pmatrix} = \begin{pmatrix} 20 \\ 50 \end{pmatrix}
> $$
>
> O primeiro paga R\$ 20 e o segundo, R\$ 50.

## Difícil

**11.** Quando vale $(A + B)^2 = A^2 + 2AB + B^2$?

> [!resposta] Ver a resolução
>
> Ao quadrado é a soma vezes ela mesma. Distribua **sem trocar a ordem** de nenhum produto:
>
> $$
> (A + B)(A + B) = A^2 + AB + BA + B^2
> $$
>
> A fórmula da escola junta $AB + BA$ em $2AB$. Compare as duas: $AB + BA = 2AB$.
>
> Tire $AB$ dos dois lados: sobra $BA = AB$. A fórmula vale só quando as matrizes **comutam**.
>
> Por exemplo, sempre vale com $B = I$, porque $AI = IA$.

**12.** Ache $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}^n$.

> [!resposta] Ver a resolução
>
> Chame a matriz de $A$ e calcule as primeiras potências.
>
> $$
> A^2 = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix} = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}
> $$
>
> No canto de cima: $1 \cdot 1 + 1 \cdot 1 = 2$. O resto não muda.
>
> Agora suponha que $A^n$ tenha $n$ no canto, e multiplique mais uma vez por $A$: o canto vira $1 \cdot 1 + n \cdot 1 = n + 1$. Cada multiplicação soma 1.
>
> Como a conta começa em 1 e sobe de 1 em 1, vale para todo $n$: $A^n = \begin{pmatrix} 1 & n \\ 0 & 1 \end{pmatrix}$.

**13.** Que matrizes $2 \times 2$ comutam com $D = \begin{pmatrix} 1 & 0 \\ 0 & 2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> Use $X = \begin{pmatrix} a & b \\ c & d \end{pmatrix}$ com letras e faça os dois produtos.
>
> $$
> XD = \begin{pmatrix} a & 2b \\ c & 2d \end{pmatrix}
> $$
>
> $$
> DX = \begin{pmatrix} a & b \\ 2c & 2d \end{pmatrix}
> $$
>
> $XD$ dobrou a segunda coluna, e $DX$ dobrou a segunda linha. Para serem iguais, compare casa com casa.
>
> Em cima, à direita: $2b = b$, então $b = 0$. Embaixo, à esquerda: $c = 2c$, então $c = 0$. As outras duas já são iguais, e $a$ e $d$ ficam livres.
>
> Só as **diagonais** comutam com $D$.

**14.** Existem matrizes com $AB - BA = I$?

> [!resposta] Ver a resolução
>
> Use o traço, que é a soma da diagonal. Ele tem duas propriedades: o traço da diferença é a diferença dos traços, e $\operatorname{tr}(AB) = \operatorname{tr}(BA)$, mesmo quando $AB \ne BA$.
>
> Lado esquerdo:
>
> $$
> \operatorname{tr}(AB - BA) = \operatorname{tr}(AB) - \operatorname{tr}(BA) = 0
> $$
>
> Lado direito: a identidade $n \times n$ tem $n$ números 1 na diagonal, e o traço é $n$.
>
> Teria de ser $0 = n$, e isso não acontece. **Não existem.** (Na física quântica essa igualdade vale, mas com matrizes infinitas.)

**15.** Mostre que, se $A^TA = 0$ (com números reais), então $A = 0$.

> [!resposta] Ver a resolução
>
> Olhe a diagonal de $A^TA$. A casa $(j, j)$ é a linha $j$ de $A^T$ vezes a coluna $j$ de $A$, e as duas são a mesma lista de números:
>
> $$
> (A^TA)_{jj} = a_{1j}^2 + a_{2j}^2 + \cdots + a_{nj}^2
> $$
>
> Como $A^TA = 0$, essa soma vale zero.
>
> Quadrado de número real nunca é negativo, então nada pode cancelar nada: cada $a_{ij}^2$ tem de ser zero, e cada $a_{ij}$ também.
>
> Isso vale para todas as colunas, logo $A = 0$.

## Muito difícil

**16.** Que matrizes comutam com **todas** as matrizes?

> [!resposta] Ver a resolução
>
> Seja $X$ uma matriz que comuta com todas. Teste-a contra matrizes bem escolhidas.
>
> **Passo 1.** Seja $E_i$ a matriz com um só 1, na casa $i$ da diagonal. $E_iX$ guarda só a **linha** $i$ de $X$, e $XE_i$ guarda só a **coluna** $i$. Para serem iguais, tudo que está na linha $i$ fora da diagonal tem de ser zero. Fazendo isso para cada $i$, $X$ é **diagonal**.
>
> **Passo 2.** Seja $P$ a matriz que troca as linhas 1 e 2. Na casa $(1, 2)$, $PX$ tem $x_{22}$ e $XP$ tem $x_{11}$. Logo $x_{11} = x_{22}$. Repita com outras trocas: a diagonal é toda igual a um número $k$.
>
> Sobra $X = kI$. E ela serve mesmo: $(kI)B = kB = B(kI)$. Só os **múltiplos da identidade**.

**17.** $A^2 = I$ obriga $A = \pm I$? Ache todas as $2 \times 2$ de traço zero com $A^2 = I$.

> [!resposta] Ver a resolução
>
> **Não obriga.** Monte uma matriz de traço zero, com a diagonal $a$ e $-a$, e eleve ao quadrado.
>
> $$
> \begin{pmatrix} a & b \\ c & -a \end{pmatrix}^2 = \begin{pmatrix} a^2+bc & ab-ab \\ ca-ac & bc+a^2 \end{pmatrix}
> $$
>
> Fora da diagonal tudo cancela, e a diagonal se repete: $A^2 = (a^2 + bc)I$.
>
> Para dar $I$, falta $a^2 + bc = 1$. Há infinitas escolhas.
>
> $a = 0$, $b = c = 1$ dá $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$. $\ a = 1$, $b = 7$, $c = 0$ dá $\begin{pmatrix} 1 & 7 \\ 0 & -1 \end{pmatrix}$.
>
> São os **espelhos**: refletir duas vezes volta ao começo.

**18.** Ache $\begin{pmatrix} A & I \\ 0 & I \end{pmatrix}^n$ em blocos. Para que serve?

> [!resposta] Ver a resolução
>
> Com blocos a regra é a mesma, linha vezes coluna, sem trocar a ordem. Ao quadrado:
>
> em cima, à esquerda, $A \cdot A + I \cdot 0 = A^2$. Em cima, à direita, $A \cdot I + I \cdot I = A + I$. Embaixo fica $0$ e $I$.
>
> $$
> \begin{pmatrix} A^2 & A+I \\ 0 & I \end{pmatrix}
> $$
>
> Multiplique mais uma vez pela matriz original: o canto vira $A(A + I) + I = A^2 + A + I$. A cada passo, tudo ganha um $A$ e entra um $I$ novo. Em geral:
>
> $$
> \begin{pmatrix} A^n & I+A+\cdots+A^{n-1} \\ 0 & I \end{pmatrix}
> $$
>
> **Serve** para somar potências com poucas contas: elevando ao quadrado 10 vezes, chega-se a $n = 1024$.

**19.** $J$ é a matriz $n \times n$ toda de 1. Ache a inversa de $I + J$.

> [!resposta] Ver a resolução
>
> Primeiro, $J^2$. Cada casa é uma linha de 1 vezes uma coluna de 1, com $n$ parcelas: dá $n$. Então $J^2 = nJ$.
>
> Tente uma inversa com a mesma cara, $I + cJ$, e descubra o $c$. Distribua:
>
> $$
> (I + J)(I + cJ) = I + cJ + J + cJ^2
> $$
>
> $$
> = I + (c + 1 + cn)J
> $$
>
> Para dar $I$, o parêntese tem de ser zero: $c(n + 1) = -1$, então $c = -\frac{1}{n + 1}$.
>
> Inversa: $I - \frac{J}{n + 1}$. Confira com $n = 1$: $I + J = 2$, e a fórmula dá $1 - \frac{1}{2} = \frac{1}{2}$.

**20.** Se $N^3 = 0$, mostre que $(I - N)^{-1} = I + N + N^2$. Use para inverter $\begin{pmatrix} 1 & -1 & -2 \\ 0 & 1 & -3 \\ 0 & 0 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Distribua, multiplicando tudo por $I$ e depois por $-N$:
>
> $$
> (I - N)(I + N + N^2)
> $$
>
> $$
> = I + N + N^2 - N - N^2 - N^3
> $$
>
> $N$ cancela com $-N$, e $N^2$ com $-N^2$. Sobra $I - N^3$, que é $I$, porque $N^3 = 0$.
>
> **Uso.** A matriz dada é $I - N$, com os sinais trocados fora da diagonal: $N = \begin{pmatrix} 0 & 1 & 2 \\ 0 & 0 & 3 \\ 0 & 0 & 0 \end{pmatrix}$.
>
> $N^2$ só tem uma casa diferente de zero, linha 1 com coluna 3: $0 \cdot 2 + 1 \cdot 3 + 2 \cdot 0 = 3$. E $N^3 = 0$.
>
> Some $I + N + N^2$. O canto de cima, à direita, é $2 + 3 = 5$:
>
> $$
> \begin{pmatrix} 1 & 1 & 5 \\ 0 & 1 & 3 \\ 0 & 0 & 1 \end{pmatrix}
> $$
>
> É a soma da PG, com matrizes.

## Errou algum? Volte aqui

- **1:** [O que é uma matriz](/conceitos/o-que-e-uma-matriz)
- **7:** [Tipos de matrizes](/conceitos/tipos-de-matrizes)
- **2:** [Soma e múltiplo de matrizes](/conceitos/soma-e-multiplo-de-matrizes)
- **3, 6, 10 e 12:** [Multiplicação de matrizes](/conceitos/multiplicacao-de-matrizes)
- **8, 11, 13, 16, 17, 19 e 20:** [Propriedades das operações com matrizes](/conceitos/propriedades-das-operacoes-com-matrizes)
- **4 e 15:** [Matriz transposta](/conceitos/matriz-transposta)
- **5 e 14:** [Traço de uma matriz](/conceitos/traco-de-uma-matriz)
- **18:** [Matrizes em blocos](/conceitos/matrizes-em-blocos)
- **9:** [Equações com matrizes](/conceitos/equacoes-com-matrizes)
