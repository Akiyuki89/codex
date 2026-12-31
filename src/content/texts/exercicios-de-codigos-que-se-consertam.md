> [!analogia] A ligação ruim
>
> “É B de bola ou D de dado?” Você já usou um código corretor. Falar “bola” em vez de “B” gasta mais, e aguenta chiado: ninguém confunde bola com dado. Toda a teoria é decidir **quanto** gastar para aguentar **quanto** chiado.

## Fácil

**1.** Qual o bit de paridade (par) de 10110?

> [!resposta] Ver a resolução
>
> Três 1: **1**

**2.** Qual a distância de Hamming entre 10110 e 10011?

> [!resposta] Ver a resolução
>
> **2**

**3.** Um código tem distância mínima 4. Quantos erros detecta?

> [!resposta] Ver a resolução
>
> **3**

**4.** E quantos corrige?

> [!resposta] Ver a resolução
>
> $\left\lfloor \frac32 \right\rfloor = 1$

**5.** Em um código de barras, a soma com pesos deu 74. Qual o verificador?

> [!resposta] Ver a resolução
>
> $80 - 74 = 6$

## Médio

**6.** Chegou 110101, com paridade par. Houve erro?

> [!resposta] Ver a resolução
>
> Quatro 1: **nenhum percebido**. Pode ter havido dois.

**7.** No código que repete 3 vezes, chegou 110 000 101. O que foi enviado?

> [!resposta] Ver a resolução
>
> Maioria: **1, 0, 1**

**8.** $A = 1100$, $B = 1010$ e $P = A \oplus B$. O disco $A$ se perdeu. Recupere-o de $B$ e $P$.

> [!resposta] Ver a resolução
>
> $P = 0110$; $B \oplus P = 1100$

**9.** Qual a distância mínima do código {000, 011, 101, 110}?

> [!resposta] Ver a resolução
>
> **2**: detecta 1 erro, não corrige.

**10.** Um CPF tem soma 243 para o primeiro dígito. Qual é ele?

> [!resposta] Ver a resolução
>
> $243 = 22 \cdot 11 + 1$: resto 1, dígito **0**

## Difícil

**11.** Calcule o verificador do código 400638133393 (pesos 1 e 3).

> [!resposta] Ver a resolução
>
> $4 + 0 + 0 + 18 + 3 + 24 + 1 + 9 + 3 + 9 + 9 + 9 = 89$.
>
> Falta **1** para 90.

**12.** Um código de 6 bits corrige 1 erro. Quantas palavras, no máximo, pelo limite de Hamming?

> [!resposta] Ver a resolução
>
> $\frac{64}{7} \approx 9,1$: no máximo **9** (na prática, o melhor tem 8).

**13.** Uma tabela com paridade par nas linhas e colunas chega com a linha 2 e a coluna 4 ímpares. O que fazer?

> [!resposta] Ver a resolução
>
> Inverter o bit da **linha 2, coluna 4**.

**14.** Em uma tabela dessas, quantos erros, no mínimo, passam sem serem percebidos?

> [!resposta] Ver a resolução
>
> Cada linha e coluna atingida precisa de um número par de erros: os 4 cantos de um retângulo.
>
> **4**

**15.** Prove que a distância de Hamming obedece a $d(x, z) \le d(x, y) + d(y, z)$.

> [!resposta] Ver a resolução
>
> Em cada posição em que $x$ e $z$ diferem, $y$ não pode ser igual aos dois.
>
> Então ela é contada em $d(x, y)$ ou em $d(y, z)$. $\blacksquare$

## Muito difícil

**16.** No código de Hamming com 7 bits, os bits 1, 2 e 4 são de paridade: o bit $k$ vigia as posições cujo binário tem o $k$. Chegou 0110111 (posições de 1 a 7). Conserte.

> [!resposta] Ver a resolução
>
> Grupo 1 (posições 1, 3, 5, 7): $0 + 1 + 1 + 1 = 3$, ímpar.
>
> Grupo 2 (2, 3, 6, 7): $1 + 1 + 1 + 1$, par.
>
> Grupo 4 (4, 5, 6, 7): $0 + 1 + 1 + 1$, ímpar.
>
> Reclamaram 1 e 4: erro na posição **5**. Certo: 0110011.

**17.** Prove que, com pesos 1 e 3 e módulo 10, todo erro em **um** dígito é percebido.

> [!resposta] Ver a resolução
>
> O erro $e$ fica entre 1 e 9 (em módulo) e muda a soma em $e$ ou $3e$.
>
> $e$ não é múltiplo de 10. $3e$ só seria se $e$ fosse, porque 3 e 10 não têm fator comum. $\blacksquare$
>
> Com peso 2 ou 5, falharia.

**18.** Por que um código com distância 3 não pode, ao mesmo tempo, corrigir 1 erro e detectar 2?

> [!resposta] Ver a resolução
>
> Com 2 erros, a palavra recebida pode ficar a **1** passo de outra válida.
>
> Quem corrige vai “consertar” para a errada, sem avisar.
>
> Para corrigir 1 **e** detectar 2, é preciso distância **4**: junte ao de Hamming um bit de paridade geral.

**19.** Oito prisioneiros em fila, cada um com chapéu preto ou branco, veem só os da **frente**. Do último ao primeiro, cada um diz uma cor. Combinando antes, quantos se salvam com certeza?

> [!resposta] Ver a resolução
>
> O último diz “preto” se vê um número **ímpar** de pretos. É um bit de paridade.
>
> O seguinte compara com o que vê e deduz o seu; e assim por diante, ouvindo todos.
>
> **7** com certeza, e o último com chance $\frac12$.

**20.** Sete pessoas recebem chapéus ao acaso, de duas cores. Cada uma vê os outros e, ao mesmo tempo, diz a sua cor **ou passa**. O grupo ganha se alguém acertar e ninguém errar. Um palpite só dá 50%. Chegue a 87,5%.

> [!resposta] Ver a resolução
>
> Numere as pessoas de 1 a 7 e leia os chapéus como uma palavra de 7 bits. Há 16 palavras do código de Hamming.
>
> Cada um pergunta: “com alguma cor minha, a palavra seria do **código**?”. Se sim, diz a **outra** cor. Se não, passa.
>
> Fora do código, há **uma** posição que o consertaria: só essa pessoa fala, e acerta. São 112 das 128: $\frac78$.
>
> Dentro do código, todos falam e todos erram: os erros ficam amontoados em poucos casos.

## Errou algum? Volte aqui

- **1, 6, 8, 13, 14 e 19:** [Bit de paridade](/conceitos/bit-de-paridade)
- **2, 3, 4, 7, 9, 12, 15 e 18:** [Distância de Hamming](/conceitos/distancia-de-hamming)
- **5, 10, 11 e 17:** [Dígito verificador](/conceitos/digito-verificador)
- **16 e 20:** [Código de Hamming: consertar mensagens](/conceitos/codigo-de-hamming)
