> [!analogia] O recibo e o CPF
>
> O último dígito do CPF não diz nada novo: ele é uma **conta** feita com os outros, para pegar erro de digitação. Os códigos desta lista levam a ideia mais longe. Com as contas certas, dá para saber não só que houve erro, mas **onde** foi. E tudo é álgebra linear, só que com 0 e 1.

## Um exercício feito do começo ao fim

Uma conta com bits que não está na lista: **liste o subespaço gerado por $101$ e $011$**. Com bits, $1 + 1 = 0$, e os únicos números para multiplicar são 0 e 1.

```conta
Todas as misturas de dois vetores de bits
a \cdot 101 + b \cdot 011 | $a$ e $b$ valem 0 ou 1: são $2 \cdot 2 = 4$ misturas
0 \cdot 101 + 0 \cdot 011 = 000 | nenhum dos dois: o vetor zero
1 \cdot 101 + 0 \cdot 011 = 101 | só o primeiro
0 \cdot 101 + 1 \cdot 011 = 011 | só o segundo
101 + 011 = 110 | os dois: some casa a casa, e na última $1 + 1 = 0$
\{000,\ 101,\ 011,\ 110\} | dimensão 2, com $2^2 = 4$ vetores; todos têm número **par** de 1
```

## Fácil

**1.** Qual é a dimensão das matrizes $2 \times 3$?

> [!resposta] Ver a resolução
>
> Uma matriz $2 \times 3$ tem $2 \cdot 3 = 6$ casas, e cada uma se escolhe sem depender das outras.
>
> Uma base são as 6 matrizes com um só 1, uma para cada casa. Dimensão **6**.

**2.** O funcional $f(x, y) = 2x - 5y$ vale quanto em $(3, 1)$? Que linha o representa?

> [!resposta] Ver a resolução
>
> Troque as letras: $f(3, 1) = 2 \cdot 3 - 5 \cdot 1 = 6 - 5 = 1$.
>
> Um funcional é uma linha vezes a coluna do vetor. Os números da linha são os que multiplicam $x$ e $y$:
>
> $$
> \begin{pmatrix} 2 & -5 \end{pmatrix}\begin{pmatrix} 3 \\ 1 \end{pmatrix} = 6 - 5 = 1
> $$

**3.** Calcule $1011 + 0110$, com bits.

> [!resposta] Ver a resolução
>
> Some casa a casa, sem vai um: $0 + 0 = 0$, $\ 1 + 0 = 1$ e $1 + 1 = 0$.
>
> Casa 1: $1 + 0 = 1$. Casa 2: $0 + 1 = 1$. Casa 3: $1 + 1 = 0$. Casa 4: $1 + 0 = 1$.
>
> Resultado: $1101$. Fica 1 onde os dois eram diferentes.

**4.** Em quantas casas diferem $10110$ e $10011$?

> [!resposta] Ver a resolução
>
> Compare casa com casa: $1$ e $1$, iguais. $0$ e $0$, iguais. $1$ e $0$, **diferentes**. $1$ e $1$, iguais. $0$ e $1$, **diferentes**.
>
> Diferem na terceira e na quinta: distância **2**. Somar faz a mesma conta: $10110 + 10011 = 00101$, com dois números 1.

**5.** No plano, ignore o eixo $x$ (quociente). $(3, 2)$ e $(7, 2)$ são iguais?

> [!resposta] Ver a resolução
>
> No quociente, dois vetores são iguais quando a diferença está no que foi ignorado.
>
> $(3, 2) - (7, 2) = (-4, 0)$. A segunda casa é zero, então a diferença está no eixo $x$: **sim**, são iguais.
>
> Só a altura conta. Já $(3, 2)$ e $(3, 5)$ seriam diferentes, porque a diferença $(0, -3)$ não está no eixo $x$.

## Médio

**6.** Ache a base dual de $(1, 1)$, $(1, -1)$.

> [!resposta] Ver a resolução
>
> Os funcionais da base dual leem as coordenadas: $f_1$ dá a primeira, e $f_2$, a segunda.
>
> Ache as coordenadas de $(x, y) = a(1, 1) + b(1, -1)$: $a + b = x$ e $a - b = y$.
>
> Some: $2a = x + y$, então $a = \frac{x + y}{2}$. Subtraia: $2b = x - y$, então $b = \frac{x - y}{2}$.
>
> $$
> f_1 = \frac{x + y}{2}, \quad f_2 = \frac{x - y}{2}
> $$
>
> Prova real: em $(1, 1)$, $f_1 = 1$ e $f_2 = 0$. Em $(1, -1)$, $f_1 = 0$ e $f_2 = 1$.

**7.** Escreva uma base das matrizes simétricas $2 \times 2$.

> [!resposta] Ver a resolução
>
> A simétrica $2 \times 2$ tem o mesmo número fora da diagonal: $\begin{pmatrix} a & b \\ b & c \end{pmatrix}$. Separe por letra:
>
> $$
> aM[1 0; 0 0] + bM[0 1; 1 0] + cM[0 0; 0 1]
> $$
>
> Essas três matrizes geram todas, e nenhuma é mistura das outras, porque cada uma mexe em casas só dela. Dimensão **3**.

**8.** Mostre, contando dimensões, que toda matriz $3 \times 3$ é simétrica mais antissimétrica.

> [!resposta] Ver a resolução
>
> **Simétricas:** 3 casas na diagonal e 3 acima, que se copiam embaixo. Dimensão 6.
>
> **Antissimétricas:** $a_{ij} = -a_{ji}$. Na diagonal, $a_{ii} = -a_{ii}$ obriga zero. Sobram as 3 casas acima. Dimensão 3.
>
> **Interseção:** se $A^T = A$ e $A^T = -A$, então $A = -A$, e $A = 0$. Dimensão 0.
>
> $$
> 6 + 3 - 0 = 9
> $$
>
> As matrizes $3 \times 3$ têm dimensão 9. A soma tem a mesma dimensão do espaço todo, então é ele inteiro.

**9.** Liste o subespaço de bits gerado por $1100$ e $0011$.

> [!resposta] Ver a resolução
>
> Com bits, cada vetor entra ou não entra. São $2 \cdot 2 = 4$ misturas.
>
> Nenhum: $0000$. Só o primeiro: $1100$. Só o segundo: $0011$. Os dois: $1100 + 0011 = 1111$.
>
> Dimensão 2, com $2^2 = 4$ vetores. Somar dois quaisquer da lista dá outro da lista: $1111 + 1100 = 0011$.

**10.** Um código junta um bit para que o total de 1 seja sempre par. O que ele consegue diante de um bit trocado?

> [!resposta] Ver a resolução
>
> Exemplo: a mensagem $101$ tem dois 1, que é par, e ganha um 0: $1010$.
>
> **Um bit trocado** muda a quantidade de 1 em uma unidade, e o par vira ímpar. Chegou $1110$, com três: quem recebe **percebe** o erro.
>
> **Não conserta:** $1110$ também viria de $0110$, $1100$ ou $1111$, com um bit trocado. Não há como saber qual foi.
>
> **Dois erros** mudam a paridade duas vezes, e ela volta a ser par: passam sem aviso.

## Difícil

**11.** No Hamming de 7 bits, a “soma” (em binário, sem vai um) das posições com 1 dá zero. Chegou $1110100$. Conserte.

> [!resposta] Ver a resolução
>
> As posições com 1, lidas da esquerda, são 1, 2, 3 e 5. Escreva em binário: $001$, $010$, $011$ e $101$.
>
> Some sem vai um. $001 + 010 = 011$. Depois $011 + 011 = 000$. Depois $000 + 101 = 101$.
>
> $101$ em binário é $4 + 1 = 5$. Não deu zero: há erro, e a soma diz **onde**, na posição 5.
>
> Troque esse bit: $1110100$ vira $1110000$.
>
> Prova real: agora as posições são 1, 2 e 3, e $001 + 010 + 011 = 000$.

**12.** $U$ é o subespaço $x + y + z + w = 0$ de $\mathbb{R}^4$. Qual é a dimensão de $\mathbb{R}^4 / U$? O que identifica cada classe?

> [!resposta] Ver a resolução
>
> $U$ é uma equação para 4 letras: dimensão $4 - 1 = 3$. O quociente tem a dimensão que sobra: $4 - 3 = 1$.
>
> **O que identifica a classe.** $\vec{p}$ e $\vec{q}$ são “iguais” quando $\vec{p} - \vec{q}$ está em $U$, isto é, quando as casas da diferença somam zero.
>
> A soma das casas da diferença é a soma de $\vec{p}$ menos a soma de $\vec{q}$. Logo são iguais quando têm a mesma **soma**.
>
> Exemplo: $(1, 2, 3, 4)$ e $(10, 0, 0, 0)$ são da mesma classe, porque as duas somam 10. Um número diz tudo, e por isso a dimensão é 1.

**13.** Mostre que, para polinômios de grau até 2, $\displaystyle\int_0^1 p\, dx = \frac{p(0) + 4p(\frac{1}{2}) + p(1)}{6}$.

> [!resposta] Ver a resolução
>
> Os dois lados são funcionais lineares em $p$. Funcionais que coincidem em uma **base** coincidem em todo o espaço. Teste em $1$, $x$ e $x^2$.
>
> $p = 1$: a integral é 1. A regra dá $\frac{1 + 4 + 1}{6} = 1$.
>
> $p = x$: a integral é $\frac{1}{2}$. A regra dá $\frac{0 + 4 \cdot \frac{1}{2} + 1}{6} = \frac{3}{6} = \frac{1}{2}$.
>
> $p = x^2$: a integral é $\frac{1}{3}$. A regra dá $\frac{0 + 4 \cdot \frac{1}{4} + 1}{6} = \frac{2}{6} = \frac{1}{3}$.
>
> Iguais nos três, então iguais em qualquer $ax^2 + bx + c$. É a regra de Simpson.
>
> Exemplo: $p = 3x^2 + 2x$ dá integral $1 + 1 = 2$, e a regra, $\frac{0 + 4 \cdot 1,75 + 5}{6} = \frac{12}{6} = 2$.

**14.** Quantas matrizes $2 \times 2$ de bits têm inversa?

> [!resposta] Ver a resolução
>
> Ter inversa é ter linhas independentes. Conte as escolhas de cada linha.
>
> **Primeira linha:** pode ser $01$, $10$ ou $11$. Só $00$ não serve. São 3 jeitos.
>
> **Segunda linha:** não pode ser múltipla da primeira. Com bits, os múltiplos são dois: $0$ vezes ela, que é $00$, e $1$ vez ela. De 4 pares, sobram 2.
>
> $$
> 3 \cdot 2 = 6
> $$
>
> No total há $2^4 = 16$ matrizes, e **6** têm inversa.

**15.** Em um código, duas palavras quaisquer diferem em pelo menos 7 casas. Quantos erros ele conserta?

> [!resposta] Ver a resolução
>
> Consertar é trocar a palavra recebida pela palavra do código mais próxima. Dá certo se ela continua mais perto da certa do que de qualquer outra.
>
> Com $e$ erros, a recebida está a distância $e$ da certa. Qualquer outra palavra do código está a pelo menos 7 da certa, então está a pelo menos $7 - e$ da recebida.
>
> $$
> e < 7 - e \Rightarrow 2e < 7
> $$
>
> O maior inteiro é $e = 3$: conserta até **3** erros. Com 4, ela poderia ficar a 3 de uma errada.
>
> **Perceber** pede menos: até 6 erros não transformam uma palavra do código em outra.

## Muito difícil

**16.** Nos vetores de 4 bits, quantos subespaços de dimensão 2 existem?

> [!resposta] Ver a resolução
>
> Conte as bases e divida pelas repetições.
>
> **Bases em ordem.** O primeiro vetor é qualquer um dos $2^4 - 1 = 15$ não nulos. O segundo não pode ser $0000$ nem o primeiro: $16 - 2 = 14$. São $15 \cdot 14 = 210$.
>
> **Repetições.** Um subespaço de dimensão 2 tem $2^2 = 4$ vetores, 3 deles não nulos. Dentro dele, as bases em ordem são $3 \cdot 2 = 6$.
>
> Cada subespaço foi contado 6 vezes:
>
> $$
> \frac{210}{6} = 35
> $$

**17.** Há três montes, com 3, 4 e 6 palitos. Cada um, na sua vez, tira quantos quiser de **um** monte; ganha quem tira o último. Que jogada vence?

> [!resposta] Ver a resolução
>
> Escreva cada monte em binário, um embaixo do outro: $3 = 011$, $4 = 100$ e $6 = 110$. Some sem vai um, coluna por coluna.
>
> Primeira: $0 + 1 + 1 = 0$. Segunda: $1 + 0 + 1 = 0$. Terceira: $1 + 0 + 0 = 1$. Soma: $001$.
>
> **A regra:** quem deixa soma zero vence. De soma zero, mexer em um monte só muda pelo menos uma coluna, e a soma deixa de ser zero. De soma diferente de zero, dá para voltar. E o fim do jogo, sem palitos, é soma zero.
>
> **A jogada:** falta acertar a última coluna. No monte 3, $011$ vira $010$, que é 2: tire **1** palito dele.
>
> Prova real: $010 + 100 + 110 = 000$. Nos montes de 4 e 6, acertar a coluna seria aumentar o monte, o que não pode.

**18.** Sete amigos recebem chapéus de cor sorteada, 0 ou 1. Cada um vê os outros e, ao mesmo tempo, chuta a sua ou fica calado. Ganham se ninguém errar e pelo menos um acertar. Como ganhar em $\frac{7}{8}$ das vezes?

> [!resposta] Ver a resolução
>
> As 7 cores formam uma palavra de 7 bits. São $2^7 = 128$ palavras, e 16 delas são do código de Hamming. Cada palavra de fora está a **uma** troca de exatamente uma do código: $16 \cdot (1 + 7) = 128$.
>
> **O combinado:** apostar que a palavra dos chapéus não é do código. Cada um vê 6 bits e testa: “há uma cor minha que completaria uma palavra do código?”. Se há, chuta a **outra** cor. Se não há, cala.
>
> **Palavra fora do código** ($128 - 16 = 112$ casos): ela vira código trocando um bit só, o da pessoa $i$. A pessoa $i$ percebe, chuta a outra cor e acerta. Os demais não conseguem completar código nenhum, e calam. **Ganham.**
>
> **Palavra no código** (16 casos): todos percebem, todos chutam a outra cor, e todos erram.
>
> $$
> \frac{112}{128} = \frac{7}{8}
> $$
>
> Cada chute, sozinho, erra metade das vezes. O truque foi empilhar os erros nos mesmos 16 casos.

**19.** Em uma cidade de $n$ pessoas, todo clube tem número **ímpar** de sócios, e dois clubes quaisquer têm número **par** em comum. Mostre que há no máximo $n$ clubes.

> [!resposta] Ver a resolução
>
> Transforme cada clube em um vetor de $n$ bits: 1 para quem é sócio, 0 para quem não é.
>
> O produto $\vec{c}_i \cdot \vec{c}_j$ conta os sócios em comum, em bits. Par vira 0 e ímpar vira 1: $\vec{c}_i \cdot \vec{c}_i = 1$ e $\vec{c}_i \cdot \vec{c}_j = 0$.
>
> Suponha que uma mistura dê zero:
>
> $$
> a_1\vec{c}_1 + a_2\vec{c}_2 + \cdots + a_m\vec{c}_m = \vec{0}
> $$
>
> Multiplique tudo por $\vec{c}_i$. Todas as parcelas somem, menos uma: $a_i \cdot 1 = 0$. Isso vale para cada $i$, então todos os coeficientes são 0: os clubes são **independentes**.
>
> Em um espaço de dimensão $n$ não cabem mais de $n$ independentes. Logo há no máximo $n$ clubes.
>
> O máximo acontece: com $n$ clubes de uma pessoa só, cada um tem 1 sócio, e dois quaisquer têm 0 em comum.

**20.** Por que se escreve $+\, C$ na integral? Explique com quociente.

> [!resposta] Ver a resolução
>
> A derivada é uma transformação linear, e o núcleo dela é tudo que tem derivada zero: as **constantes**.
>
> Se $F' = f$ e $G' = f$, então $(F - G)' = 0$, e $F - G = C$. Duas respostas da mesma integral diferem por uma constante.
>
> Por exemplo, $x^2$ e $x^2 + 7$ têm a mesma derivada, $2x$. Só com o $2x$ não há como saber qual era.
>
> No quociente (funções)/(constantes), $x^2$ e $x^2 + 7$ são o **mesmo** elemento. A integral devolve essa classe inteira, e $+\, C$ é o jeito de escrevê-la.
>
> Em geral, $V/\operatorname{Nuc} T$ é uma cópia da imagem de $T$: tirando o que a máquina ignora, ela tem volta.

## Errou algum? Volte aqui

- **1, 7 e 8:** [O espaço das matrizes](/conceitos/espaco-das-matrizes)
- **2, 6 e 13:** [Funcionais lineares e espaço dual](/conceitos/funcionais-lineares-e-espaco-dual)
- **5, 12 e 20:** [Espaço quociente](/conceitos/espaco-quociente)
- **3, 9, 14, 16, 17 e 19:** [Espaços só com zeros e uns](/conceitos/espacos-com-zeros-e-uns)
- **4, 10, 11, 15 e 18:** [Código de Hamming: consertar mensagens](/conceitos/codigo-de-hamming)
