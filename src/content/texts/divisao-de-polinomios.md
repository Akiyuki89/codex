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

### 1. Primeira volta

$2x^3 \div x = 2x^2$. Vezes o divisor: $2x^3 + 6x^2$. Subtraindo, sobra $-3x^2 - 8x + 5$.

### 2. Segunda volta

$-3x^2 \div x = -3x$. Vezes o divisor: $-3x^2 - 9x$. Subtraindo, sobra $x + 5$.

### 3. Terceira volta

$x \div x = 1$. Vezes o divisor: $x + 3$. Subtraindo, sobra $2$.

### 4. Pare

$2$ tem grau 0, menor que 1. Quociente $2x^2 - 3x + 1$ e resto $2$.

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

## O teorema do resto

Troque $x$ por $r$ em $p(x) = (x - r) \cdot q(x) + \text{resto}$. O parêntese zera, e sobra:

$$
p(r) = \text{resto}
$$

Para saber o resto, **não precisa dividir**. No exemplo, $p(-3) = -54 + 27 + 24 + 5 = 2$. Bateu.

E, se o resto é zero, a divisão é exata. É o **teorema do fator**:

$$
p(r) = 0 \quad\Leftrightarrow\quad (x - r) \text{ é um fator de } p(x)
$$

## Para que serve

**Fatorar.** Em $x^3 - 7x + 6$, o 1 é raiz: $1 - 7 + 6 = 0$. Briot-Ruffini com coeficientes $1, 0, -7, 6$ dá quociente $x^2 + x - 6 = (x + 3)(x - 2)$. Pronto:

$$
x^3 - 7x + 6 = (x - 1)(x + 3)(x - 2)
$$

**Achar assíntotas.** O quociente mostra que reta uma [função racional](/conceitos/funcoes-racionais) persegue.

**Tirar um 0 sobre 0.** Em $\frac{x^3 - 8}{x - 2}$, com $x$ perto de 2, os dois zeram. Dividindo, vira $x^2 + 2x + 4$, que em 2 vale 12. É a manobra mais usada nos [limites](/conceitos/a-ideia-de-limite).

## Indo mais fundo: frações parciais

Somar frações é juntar. **Frações parciais** é desmontar, e o Cálculo usa isso o tempo todo:

$$
\frac{5x - 1}{(x - 1)(x + 1)} = \frac{A}{x - 1} + \frac{B}{x + 1}
$$

Multiplique tudo por $(x - 1)(x + 1)$:

$$
5x - 1 = A(x + 1) + B(x - 1)
$$

Vale para todo $x$, então escolha os que **zeram** um lado:

- $x = 1$: $4 = 2A$, então $A = 2$.
- $x = -1$: $-6 = -2B$, então $B = 3$.

$$
\frac{5x - 1}{x^2 - 1} = \frac{2}{x - 1} + \frac{3}{x + 1}
$$

> [!atencao] Antes, confira os graus
>
> Só dá para desmontar assim se o grau de cima for **menor** que o de baixo. Se não for, divida primeiro e desmonte o resto.

## Treine

**1.** Sem dividir, ache o resto de $x^5 - 3x + 4$ por $x - 2$.

> [!resposta] Ver a resposta
>
> $p(2) = 32 - 6 + 4 = 30$.

**2.** Divida $x^3 - 1$ por $x - 1$.

> [!resposta] Ver a resposta
>
> Coeficientes $1, 0, 0, -1$ com $r = 1$: $1, 1, 1$ e resto 0. Quociente $x^2 + x + 1$.

**3.** Para que $k$ o polinômio $x^2 + kx - 10$ é divisível por $x + 2$?

> [!resposta] Ver a resposta
>
> $p(-2) = 4 - 2k - 10 = 0$, então $k = -3$.
