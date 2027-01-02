> [!analogia] A fechadura de segredo
>
> Mexer com uma matriz cheia é como abrir um cofre girando tudo junto. Diagonalizar é achar o ângulo em que cada disco gira **sozinho**. Aí cada número segue a própria vida: elevar a 100 é elevar cada um a 100. O trabalho é entrar na base certa, fazer o fácil e voltar.

## Um exercício feito do começo ao fim

Uma potência que não está na lista: **calcule $A^4$ para $A = \begin{pmatrix} 1 & 2 \\ 2 & 1 \end{pmatrix}$ usando $A = PDP^{-1}$.**

```conta
Entrar na base certa, elevar e voltar
\lambda^2 - 2\lambda - 3 = 0 | traço 2 e determinante $1 - 4 = -3$
\lambda = 3 \text{ em } (1, 1), \quad \lambda = -1 \text{ em } (1, -1) | confira: $(1 + 2,\ 2 + 1) = (3, 3)$ e $(1 - 2,\ 2 - 1) = (-1, 1)$
P = \begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix}, \quad D = \begin{pmatrix} 3 & 0 \\ 0 & -1 \end{pmatrix} | autovetores em colunas, autovalores na mesma ordem
P^{-1} = \frac{1}{2}\begin{pmatrix} 1 & 1 \\ 1 & -1 \end{pmatrix} | determinante $-2$: troque a diagonal, mude os sinais e divida
A^4 = PD^4P^{-1} | em $PDP^{-1}PDP^{-1}\cdots$, cada $P^{-1}P$ do meio vira $I$
D^4 = \begin{pmatrix} 81 & 0 \\ 0 & 1 \end{pmatrix} | na diagonal, cada número se eleva sozinho: $3^4$ e $(-1)^4$
PD^4 = \begin{pmatrix} 81 & 1 \\ 81 & -1 \end{pmatrix} | cada coluna de $P$ vezes o seu número
A^4 = \frac{1}{2}\begin{pmatrix} 82 & 80 \\ 80 & 82 \end{pmatrix} = \begin{pmatrix} 41 & 40 \\ 40 & 41 \end{pmatrix} | linha vezes coluna com $P^{-1}$: $81 + 1 = 82$ e $81 - 1 = 80$
```

## Fácil

**1.** $\begin{pmatrix} 2 & 5 \\ 0 & 3 \end{pmatrix}$ é diagonalizável?

> [!resposta] Ver a resolução
>
> É triangular: os autovalores estão na diagonal, 2 e 3.
>
> São 2 autovalores diferentes em uma matriz $2 \times 2$, e autovetores de autovalores diferentes são independentes. Há base deles: **sim**.
>
> Eles são $(1, 0)$ e $(5, 1)$. Confira o segundo: $(2 \cdot 5 + 5,\ 3) = (15, 3) = 3(5, 1)$.

**2.** E $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> O único autovalor é 2. Ache os autovetores:
>
> $$
> A - 2I = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}
> $$
>
> A primeira linha diz $y = 0$. Sobra só a reta de $(1, 0)$.
>
> Para diagonalizar no plano é preciso **dois** autovetores independentes, e só há um. **Não** é diagonalizável.

**3.** $A = PDP^{-1}$, com autovalores 4 e 1. Quem é $D$?

> [!resposta] Ver a resolução
>
> $D$ guarda os autovalores na diagonal e zero no resto:
>
> $$
> D = \begin{pmatrix} 4 & 0 \\ 0 & 1 \end{pmatrix}
> $$
>
> A ordem acompanha $P$: se a primeira coluna de $P$ é o autovetor do 4, o 4 vem primeiro. Trocar as colunas de $P$ troca os números de $D$.

**4.** Calcule $\begin{pmatrix} 2 & 0 \\ 0 & 3 \end{pmatrix}^4$.

> [!resposta] Ver a resolução
>
> Na matriz diagonal, cada número se multiplica sozinho, porque os zeros apagam os cruzamentos.
>
> $2^4 = 2 \cdot 2 \cdot 2 \cdot 2 = 16$ e $3^4 = 81$:
>
> $$
> \begin{pmatrix} 16 & 0 \\ 0 & 81 \end{pmatrix}
> $$

**5.** $\begin{pmatrix} 1 & 7 \\ 7 & -5 \end{pmatrix}$ é diagonalizável? Responda sem contas.

> [!resposta] Ver a resolução
>
> Olhe os dois números fora da diagonal: 7 e 7. A matriz é igual à transposta, ou seja, **simétrica**.
>
> O teorema espectral garante: toda simétrica real é diagonalizável, com autovetores perpendiculares. **Sim**, sem calcular nada.

## Médio

**6.** Diagonalize $\begin{pmatrix} 4 & 1 \\ 2 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Traço 7 e determinante 10: $\lambda^2 - 7\lambda + 10 = 0$, com raízes 5 e 2.
>
> $\lambda = 5$: $-x + y = 0$, vetor $(1, 1)$. $\ \lambda = 2$: $2x + y = 0$, vetor $(1, -2)$.
>
> Autovetores em colunas, autovalores na mesma ordem:
>
> $$
> P = \begin{pmatrix} 1 & 1 \\ 1 & -2 \end{pmatrix}, \quad D = \begin{pmatrix} 5 & 0 \\ 0 & 2 \end{pmatrix}
> $$
>
> Prova real: $AP = PD$. As colunas de $AP$ são $(5, 5)$ e $(2, -4)$, iguais às de $PD$.

**7.** Com ela, ache $A^n(1, 0)$.

> [!resposta] Ver a resolução
>
> Escreva $(1, 0) = a(1, 1) + b(1, -2)$: $a + b = 1$ e $a - 2b = 0$.
>
> Da segunda, $a = 2b$. Na primeira, $3b = 1$: $b = \frac{1}{3}$ e $a = \frac{2}{3}$.
>
> Cada vez que se aplica $A$, a primeira parte é multiplicada por 5 e a segunda por 2. Depois de $n$ vezes:
>
> $$
> \frac{2 \cdot 5^n}{3}(1, 1) + \frac{2^n}{3}(1, -2)
> $$
>
> Prova real com $n = 1$: $\frac{10}{3} + \frac{2}{3} = 4$ e $\frac{10}{3} - \frac{4}{3} = 2$. É a primeira coluna de $A$, $(4, 2)$.

**8.** Escreva $\begin{pmatrix} 2 & 2 \\ 2 & 5 \end{pmatrix}$ com autovetores ortonormais.

> [!resposta] Ver a resolução
>
> Traço 7 e determinante $10 - 4 = 6$: $\lambda^2 - 7\lambda + 6 = 0$, com raízes 6 e 1.
>
> $\lambda = 6$: $-4x + 2y = 0$, então $y = 2x$: $(1, 2)$. $\ \lambda = 1$: $x + 2y = 0$: $(-2, 1)$.
>
> São perpendiculares, como o teorema promete: $1 \cdot (-2) + 2 \cdot 1 = 0$. Os dois medem $\sqrt{5}$, então divida por ele:
>
> $$
> Q = \frac{1}{\sqrt{5}}\begin{pmatrix} 1 & -2 \\ 2 & 1 \end{pmatrix}
> $$
>
> $$
> A = Q \begin{pmatrix} 6 & 0 \\ 0 & 1 \end{pmatrix} Q^T
> $$
>
> Prova real na primeira casa: $\frac{6 \cdot 1 + 1 \cdot 4}{5} = 2$.

**9.** Calcule $\begin{pmatrix} 2 & 1 \\ 0 & 2 \end{pmatrix}^5$.

> [!resposta] Ver a resolução
>
> Ela não é diagonalizável, mas se separa em $2I + N$, com $N = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ e $N^2 = 0$.
>
> $2I$ comuta com tudo, então vale o binômio. Os termos com $N^2$ em diante somem:
>
> $$
> (2I + N)^5 = 2^5I + 5 \cdot 2^4N
> $$
>
> $2^5 = 32$ e $5 \cdot 16 = 80$:
>
> $$
> \begin{pmatrix} 32 & 80 \\ 0 & 32 \end{pmatrix}
> $$
>
> Prova real com expoente 2: $4I + 4N = \begin{pmatrix} 4 & 4 \\ 0 & 4 \end{pmatrix}$, e multiplicando direto, o canto é $2 \cdot 1 + 1 \cdot 2 = 4$.

**10.** $\begin{pmatrix} 2 & i \\ -i & 2 \end{pmatrix}$ é hermitiana? Ache os autovalores.

> [!resposta] Ver a resolução
>
> Hermitiana é ser igual à transposta conjugada. Transponha: $i$ e $-i$ trocam de lugar. Conjugue: cada um troca de sinal e volta ao que era. Deu a mesma matriz: **sim**.
>
> Traço: $2 + 2 = 4$. Determinante: $2 \cdot 2 - (i)(-i)$. Como $i \cdot (-i) = -i^2 = 1$, dá $4 - 1 = 3$.
>
> $$
> \lambda^2 - 4\lambda + 3 = 0
> $$
>
> Soma 4 e produto 3: $3$ e $1$. São reais, embora a matriz seja complexa. Toda hermitiana é assim.

## Difícil

**11.** Calcule $e^A$ para $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> A exponencial é a série $e^A = I + A + \frac{A^2}{2!} + \frac{A^3}{3!} + \cdots$
>
> Aqui $A^2 = \begin{pmatrix} 0 & 0 \\ 0 & 0 \end{pmatrix}$, e todas as potências seguintes também são zero. A série para no segundo termo:
>
> $$
> e^A = I + A = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}
> $$

**12.** Calcule $e^{tA}$ para $A = \begin{pmatrix} 0 & -1 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Calcule as potências: $A^2 = -I$, $\ A^3 = A^2A = -A$ e $A^4 = I$. Depois repete.
>
> Ponha na série, separando o que tem $I$ do que tem $A$:
>
> $$
> \left(1 - \frac{t^2}{2!} + \frac{t^4}{4!} - \cdots\right)I
> $$
>
> $$
> + \left(t - \frac{t^3}{3!} + \frac{t^5}{5!} - \cdots\right)A
> $$
>
> O primeiro parêntese é a série do cosseno, e o segundo, a do seno:
>
> $$
> e^{tA} = \begin{pmatrix} \cos t & -\operatorname{sen} t \\ \operatorname{sen} t & \cos t \end{pmatrix}
> $$
>
> É a matriz do giro de ângulo $t$. Girar sem parar: a versão matricial de $e^{it}$.

**13.** Resolva $x' = 4x + y$, $\ y' = 2x + 3y$, com $x(0) = 3$ e $y(0) = 0$.

> [!resposta] Ver a resolução
>
> O sistema é $\vec{x}\,' = A\vec{x}$, com a matriz do exercício 6. Em cada autovetor, a solução cresce como $e^{\lambda t}$.
>
> Escreva o começo nos autovetores: $(3, 0) = a(1, 1) + b(1, -2)$. De $a - 2b = 0$ e $a + b = 3$ vêm $b = 1$ e $a = 2$.
>
> Cada parte segue a própria vida:
>
> $$
> \vec{x}(t) = 2e^{5t}(1, 1) + e^{2t}(1, -2)
> $$
>
> Casa a casa: $x = 2e^{5t} + e^{2t}$ e $y = 2e^{5t} - 2e^{2t}$.
>
> Prova real em $t = 0$: $x' = 10 + 2 = 12$, e a equação pede $4 \cdot 3 + 0 = 12$.
>
> Com o tempo, $e^{5t}$ domina, e tudo segue a direção $(1, 1)$.

**14.** Para que $k$ são diagonalizáveis $\begin{pmatrix} 1 & k \\ 0 & 1 \end{pmatrix}$ e $\begin{pmatrix} 1 & k \\ 0 & 2 \end{pmatrix}$?

> [!resposta] Ver a resolução
>
> **Primeira.** O único autovalor é 1. Os autovetores cumprem $(A - I)\vec{v} = \vec{0}$, que diz $ky = 0$.
>
> Se $k \ne 0$, $y = 0$: uma direção só, e não dá base. Se $k = 0$, a matriz é $I$, já diagonal. Só com **$k = 0$**.
>
> **Segunda.** Autovalores 1 e 2, diferentes para qualquer $k$. Dois autovalores diferentes dão dois autovetores independentes: **sempre**. Eles são $(1, 0)$ e $(k, 1)$.

**15.** Ache uma matriz $B$ com $B^2 = \begin{pmatrix} 5 & 4 \\ 4 & 5 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Diagonalize, tire a raiz na diagonal e volte.
>
> Traço 10 e determinante $25 - 16 = 9$: autovalores 9, em $(1, 1)$, e 1, em $(1, -1)$.
>
> Tire as raízes: 3 e 1. Procure $B$ com 3 em $(1, 1)$ e 1 em $(1, -1)$. Pela simetria, $B = \begin{pmatrix} a & b \\ b & a \end{pmatrix}$, com $a + b = 3$ e $a - b = 1$. Logo $a = 2$ e $b = 1$.
>
> $$
> B = \begin{pmatrix} 2 & 1 \\ 1 & 2 \end{pmatrix}
> $$
>
> Prova real: $2 \cdot 2 + 1 \cdot 1 = 5$ e $2 \cdot 1 + 1 \cdot 2 = 4$.
>
> Trocando os sinais das raízes, $\pm 3$ e $\pm 1$, há outras três.

## Muito difícil

**16.** $\lambda = 2$ é o único autovalor de $A$, que é $5 \times 5$. Os postos de $A - 2I$, $(A - 2I)^2$ e $(A - 2I)^3$ são 3, 1 e 0. Ache os blocos de Jordan.

> [!resposta] Ver a resolução
>
> Nulidade é 5 menos o posto: $5 - 3 = 2$, $\ 5 - 1 = 4$ e $5 - 0 = 5$.
>
> **Quantos blocos?** Cada bloco dá um autovetor, e a nulidade de $A - 2I$ conta os autovetores: **2** blocos.
>
> **Quantos têm tamanho 2 ou mais?** A subida da nulidade, $4 - 2 = 2$: os dois.
>
> **Quantos têm tamanho 3 ou mais?** A subida seguinte, $5 - 4 = 1$: um só.
>
> Um bloco de tamanho **3** e outro de tamanho **2**. A soma confere: $3 + 2 = 5$.

**17.** Mostre que $\det(e^A) = e^{\operatorname{tr}(A)}$ quando $A$ é diagonalizável. O que diz sobre $\vec{x}\,' = A\vec{x}$ com traço zero?

> [!resposta] Ver a resolução
>
> Escreva $A = PDP^{-1}$. Na série da exponencial, $P$ e $P^{-1}$ saem para fora: $e^A = Pe^DP^{-1}$.
>
> No determinante, $\det P \cdot \det P^{-1} = 1$, e sobra $\det e^D$. Essa matriz é diagonal, com $e^{\lambda_1}, e^{\lambda_2}, \ldots$:
>
> $$
> \det e^A = e^{\lambda_1}e^{\lambda_2}\cdots = e^{\lambda_1 + \lambda_2 + \cdots}
> $$
>
> A soma dos autovalores é o traço: $\det(e^A) = e^{\operatorname{tr}(A)}$.
>
> **Traço zero:** a solução é $\vec{x}(t) = e^{tA}\vec{x}(0)$, e $\det(e^{tA}) = e^{0} = 1$. O determinante é quanto o volume muda.
>
> A nuvem de pontos muda de forma, mas **não de volume**, como um fluido que não se comprime.

**18.** $e^{A+B} = e^Ae^B$ vale sempre? Teste $A = \begin{pmatrix} 0 & 1 \\ 0 & 0 \end{pmatrix}$ e $B = \begin{pmatrix} 0 & 0 \\ 1 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Cada uma tem quadrado zero, e a série para cedo: $e^A = I + A$ e $e^B = I + B$. Multiplique:
>
> $$
> \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 1 & 0 \\ 1 & 1 \end{pmatrix} = \begin{pmatrix} 2 & 1 \\ 1 & 1 \end{pmatrix}
> $$
>
> Agora $S = A + B = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$, que cumpre $S^2 = I$. Na série, as potências pares dão $I$ e as ímpares dão $S$:
>
> $$
> e^S = \cosh 1 \cdot I + \operatorname{senh} 1 \cdot S
> $$
>
> $$
> \approx \begin{pmatrix} 1,54 & 1,18 \\ 1,18 & 1,54 \end{pmatrix}
> $$
>
> São diferentes: **não** vale sempre. Vale quando $AB = BA$, e aqui $AB = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$ e $BA = \begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}$.
>
> A ordem das ações deixa marca.

**19.** Prove que autovetores de uma simétrica, com autovalores diferentes, são perpendiculares.

> [!resposta] Ver a resolução
>
> Sejam $A\vec{u} = \lambda\vec{u}$ e $A\vec{v} = \mu\vec{v}$, com $\lambda \ne \mu$ e $A^T = A$.
>
> Calcule $A\vec{u} \cdot \vec{v}$ de dois jeitos. **Direto:** $A\vec{u} \cdot \vec{v} = \lambda(\vec{u} \cdot \vec{v})$.
>
> **Passando $A$ para o outro lado:** em geral, $A\vec{u} \cdot \vec{v} = \vec{u} \cdot A^T\vec{v}$. Como $A^T = A$, isso é $\vec{u} \cdot A\vec{v} = \mu(\vec{u} \cdot \vec{v})$.
>
> Iguale e junte:
>
> $$
> (\lambda - \mu)(\vec{u} \cdot \vec{v}) = 0
> $$
>
> O primeiro fator não é zero. Então $\vec{u} \cdot \vec{v} = 0$: são perpendiculares.

**20.** Escreva a matriz do exercício 8 como soma de projeções e use para achar $A^n$.

> [!resposta] Ver a resolução
>
> Cada autovetor dá uma projeção, $P = \frac{\vec{v}\vec{v}^{\,T}}{\vec{v} \cdot \vec{v}}$. Com $(1, 2)$ e $(-2, 1)$, os dois com $\vec{v} \cdot \vec{v} = 5$:
>
> $$
> P_1 = \frac{1}{5}\begin{pmatrix} 1 & 2 \\ 2 & 4 \end{pmatrix}, \quad P_2 = \frac{1}{5}\begin{pmatrix} 4 & -2 \\ -2 & 1 \end{pmatrix}
> $$
>
> Some com os pesos 6 e 1. Primeira casa: $\frac{6 + 4}{5} = 2$. Fora da diagonal: $\frac{12 - 2}{5} = 2$. Última: $\frac{24 + 1}{5} = 5$. Deu $A = 6P_1 + P_2$.
>
> **Potência.** Projetar duas vezes é projetar uma, $P_1^2 = P_1$. Projetar em direções perpendiculares dá zero, $P_1P_2 = 0$. Então em $(6P_1 + P_2)^2$ os cruzados somem:
>
> $$
> A^2 = 36P_1 + P_2, \quad A^n = 6^nP_1 + P_2
> $$
>
> Vale para qualquer função: $\sqrt{A} = \sqrt{6}P_1 + P_2$. Uma simétrica é uma lista de **sombras** com pesos.

## Errou algum? Volte aqui

- **1, 2 e 14:** [Quando dá para diagonalizar](/conceitos/quando-da-para-diagonalizar)
- **3 e 6:** [Diagonalizar uma matriz, passo a passo](/conceitos/diagonalizar-uma-matriz)
- **4, 7 e 15:** [Potências de matrizes](/conceitos/potencias-de-matrizes)
- **5, 8, 19 e 20:** [Matrizes simétricas e o teorema espectral](/conceitos/teorema-espectral)
- **10:** [Matrizes hermitianas e unitárias](/conceitos/matrizes-hermitianas-e-unitarias)
- **9 e 16:** [Forma de Jordan](/conceitos/forma-de-jordan)
- **11, 12, 13, 17 e 18:** [Exponencial de uma matriz](/conceitos/exponencial-de-uma-matriz)
