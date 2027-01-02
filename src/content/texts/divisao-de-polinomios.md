> [!definicao]
>
> **Dividir polinômios** é achar quantas vezes um cabe no outro, e quanto sobra. Funciona como a divisão de números inteiros que se aprende na escola, com potências de $x$ no lugar de centenas e dezenas.

> [!analogia] Encher caixas
>
> Você tem uma pilha de coisas e caixas de um tamanho. Enche quantas caixas der (**quociente**), e sobra um punhado menor que uma caixa (**resto**). Com polinômios, “menor” quer dizer de **grau menor**: quando o que sobrou tem grau mais baixo que o da caixa, acabou.

```figura
titulo: Dividir pela área: (x² + 5x + 6) ÷ (x + 2)
plano: -1.4 8 -1.2 5
altura: igual
eixos: nenhum
passo: Um lado do retângulo mede x + 2. A área é x² + 5x + 6. Quanto mede o outro?
retangulo neutro: 1 0 5.4 4 | área total @ 3.7 2
texto verde: 0.2 2 | x + 2
texto ambar: 3.7 4.5 | ?
passo: Para ter x² na área, o outro lado começa com x. Isso gasta x² + 2x.
retangulo verde: 1 1.4 3 2.6 | x² @ 2.5 2.7
retangulo lilas: 1 0 3 1.4 | 2x @ 2.5 0.7
retangulo neutro: 4 0 2.4 4 | falta 3x + 6 @ 5.2 2
texto verde: 0.2 2 | x + 2
texto ambar: 2.5 4.5 | x
passo: Faltam 3x + 6: é o lado crescer mais 3. Resposta: x + 3, sem sobra.
retangulo verde: 1 1.4 3 2.6 | x² @ 2.5 2.7
retangulo lilas: 1 0 3 1.4 | 2x @ 2.5 0.7
retangulo lilas: 4 1.4 2.4 2.6 | 3x @ 5.2 2.7
retangulo ambar: 4 0 2.4 1.4 | 6 @ 5.2 0.7
texto verde: 0.2 2 | x + 2
texto ambar: 3.7 4.5 | x + 3
```

## A igualdade que manda em tudo

$$
\underbrace{p(x)}_{\text{dividendo}} = \underbrace{d(x)}_{\text{divisor}} \cdot \underbrace{\verde{q(x)}}_{\text{quociente}} + \underbrace{\ambar{r(x)}}_{\text{resto}}
$$

O resto tem grau **menor** que o do divisor, ou é zero. Compare com $17 = 5 \cdot 3 + 2$.

## O método da chave

**Divida $2x^3 + 3x^2 - 8x + 5$ por $x + 3$.**

Repita três ordens: **divida** os primeiros termos, **multiplique** pelo divisor e **subtraia**.

```conta
Primeira volta
2x^3 \div x = \verde{2x^2} | divida os primeiros termos
\verde{2x^2}(x + 3) = 2x^3 + 6x^2 | multiplique pelo divisor inteiro
(2x^3 + 3x^2) - (2x^3 + 6x^2) = -3x^2 | subtraia: o $x^3$ some
-3x^2 - 8x + 5 | desça o resto: é o que falta dividir
```

```conta
Segunda volta
-3x^2 \div x = \verde{-3x} | divida
\verde{-3x}(x + 3) = -3x^2 - 9x | multiplique
(-3x^2 - 8x) - (-3x^2 - 9x) = x | subtraia: menos com menos, $-8x + 9x$
x + 5 | o que falta
```

```conta
Terceira volta
x \div x = \verde{1} | divida
\verde{1}(x + 3) = x + 3 | multiplique
(x + 5) - (x + 3) = \ambar{2} | subtraia
\ambar{2} \text{ tem grau } 0 | menor que o grau do divisor, 1: pare
q = \verde{2x^2 - 3x + 1} \qquad r = \ambar{2} | junte os pedaços verdes: é o quociente
```

$$
2x^3 + 3x^2 - 8x + 5 = (x + 3)(2x^2 - 3x + 1) + 2
$$

> [!nao] Os dois erros de sempre
>
> **Subtrair** troca o sinal de **todos** os termos, e não só do primeiro. E, se faltar uma potência, escreva-a com zero: $x^3 - 1$ é $x^3 + 0x^2 + 0x - 1$. Sem os zeros, as colunas se misturam.

## O atalho: Briot-Ruffini

Quando o divisor é $x - r$, dá para trabalhar só com os coeficientes. A mesma divisão, com $r = -3$, porque $x + 3 = x - (-3)$:

| | $2$ | $3$ | $-8$ | $5$ |
| --- | --- | --- | --- | --- |
| vezes $-3$ | | $-6$ | $9$ | $-3$ |
| soma | $\verde{2}$ | $\verde{-3}$ | $\verde{1}$ | $\ambar{2}$ |

1. **Desça** o primeiro: $2$.
2. **Multiplique** por $r$ e ponha na coluna seguinte: $2 \cdot (-3) = -6$.
3. **Some** a coluna: $3 - 6 = -3$.
4. Repita até o fim.

O último número é o **resto**. Os outros são o quociente, um grau abaixo: $2x^2 - 3x + 1$.

```conta
Por que o atalho funciona
ax^3 + bx^2 + cx + d = (x - r)(Ax^2 + Bx + C) + R | o que se procura
= Ax^3 + (B - rA)x^2 + (C - rB)x + (R - rC) | distribua e junte por potência
a = A | os coeficientes de $x^3$ são iguais: **desça** o primeiro
b = B - rA \Rightarrow B = b + rA | multiplique o anterior por $r$ e **some** com $b$
C = c + rB \qquad R = d + rC | a mesma ordem, coluna por coluna
```

## O teorema do resto

Troque $x$ por $r$ em $p(x) = (x - r) \cdot q(x) + \text{resto}$. O parêntese zera, e sobra:

$$
p(r) = \text{resto}
$$

Para saber o resto, **não precisa dividir**. No exemplo:

```conta
O resto por $x + 3$, sem dividir
r = -3 | $x + 3 = x - (-3)$
p(-3) = 2(-3)^3 + 3(-3)^2 - 8(-3) + 5 | troque $x$ por $-3$
= 2(-27) + 3 \cdot 9 + 24 + 5 | potências primeiro
= -54 + 27 + 24 + 5 = 2 | o mesmo resto de antes
```

E, se o resto é zero, a divisão é exata. É o **teorema do fator**:

$$
p(r) = 0 \quad\Leftrightarrow\quad (x - r) \text{ é um fator de } p(x)
$$

## Para que serve

**Fatorar.** Em $x^3 - 7x + 6$, o 1 é raiz: $1 - 7 + 6 = 0$.

```conta
Briot-Ruffini com $r = 1$ e coeficientes $1, 0, -7, 6$
1 | desça o primeiro
0 + 1 \cdot 1 = 1 | o $x^2$ que falta entra com zero
-7 + 1 \cdot 1 = -6 | multiplique por 1 e some
6 + 1 \cdot (-6) = 0 | resto zero, como se esperava
x^2 + x - 6 = (x + 3)(x - 2) | quociente: dois números com produto $-6$ e soma 1
x^3 - 7x + 6 = (x - 1)(x + 3)(x - 2) | pronto: as raízes são 1, $-3$ e 2
```

**Achar assíntotas.** O quociente mostra que reta uma [função racional](/conceitos/funcoes-racionais) persegue.

**Tirar um 0 sobre 0.** Em $\frac{x^3 - 8}{x - 2}$, com $x$ perto de 2, os dois zeram. Dividindo, vira $x^2 + 2x + 4$, que em 2 vale $4 + 4 + 4 = 12$. É a manobra mais usada nos [limites](/conceitos/a-ideia-de-limite).

## Indo mais fundo: frações parciais

Somar frações é juntar. **Frações parciais** é desmontar, e o Cálculo usa isso o tempo todo:

$$
\frac{5x - 1}{(x - 1)(x + 1)} = \frac{A}{x - 1} + \frac{B}{x + 1}
$$

Multiplique tudo por $(x - 1)(x + 1)$. A igualdade vale para todo $x$, então escolha os que **zeram** um lado:

```conta
Achar $A$ e $B$
5x - 1 = A(x + 1) + B(x - 1) | cada fração cortou o seu denominador
x = 1: \; 5 - 1 = A \cdot 2 + B \cdot 0 | o $B$ some
4 = 2A \Rightarrow A = 2 | divida por 2
x = -1: \; -5 - 1 = A \cdot 0 + B \cdot (-2) | agora some o $A$
-6 = -2B \Rightarrow B = 3 | divida por $-2$
\frac{5x - 1}{x^2 - 1} = \frac{2}{x - 1} + \frac{3}{x + 1} | desmontada
x = 2: \; \frac{9}{3} = 3 \qquad 2 + 1 = 3 | prova com um número
```

> [!atencao] Antes, confira os graus
>
> Só dá para desmontar assim se o grau de cima for **menor** que o de baixo. Se não for, divida primeiro e desmonte o resto.

## Treine

**1.** Sem dividir, ache o resto de $x^5 - 3x + 4$ por $x - 2$.

> [!resposta] Ver a resposta
>
> O resto por $x - 2$ é $p(2)$.
>
> $2^5 - 3 \cdot 2 + 4 = 32 - 6 + 4$.
>
> **30**.

**2.** Divida $x^3 - 1$ por $x - 1$.

> [!resposta] Ver a resposta
>
> Coeficientes $1, 0, 0, -1$, com $r = 1$.
>
> Desça o 1. Depois $0 + 1 = 1$, $0 + 1 = 1$ e $-1 + 1 = 0$: resto 0.
>
> Quociente **$x^2 + x + 1$**. Prova em $x = 2$: $7 = 1 \cdot 7$.

**3.** Para que $k$ o polinômio $x^2 + kx - 10$ é divisível por $x + 2$?

> [!resposta] Ver a resposta
>
> Divisível é resto zero: $p(-2) = 0$.
>
> $(-2)^2 + k(-2) - 10 = 4 - 2k - 10 = -6 - 2k = 0$.
>
> $-2k = 6$, então **$k = -3$**. Prova: $x^2 - 3x - 10 = (x + 2)(x - 5)$.
