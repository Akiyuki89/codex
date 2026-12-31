> [!analogia] O detetive
>
> O detetive não adivinha: anota **cada pista** e cruza todas. Uma pista sozinha deixa muitos suspeitos; pistas demais podem se contradizer. Montar um sistema é isso. Cada frase do problema é uma pista, e cada pista vira uma equação.

## Fácil

**1.** Três cafés e dois pães custam R\$ 19. Um café e um pão, R\$ 7. Quanto custa cada um?

> [!resposta] Ver a resolução
>
> $3c + 2p = 19$ e $c + p = 7$.
>
> Tire o dobro da segunda: $c = 5$. Então $p = 2$.

**2.** Ache a reta por $(1, 4)$ e $(3, 10)$.

> [!resposta] Ver a resolução
>
> $a + b = 4$ e $3a + b = 10$: $a = 3$ e $b = 1$.
>
> $y = 3x + 1$

**3.** Em um nó de canos entram 8 e 3 litros por segundo. Por uma saída vão 5. E pela outra?

> [!resposta] Ver a resolução
>
> $11 = 5 + x$: **6** litros por segundo.

**4.** Escreva a matriz de adjacência do caminho $1 - 2 - 3$.

> [!resposta] Ver a resolução
>
> $\begin{pmatrix} 0 & 1 & 0 \\ 1 & 0 & 1 \\ 0 & 1 & 0 \end{pmatrix}$

**5.** Na cifra de Hill com A = 0, B = 1…, use a chave $\begin{pmatrix} 1 & 1 \\ 0 & 1 \end{pmatrix}$ no par “HI”.

> [!resposta] Ver a resolução
>
> H é 7 e I é 8: $(7 + 8,\ 8) = (15, 8)$.
>
> Vira “**PI**”.

## Médio

**6.** Ache a parábola por $(0, 1)$, $(1, 3)$ e $(2, 9)$.

> [!resposta] Ver a resolução
>
> $c = 1$, $\ a + b = 2$, $\ 4a + 2b = 8$.
>
> $a = 2$ e $b = 0$: $y = 2x^2 + 1$.

**7.** Balanceie a queima do gás de cozinha: $\text{C}_3\text{H}_8 + \text{O}_2 \to \text{CO}_2 + \text{H}_2\text{O}$.

> [!resposta] Ver a resolução
>
> Carbono: 3 de $\text{CO}_2$. Hidrogênio: $\frac{8}{2} = 4$ de $\text{H}_2\text{O}$.
>
> Oxigênio: $6 + 4 = 10$, então 5 de $\text{O}_2$.
>
> $1, 5, 3, 4$

**8.** Quero 10 kg de liga com 88% de cobre, juntando uma de 80% e outra de 90%. Quanto de cada?

> [!resposta] Ver a resolução
>
> $a + b = 10$ e $0,8a + 0,9b = 8,8$.
>
> $0,1b = 0,8$: $b = 8$ kg e $a = 2$ kg.

**9.** Um circuito tem duas malhas: $6I_1 - 4I_2 = 12$ e $-4I_1 + 8I_2 = 0$. Ache as correntes e a do trecho comum.

> [!resposta] Ver a resolução
>
> $I_1 = 2I_2$. Então $12I_2 - 4I_2 = 12$: $I_2 = 1,5$ e $I_1 = 3$.
>
> No trecho comum: $I_1 - I_2 = 1,5$ A.

**10.** No caminho $1 - 2 - 3$, quantos passeios de 2 passos vão de 1 a 3? E de 2 a 2?

> [!resposta] Ver a resolução
>
> $A^2 = \begin{pmatrix} 1 & 0 & 1 \\ 0 & 2 & 0 \\ 1 & 0 & 1 \end{pmatrix}$.
>
> De 1 a 3: **1**. De 2 a 2: **2** (ir e voltar por cada lado).

## Difícil

**11.** Chegam 60 carros por minuto em A. De A saem ruas para B ($x$) e C ($y$); de B sai uma para C ($z$). Em B, 20 deixam a rede, e em C, 40. Ache os fluxos. O que acontece se fecharem a rua A–C?

> [!resposta] Ver a resolução
>
> A: $x + y = 60$. B: $x = z + 20$. C: $y + z = 40$.
>
> Com $y$ livre: $x = 60 - y$ e $z = 40 - y$, com $y$ de 0 a 40.
>
> Fechada: $y = 0$, e as outras levam 60 e 40.

**12.** Em uma rede de amigos com matriz $A$, os triângulos são $\frac{\operatorname{tr}(A^3)}{6}$. Por que 6? Teste com 4 pessoas, todas amigas.

> [!resposta] Ver a resolução
>
> Cada triângulo dá 6 voltas de 3 passos: 3 começos vezes 2 sentidos.
>
> Com todos ligados, cada pessoa tem $3 \cdot 2 = 6$ voltas dessas: traço 24.
>
> $\frac{24}{6} = 4$ triângulos.

**13.** A chave de Hill é $\begin{pmatrix} 3 & 3 \\ 2 & 5 \end{pmatrix}$. Decifre “TC”. (O inverso de 9, no relógio de 26, é 3.)

> [!resposta] Ver a resolução
>
> Determinante: $15 - 6 = 9$. Inversa: $3\begin{pmatrix} 5 & -3 \\ -2 & 3 \end{pmatrix}$, que no relógio é $\begin{pmatrix} 15 & 17 \\ 20 & 9 \end{pmatrix}$.
>
> T é 19 e C é 2: $15 \cdot 19 + 17 \cdot 2 = 319 \to 7$ e $20 \cdot 19 + 9 \cdot 2 = 398 \to 8$.
>
> $(7, 8)$: “**HI**”.

**14.** A soma $1^2 + 2^2 + \cdots + n^2$ é um polinômio de grau 3 em $n$, que vale 0 em $n = 0$. Ache-o.

> [!resposta] Ver a resolução
>
> $an^3 + bn^2 + cn$, com valores 1, 5 e 14 em $n = 1, 2, 3$.
>
> $a + b + c = 1$, $\ 8a + 4b + 2c = 5$, $\ 27a + 9b + 3c = 14$.
>
> $a = \frac{1}{3}$, $b = \frac{1}{2}$, $c = \frac{1}{6}$, que é $\frac{n(n + 1)(2n + 1)}{6}$.

**15.** Por que por 4 pontos (com $x$ diferentes) passa **um só** polinômio de grau até 3?

> [!resposta] Ver a resolução
>
> Se passassem dois, a diferença teria grau até 3 e **4 raízes**.
>
> Isso só acontece com o polinômio nulo. Então são o mesmo.
>
> Sem outra solução no homogêneo, o sistema quadrado tem sempre exatamente uma.

## Muito difícil

**16.** Doze resistores de 1 ohm formam as arestas de um cubo. Qual é a resistência entre dois cantos **opostos**?

> [!resposta] Ver a resolução
>
> Entra 1 ampere. Por simetria, ele se divide em 3 partes iguais, depois cada uma em 2, e no fim se juntam em 3.
>
> Um caminho: $\frac{1}{3} + \frac{1}{6} + \frac{1}{3} = \frac{5}{6}$ volt.
>
> Resistência: $\frac{5}{6}$ ohm. A simetria resolveu 12 incógnitas de uma vez.

**17.** Um segredo é $p(0)$ de uma parábola. Três pessoas receberam $(1, 11)$, $(2, 18)$ e $(3, 27)$. Ache o segredo. E se só duas se juntarem?

> [!resposta] Ver a resolução
>
> $a + b + c = 11$, $\ 4a + 2b + c = 18$, $\ 9a + 3b + c = 27$.
>
> Diferenças: $3a + b = 7$ e $5a + b = 9$. $a = 1$, $b = 4$, $c = 6$.
>
> O segredo é **6**. Com duas, passa uma parábola para **cada** segredo possível: elas não sabem nada. É assim que se divide a chave de um cofre.

**18.** Quatro crianças passam a bola, sempre para outra. De quantos jeitos a bola volta à primeira depois de exatamente 5 passes?

> [!resposta] Ver a resolução
>
> Seja $a_n$ os jeitos de estar com a primeira depois de $n$ passes. São $3^n$ ao todo, e ela só recebe de quem não é ela: $a_{n+1} = 3^n - a_n$.
>
> $a_1 = 0$, $a_2 = 3$, $a_3 = 6$, $a_4 = 21$, $a_5 = 60$.
>
> **60**. É a casa $(1, 1)$ de $A^5$.

**19.** Alguém descobre dois pares de letras e as versões cifradas deles na cifra de Hill $2 \times 2$. Por que o segredo acaba?

> [!resposta] Ver a resolução
>
> Junte os pares em matrizes: $KP = C$.
>
> Se $P$ tem inversa no relógio de 26, $K = CP^{-1}$: um sistema de 4 letras.
>
> Tudo que é **só linear** se desfaz com escalonamento. Por isso as cifras de hoje misturam passos lineares com passos que não são.

**20.** Em uma festa, todos têm $k$ amigos, e cada **dupla** tem exatamente 1 amigo em comum. Quantas pessoas há?

> [!resposta] Ver a resolução
>
> $A^2$ conta amigos em comum: $k$ na diagonal e 1 fora dela.
>
> Some uma linha de $A^2$: pelos passeios de 2 passos, dá $k \cdot k$; pela descrição, $k + (n - 1)$.
>
> $n = k^2 - k + 1$. Com $k = 2$: 3 pessoas, um triângulo.

## Errou algum? Volte aqui

- **1, 7 e 8:** [Montar um sistema a partir de um problema](/conceitos/montar-um-sistema)
- **2, 6, 14, 15 e 17:** [Interpolação polinomial](/conceitos/interpolacao-polinomial)
- **3, 9, 11 e 16:** [Circuitos e redes de fluxo](/conceitos/circuitos-e-redes-de-fluxo)
- **4, 10, 12, 18 e 20:** [Matriz de adjacência](/conceitos/matriz-de-adjacencia)
- **5, 13 e 19:** [Cifra de Hill: esconder mensagens com matrizes](/conceitos/cifra-de-hill)
