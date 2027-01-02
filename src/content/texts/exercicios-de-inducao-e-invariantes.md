> [!analogia] A fila de dominós e o baralho marcado
>
> Indução é a fila: derrube o primeiro, garanta que cada um derruba o próximo, e vá tomar café. Invariante é o baralho marcado: embaralhe quanto quiser, há uma marca que não sai. Se a marca do começo e a do fim são diferentes, o truque é impossível.

## Um exercício feito do começo ao fim

Uma prova que não está na lista: **$1 \cdot 2 + 2 \cdot 3 + \cdots + n(n + 1) = \frac{n(n + 1)(n + 2)}{3}$ para todo $n \ge 1$.**

```conta
Derrubar o primeiro e garantir o próximo
1 \cdot 2 = 2 = \frac{1 \cdot 2 \cdot 3}{3} | **base**: em $n = 1$ os dois lados dão 2
S_n = \frac{n(n + 1)(n + 2)}{3} | **hipótese**: suponha que vale para um $n$ qualquer
S_{n+1} = S_n + (n + 1)(n + 2) | a soma seguinte é a anterior com mais uma parcela
= (n + 1)(n + 2)\left(\frac{n}{3} + 1\right) | use a hipótese e ponha em evidência o que se repete
= \frac{(n + 1)(n + 2)(n + 3)}{3}\ \blacksquare | é a fórmula com $n + 1$ no lugar de $n$
2 + 6 + 12 = 20 = \frac{3 \cdot 4 \cdot 5}{3} | prova real com $n = 3$
```

## Fácil

**1.** Na prova por indução, o que é a base?

> [!resposta] Ver a resolução
>
> É a primeira pedra da fila: mostrar, com conta, que a frase vale no **primeiro** caso, em geral $n = 0$ ou $n = 1$.
>
> Sem ela, todo o resto fica pendurado: “se um cai, o próximo cai”, e ninguém caiu.

**2.** Na hipótese de indução, supõe-se o quê?

> [!resposta] Ver a resolução
>
> Supõe-se que vale para **um** $n$ qualquer, sem dizer qual. Com isso, mostra-se que vale para $n + 1$.
>
> Não é supor o que se quer provar: quer-se para **todos**, e supõe-se para um.

**3.** Verifique a base de $1 + 3 + \cdots + (2n - 1) = n^2$.

> [!resposta] Ver a resolução
>
> Com $n = 1$, a soma tem só a parcela $2 \cdot 1 - 1 = 1$. Do outro lado, $1^2 = 1$.
>
> $1 = 1$: a base está **certa**.

**4.** O que a indução forte supõe a mais?

> [!resposta] Ver a resolução
>
> Na comum, supõe-se só o anterior. Na forte, supõe-se para **todos** os anteriores, do primeiro até $n$.
>
> Serve quando o caso $n + 1$ depende de um bem mais atrás, e não do vizinho, como ao quebrar um número em fatores.

**5.** Você tem 10 moedas com a coroa para cima, e vira 2 de cada vez. O que não muda?

> [!resposta] Ver a resolução
>
> Veja o que uma virada faz com o número de caras: vira duas coroas, $+2$; duas caras, $-2$; uma de cada, $0$.
>
> Sempre um número par. O que não muda é a **paridade** do número de caras: começou em 0, par, e fica par.

## Médio

**6.** Prove que $1 + 3 + \cdots + (2n - 1) = n^2$.

> [!resposta] Ver a resolução
>
> **Base:** $n = 1$: $1 = 1^2$.
>
> **Hipótese:** $1 + 3 + \cdots + (2n - 1) = n^2$.
>
> **Passo:** a próxima parcela é o ímpar seguinte, $2n + 1$. Some dos dois lados:
>
> $$
> n^2 + (2n + 1) = (n + 1)^2
> $$
>
> É a fórmula com $n + 1$. Vale sempre. $\blacksquare$
>
> No desenho: cada ímpar é um L que aumenta o quadrado em uma fileira.

**7.** Prove que $1 + 2 + 4 + \cdots + 2^n = 2^{n+1} - 1$.

> [!resposta] Ver a resolução
>
> **Base:** $n = 0$: a soma é só $1$, e $2^1 - 1 = 1$.
>
> **Hipótese:** a soma até $2^n$ é $2^{n+1} - 1$.
>
> **Passo:** some a próxima parcela, $2^{n+1}$:
>
> $$
> 2^{n+1} - 1 + 2^{n+1} = 2 \cdot 2^{n+1} - 1 = 2^{n+2} - 1
> $$
>
> É a fórmula com $n + 1$. $\blacksquare$ Confira: $1 + 2 + 4 + 8 = 15 = 16 - 1$.

**8.** Prove que $2^n > n$ para todo $n \ge 0$.

> [!resposta] Ver a resolução
>
> **Base:** $n = 0$: $2^0 = 1 > 0$.
>
> **Hipótese:** $2^n > n$. Como são inteiros, maior que $n$ é pelo menos $n + 1$: $2^n \ge n + 1$.
>
> **Passo:** dobre os dois lados:
>
> $$
> 2^{n+1} = 2 \cdot 2^n \ge 2(n + 1)
> $$
>
> E $2(n + 1)$ é maior que $n + 1$, porque $n + 1$ é positivo.
>
> Logo $2^{n+1} > n + 1$. $\blacksquare$

**9.** Prove que $4^n - 1$ é múltiplo de 3.

> [!resposta] Ver a resolução
>
> **Base:** $n = 0$: $4^0 - 1 = 0$, que é $3 \cdot 0$.
>
> **Hipótese:** $4^n - 1$ é múltiplo de 3.
>
> **Passo:** faça a hipótese aparecer. $4^{n+1} = 4 \cdot 4^n$, e então:
>
> $$
> 4^{n+1} - 1 = 4(4^n - 1) + 4 - 1 = 4(4^n - 1) + 3
> $$
>
> O primeiro é múltiplo de 3, pela hipótese; o 3 também é. A soma é. $\blacksquare$
>
> Confira: $4^2 - 1 = 15$.

**10.** Com 5 moedas de coroa para cima, virando 2 de cada vez, dá para ficar com todas de cara?

> [!resposta] Ver a resolução
>
> Cada virada muda o número de caras em $+2$, $0$ ou $-2$ (exercício 5). A paridade não muda.
>
> **Começo:** 0 caras, par. **Fim desejado:** 5 caras, ímpar.
>
> De par não se chega a ímpar andando de 2 em 2. **Não** dá, por mais que se tente.

## Difícil

**11.** Prove que $n! > 2^n$ para $n \ge 4$.

> [!resposta] Ver a resolução
>
> **Base:** $n = 4$: $4! = 24$ e $2^4 = 16$. Vale. (Em $n = 3$, $6 < 8$: por isso começa no 4.)
>
> **Hipótese:** $n! > 2^n$, com $n \ge 4$.
>
> **Passo:** $(n + 1)!$ é $(n + 1)$ vezes $n!$. Use a hipótese:
>
> $$
> (n + 1)! = (n + 1)\,n! > (n + 1)\,2^n
> $$
>
> Como $n + 1$ é maior que 2, isso passa de $2 \cdot 2^n = 2^{n+1}$. $\blacksquare$
>
> Um lado é multiplicado por $n + 1$, e o outro, só por 2.

**12.** Prove que toda quantia de 8 reais ou mais se paga só com notas de 3 e de 5.

> [!resposta] Ver a resolução
>
> A ideia: com uma nota de 3 a mais, uma quantia leva a outra, 3 acima. Então são precisas **três** bases seguidas.
>
> $$
> 8 = 3 + 5, \quad 9 = 3 + 3 + 3, \quad 10 = 5 + 5
> $$
>
> **Passo** (indução forte): seja $n \ge 11$. Então $n - 3 \ge 8$, e essa quantia já se paga. Junte uma nota de 3, e pagou $n$. $\blacksquare$
>
> Exemplo: $14 = 11 + 3$, e $11 = 8 + 3$. Logo $14 = 3 + 5 + 3 + 3$.
>
> O 7 não dá: $7 - 5 = 2$ e $7 - 3 = 4$, e nenhum dos dois se paga.

**13.** Prove que todo inteiro $n \ge 2$ é primo ou produto de primos.

> [!resposta] Ver a resolução
>
> Indução **forte**, porque os fatores de $n$ podem ser bem menores que $n - 1$.
>
> **Hipótese:** todo inteiro de 2 até $n - 1$ é primo ou produto de primos.
>
> **Passo:** olhe $n$.
>
> Se $n$ é primo, pronto.
>
> Se não é, tem um divisor $a$ diferente de 1 e de $n$: $n = ab$, com $a$ e $b$ entre 2 e $n - 1$.
>
> Pela hipótese, $a$ é produto de primos, e $b$ também. Junte os dois, e $n$ é. $\blacksquare$
>
> Com 60: $60 = 6 \cdot 10$, e $6 = 2 \cdot 3$, $10 = 2 \cdot 5$.

**14.** Ache o erro: “todos os cavalos têm a mesma cor. Vale para 1. Se vale para $n$, em um grupo de $n + 1$ tire o primeiro: os outros têm a mesma cor; tire o último: idem. Logo, todos iguais.”

> [!resposta] Ver a resolução
>
> Refaça o passo com números.
>
> **De 3 para 4:** tirando o primeiro, sobram o 2º, o 3º e o 4º, de uma cor. Tirando o último, o 1º, o 2º e o 3º, de uma cor. O 2º e o 3º estão nos dois grupos, e ligam as cores. Aqui funciona.
>
> **De 1 para 2:** tirando o primeiro, sobra só o 2º. Tirando o último, só o 1º. Os grupos não têm **ninguém em comum**. Nada liga as duas cores.
>
> O passo falha de 1 para 2. A primeira pedra cai, e não alcança a segunda.
>
> Um passo de indução tem de valer para **todo** $n$ a partir da base, inclusive o menor.

**15.** Quebre um chocolate de $m \times n$ quadradinhos em pedaços unitários. Cada quebra parte **um** pedaço em dois. Quantas quebras?

> [!resposta] Ver a resolução
>
> Conte os **pedaços**, e não as quebras.
>
> **Começo:** 1 pedaço. **Fim:** $mn$ pedaços de um quadradinho.
>
> **Cada quebra** troca um pedaço por dois: aumenta 1, sempre, seja qual for a linha.
>
> Para ir de 1 a $mn$ subindo 1 por vez:
>
> $$
> mn - 1
> $$
>
> Não importa a ordem. Uma barra de $4 \times 6$ pede 23 quebras.

## Muito difícil

**16.** Cubra um tabuleiro $2^n \times 2^n$ sem **uma** casa qualquer com peças em L de 3 casas. Prove que sempre dá.

> [!resposta] Ver a resolução
>
> **Base:** $n = 1$. Um quadro $2 \times 2$ sem uma casa tem 3 casas em L: é uma peça.
>
> **Hipótese:** todo quadro $2^n \times 2^n$ sem uma casa qualquer pode ser coberto.
>
> **Passo:** pegue um de lado $2^{n+1}$ com um buraco. Corte no meio, em 4 quadros de lado $2^n$. O buraco está em **um** deles.
>
> **O truque:** no centro encontram-se os cantos dos quatro. Ponha ali uma peça em L que cubra o canto de cada um dos **outros três**.
>
> Agora os quatro quadros têm exatamente uma casa fora: um tem o buraco, e três têm a casa que o L tomou. A hipótese cobre cada um. $\blacksquare$
>
> A prova é também uma receita: siga-a, e o tabuleiro fica pronto.

**17.** No quadro estão os números de 1 a 10. Apague dois, $a$ e $b$, e escreva $a + b - 1$. Repita até sobrar um. Qual?

> [!resposta] Ver a resolução
>
> Há muitas ordens de apagar, e o resultado parece depender delas. Procure o que **não** muda.
>
> **A soma** $S$: saem $a$ e $b$, entra $a + b - 1$. Diminui 1.
>
> **A quantidade** $Q$: saem dois, entra um. Diminui 1.
>
> $S - Q$ não muda nunca.
>
> **Começo:** $S = \frac{10 \cdot 11}{2} = 55$ e $Q = 10$: diferença $45$.
>
> **Fim:** um número só, $x$, com $Q = 1$:
>
> $$
> x - 1 = 45
> $$
>
> **46**, em qualquer ordem.

**18.** Em um torneio, todos jogam contra todos, sem empates. Prove que dá para pôr os jogadores em fila com cada um tendo vencido o **seguinte**.

> [!resposta] Ver a resolução
>
> Indução no número de jogadores.
>
> **Base:** um jogador é uma fila sozinho.
>
> **Passo:** tire um jogador, $x$. Pela hipótese, os outros formam uma fila em que cada um venceu o seguinte. Falta encaixar $x$.
>
> **Percorra a fila** do começo e pare no primeiro que $x$ venceu. Ponha $x$ logo **antes** dele.
>
> Quem ficou à direita de $x$: $x$ venceu. Quem ficou à esquerda: $x$ não o venceu (senão teria parado nele), e como não há empate, ele venceu $x$. As duas ligações novas valem.
>
> **Se $x$ não venceu ninguém**, ponha no fim: o último da fila o venceu.
>
> Nos dois casos a fila está certa. $\blacksquare$

**19.** Há 13 camaleões cinza, 15 marrons e 17 vermelhos. Quando dois de cores diferentes se encontram, **ambos** viram a terceira cor. Podem ficar todos iguais?

> [!resposta] Ver a resolução
>
> Chame as quantidades de $c, m, v$. Um encontro entre cinza e marrom: $c - 1$, $m - 1$, $v + 2$.
>
> **As diferenças:** $c - m$ não muda. $v - c$ aumenta $2 + 1 = 3$. $v - m$, também 3.
>
> Então os restos das diferenças por 3 **não mudam**. Duas cores com restos diferentes por 3 continuam com restos diferentes.
>
> **Começo:** $13$ deixa 1, $15$ deixa 0, $17$ deixa 2. Três restos diferentes.
>
> **Fim desejado:** 45 de uma cor e 0 das outras duas. Os restos seriam $0, 0, 0$: iguais.
>
> **Não** pode acontecer, por mais que se encontrem.

**20.** São dados $2n$ pontos no plano, $n$ verdes e $n$ âmbar, sem três alinhados. Prove que dá para ligá-los em pares verde e âmbar com segmentos que **não se cruzam**.

> [!resposta] Ver a resolução
>
> **Os jeitos de parear são em número finito:** $n!$. Entre eles há um com a **menor soma** de comprimentos. Mostre que esse não tem cruzamento.
>
> **Suponha que tem:** o segmento de $V_1$ a $A_1$ cruza o de $V_2$ a $A_2$ em um ponto $X$.
>
> **Troque os parceiros:** ligue $V_1$ a $A_2$ e $V_2$ a $A_1$. As cores continuam certas.
>
> **Compare.** Pela desigualdade triangular, o caminho direto é menor que o que passa por $X$:
>
> $$
> V_1A_2 < V_1X + XA_2
> $$
>
> $$
> V_2A_1 < V_2X + XA_1
> $$
>
> Some as duas. À direita estão os dois segmentos antigos inteiros. A soma nova é **menor**.
>
> Mas a nossa já era a menor de todas. Absurdo: não há cruzamento. $\blacksquare$
>
> (Que não haja três alinhados garante que nenhum segmento passe por cima de outro ponto.)

## Errou algum? Volte aqui

- **1, 2, 3, 6, 7, 8, 9, 11, 16 e 18:** [Indução matemática](/conceitos/inducao-matematica)
- **4, 12 e 13:** [Indução forte](/conceitos/inducao-forte)
- **5, 10, 15, 17 e 19:** [Invariantes](/conceitos/invariantes-na-matematica)
- **14:** [Erros comuns em demonstrações](/conceitos/erros-comuns-em-demonstracoes)
- **20:** [Princípio do extremo](/conceitos/principio-do-extremo)
