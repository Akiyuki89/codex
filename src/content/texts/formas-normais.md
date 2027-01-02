> [!definicao]
>
> **Forma normal disjuntiva** (FND): um **ou** de vários **e**, como $AB + \overline{A}C$. **Forma normal conjuntiva** (FNC): um **e** de vários **ou**, como $(A + B)(\overline{A} + C)$.

> [!analogia] A lista de convidados
>
> O porteiro pode ter uma lista de quem **entra**: “ou é a Ana com convite, ou é o Beto com crachá”. Isso é a disjuntiva: uma lista de casos bons. Ou pode ter uma lista de **barrados**: “não seja este, **e** não seja aquele”. Isso é a conjuntiva. As duas listas descrevem a mesma festa.

```figura
titulo: Cada linha V vira um pedaço
plano: 0 10 0 6
altura: 260
eixos: nenhum
texto neutro: 0.95 5.5 | A
texto neutro: 1.85 5.5 | B
texto neutro: 3.2 5.5 | saída
retangulo neutro: 0.5 3.9 0.9 1.1
texto neutro: 0.95 4.45 | 0
retangulo neutro: 1.4 3.9 0.9 1.1
texto neutro: 1.85 4.45 | 0
retangulo neutro: 0.5 2.8 0.9 1.1
texto neutro: 0.95 3.35 | 0
retangulo neutro: 1.4 2.8 0.9 1.1
texto neutro: 1.85 3.35 | 1
retangulo neutro: 0.5 1.7 0.9 1.1
texto neutro: 0.95 2.25 | 1
retangulo neutro: 1.4 1.7 0.9 1.1
texto neutro: 1.85 2.25 | 0
retangulo neutro: 0.5 0.6 0.9 1.1
texto neutro: 0.95 1.15 | 1
retangulo neutro: 1.4 0.6 0.9 1.1
texto neutro: 1.85 1.15 | 1
retangulo verde: 2.6 3.9 1.2 1.1
texto verde: 3.2 4.45 | 1
retangulo erro: 2.6 2.8 1.2 1.1
texto erro: 3.2 3.35 | 0
retangulo erro: 2.6 1.7 1.2 1.1
texto erro: 3.2 2.25 | 0
retangulo verde: 2.6 0.6 1.2 1.1
texto verde: 3.2 1.15 | 1
seta verde: 4 4.45 5.6 4.45
texto verde: 7.6 4.45 | não A e não B
seta verde: 4 1.15 5.6 1.15
texto verde: 7.6 1.15 | A e B
texto ambar: 7.6 2.8 | ou
```

## Da tabela à fórmula

A saída é 1 em $00$ e $11$ (os dois iguais).

### 1. Olhe só as linhas com 1

$00$ e $11$

### 2. Escreva um “e” para cada uma

Bit 0 leva barra, bit 1 não leva: $\overline{A}\,\overline{B}$ e $AB$.

### 3. Junte com “ou”

$$
\overline{A}\,\overline{B} + AB
$$

```conta
Conferindo nos quatro casos
00:\; 1 \cdot 1 + 0 \cdot 0 = 1 | só o primeiro pedaço acende
01:\; 1 \cdot 0 + 0 \cdot 1 = 0 | nenhum acende
10:\; 0 \cdot 1 + 1 \cdot 0 = 0 | nenhum acende
11:\; 0 \cdot 0 + 1 \cdot 1 = 1 | só o segundo acende: é a tabela pedida
```

Pronto. Vale para **qualquer** tabela. Cada pedaço completo desses se chama **mintermo**, e é 1 em uma única linha.

**Com três letras: a votação.** A saída é 1 quando pelo menos dois votam 1.

$$
\begin{array}{ccc|c} A & B & C & \text{saída} \\ \hline 0 & 0 & 0 & 0 \\ 0 & 0 & 1 & 0 \\ 0 & 1 & 0 & 0 \\ 0 & 1 & 1 & 1 \\ 1 & 0 & 0 & 0 \\ 1 & 0 & 1 & 1 \\ 1 & 1 & 0 & 1 \\ 1 & 1 & 1 & 1 \end{array}
$$

```conta
Da tabela da votação à fórmula
011 \to \overline{A}BC | bit 0 leva barra
101 \to A\overline{B}C | o mesmo, na segunda linha com 1
110 \to AB\overline{C} | na terceira
111 \to ABC | na quarta, ninguém leva barra
\overline{A}BC + A\overline{B}C + AB\overline{C} + ABC | junte com “ou”
```

## A outra forma

Agora olhe as linhas com **0**: $01$ e $10$. Para cada uma, escreva um “ou” que só falha ali: aqui é o bit **1** que leva barra.

- $01$: $(A + \overline{B})$
- $10$: $(\overline{A} + B)$

$$
(A + \overline{B})(\overline{A} + B)
$$

```conta
As duas formas são a mesma função
(A + \overline{B})(\overline{A} + B) | a conjuntiva
= A\overline{A} + AB + \overline{B}\,\overline{A} + \overline{B}B | distribua, como em $(a + b)(c + d)$
= 0 + AB + \overline{A}\,\overline{B} + 0 | uma letra vezes a sua barra é 0
= \overline{A}\,\overline{B} + AB | é a disjuntiva do começo
```

> [!sim] Qual usar
>
> Poucos 1 na tabela: disjuntiva. Poucos 0: conjuntiva.

## Por que isso é importante

**Três peças bastam.** A receita só usa “e”, “ou” e “não”. Então qualquer função de bits, por mais maluca que seja, sai dessas três.

**É a língua dos resolvedores.** Os programas que resolvem o [problema da satisfação](/conceitos/problema-da-satisfacao) leem as fórmulas na forma conjuntiva: uma lista de exigências, todas obrigatórias.

> [!atencao] Certa, mas gorda
>
> A receita não procura a fórmula **menor**. Para a tabela do “ou” ela dá $\overline{A}B + A\overline{B} + AB$, que é só $A + B$. Para emagrecer, use o [mapa de Karnaugh](/conceitos/mapa-de-karnaugh).

```conta
Emagrecer a fórmula do “ou”
\overline{A}B + A\overline{B} + AB | o que a receita dá
= \overline{A}B + AB + A\overline{B} + AB | repita o $AB$: $X + X = X$
= (\overline{A} + A)B + A(\overline{B} + B) | junte de dois em dois
= B + A | cada parêntese vale 1
```

## Treine

**1.** Uma tabela de $A$, $B$ e $C$ só tem 1 na linha $101$. Dê a forma disjuntiva.

> [!resposta] Ver a resposta
>
> Uma linha só com 1, então um pedaço só.
>
> $A = 1$: sem barra. $B = 0$: com barra. $C = 1$: sem barra.
>
> **$A\overline{B}C$**

**2.** $AB + C$ está em que forma?

> [!resposta] Ver a resposta
>
> **Disjuntiva**: um “ou” de “e”s.

**3.** Dê a forma conjuntiva da tabela em que só a linha $00$ dá 0.

> [!resposta] Ver a resposta
>
> Olhe a linha com 0: $00$. Na conjuntiva, é o bit 1 que leva barra, e aqui não há nenhum.
>
> **$(A + B)$**: é o “ou”.
