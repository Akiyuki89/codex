> [!analogia] O recibo e o CPF
>
> O último dígito do CPF não diz nada novo: ele é uma **conta** feita com os outros, para pegar erro de digitação. Os códigos desta lista levam a ideia mais longe. Com as contas certas, dá para saber não só que houve erro, mas **onde** foi. E tudo é álgebra linear, só que com 0 e 1.

## Fácil

**1.** Qual é a dimensão das matrizes $2 \times 3$?

> [!resposta] Ver a resolução
>
> Seis casas livres: **6**.

**2.** O funcional $f(x, y) = 2x - 5y$ vale quanto em $(3, 1)$? Que linha o representa?

> [!resposta] Ver a resolução
>
> $6 - 5 = 1$.
>
> A linha $\begin{pmatrix} 2 & -5 \end{pmatrix}$.

**3.** Calcule $1011 + 0110$, com bits.

> [!resposta] Ver a resolução
>
> Casa a casa, com $1 + 1 = 0$: $1101$.

**4.** Em quantas casas diferem $10110$ e $10011$?

> [!resposta] Ver a resolução
>
> Na terceira e na quinta: distância **2**.

**5.** No plano, ignore o eixo $x$ (quociente). $(3, 2)$ e $(7, 2)$ são iguais?

> [!resposta] Ver a resolução
>
> A diferença, $(-4, 0)$, está no eixo ignorado: **sim**. Só a altura conta.

## Médio

**6.** Ache a base dual de $(1, 1)$, $(1, -1)$.

> [!resposta] Ver a resolução
>
> $f_1$ dá a primeira coordenada, e $f_2$, a segunda.
>
> $(x, y) = a(1, 1) + b(1, -1)$: $a = \frac{x + y}{2}$ e $b = \frac{x - y}{2}$.
>
> São $f_1$ e $f_2$.

**7.** Escreva uma base das matrizes simétricas $2 \times 2$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 1 & 0 \\ 0 & 0 \end{pmatrix}$, $\begin{pmatrix} 0 & 0 \\ 0 & 1 \end{pmatrix}$ e $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$. Dimensão 3.

**8.** Mostre, contando dimensões, que toda matriz $3 \times 3$ é simétrica mais antissimétrica.

> [!resposta] Ver a resolução
>
> Simétricas: 6. Antissimétricas: 3 (zero na diagonal).
>
> Só a matriz nula é as duas coisas. Então a soma tem dimensão $6 + 3 = 9$: todas.

**9.** Liste o subespaço de bits gerado por $1100$ e $0011$.

> [!resposta] Ver a resolução
>
> $0000$, $1100$, $0011$ e $1111$.
>
> Dimensão 2, com $2^2 = 4$ vetores.

**10.** Um código junta um bit para que o total de 1 seja sempre par. O que ele consegue diante de um bit trocado?

> [!resposta] Ver a resolução
>
> O total vira ímpar: ele **percebe** o erro.
>
> Mas não sabe qual bit foi: não conserta. E dois erros passam sem aviso.

## Difícil

**11.** No Hamming de 7 bits, a “soma” (em binário, sem vai um) das posições com 1 dá zero. Chegou $1110100$. Conserte.

> [!resposta] Ver a resolução
>
> Posições com 1: 1, 2, 3 e 5. Em binário: $001$, $010$, $011$, $101$.
>
> Soma: $001 + 010 + 011 = 000$, e mais $101$ dá $101 = 5$.
>
> Troque o bit **5**: $1110000$.

**12.** $U$ é o subespaço $x + y + z + w = 0$ de $\mathbb{R}^4$. Qual é a dimensão de $\mathbb{R}^4 / U$? O que identifica cada classe?

> [!resposta] Ver a resolução
>
> $4 - 3 = 1$.
>
> Dois vetores são “iguais” se a diferença soma zero, isto é, se têm a mesma **soma**. Um número diz tudo.

**13.** Mostre que, para polinômios de grau até 2, $\displaystyle\int_0^1 p\, dx = \frac{p(0) + 4p(\frac{1}{2}) + p(1)}{6}$.

> [!resposta] Ver a resolução
>
> Os dois lados são funcionais lineares: basta testar na **base**.
>
> $1$: $\frac{6}{6} = 1$.
>
> $x$: $\frac{0 + 2 + 1}{6} = \frac{1}{2}$.
>
> $x^2$: $\frac{0 + 1 + 1}{6} = \frac{1}{3}$. Iguais nos três: iguais sempre. É a regra de Simpson.

**14.** Quantas matrizes $2 \times 2$ de bits têm inversa?

> [!resposta] Ver a resolução
>
> Primeira linha: qualquer uma menos $00$, 3 jeitos.
>
> Segunda: qualquer uma menos $00$ e a primeira, 2 jeitos.
>
> $3 \cdot 2 = 6$, de 16.

**15.** Em um código, duas palavras quaisquer diferem em pelo menos 7 casas. Quantos erros ele conserta?

> [!resposta] Ver a resolução
>
> Com $e$ erros, a palavra recebida tem de continuar mais perto da certa: $2e < 7$.
>
> Até **3** erros. E percebe até 6.

## Muito difícil

**16.** Nos vetores de 4 bits, quantos subespaços de dimensão 2 existem?

> [!resposta] Ver a resolução
>
> Escolha dois vetores independentes, em ordem: $15 \cdot 14$ jeitos.
>
> Cada subespaço tem 3 vetores não nulos, e foi contado $3 \cdot 2 = 6$ vezes.
>
> $\frac{210}{6} = 35$

**17.** Há três montes, com 3, 4 e 6 palitos. Cada um, na sua vez, tira quantos quiser de **um** monte; ganha quem tira o último. Que jogada vence?

> [!resposta] Ver a resolução
>
> Escreva em binário e some sem vai um: $011 + 100 + 110 = 001$.
>
> Quem deixa a soma **zero** vence: de zero, toda jogada sai de zero; e de fora dá para voltar.
>
> Mude o 3 para 2: $010 + 100 + 110 = 000$. Tire **1** do monte de 3.

**18.** Sete amigos recebem chapéus de cor sorteada, 0 ou 1. Cada um vê os outros e, ao mesmo tempo, chuta a sua ou fica calado. Ganham se ninguém errar e pelo menos um acertar. Como ganhar em $\frac{7}{8}$ das vezes?

> [!resposta] Ver a resolução
>
> As cores formam uma palavra de 7 bits. Só $\frac{16}{128} = \frac{1}{8}$ são palavras de Hamming.
>
> Combinem: “apostamos que não é palavra do código”. Quem vê que a sua cor tem um valor que completaria o código chuta o **outro**; os demais se calam.
>
> Fora do código, só uma pessoa fala, e acerta, porque toda palavra está a 1 de exatamente uma do código. Dentro, todos erram juntos: os erros foram empilhados.

**19.** Em uma cidade de $n$ pessoas, todo clube tem número **ímpar** de sócios, e dois clubes quaisquer têm número **par** em comum. Mostre que há no máximo $n$ clubes.

> [!resposta] Ver a resolução
>
> Cada clube é um vetor de $n$ bits. Com bits, $\vec{c}_i \cdot \vec{c}_i = 1$ e $\vec{c}_i \cdot \vec{c}_j = 0$.
>
> Se uma mistura deles dá zero, multiplique por $\vec{c}_i$: o coeficiente dele é 0. São **independentes**.
>
> Em dimensão $n$ não cabem mais de $n$. Uma pergunta de contagem resolvida com dimensão.

**20.** Por que se escreve $+\, C$ na integral? Explique com quociente.

> [!resposta] Ver a resolução
>
> A derivada apaga as constantes: elas são o **núcleo**.
>
> Voltar atrás não dá uma função, e sim uma classe: todas as que diferem por uma constante. É um elemento de (funções)/(constantes).
>
> Em geral, $V/\operatorname{Nuc} T$ é uma cópia da imagem de $T$: tirando o que a máquina ignora, ela tem volta.

## Errou algum? Volte aqui

- **1, 7 e 8:** [O espaço das matrizes](/conceitos/espaco-das-matrizes)
- **2, 6 e 13:** [Funcionais lineares e espaço dual](/conceitos/funcionais-lineares-e-espaco-dual)
- **5, 12 e 20:** [Espaço quociente](/conceitos/espaco-quociente)
- **3, 9, 14, 16, 17 e 19:** [Espaços só com zeros e uns](/conceitos/espacos-com-zeros-e-uns)
- **4, 10, 11, 15 e 18:** [Código de Hamming: consertar mensagens](/conceitos/codigo-de-hamming)
