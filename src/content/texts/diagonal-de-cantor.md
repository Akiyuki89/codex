> [!definicao]
>
> **Teorema de Cantor:** os números reais entre 0 e 1 **não são enumeráveis**. Dada **qualquer** lista deles, dá para construir um número que **não está** na lista.

> [!analogia] O cliente do contra
>
> Uma sorveteria jura ter uma lista com **todos** os gostos possíveis. Um cliente pega a lista: “do pedido 1, quero diferente no 1º item. Do pedido 2, diferente no 2º. Do pedido 3, no 3º…”. O pedido dele difere de **cada** um da lista em pelo menos um item. Não está lá. E se você o acrescentar, ele faz de novo.

```figura
titulo: Troque a diagonal
plano: 0 10 0 7.4
altura: 300
eixos: nenhum
passo: Uma lista que diz ter todos.
retangulo verde: 3 5.9 1.1 1.1
texto verde: 3.55 6.45 | 5
retangulo neutro: 4.1 5.9 1.1 1.1
texto neutro: 4.65 6.45 | 1
retangulo neutro: 5.2 5.9 1.1 1.1
texto neutro: 5.75 6.45 | 0
retangulo neutro: 6.3 5.9 1.1 1.1
texto neutro: 6.85 6.45 | 8
retangulo neutro: 7.4 5.9 1.1 1.1
texto neutro: 7.95 6.45 | …
retangulo neutro: 3 4.8 1.1 1.1
texto neutro: 3.55 5.35 | 3
retangulo verde: 4.1 4.8 1.1 1.1
texto verde: 4.65 5.35 | 3
retangulo neutro: 5.2 4.8 1.1 1.1
texto neutro: 5.75 5.35 | 3
retangulo neutro: 6.3 4.8 1.1 1.1
texto neutro: 6.85 5.35 | 3
retangulo neutro: 7.4 4.8 1.1 1.1
texto neutro: 7.95 5.35 | …
retangulo neutro: 3 3.7 1.1 1.1
texto neutro: 3.55 4.25 | 1
retangulo neutro: 4.1 3.7 1.1 1.1
texto neutro: 4.65 4.25 | 4
retangulo verde: 5.2 3.7 1.1 1.1
texto verde: 5.75 4.25 | 1
retangulo neutro: 6.3 3.7 1.1 1.1
texto neutro: 6.85 4.25 | 5
retangulo neutro: 7.4 3.7 1.1 1.1
texto neutro: 7.95 4.25 | …
retangulo neutro: 3 2.6 1.1 1.1
texto neutro: 3.55 3.15 | 7
retangulo neutro: 4.1 2.6 1.1 1.1
texto neutro: 4.65 3.15 | 1
retangulo neutro: 5.2 2.6 1.1 1.1
texto neutro: 5.75 3.15 | 8
retangulo verde: 6.3 2.6 1.1 1.1
texto verde: 6.85 3.15 | 2
retangulo neutro: 7.4 2.6 1.1 1.1
texto neutro: 7.95 3.15 | …
texto neutro: 1.5 6.45 | 1º: 0,
texto neutro: 1.5 5.35 | 2º: 0,
texto neutro: 1.5 4.25 | 3º: 0,
texto neutro: 1.5 3.15 | 4º: 0,
passo: Some 1 a cada dígito da diagonal: 5, 3, 1, 2 viram 6, 4, 2, 3.
retangulo verde: 3 5.9 1.1 1.1
texto verde: 3.55 6.45 | 5
retangulo neutro: 4.1 5.9 1.1 1.1
texto neutro: 4.65 6.45 | 1
retangulo neutro: 5.2 5.9 1.1 1.1
texto neutro: 5.75 6.45 | 0
retangulo neutro: 6.3 5.9 1.1 1.1
texto neutro: 6.85 6.45 | 8
retangulo neutro: 7.4 5.9 1.1 1.1
texto neutro: 7.95 6.45 | …
retangulo neutro: 3 4.8 1.1 1.1
texto neutro: 3.55 5.35 | 3
retangulo verde: 4.1 4.8 1.1 1.1
texto verde: 4.65 5.35 | 3
retangulo neutro: 5.2 4.8 1.1 1.1
texto neutro: 5.75 5.35 | 3
retangulo neutro: 6.3 4.8 1.1 1.1
texto neutro: 6.85 5.35 | 3
retangulo neutro: 7.4 4.8 1.1 1.1
texto neutro: 7.95 5.35 | …
retangulo neutro: 3 3.7 1.1 1.1
texto neutro: 3.55 4.25 | 1
retangulo neutro: 4.1 3.7 1.1 1.1
texto neutro: 4.65 4.25 | 4
retangulo verde: 5.2 3.7 1.1 1.1
texto verde: 5.75 4.25 | 1
retangulo neutro: 6.3 3.7 1.1 1.1
texto neutro: 6.85 4.25 | 5
retangulo neutro: 7.4 3.7 1.1 1.1
texto neutro: 7.95 4.25 | …
retangulo neutro: 3 2.6 1.1 1.1
texto neutro: 3.55 3.15 | 7
retangulo neutro: 4.1 2.6 1.1 1.1
texto neutro: 4.65 3.15 | 1
retangulo neutro: 5.2 2.6 1.1 1.1
texto neutro: 5.75 3.15 | 8
retangulo verde: 6.3 2.6 1.1 1.1
texto verde: 6.85 3.15 | 2
retangulo neutro: 7.4 2.6 1.1 1.1
texto neutro: 7.95 3.15 | …
retangulo erro: 3 0.6 1.1 1.1
texto erro: 3.55 1.15 | 6
retangulo erro: 4.1 0.6 1.1 1.1
texto erro: 4.65 1.15 | 4
retangulo erro: 5.2 0.6 1.1 1.1
texto erro: 5.75 1.15 | 2
retangulo erro: 6.3 0.6 1.1 1.1
texto erro: 6.85 1.15 | 3
retangulo neutro: 7.4 0.6 1.1 1.1
texto neutro: 7.95 1.15 | …
texto erro: 1.3 1.15 | novo: 0,
```

## A prova

### 1. Suponha que a lista existe

todos os reais entre 0 e 1, um por linha

### 2. Ande pela diagonal

o 1º dígito do 1º, o 2º do 2º, o 3º do 3º…

### 3. Troque cada um

por exemplo: se for 4, ponha 5; se não for, ponha 4

### 4. Leia o novo número

ele difere do 1º no 1º dígito, do 2º no 2º, do $n$-ésimo no $n$-ésimo

```conta
Com a lista da figura, e a regra do passo 3
0{,}\verde{5}108… | o 1º dígito do 1º é 5: não é 4, então ponha **4**
0{,}3\verde{3}33… | o 2º dígito do 2º é 3: ponha **4**
0{,}14\verde{1}5… | o 3º dígito do 3º é 1: ponha **4**
0{,}718\verde{2}… | o 4º dígito do 4º é 2: ponha **4**
0,4444… | difere do 1º na 1ª casa, do 2º na 2ª, do 3º na 3ª, do 4º na 4ª
```

Ele não é **nenhum** da lista. Mas a lista tinha todos. Contradição. $\blacksquare$

> [!nao] Por que 4 e 5?
>
> Porque $0{,}4999\ldots = 0{,}5000\ldots$: um número com duas escritas. Usando só 4 e 5, esse problema não aparece.

> [!atencao] “É só pôr o novo na lista”
>
> Aí a lista mudou, e a diagonal fabrica **outro**. O argumento derrota qualquer lista, não uma em especial.

## Há infinitos de tamanhos diferentes

$\mathbb{N}$, $\mathbb{Z}$ e $\mathbb{Q}$ têm o mesmo tamanho. $\mathbb{R}$ é **maior**. Em um certo sentido, quase todos os reais não são frações.

## O teorema geral

Para **qualquer** conjunto $A$, $\mathcal{P}(A)$ é maior que $A$. Suponha que uma função $f$ case cada $a$ com uma parte, cobrindo todas. Olhe:

$$
D = \{a \in A \mid a \notin f(a)\}
$$

Se $D = f(d)$, pergunte: $d \in D$? Se sim, não. Se não, sim. É a mesma pegadinha do [barbeiro](/conceitos/paradoxo-de-russell), agora do lado do bem.

```conta
Em um conjunto pequeno: $A = \{1, 2, 3\}$
f(1) = \{2\}, \quad f(2) = \{1, 2\}, \quad f(3) = \varnothing | uma tentativa qualquer de casar
1 \notin f(1) | então 1 entra em $D$
2 \in f(2) | então 2 fica fora de $D$
3 \notin f(3) | então 3 entra
D = \{1, 3\} | não é $f(1)$, nem $f(2)$, nem $f(3)$: **ficou de fora**
```

Então $\mathcal{P}(\mathbb{N})$ é maior que $\mathbb{N}$, $\mathcal{P}(\mathcal{P}(\mathbb{N}))$ é maior ainda… **Não há um infinito que seja o maior.**

> [!sim] O que isso diz dos computadores
>
> Programas: enumeráveis. Funções de $\mathbb{N}$ em $\{0, 1\}$: não enumeráveis. Há mais perguntas do que programas. Logo, **existem perguntas que nenhum programa responde**.

## Treine

**1.** Lista: 0,12…; 0,44…. Com a regra “4 vira 5, o resto vira 4”, quais os dois primeiros dígitos do novo?

> [!resposta] Ver a resposta
>
> 1º dígito do 1º número: 1, vira 4.
>
> 2º dígito do 2º número: 4, vira 5.
>
> O novo começa com **0,45…**

**2.** Os irracionais são enumeráveis?

> [!resposta] Ver a resposta
>
> Suponha que sim. $\mathbb{Q}$ também é. Alternando um de cada lista, teríamos uma lista de todos os reais.
>
> Mas ela não existe. Logo, **não** são enumeráveis.

**3.** Por que o argumento não prova que $\mathbb{Q}$ é não enumerável?

> [!resposta] Ver a resposta
>
> Porque o número da diagonal pode não ser uma **fração**: não ter período não é proibido.
