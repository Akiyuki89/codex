> [!analogia] A luz da escada
>
> Dois interruptores, um embaixo e outro em cima, e uma lâmpada. Mexeu em **qualquer** um, ela troca. Alguém transformou “um ou outro, mas não os dois” em fio de cobre. Todo computador é isso, repetido alguns bilhões de vezes.

## Fácil

**1.** Quanto valem $1 + 1$ e $1 \cdot 0$ na álgebra booleana?

> [!resposta] Ver a resolução
>
> **1** e **0**.

**2.** Simplifique $x + x$ e $x \cdot x$.

> [!resposta] Ver a resolução
>
> As duas dão $x$.

**3.** Uma porta NAND recebe 1 e 1. Qual a saída?

> [!resposta] Ver a resolução
>
> **0**: é o “e” negado.

**4.** Simplifique $x + \bar{x}$ e $x \cdot \bar{x}$.

> [!resposta] Ver a resolução
>
> **1** e **0**.

**5.** Qual porta dá 1 só quando as entradas são **diferentes**?

> [!resposta] Ver a resolução
>
> **XOR**

## Médio

**6.** Simplifique $x + xy$.

> [!resposta] Ver a resolução
>
> $x(1 + y) = x$

**7.** Simplifique $x + \bar{x}y$.

> [!resposta] Ver a resolução
>
> $(x + \bar{x})(x + y) = x + y$

**8.** Escreva $\overline{x + y}$ sem barra sobre a soma.

> [!resposta] Ver a resolução
>
> $\bar{x} \cdot \bar{y}$

**9.** Um alarme toca se a porta abre **e** ele está ligado, ou se há fumaça. Escreva.

> [!resposta] Ver a resolução
>
> $A = P \cdot L + F$

**10.** Faça um NOT só com uma porta NAND.

> [!resposta] Ver a resolução
>
> Ligue as duas entradas em $x$: $\overline{x \cdot x} = \bar{x}$

## Difícil

**11.** $f$ vale 1 só em $(0,1)$ e $(1,0)$ e $(1,1)$. Escreva a soma de produtos e simplifique.

> [!resposta] Ver a resolução
>
> $\bar{x}y + x\bar{y} + xy$.
>
> $= \bar{x}y + x = x + y$

**12.** A maioria de três votos: $f = 1$ quando ao menos dois são 1. Simplifique.

> [!resposta] Ver a resolução
>
> $xy + xz + yz$

**13.** Simplifique $\bar{x}\bar{y}z + \bar{x}yz + x\bar{y}z + xyz$.

> [!resposta] Ver a resolução
>
> Todos têm $z$, e o resto cobre as quatro combinações: **$z$**

**14.** Escreva $x \oplus y$ em produto de somas.

> [!resposta] Ver a resolução
>
> É 0 em $(0,0)$ e $(1,1)$:
>
> $(x + y)(\bar{x} + \bar{y})$

**15.** No somador de 1 bit, com $a$, $b$ e o “vai um” $c$, escreva a soma e o novo “vai um”.

> [!resposta] Ver a resolução
>
> $s = a \oplus b \oplus c$
>
> $v = ab + ac + bc$: a maioria.

## Muito difícil

**16.** Prove que $xy + \bar{x}z + yz = xy + \bar{x}z$.

> [!resposta] Ver a resolução
>
> $yz = yz(x + \bar{x}) = xyz + \bar{x}yz$.
>
> O primeiro some dentro de $xy$; o segundo, dentro de $\bar{x}z$.
>
> O termo $yz$ era **redundante** (teorema do consenso).

**17.** Quantas portas NAND bastam para fazer um XOR?

> [!resposta] Ver a resolução
>
> **4**. Seja $n = \overline{xy}$.
>
> $a = \overline{x n}$, $b = \overline{y n}$, e a saída é $\overline{ab}$.

**18.** $f(w, x, y, z) = 1$ quando $wxyz$, lido em binário, é 0, 2, 8 ou 10. Simplifique pelo mapa.

> [!resposta] Ver a resolução
>
> São os quatro **cantos** do mapa, que se tocam pelas bordas.
>
> Em todos, $x = 0$ e $z = 0$: $f = \bar{x}\bar{z}$

**19.** $(x + y)(\bar{x} + y)(x + \bar{y})(\bar{x} + \bar{y})$ pode valer 1?

> [!resposta] Ver a resolução
>
> Os dois primeiros pedem $y = 1$. Os dois últimos, $y = 0$.
>
> **Não**: é insatisfatível.

**20.** Uma fórmula SAT tem 30 variáveis. Quantas linhas tem a tabela? E por que conferir uma resposta pronta é fácil?

> [!resposta] Ver a resolução
>
> $2^{30} \approx 1$ bilhão de linhas.
>
> Mas, dada **uma** resposta, basta substituir e ler cada cláusula uma vez.
>
> Achar parece difícil; conferir é fácil. É o coração da pergunta “P é igual a NP?”.

## Errou algum? Volte aqui

- **1, 2, 4, 6, 7, 8, 9 e 16:** [Álgebra booleana](/conceitos/algebra-booleana)
- **3, 5, 10, 15 e 17:** [Portas lógicas](/conceitos/portas-logicas)
- **11 e 14:** [Formas normais](/conceitos/formas-normais)
- **12, 13 e 18:** [Mapa de Karnaugh](/conceitos/mapa-de-karnaugh)
- **19 e 20:** [O problema da satisfação (SAT)](/conceitos/problema-da-satisfacao)
