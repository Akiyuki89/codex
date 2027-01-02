> [!analogia] A luz da escada
>
> Dois interruptores, um embaixo e outro em cima, e uma lâmpada. Mexeu em **qualquer** um, ela troca. Alguém transformou “um ou outro, mas não os dois” em fio de cobre. Todo computador é isso, repetido alguns bilhões de vezes.

## Um exercício feito do começo ao fim

Uma expressão que não está na lista: **simplifique $f = \overline{(\bar{x} + y)} + xy$.**

```conta
Da barra longa até um fio só
\overline{(\bar{x} + y)} + xy | o começo; ataque a barra longa primeiro
\bar{\bar{x}} \cdot \bar{y} + xy | De Morgan: a barra se parte, e a soma vira produto
x\bar{y} + xy | duas barras se cancelam
x(\bar{y} + y) | $x$ está nos dois termos: ponha em evidência
x \cdot 1 = x | um fio e o seu contrário somam 1, sempre
x = 1,\ y = 0:\quad \overline{(0 + 0)} + 0 = 1 | prova real em uma linha: dá 1, igual a $x$
```

## Fácil

**1.** Quanto valem $1 + 1$ e $1 \cdot 0$ na álgebra booleana?

> [!resposta] Ver a resolução
>
> O $+$ é o “ou”: com algum 1, dá 1. Então $1 + 1 = 1$, e não 2, porque só existem 0 e 1.
>
> O $\cdot$ é o “e”: precisa dos dois. $1 \cdot 0 = 0$.

**2.** Simplifique $x + x$ e $x \cdot x$.

> [!resposta] Ver a resolução
>
> Teste os dois valores. $x = 0$: $0 + 0 = 0$ e $0 \cdot 0 = 0$. $x = 1$: $1 + 1 = 1$ e $1 \cdot 1 = 1$.
>
> As duas copiam $x$: o resultado é **$x$**. Repetir o mesmo fio não acrescenta nada.

**3.** Uma porta NAND recebe 1 e 1. Qual a saída?

> [!resposta] Ver a resolução
>
> NAND é o “e” seguido de uma negação.
>
> $1 \cdot 1 = 1$, e negando: **0**. É a única entrada em que ela dá 0.

**4.** Simplifique $x + \bar{x}$ e $x \cdot \bar{x}$.

> [!resposta] Ver a resolução
>
> Um dos dois, $x$ ou $\bar{x}$, é 1, e o outro é 0.
>
> No “ou”, $1 + 0 = 1$: **1**. No “e”, $1 \cdot 0 = 0$: **0**.

**5.** Qual porta dá 1 só quando as entradas são **diferentes**?

> [!resposta] Ver a resolução
>
> Diferentes: $(0, 1)$ e $(1, 0)$. A porta que dá 1 só nessas é a **XOR**.
>
> A OR também dá 1 em $(1, 1)$, e por isso não serve.

## Médio

**6.** Simplifique $x + xy$.

> [!resposta] Ver a resolução
>
> Ponha $x$ em evidência. O primeiro $x$ é $x \cdot 1$:
>
> $$
> x + xy = x(1 + y) = x \cdot 1 = x
> $$
>
> $1 + y$ é 1, porque no “ou” um 1 já decide. O $y$ não faz diferença.

**7.** Simplifique $x + \bar{x}y$.

> [!resposta] Ver a resolução
>
> Use a distributiva do “ou” sobre o “e”, que na álgebra comum não existe: $a + bc = (a + b)(a + c)$.
>
> $$
> x + \bar{x}y = (x + \bar{x})(x + y) = 1 \cdot (x + y)
> $$
>
> Resposta: $x + y$.
>
> Em palavras: se $x$ é 1, acabou. Se não, $\bar{x}$ já é 1, e só resta olhar $y$.

**8.** Escreva $\overline{x + y}$ sem barra sobre a soma.

> [!resposta] Ver a resolução
>
> De Morgan: a barra se parte, e o sinal embaixo dela troca.
>
> $$
> \overline{x + y} = \bar{x} \cdot \bar{y}
> $$
>
> “Nem um, nem outro.” Confira com $(0, 0)$: $\overline{0} = 1$ e $1 \cdot 1 = 1$.

**9.** Um alarme toca se a porta abre **e** ele está ligado, ou se há fumaça. Escreva.

> [!resposta] Ver a resolução
>
> Traduza por partes. “Porta abre **e** está ligado”: $P \cdot L$. “**Ou** há fumaça”: $+ F$.
>
> $$
> A = P \cdot L + F
> $$
>
> Não são precisos parênteses: o “e” é feito antes do “ou”. A fumaça toca mesmo com o alarme desligado.

**10.** Faça um NOT só com uma porta NAND.

> [!resposta] Ver a resolução
>
> Uma NAND tem duas entradas, e um NOT, só uma. Ligue o mesmo fio $x$ nas duas:
>
> $$
> \overline{x \cdot x} = \bar{x}
> $$
>
> porque $x \cdot x = x$. Confira: entrando 1, sai 0; entrando 0, sai 1.

## Difícil

**11.** $f$ vale 1 só em $(0,1)$ e $(1,0)$ e $(1,1)$. Escreva a soma de produtos e simplifique.

> [!resposta] Ver a resolução
>
> **Um termo para cada linha com 1.** $(0,1)$ é $\bar{x}y$; $(1,0)$ é $x\bar{y}$; $(1,1)$ é $xy$.
>
> $$
> f = \bar{x}y + x\bar{y} + xy
> $$
>
> **Junte os dois últimos:** $x\bar{y} + xy = x(\bar{y} + y) = x$.
>
> Sobra $\bar{x}y + x$, que é $x + y$ (exercício 7).
>
> Confira: a OR dá 0 só em $(0, 0)$.

**12.** A maioria de três votos: $f = 1$ quando ao menos dois são 1. Simplifique.

> [!resposta] Ver a resolução
>
> Ao menos dois votos são 1: $x$ e $y$, ou $x$ e $z$, ou $y$ e $z$.
>
> $$
> f = xy + xz + yz
> $$
>
> **Pela tabela** dá o mesmo: as linhas com 1 são $\bar{x}yz,\ x\bar{y}z,\ xy\bar{z}$ e $xyz$. O $xyz$ pode ser repetido, e junta com cada um dos outros: $\bar{x}yz + xyz = yz$, e assim por diante.

**13.** Simplifique $\bar{x}\bar{y}z + \bar{x}yz + x\bar{y}z + xyz$.

> [!resposta] Ver a resolução
>
> O $z$ está nos quatro. Ponha em evidência:
>
> $$
> z(\bar{x}\bar{y} + \bar{x}y + x\bar{y} + xy)
> $$
>
> Dentro: $\bar{x}(\bar{y} + y) + x(\bar{y} + y) = \bar{x} + x = 1$. São as quatro combinações de $x$ e $y$: uma sempre vale.
>
> Resposta: **$z$**.

**14.** Escreva $x \oplus y$ em produto de somas.

> [!resposta] Ver a resolução
>
> No produto de somas, olhe onde a função é **0**, e faça um fator que dê 0 só ali.
>
> **$(0,0)$:** $x + y$ é 0 só aqui.
>
> **$(1,1)$:** $\bar{x} + \bar{y}$ é 0 só aqui.
>
> $$
> (x + y)(\bar{x} + \bar{y})
> $$
>
> Em palavras: “um ou outro, e não os dois”.

**15.** No somador de 1 bit, com $a$, $b$ e o “vai um” $c$, escreva a soma e o novo “vai um”.

> [!resposta] Ver a resolução
>
> Some três bits: o resultado vai de 0 a 3, em binário $vs$.
>
> **$s$** é 1 quando a soma é ímpar, 1 ou 3. Isso é o XOR dos três:
>
> $$
> s = a \oplus b \oplus c
> $$
>
> **$v$** é 1 quando a soma é 2 ou 3: pelo menos dois são 1. É a maioria:
>
> $$
> v = ab + ac + bc
> $$
>
> Confira com $1 + 1 + 1$: $s = 1$ e $v = 1$, e “11” em binário é 3.

## Muito difícil

**16.** Prove que $xy + \bar{x}z + yz = xy + \bar{x}z$.

> [!resposta] Ver a resolução
>
> O $yz$ parece dizer algo novo. Mostre que não diz. Multiplique por 1, escrito como $x + \bar{x}$:
>
> $$
> yz = yz(x + \bar{x}) = xyz + \bar{x}yz
> $$
>
> **O primeiro pedaço** some dentro de $xy$: $xy + xyz = xy(1 + z) = xy$.
>
> **O segundo** some dentro de $\bar{x}z$: $\bar{x}z + \bar{x}yz = \bar{x}z(1 + y) = \bar{x}z$.
>
> Sobra $xy + \bar{x}z$. O $yz$ era **redundante** (teorema do consenso).
>
> Em palavras: se $y$ e $z$ são 1, então, com $x = 1$, o primeiro termo já dá 1; com $x = 0$, o segundo.

**17.** Quantas portas NAND bastam para fazer um XOR?

> [!resposta] Ver a resolução
>
> Comece com $n = \overline{xy}$, que é 0 só quando os dois são 1.
>
> Faça $a = \overline{xn}$ e $b = \overline{yn}$. A saída é $\overline{ab}$. Confira as quatro linhas:
>
> $(0,0)$: $n = 1$, $a = 1$, $b = 1$, saída **0**.
>
> $(0,1)$: $n = 1$, $a = 1$, $b = 0$, saída **1**.
>
> $(1,0)$: $n = 1$, $a = 0$, $b = 1$, saída **1**.
>
> $(1,1)$: $n = 0$, $a = 1$, $b = 1$, saída **0**.
>
> É o XOR, com **4** portas. Três não chegam.

**18.** $f(w, x, y, z) = 1$ quando $wxyz$, lido em binário, é 0, 2, 8 ou 10. Simplifique pelo mapa.

> [!resposta] Ver a resolução
>
> Escreva os números em binário, $wxyz$:
>
> 0 é 0000; 2 é 0010; 8 é 1000; 10 é 1010.
>
> **O que não muda?** O segundo bit, $x$, é sempre 0. O quarto, $z$, também. Já $w$ e $y$ passam pelas quatro combinações, e somem.
>
> $$
> f = \bar{x}\bar{z}
> $$
>
> No mapa, são os quatro **cantos**. Eles se tocam pelas bordas, como se o papel fosse enrolado, e formam um grupo de 4.

**19.** $(x + y)(\bar{x} + y)(x + \bar{y})(\bar{x} + \bar{y})$ pode valer 1?

> [!resposta] Ver a resolução
>
> Um produto é 1 só se os quatro fatores são 1.
>
> **Os dois primeiros:** $(x + y)(\bar{x} + y)$. Se $y = 0$, sobra $x \cdot \bar{x} = 0$. Então $y = 1$.
>
> **Os dois últimos:** $(x + \bar{y})(\bar{x} + \bar{y})$. Se $\bar{y} = 0$, sobra $x \cdot \bar{x} = 0$. Então $y = 0$.
>
> $y$ teria de ser 1 e 0. **Não** pode: é insatisfatível.
>
> Cada fator proíbe uma das quatro linhas, e juntos proíbem todas.

**20.** Uma fórmula SAT tem 30 variáveis. Quantas linhas tem a tabela? E por que conferir uma resposta pronta é fácil?

> [!resposta] Ver a resolução
>
> **Linhas:** cada variável dobra a tabela.
>
> $$
> 2^{30} = 1.073.741.824
> $$
>
> Cerca de **1 bilhão**. Com 60 variáveis, seria um bilhão de bilhões.
>
> **Conferir** é outra história. Dada **uma** resposta, substitua os valores e leia cada cláusula uma vez. Cem cláusulas, cem leituras.
>
> Achar parece exigir procurar no palheiro inteiro. Conferir é olhar para uma agulha que já lhe deram.
>
> Será que todo problema de conferência rápida também tem busca rápida? Ninguém sabe. É a pergunta “P é igual a NP?”.

## Errou algum? Volte aqui

- **1, 2, 4, 6, 7, 8, 9 e 16:** [Álgebra booleana](/conceitos/algebra-booleana)
- **3, 5, 10, 15 e 17:** [Portas lógicas](/conceitos/portas-logicas)
- **11 e 14:** [Formas normais](/conceitos/formas-normais)
- **12, 13 e 18:** [Mapa de Karnaugh](/conceitos/mapa-de-karnaugh)
- **19 e 20:** [O problema da satisfação (SAT)](/conceitos/problema-da-satisfacao)
