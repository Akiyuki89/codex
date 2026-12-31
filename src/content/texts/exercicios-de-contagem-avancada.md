> [!analogia] Três listas de convidados
>
> Você soma os convidados da noiva, do noivo e da firma. Quem está em duas listas foi contado duas vezes: tire. Mas quem está nas **três** foi contado três vezes e tirado três vezes: sumiu da festa! Devolva. Somar, tirar, devolver: a inclusão e exclusão é a lista de convidados bem feita.

## Fácil

**1.** Em uma gaveta há meias pretas e brancas, soltas. Quantas tirar no escuro para garantir um par da mesma cor?

> [!resposta] Ver a resolução
>
> Duas podem ser diferentes; a **terceira** repete uma cor.

**2.** 20 alunos falam inglês, 12 falam espanhol, e 5 falam os dois. Quantos falam algum?

> [!resposta] Ver a resolução
>
> $20 + 12 - 5 = 27$

**3.** Três chapéus são devolvidos ao acaso. Em quantos jeitos ninguém recebe o próprio?

> [!resposta] Ver a resolução
>
> **2**: os dois giros. É $D_3$.

**4.** $a_1 = 1$ e $a_n = a_{n-1} + 2$. Quanto é $a_4$?

> [!resposta] Ver a resolução
>
> $1, 3, 5, \mathbf{7}$

**5.** De quantos jeitos se separam 3 pessoas em 2 grupos não vazios, sem nome?

> [!resposta] Ver a resolução
>
> Alguém fica só: **3**. É $S(3, 2)$.

## Médio

**6.** De 1 a 100, quantos números **não** são múltiplos nem de 2 nem de 5?

> [!resposta] Ver a resolução
>
> Múltiplos de 2: 50. De 5: 20. Dos dois (de 10): 10.
>
> $100 - (50 + 20 - 10) = 40$

**7.** 50 pessoas estão em uma festa. Pelo menos quantas fazem aniversário no mesmo mês?

> [!resposta] Ver a resolução
>
> $50 = 4 \cdot 12 + 2$: se todos os meses tivessem até 4, seriam 48.
>
> Algum mês tem pelo menos **5**.

**8.** De quantos jeitos se cobre um corredor de $2 \times 5$ com dominós $2 \times 1$?

> [!resposta] Ver a resolução
>
> O último é um dominó em pé (sobra $n - 1$) ou dois deitados (sobra $n - 2$).
>
> $a_n = a_{n-1} + a_{n-2}$: $1, 2, 3, 5, \mathbf{8}$. É Fibonacci.

**9.** Ache $D_5$ e a chance de, em 5 cartas embaralhadas, nenhuma ficar no lugar.

> [!resposta] Ver a resolução
>
> $D_5 = 4(D_4 + D_3) = 4(9 + 2) = 44$.
>
> $\frac{44}{120} \approx 0,37$, já colado em $\frac{1}{e}$.

**10.** De quantos jeitos se paga R\$ 10 com notas de 5 e de 2 e moedas de 1?

> [!resposta] Ver a resolução
>
> Com duas de 5: 1. Com uma de 5, faltam 5: 0, 1 ou 2 notas de 2: 3. Sem a de 5, faltam 10: de 0 a 5 notas de 2: 6.
>
> Total: **10**.

## Difícil

**11.** Quantos números de 1 a 1000 são múltiplos de 2, de 3 **ou** de 5?

> [!resposta] Ver a resolução
>
> $500 + 333 + 200 - 166 - 100 - 66 + 33 = 734$

**12.** De quantos jeitos 5 presentes **diferentes** vão para 3 crianças, sem deixar nenhuma sem?

> [!resposta] Ver a resolução
>
> Todos: $3^5 = 243$. Tire os que deixam uma de fora: $3 \cdot 2^5 = 96$. Devolva os que deixam duas: 3.
>
> $243 - 96 + 3 = 150$

**13.** Quantas sequências de 6 moedas **não** têm duas caras seguidas?

> [!resposta] Ver a resolução
>
> Termina em coroa: o resto é livre, $a_{n-1}$. Termina em cara: antes vem coroa, $a_{n-2}$.
>
> $2, 3, 5, 8, 13, \mathbf{21}$

**14.** Cinco pontos são marcados dentro de um quadrado de lado 2. Mostre que dois deles estão a no máximo $\sqrt{2}$ de distância.

> [!resposta] Ver a resolução
>
> Corte o quadrado em 4 quadradinhos de lado 1.
>
> Cinco pontos, quatro casas: dois caem no mesmo.
>
> A maior distância dentro de um quadradinho é a diagonal: $\sqrt{2}$.

**15.** Resolva $a_n = 5a_{n-1} - 6a_{n-2}$, com $a_0 = 1$ e $a_1 = 4$.

> [!resposta] Ver a resolução
>
> Tente $r^n$: $r^2 - 5r + 6 = 0$, com $r = 2$ e $r = 3$.
>
> $a_n = A \cdot 2^n + B \cdot 3^n$: $A + B = 1$ e $2A + 3B = 4$, então $B = 2$ e $A = -1$.
>
> $a_n = 2 \cdot 3^n - 2^n$

## Muito difícil

**16.** Em uma festa, algumas pessoas se cumprimentam. Mostre que duas pessoas apertaram o **mesmo número** de mãos.

> [!resposta] Ver a resolução
>
> Com $n$ pessoas, cada uma apertou de 0 a $n - 1$ mãos: $n$ valores, nada de repetição garantida…
>
> Mas 0 e $n - 1$ não acontecem **juntos**: quem cumprimentou todos cumprimentou também o do zero.
>
> Sobram $n - 1$ valores para $n$ pessoas: dois repetem.

**17.** Quantas funções **sobrejetoras** vão de um conjunto de 6 em um de 3? Relacione com $S(6, 3)$.

> [!resposta] Ver a resolução
>
> $3^6 - 3 \cdot 2^6 + 3 = 729 - 192 + 3 = 540$.
>
> Separe em 3 grupos sem nome, $S(6, 3) = 90$, e dê os nomes: $3! \cdot 90 = 540$.

**18.** Com funções geradoras, conte os jeitos de pôr 12 maçãs em 3 cestas com 0 a 5 em cada uma.

> [!resposta] Ver a resolução
>
> Coeficiente de $x^{12}$ em $\left(\frac{1 - x^6}{1 - x}\right)^3$.
>
> $(1 - x^6)^3 = 1 - 3x^6 + 3x^{12} - \cdots$, e o coeficiente de $x^k$ em $\frac{1}{(1 - x)^3}$ é $\binom{k + 2}{2}$.
>
> $\binom{14}{2} - 3\binom{8}{2} + 3\binom{2}{2} = 91 - 84 + 3 = 10$

**19.** De uma lista qualquer de $n$ números inteiros, mostre que há um pedaço **seguido** cuja soma é múltipla de $n$.

> [!resposta] Ver a resolução
>
> Some do começo: $s_1, s_2, \dots, s_n$. Olhe os restos na divisão por $n$.
>
> Se algum é 0, pronto: esse começo serve.
>
> Se não, são $n$ somas e só $n - 1$ restos: duas iguais, $s_i$ e $s_j$. O pedaço entre elas soma $s_j - s_i$, múltiplo de $n$.

**20.** De quantos jeitos se escreve 5 como soma de inteiros positivos, se a ordem **importa**? E se não importa?

> [!resposta] Ver a resolução
>
> Importa: cinco bolinhas, 4 espaços, em cada um corta ou não: $2^4 = 16$.
>
> Não importa: $5$; $4 + 1$; $3 + 2$; $3 + 1 + 1$; $2 + 2 + 1$; $2 + 1 + 1 + 1$; $1 + 1 + 1 + 1 + 1$: **7**.
>
> O primeiro tem fórmula de uma linha. O segundo, das partições, não tem nenhuma simples, e ocupou matemáticos por séculos.

## Errou algum? Volte aqui

- **1, 7, 14, 16 e 19:** [Princípio da casa dos pombos](/conceitos/principio-da-casa-dos-pombos)
- **2, 6, 11 e 12:** [Inclusão e exclusão](/conceitos/inclusao-e-exclusao)
- **3 e 9:** [Desarranjos: ninguém no lugar certo](/conceitos/desarranjos)
- **4, 8, 13 e 15:** [Contar com recorrência](/conceitos/contar-com-recorrencia)
- **5, 17 e 20:** [Partições e números de Stirling](/conceitos/particoes-e-numeros-de-stirling)
- **10 e 18:** [Funções geradoras](/conceitos/funcoes-geradoras)
