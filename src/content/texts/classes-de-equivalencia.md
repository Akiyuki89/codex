> [!definicao]
>
> A **classe** de $a$ é $[a] = \{x \mid x \sim a\}$: todos os equivalentes a $a$. As classes formam uma **partição**: não são vazias, não se cruzam e, juntas, cobrem tudo.

> [!analogia] As gavetas de talheres
>
> Garfo com garfo, faca com faca, colher com colher. Nenhum talher fica no balcão, e nenhum está em duas gavetas. Para dizer “a gaveta **deste** garfo”, você pode mostrar qualquer garfo de lá: todos apontam para a mesma gaveta.

```figura
titulo: A equivalência corta o conjunto em pedaços
plano: 0 10 0 5.4
altura: 230
eixos: nenhum
retangulo neutro: 0.4 0.5 9.2 4.4
segmento neutro: 3.6 0.5 3.2 4.9
segmento neutro: 6.8 0.5 6.4 4.9
disco verde: 1.3 3.7 0.35
disco verde: 2.3 2.8 0.35
disco verde: 1.4 1.7 0.35
disco ambar: 4.5 3.6 0.35
disco ambar: 5.5 2.3 0.35
disco lilas: 7.6 3.9 0.35
disco lilas: 8.6 3 0.35
disco lilas: 7.7 2.1 0.35
disco lilas: 8.8 1.4 0.35
```

## As classes de resto 3

$$
[0] = \{\dots, -3, 0, 3, 6, \dots\} \qquad [1] = \{\dots, -2, 1, 4, 7, \dots\} \qquad [2] = \{\dots, -1, 2, 5, 8, \dots\}
$$

Três classes guardam **todos** os inteiros. E $[4] = [1] = [100]$: nomes diferentes da mesma gaveta.

```conta
Em que gaveta está o 100?
100 = 3 \cdot 33 + 1 | divida por 3: o resto é 1
100 \in [1] | a gaveta do resto 1
4 = 3 \cdot 1 + 1 | o 4 também deixa resto 1
100 - 4 = 96 = 3 \cdot 32 | a diferença é múltipla de 3, como tem de ser
[100] = [4] = [1] | três nomes, uma gaveta
```

## Por que não se cruzam

Suponha que $x$ esteja em $[a]$ e em $[b]$. Então $a \sim x$ e $x \sim b$. Pela transitiva, $a \sim b$, e as duas classes são **a mesma**. Então: ou iguais, ou sem nada em comum. $\blacksquare$

## A volta também vale

Toda partição nasce de uma equivalência. Dado um jeito de separar em montes, diga “$a \sim b$ quando estão no mesmo monte”. Partição e equivalência são dois lados da mesma moeda.

## Trabalhar com os montes

O conjunto de todas as classes se chama **quociente**: $A / {\sim}$. Dos inteiros com resto 3, sobram **três** objetos: $[0], [1], [2]$.

E dá para fazer conta com eles: $[1] + [2] = [3] = [0]$. É a [aritmética modular](/conceitos/aritmetica-modular), a conta do relógio.

> [!atencao] A conta tem de não depender do representante
>
> $[1] + [2]$ tem de dar a mesma gaveta se eu usar 4 e 5 no lugar: $4 + 5 = 9$, resto 0. Deu. Antes de definir uma operação entre classes, confira isso. Diz-se que ela está **bem definida**.

```conta
Por que está bem definida
a' = a + 3k, \quad b' = b + 3m | outros representantes das mesmas gavetas
a' + b' = a + b + 3k + 3m | some
= (a + b) + 3(k + m) | a diferença para $a + b$ é múltipla de 3
[a' + b'] = [a + b] | caiu na **mesma** gaveta
```

## As frações são classes

$\frac{1}{2}, \frac{2}{4}, \frac{3}{6}$ são escritas da mesma coisa. O número racional **é** a classe inteira, e a fração simplificada é só o representante mais elegante.

> [!sim] Contar por classes
>
> Se todas as classes têm o mesmo tamanho $k$, há $\frac{|A|}{k}$ classes. É a divisão que aparece em “a ordem não importa”: 120 filas de 5 pessoas, em grupos de $5! = 120$ iguais, são **1** grupo.

## Treine

**1.** Quantas classes há em “mesmo resto por 7”?

> [!resposta] Ver a resposta
>
> Os restos possíveis por 7 são $0, 1, 2, 3, 4, 5, 6$.
>
> **$7$** classes, uma para cada.

**2.** A equivalência “mesma primeira letra” em {ana, bia, ari, caio, beto}: liste as classes.

> [!resposta] Ver a resposta
>
> {ana, ari}, {bia, beto}, {caio}

**3.** $\{1, 2\}, \{2, 3\}, \{4\}$ é partição de $\{1, 2, 3, 4\}$?

> [!resposta] Ver a resposta
>
> Os três cobrem tudo, mas $\{1, 2\} \cap \{2, 3\} = \{2\}$.
>
> **Não**: o 2 está em dois.
