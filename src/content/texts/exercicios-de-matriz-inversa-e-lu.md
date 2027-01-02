> [!analogia] O botão desfazer
>
> A inversa é o “desfazer” do editor de texto. Se $A$ aumentou, $A^{-1}$ diminui; se girou, desgira. Mas há ações sem volta: amassar tudo em uma linha apaga informação, e nenhum botão devolve. Essas são as matrizes com determinante **zero**.

## Um exercício feito do começo ao fim

Uma inversa que não está na lista: **ache a inversa de $A = \begin{pmatrix} 3 & 1 \\ 4 & 2 \end{pmatrix}$**. A receita do tamanho $2 \times 2$ é trocar a diagonal, mudar o sinal dos outros dois e dividir pelo determinante.

```conta
Inverter e conferir
\det A = 3 \cdot 2 - 1 \cdot 4 = 2 | diagonal menos a outra diagonal; não deu zero, então a inversa existe
\begin{pmatrix} 2 & -1 \\ -4 & 3 \end{pmatrix} | troque 3 e 2 de lugar; 1 e 4 ficam onde estão, com o sinal mudado
A^{-1} = \frac{1}{2}\begin{pmatrix} 2 & -1 \\ -4 & 3 \end{pmatrix} | divida tudo pelo determinante
A^{-1} = \begin{pmatrix} 1 & -\frac{1}{2} \\ -2 & \frac{3}{2} \end{pmatrix} | cada casa dividida por 2
3 \cdot 1 + 1 \cdot (-2) = 1 | prova real: linha 1 de $A$ com coluna 1 da inversa
3 \cdot (-\tfrac{1}{2}) + 1 \cdot \tfrac{3}{2} = 0 | linha 1 com coluna 2
AA^{-1} = \begin{pmatrix} 1 & 0 \\ 0 & 1 \end{pmatrix} | a linha 2 dá 0 e 1 do mesmo jeito: é a identidade
```

## Fácil

**1.** Ache a inversa de $\begin{pmatrix} 2 & 1 \\ 5 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Determinante: $2 \cdot 3 - 1 \cdot 5 = 1$. Não é zero, então há inversa.
>
> Troque 2 e 3 de lugar, mude o sinal do 1 e do 5, e divida por 1, que não muda nada:
>
> $$
> \begin{pmatrix} 3 & -1 \\ -5 & 2 \end{pmatrix}
> $$
>
> Prova real, linha 1 com coluna 1: $2 \cdot 3 + 1 \cdot (-5) = 1$. Linha 1 com coluna 2: $2 \cdot (-1) + 1 \cdot 2 = 0$.

**2.** $\begin{pmatrix} 4 & 2 \\ 2 & 1 \end{pmatrix}$ tem inversa?

> [!resposta] Ver a resolução
>
> Calcule o determinante: $4 \cdot 1 - 2 \cdot 2 = 0$.
>
> Para inverter seria preciso dividir por ele, e por zero não se divide: **não** tem inversa.
>
> O motivo no desenho: a primeira linha é o dobro da segunda, e a matriz amassa o plano em uma reta. Por exemplo, $(1, -2)$ vai para $(4 - 4,\ 2 - 2) = (0, 0)$, igual ao zero. Não há como voltar.

**3.** Ache a inversa de $\begin{pmatrix} 2 & 0 \\ 0 & -4 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Essa matriz multiplica a primeira casa por 2 e a segunda por $-4$. Para desfazer, multiplique por $\frac{1}{2}$ e por $-\frac{1}{4}$.
>
> $$
> \begin{pmatrix} \frac{1}{2} & 0 \\ 0 & -\frac{1}{4} \end{pmatrix}
> $$
>
> Prova real: $2 \cdot \frac{1}{2} = 1$ e $-4 \cdot \left(-\frac{1}{4}\right) = 1$.

**4.** Que matriz faz $L_2 \to L_2 - 2L_1$ em matrizes de 2 linhas?

> [!resposta] Ver a resolução
>
> Faça a jogada na identidade, e ela vira a matriz da jogada. $L_2 - 2L_1 = (0, 1) - 2(1, 0) = (-2, 1)$:
>
> $$
> \begin{pmatrix} 1 & 0 \\ -2 & 1 \end{pmatrix}
> $$
>
> Teste em $\begin{pmatrix} 1 & 3 \\ 2 & 7 \end{pmatrix}$: a linha 2 do produto é $-2(1, 3) + (2, 7) = (0, 1)$, que é $L_2 - 2L_1$.

**5.** $A^{-1} = \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}$. Resolva $A\vec{x} = (3, 4)$.

> [!resposta] Ver a resolução
>
> Multiplique $A\vec{x} = \vec{b}$ por $A^{-1}$ à esquerda. Como $A^{-1}A = I$, sobra $\vec{x} = A^{-1}\vec{b}$.
>
> $$
> \begin{pmatrix} 1 & 2 \\ 0 & 1 \end{pmatrix}\begin{pmatrix} 3 \\ 4 \end{pmatrix} = \begin{pmatrix} 3 + 8 \\ 0 + 4 \end{pmatrix} = \begin{pmatrix} 11 \\ 4 \end{pmatrix}
> $$
>
> Prova real: $A$ é a inversa de $A^{-1}$, isto é, $\begin{pmatrix} 1 & -2 \\ 0 & 1 \end{pmatrix}$. Aplicada em $(11, 4)$, dá $(11 - 8,\ 4) = (3, 4)$.

## Médio

**6.** Ache a inversa de $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ e confira.

> [!resposta] Ver a resolução
>
> Determinante: $1 \cdot 4 - 2 \cdot 3 = -2$.
>
> Troque 1 e 4 de lugar e mude o sinal do 2 e do 3. Depois multiplique tudo por $-\frac{1}{2}$:
>
> $$
> -\frac{1}{2}\begin{pmatrix} 4 & -2 \\ -3 & 1 \end{pmatrix} = \begin{pmatrix} -2 & 1 \\ \frac{3}{2} & -\frac{1}{2} \end{pmatrix}
> $$
>
> **Conferência**, as quatro casas de $AA^{-1}$:
>
> linha 1: $1 \cdot (-2) + 2 \cdot \frac{3}{2} = 1$ e $1 \cdot 1 + 2 \cdot \left(-\frac{1}{2}\right) = 0$.
>
> linha 2: $3 \cdot (-2) + 4 \cdot \frac{3}{2} = 0$ e $3 \cdot 1 + 4 \cdot \left(-\frac{1}{2}\right) = 1$.
>
> Deu a identidade.

**7.** Ache a inversa de $\begin{pmatrix} 1 & 2 & 0 \\ 0 & 1 & 3 \\ 0 & 0 & 1 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Inverter é achar $(x, y, z)$ sabendo o resultado $(a, b, c)$. Escreva o sistema: $x + 2y = a$, $\ y + 3z = b$, $\ z = c$.
>
> De baixo para cima: $z = c$. Depois $y = b - 3c$.
>
> Por fim, $x = a - 2y = a - 2(b - 3c) = a - 2b + 6c$.
>
> Os números que acompanham $a$, $b$ e $c$ são as linhas da inversa:
>
> $$
> \begin{pmatrix} 1 & -2 & 6 \\ 0 & 1 & -3 \\ 0 & 0 & 1 \end{pmatrix}
> $$
>
> Prova real, linha 1 com coluna 3: $1 \cdot 6 + 2 \cdot (-3) + 0 = 0$.

**8.** Ache a LU de $\begin{pmatrix} 2 & 1 \\ 6 & 8 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Para zerar o 6, use o multiplicador $\frac{6}{2} = 3$: $L_2 - 3L_1 = (6, 8) - 3(2, 1) = (0, 5)$.
>
> $U$ é o que sobrou, em escada. $L$ guarda o multiplicador no lugar que ele zerou, com 1 na diagonal:
>
> $$
> L = \begin{pmatrix} 1 & 0 \\ 3 & 1 \end{pmatrix}, \quad U = \begin{pmatrix} 2 & 1 \\ 0 & 5 \end{pmatrix}
> $$
>
> Prova real, linha 2 de $LU$: $3(2, 1) + 1(0, 5) = (6, 8)$.

**9.** Com essa LU, resolva para $\vec{b} = (4, 22)$.

> [!resposta] Ver a resolução
>
> $A\vec{x} = \vec{b}$ vira $L(U\vec{x}) = \vec{b}$. Chame $U\vec{x}$ de $\vec{y}$ e resolva em duas etapas.
>
> **Descendo**, $L\vec{y} = \vec{b}$: $y_1 = 4$, e $3y_1 + y_2 = 22$ dá $y_2 = 22 - 12 = 10$.
>
> **Subindo**, $U\vec{x} = \vec{y}$: $5x_2 = 10$ dá $x_2 = 2$, e $2x_1 + 2 = 4$ dá $x_1 = 1$.
>
> $\vec{x} = (1, 2)$. Prova real na matriz original: $2 \cdot 1 + 1 \cdot 2 = 4$ e $6 \cdot 1 + 8 \cdot 2 = 22$.

**10.** Simplifique $(ABC)^{-1}$ e $(A^T)^{-1}$.

> [!resposta] Ver a resolução
>
> **Primeira.** Procure quem desfaz $ABC$. Coloque $C^{-1}B^{-1}A^{-1}$ à direita e veja o miolo cancelar:
>
> $$
> AB\,CC^{-1}\,B^{-1}A^{-1} = A\,BB^{-1}A^{-1} = AA^{-1} = I
> $$
>
> Então $(ABC)^{-1} = C^{-1}B^{-1}A^{-1}$: desfaça do último para o primeiro.
>
> **Segunda.** Transponha $A^{-1}A = I$. Transpor um produto troca a ordem, e $I^T = I$: $A^T(A^{-1})^T = I$.
>
> Logo $(A^T)^{-1} = (A^{-1})^T$: tanto faz transpor antes ou depois.

## Difícil

**11.** Inverta $\begin{pmatrix} 1 & 1 & 1 \\ 0 & 1 & 1 \\ 0 & 0 & 1 \end{pmatrix}$ por escalonamento.

> [!resposta] Ver a resolução
>
> Escreva a matriz ao lado da identidade. Faça as mesmas jogadas dos dois lados, até a esquerda virar identidade.
>
> $L_1 - L_2$: à esquerda, $(1, 1, 1) - (0, 1, 1) = (1, 0, 0)$. À direita, $(1, 0, 0) - (0, 1, 0) = (1, -1, 0)$.
>
> $L_2 - L_3$: à esquerda, $(0, 1, 1) - (0, 0, 1) = (0, 1, 0)$. À direita, $(0, 1, 0) - (0, 0, 1) = (0, 1, -1)$.
>
> A terceira linha já estava pronta. O lado direito é a inversa:
>
> $$
> \begin{pmatrix} 1 & -1 & 0 \\ 0 & 1 & -1 \\ 0 & 0 & 1 \end{pmatrix}
> $$
>
> Prova real, linha 1 com coluna 2: $1 \cdot (-1) + 1 \cdot 1 + 1 \cdot 0 = 0$.

**12.** $A^2 - 3A + I = 0$. Mostre que $A$ tem inversa e ache-a.

> [!resposta] Ver a resolução
>
> Ter inversa é existir uma matriz que, multiplicada por $A$, dá $I$. Isole $I$ na igualdade dada:
>
> $$
> I = 3A - A^2
> $$
>
> Ponha $A$ em evidência à esquerda. Note que $3A = A(3I)$:
>
> $$
> I = A(3I - A)
> $$
>
> Pronto: quem multiplica $A$ e dá $I$ é $3I - A$. Então $A^{-1} = 3I - A$, sem saber quem é $A$.
>
> Teste com $A = \begin{pmatrix} 1 & 1 \\ 1 & 2 \end{pmatrix}$, que cumpre a condição: $3I - A = \begin{pmatrix} 2 & -1 \\ -1 & 1 \end{pmatrix}$, e $A(3I - A) = I$.

**13.** Para que $k$ a matriz $\begin{pmatrix} 1 & k \\ k & 4 \end{pmatrix}$ tem inversa? O que acontece com $A\vec{x} = \vec{0}$ nos outros?

> [!resposta] Ver a resolução
>
> A inversa existe quando o determinante não é zero: $1 \cdot 4 - k \cdot k = 4 - k^2$.
>
> $4 - k^2 = 0$ dá $k^2 = 4$, ou seja, $k = 2$ ou $k = -2$. Nos outros valores, **tem inversa**.
>
> Com $k = 2$, o sistema $A\vec{x} = \vec{0}$ é $x + 2y = 0$ e $2x + 4y = 0$. A segunda é o dobro da primeira.
>
> Sobra $x = -2y$: infinitas soluções, como $(2, -1)$. Com $k = -2$ dá $x = 2y$, como $(2, 1)$.

**14.** $\begin{pmatrix} 0 & 1 \\ 1 & 1 \end{pmatrix}$ tem inversa, mas não tem LU. Por quê? Como resolver?

> [!resposta] Ver a resolução
>
> **Tem inversa:** o determinante é $0 \cdot 1 - 1 \cdot 1 = -1$, que não é zero.
>
> **Não tem LU:** o primeiro passo seria tirar da linha 2 um múltiplo da linha 1 para zerar o 1 de baixo. O pivô é 0, e $1 - m \cdot 0 = 1$ para qualquer $m$. Não zera nunca.
>
> **Conserto:** troque as linhas antes, com $P = \begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$:
>
> $$
> PA = \begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}
> $$
>
> Já está em escada. Então $PA = LU$, com $L = I$ e $U = PA$.

**15.** Se $AB = AC$, posso cortar o $A$?

> [!resposta] Ver a resolução
>
> Com números, $ab = ac$ e $a \ne 0$ dão $b = c$, porque se divide por $a$. Com matrizes, “dividir” é multiplicar pela inversa.
>
> **Se $A$ tem inversa, pode.** Multiplique à esquerda: $A^{-1}AB = A^{-1}AC$, ou seja, $B = C$.
>
> **Se não tem, não pode.** Tome $A = \begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$, $B = \begin{pmatrix} 1 & 1 \\ 2 & 3 \end{pmatrix}$ e $C = \begin{pmatrix} 1 & 1 \\ 7 & 9 \end{pmatrix}$.
>
> $$
> AB = AC = \begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix}
> $$
>
> Os produtos são iguais, e $B \ne C$: $A$ apagou a segunda linha.

## Muito difícil

**16.** Ache a LU de $\begin{pmatrix} 2 & 1 & 1 \\ 4 & 5 & 3 \\ 6 & 9 & 9 \end{pmatrix}$ e o determinante.

> [!resposta] Ver a resolução
>
> Zere a primeira coluna. Os multiplicadores são $\frac{4}{2} = 2$ e $\frac{6}{2} = 3$.
>
> $L_2 - 2L_1 = (4, 5, 3) - (4, 2, 2) = (0, 3, 1)$. $\ L_3 - 3L_1 = (6, 9, 9) - (6, 3, 3) = (0, 6, 6)$.
>
> Zere o 6 da segunda coluna, com multiplicador $\frac{6}{3} = 2$: $L_3 - 2L_2 = (0, 6, 6) - (0, 6, 2) = (0, 0, 4)$.
>
> Guarde cada multiplicador no lugar que ele zerou:
>
> $$
> L = \begin{pmatrix} 1 & 0 & 0 \\ 2 & 1 & 0 \\ 3 & 2 & 1 \end{pmatrix}
> $$
>
> $$
> U = \begin{pmatrix} 2 & 1 & 1 \\ 0 & 3 & 1 \\ 0 & 0 & 4 \end{pmatrix}
> $$
>
> O determinante de $L$ é 1, e o de $U$ é o produto da diagonal: $\det A = 2 \cdot 3 \cdot 4 = 24$.
>
> Prova real, última linha de $LU$: $3(2, 1, 1) + 2(0, 3, 1) + (0, 0, 4) = (6, 9, 9)$.

**17.** Você já tem $A^{-1}$, e $A$ mudou só por $\vec{u}\vec{v}^{\,T}$. Mostre que $(I + \vec{u}\vec{v}^{\,T})^{-1} = I - \dfrac{\vec{u}\vec{v}^{\,T}}{1 + \vec{v} \cdot \vec{u}}$ e use em $\begin{pmatrix} 2 & 2 \\ 1 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> Seja $M = \vec{u}\vec{v}^{\,T}$. Ao quadrado, o miolo $\vec{v}^{\,T}\vec{u}$ é um **número**, o produto escalar $s = \vec{v} \cdot \vec{u}$:
>
> $$
> M^2 = \vec{u}(\vec{v}^{\,T}\vec{u})\vec{v}^{\,T} = sM
> $$
>
> Procure a inversa na forma $I - cM$ e distribua:
>
> $$
> (I + M)(I - cM) = I + M - cM - cM^2
> $$
>
> $$
> = I + (1 - c - cs)M
> $$
>
> Para dar $I$, o parêntese tem de zerar: $c(1 + s) = 1$, então $c = \frac{1}{1 + s}$. É a fórmula do enunciado.
>
> **Uso.** $\begin{pmatrix} 2 & 2 \\ 1 & 3 \end{pmatrix} = I + \begin{pmatrix} 1 & 2 \\ 1 & 2 \end{pmatrix}$, e a segunda parte é $\vec{u}\vec{v}^{\,T}$ com $\vec{u} = (1, 1)$ e $\vec{v} = (1, 2)$. Então $s = 1 + 2 = 3$ e $c = \frac{1}{4}$.
>
> $$
> I - \frac{1}{4}\begin{pmatrix} 1 & 2 \\ 1 & 2 \end{pmatrix} = \begin{pmatrix} \frac{3}{4} & -\frac{1}{2} \\ -\frac{1}{4} & \frac{1}{2} \end{pmatrix}
> $$
>
> Prova real, linha 1 com coluna 1: $2 \cdot \frac{3}{4} - 2 \cdot \frac{1}{4} = 1$. É a fórmula de Sherman-Morrison: consertar custa menos que refazer.

**18.** Prove que, para matrizes **quadradas**, $AB = I$ obriga $BA = I$.

> [!resposta] Ver a resolução
>
> Mostre primeiro que $B$ tem inversa. Suponha $B\vec{x} = \vec{0}$ e use $AB = I$:
>
> $$
> \vec{x} = I\vec{x} = A(B\vec{x}) = A\vec{0} = \vec{0}
> $$
>
> Então $B$ só leva ao zero o próprio zero: não há letra livre, e **toda coluna** tem pivô.
>
> Como $B$ é quadrada, pivô em toda coluna é pivô em toda linha. Ela escalona até a identidade, e por isso tem inversa.
>
> Agora multiplique $AB = I$ à direita por $B^{-1}$: $A = B^{-1}$.
>
> Logo $BA = BB^{-1} = I$. O “quadrada” é necessário: sem isso, pode sobrar linha sem pivô.

**19.** Mostre que $(A^{-1} + B^{-1})^{-1} = A(A + B)^{-1}B$. O que isso lembra, com números?

> [!resposta] Ver a resolução
>
> Junte as duas inversas, como quem põe frações no mesmo denominador. Confira distribuindo o lado direito:
>
> $$
> A^{-1}(A + B)B^{-1} = B^{-1} + A^{-1}
> $$
>
> (No primeiro termo, $A^{-1}A = I$. No segundo, $BB^{-1} = I$.) Também vale com os papéis trocados:
>
> $$
> B^{-1}(A + B)A^{-1} = A^{-1} + B^{-1}
> $$
>
> Inverta essa segunda forma. A inversa do produto troca a ordem, e a inversa da inversa volta ao original:
>
> $$
> (A^{-1} + B^{-1})^{-1} = A(A + B)^{-1}B
> $$
>
> Com números, é $\frac{ab}{a + b}$: dois resistores em paralelo. Com 3 e 6 ohms, $\frac{18}{9} = 2$, e de fato $\frac{1}{3} + \frac{1}{6} = \frac{1}{2}$.

**20.** Seja $D = \begin{pmatrix} 1 & 0 & 0 \\ -1 & 1 & 0 \\ 0 & -1 & 1 \end{pmatrix}$, que tira de cada número o anterior. Ache $D^{-1}$ e diga o que ela faz.

> [!resposta] Ver a resolução
>
> Chame a entrada de $(x_1, x_2, x_3)$ e a saída de $(y_1, y_2, y_3)$. A matriz diz: $y_1 = x_1$, $\ y_2 = x_2 - x_1$ e $y_3 = x_3 - x_2$.
>
> Inverter é achar os $x$. Vá de cima para baixo.
>
> $x_1 = y_1$. Depois $x_2 = y_2 + x_1 = y_1 + y_2$. Por fim, $x_3 = y_3 + x_2 = y_1 + y_2 + y_3$.
>
> $$
> D^{-1} = \begin{pmatrix} 1 & 0 & 0 \\ 1 & 1 & 0 \\ 1 & 1 & 1 \end{pmatrix}
> $$
>
> Ela faz a **soma acumulada**. Exemplo: $(2, 5, 9)$ tem diferenças $(2, 3, 4)$, e somando aos poucos volta $2$, $5$, $9$.
>
> Diferença e soma se desfazem: é o teorema fundamental do cálculo, em matriz.

## Errou algum? Volte aqui

- **1, 2, 3 e 5:** [Matriz inversa](/conceitos/matriz-inversa)
- **6, 7, 11 e 20:** [Calcular a matriz inversa](/conceitos/calcular-a-matriz-inversa)
- **10, 12, 17 e 19:** [Propriedades da transposta e da inversa](/conceitos/propriedades-da-transposta-e-da-inversa)
- **4:** [Matrizes elementares](/conceitos/matrizes-elementares)
- **8, 9, 14 e 16:** [Decomposição LU](/conceitos/decomposicao-lu)
- **13, 15 e 18:** [Teorema da matriz inversível](/conceitos/teorema-da-matriz-inversivel)
