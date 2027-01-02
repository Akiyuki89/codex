> [!analogia] Três listas de convidados
>
> Você soma os convidados da noiva, do noivo e da firma. Quem está em duas listas foi contado duas vezes: tire. Mas quem está nas **três** foi contado três vezes e tirado três vezes: sumiu da festa! Devolva. Somar, tirar, devolver: a inclusão e exclusão é a lista de convidados bem feita.

## Um exercício feito do começo ao fim

Um caso que não está na lista: **de 1 a 60, quantos números são múltiplos de 2, de 3 ou de 5?**

```conta
Somar, tirar, devolver
30 + 20 + 12 = 62 | múltiplos de 2, de 3 e de 5: $\frac{60}{2}$, $\frac{60}{3}$ e $\frac{60}{5}$; passou de 60, porque há repetidos
10 + 6 + 4 = 20 | nas duas listas: múltiplos de 6, de 10 e de 15
62 - 20 = 42 | tire, porque cada um desses foi contado duas vezes
\tfrac{60}{30} = 2 | nas **três** listas: múltiplos de 30; foram somados 3 vezes e tirados 3 vezes
42 + 2 = 44 | devolva os que sumiram
60 - 44 = 16 | sobram 16 que não são múltiplos de nenhum
```

## Fácil

**1.** Em uma gaveta há meias pretas e brancas, soltas. Quantas tirar no escuro para garantir um par da mesma cor?

> [!resposta] Ver a resolução
>
> Pense no pior caso: as duas primeiras saem diferentes, uma preta e uma branca.
>
> A terceira é preta ou branca, e repete uma das duas. Com **3** meias o par está garantido.
>
> São 2 cores (gavetas) e 3 meias: alguma cor recebe duas. É o princípio das gavetas.

**2.** 20 alunos falam inglês, 12 falam espanhol, e 5 falam os dois. Quantos falam algum?

> [!resposta] Ver a resolução
>
> Some as duas listas: $20 + 12 = 32$. Os 5 que falam os dois estão nas duas e foram contados duas vezes. Tire uma:
>
> $$
> 32 - 5 = 27
> $$
>
> Confira separando: só inglês, 15; só espanhol, 7; os dois, 5. $15 + 7 + 5 = 27$.

**3.** Três chapéus são devolvidos ao acaso. Em quantos jeitos ninguém recebe o próprio?

> [!resposta] Ver a resolução
>
> São $3! = 6$ jeitos de devolver os chapéus 1, 2 e 3. Liste: 123, 132, 213, 231, 312 e 321.
>
> Tire os que têm alguém com o seu. 123: todos. 132: o primeiro. 213: o terceiro. 321: o do meio.
>
> Sobram 231 e 312: **2**. São os dois giros, e o número se chama $D_3$.

**4.** $a_1 = 1$ e $a_n = a_{n-1} + 2$. Quanto é $a_4$?

> [!resposta] Ver a resolução
>
> Cada termo é o anterior mais 2. Comece do que foi dado:
>
> $a_1 = 1$. $\ a_2 = 1 + 2 = 3$. $\ a_3 = 3 + 2 = 5$. $\ a_4 = 5 + 2 =$ **7**.
>
> Direto: foram 3 passos de 2, $1 + 3 \cdot 2 = 7$.

**5.** De quantos jeitos se separam 3 pessoas em 2 grupos não vazios, sem nome?

> [!resposta] Ver a resolução
>
> Com 3 pessoas e 2 grupos, um grupo tem 1 e o outro tem 2. O que decide é quem fica só: Ana, Bia ou Caio.
>
> **3** jeitos: Ana e (Bia, Caio); Bia e (Ana, Caio); Caio e (Ana, Bia). É o número de Stirling $S(3, 2)$.

## Médio

**6.** De 1 a 100, quantos números **não** são múltiplos nem de 2 nem de 5?

> [!resposta] Ver a resolução
>
> Conte os que **são** e tire do total.
>
> Múltiplos de 2: $\frac{100}{2} = 50$. De 5: $\frac{100}{5} = 20$. Dos dois, isto é, de 10: $10$, contados duas vezes.
>
> $$
> 50 + 20 - 10 = 60
> $$
>
> Não são: $100 - 60 = 40$. Confira: são os que terminam em 1, 3, 7 ou 9, quatro por dezena, e $4 \cdot 10 = 40$.

**7.** 50 pessoas estão em uma festa. Pelo menos quantas fazem aniversário no mesmo mês?

> [!resposta] Ver a resolução
>
> Os meses são 12 gavetas, e as pessoas são 50 objetos. Tente espalhar o mais igual possível.
>
> Se todo mês tivesse no máximo 4 pessoas, caberiam $12 \cdot 4 = 48$. Mas são 50.
>
> Então algum mês tem pelo menos **5**. É $\frac{50}{12} \approx 4,17$, arredondado para cima.

**8.** De quantos jeitos se cobre um corredor de $2 \times 5$ com dominós $2 \times 1$?

> [!resposta] Ver a resolução
>
> Seja $a_n$ o número de jeitos de cobrir $2 \times n$. Olhe como termina.
>
> Se o último é um dominó **em pé**, sobra um corredor de $n - 1$. Se são dois **deitados**, um sobre o outro, sobra $n - 2$.
>
> $$
> a_n = a_{n-1} + a_{n-2}
> $$
>
> $a_1 = 1$ e $a_2 = 2$. Então $a_3 = 3$, $\ a_4 = 5$ e $a_5 = 3 + 5 =$ **8**. É Fibonacci.

**9.** Ache $D_5$ e a chance de, em 5 cartas embaralhadas, nenhuma ficar no lugar.

> [!resposta] Ver a resolução
>
> A recorrência é $D_n = (n - 1)(D_{n-1} + D_{n-2})$. De onde vem: a carta 1 vai para um dos outros $n - 1$ lugares, digamos o $k$. Se a carta $k$ vai para o lugar 1, sobram $n - 2$ cartas; se não vai, é como desarrumar $n - 1$.
>
> $D_2 = 1$, $\ D_3 = 2(1 + 0) = 2$, $\ D_4 = 3(2 + 1) = 9$ e $D_5 = 4(9 + 2) = 44$.
>
> A chance: $\frac{44}{5!} = \frac{44}{120} \approx 0,367$, já colado em $\frac{1}{e} \approx 0,368$.

**10.** De quantos jeitos se paga R\$ 10 com notas de 5 e de 2 e moedas de 1?

> [!resposta] Ver a resolução
>
> Separe pelas notas de 5. As moedas de 1 completam o que faltar, então só as notas de 2 são escolha.
>
> **Duas de 5:** já deu 10. 1 jeito.
>
> **Uma de 5:** faltam 5. Notas de 2: 0, 1 ou 2. São 3 jeitos.
>
> **Nenhuma de 5:** faltam 10. Notas de 2: de 0 a 5. São 6 jeitos.
>
> $$
> 1 + 3 + 6 = 10
> $$

## Difícil

**11.** Quantos números de 1 a 1000 são múltiplos de 2, de 3 **ou** de 5?

> [!resposta] Ver a resolução
>
> Divida e fique com a parte inteira.
>
> De 2: 500. De 3: 333. De 5: 200. Soma: $1033$.
>
> Nos pares de listas: de 6, 166; de 10, 100; de 15, 66. Tire: $1033 - 332 = 701$.
>
> Nas três: de 30, 33. Foram somados 3 vezes e tirados 3 vezes, então devolva:
>
> $$
> 701 + 33 = 734
> $$

**12.** De quantos jeitos 5 presentes **diferentes** vão para 3 crianças, sem deixar nenhuma sem?

> [!resposta] Ver a resolução
>
> Cada presente escolhe uma criança: $3^5 = 243$ jeitos, mas alguns deixam criança sem nada.
>
> **Deixam uma certa criança de fora:** os presentes vão para as outras duas, $2^5 = 32$. São 3 crianças: $96$. Tire.
>
> **Deixam duas de fora:** tudo para uma só. São 3 jeitos, e cada um foi tirado duas vezes. Devolva 3.
>
> $$
> 243 - 96 + 3 = 150
> $$

**13.** Quantas sequências de 6 moedas **não** têm duas caras seguidas?

> [!resposta] Ver a resolução
>
> Seja $a_n$ o número de sequências boas de $n$ moedas. Olhe a última.
>
> **Coroa:** antes dela, qualquer sequência boa: $a_{n-1}$. **Cara:** antes tem de vir coroa, e antes disso, qualquer boa: $a_{n-2}$.
>
> $$
> a_n = a_{n-1} + a_{n-2}
> $$
>
> $a_1 = 2$ (K ou C). $a_2 = 3$ (tudo menos KK). Depois $5, 8, 13$ e $a_6 = 8 + 13 =$ **21**.
>
> De $2^6 = 64$ sequências, só 21.

**14.** Cinco pontos são marcados dentro de um quadrado de lado 2. Mostre que dois deles estão a no máximo $\sqrt{2}$ de distância.

> [!resposta] Ver a resolução
>
> Corte o quadrado ao meio nas duas direções: 4 quadradinhos de lado 1. Eles são as gavetas.
>
> São 5 pontos em 4 gavetas: dois caem no mesmo quadradinho.
>
> Qual é a maior distância entre dois pontos de um quadradinho? A de dois cantos opostos, a diagonal:
>
> $$
> \sqrt{1^2 + 1^2} = \sqrt{2}
> $$
>
> Logo esses dois estão a no máximo $\sqrt{2}$. Com 4 pontos não há garantia: nos cantos do quadrado, todas as distâncias são 2 ou mais.

**15.** Resolva $a_n = 5a_{n-1} - 6a_{n-2}$, com $a_0 = 1$ e $a_1 = 4$.

> [!resposta] Ver a resolução
>
> Tente $a_n = r^n$ e divida por $r^{n-2}$: $r^2 = 5r - 6$, ou $r^2 - 5r + 6 = 0$.
>
> Soma 5 e produto 6: $r = 2$ e $r = 3$. A solução geral é $a_n = A \cdot 2^n + B \cdot 3^n$.
>
> Use o começo. $n = 0$: $A + B = 1$. $\ n = 1$: $2A + 3B = 4$.
>
> Tire o dobro da primeira da segunda: $B = 4 - 2 = 2$. Então $A = -1$.
>
> $$
> a_n = 2 \cdot 3^n - 2^n
> $$
>
> Prova real em $n = 2$: $18 - 4 = 14$, e a regra dá $5 \cdot 4 - 6 \cdot 1 = 14$.

## Muito difícil

**16.** Em uma festa, algumas pessoas se cumprimentam. Mostre que duas pessoas apertaram o **mesmo número** de mãos.

> [!resposta] Ver a resolução
>
> Sejam $n$ pessoas. Cada uma apertou entre 0 e $n - 1$ mãos: são $n$ valores possíveis. Com $n$ pessoas e $n$ valores, a gaveta ainda não obriga a repetir.
>
> Mas 0 e $n - 1$ não acontecem **juntos**. Quem apertou $n - 1$ mãos cumprimentou todos os outros, inclusive a pessoa do zero, e ela teria pelo menos 1.
>
> Então, na mesma festa, só podem aparecer $n - 1$ valores: ou de 0 a $n - 2$, ou de 1 a $n - 1$.
>
> São $n$ pessoas em $n - 1$ gavetas: duas têm o **mesmo número**.

**17.** Quantas funções **sobrejetoras** vão de um conjunto de 6 em um de 3? Relacione com $S(6, 3)$.

> [!resposta] Ver a resolução
>
> Sobrejetora: nenhum dos 3 de chegada fica sem receber. É o exercício dos presentes, com 6 presentes e 3 crianças.
>
> Todas: $3^6 = 729$. Deixando um de fora: $3 \cdot 2^6 = 192$. Deixando dois: 3.
>
> $$
> 729 - 192 + 3 = 540
> $$
>
> **Relação com $S(6, 3)$.** Uma sobrejetora separa os 6 em 3 grupos não vazios, e dá a cada grupo um nome. Os grupos sem nome são $S(6, 3)$, e os nomes se trocam de $3! = 6$ jeitos.
>
> $S(6, 3) = \frac{540}{6} = 90$.

**18.** Com funções geradoras, conte os jeitos de pôr 12 maçãs em 3 cestas com 0 a 5 em cada uma.

> [!resposta] Ver a resolução
>
> Uma cesta com 0 a 5 maçãs é o polinômio $1 + x + \cdots + x^5 = \frac{1 - x^6}{1 - x}$. O expoente é o número de maçãs, e multiplicar soma os expoentes. Com três cestas, queremos o coeficiente de $x^{12}$ em
>
> $$
> \frac{(1 - x^6)^3}{(1 - x)^3}
> $$
>
> Em cima: $(1 - x^6)^3 = 1 - 3x^6 + 3x^{12} - \cdots$. De $\frac{1}{(1 - x)^3}$, o coeficiente de $x^k$ é $\binom{k + 2}{2}$, os jeitos sem limite.
>
> Junte os pares que dão 12. $1$ com $x^{12}$: $\binom{14}{2} = 91$. $-3x^6$ com $x^6$: $-3\binom{8}{2} = -84$. $3x^{12}$ com $x^0$: $3\binom{2}{2} = 3$.
>
> $$
> 91 - 84 + 3 = 10
> $$
>
> **Confira** pelo que falta: 15 é o máximo, e faltam 3 maçãs para encher. Repartir 3 faltas em 3 cestas: $\binom{5}{2} = 10$.

**19.** De uma lista qualquer de $n$ números inteiros, mostre que há um pedaço **seguido** cuja soma é múltipla de $n$.

> [!resposta] Ver a resolução
>
> Some do começo: $s_1$ é o primeiro número, $s_2$ os dois primeiros, e assim até $s_n$. São $n$ somas. Olhe o resto de cada uma na divisão por $n$.
>
> **Se algum resto é 0**, esse começo já é múltiplo de $n$. Pronto.
>
> **Se nenhum é 0**, os restos estão entre 1 e $n - 1$: são $n - 1$ gavetas para $n$ somas. Duas têm o mesmo resto, $s_i$ e $s_j$, com $i < j$.
>
> A diferença $s_j - s_i$ é múltipla de $n$, e ela é a soma do pedaço seguido do número $i + 1$ ao $j$.
>
> Exemplo com $3, 4, 6$ e $n = 3$: $s_1 = 3$, resto 0. Com $4, 3, 7$: somas $4, 7, 14$, restos $1, 1, 2$. Os dois primeiros são iguais, e o pedaço é o $3$.

**20.** De quantos jeitos se escreve 5 como soma de inteiros positivos, se a ordem **importa**? E se não importa?

> [!resposta] Ver a resolução
>
> **A ordem importa.** Ponha 5 bolinhas em fila. Entre elas há 4 espaços, e em cada um você corta ou não corta.
>
> $$
> 2 \cdot 2 \cdot 2 \cdot 2 = 2^4 = 16
> $$
>
> Exemplo: cortar só no segundo espaço dá $2 + 3$.
>
> **A ordem não importa.** Liste começando pela maior parcela: $5$. $\ 4 + 1$. $\ 3 + 2$ e $3 + 1 + 1$. $\ 2 + 2 + 1$ e $2 + 1 + 1 + 1$. $\ 1 + 1 + 1 + 1 + 1$. São **7**.
>
> **Confira:** essas 7 têm, na ordem da lista, $1, 2, 2, 3, 3, 4$ e $1$ arrumações, com soma 16.
>
> A primeira contagem tem fórmula de uma linha. A das partições não tem nenhuma tão curta, e ocupou matemáticos por séculos.

## Errou algum? Volte aqui

- **1, 7, 14, 16 e 19:** [Princípio da casa dos pombos](/conceitos/principio-da-casa-dos-pombos)
- **2, 6, 11 e 12:** [Inclusão e exclusão](/conceitos/inclusao-e-exclusao)
- **3 e 9:** [Desarranjos: ninguém no lugar certo](/conceitos/desarranjos)
- **4, 8, 13 e 15:** [Contar com recorrência](/conceitos/contar-com-recorrencia)
- **5, 17 e 20:** [Partições e números de Stirling](/conceitos/particoes-e-numeros-de-stirling)
- **10 e 18:** [Funções geradoras](/conceitos/funcoes-geradoras)
