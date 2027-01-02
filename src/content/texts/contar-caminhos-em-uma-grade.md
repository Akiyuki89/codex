> [!definicao]
>
> Em uma grade, andando só para a **direita** e para **cima**, o número de caminhos de um canto ao outro, com $m$ passos à direita e $n$ para cima, é

$$
\binom{m + n}{n}
$$

> [!analogia] O motoboy
>
> De casa até o cliente são 4 quadras para a direita e 3 para cima. Ele sempre faz **7 passos**: 4 vezes D e 3 vezes C. O que muda é a ordem: DDCDCCD, CCCDDDD... Cada caminho é um anagrama de DDDDCCC.

```figura
titulo: Da casa ao cliente
plano: -0.7 4.7 -0.7 3.7
altura: igual
eixos: nenhum
segmento neutro: 0 0 4 0
segmento neutro: 0 1 4 1
segmento neutro: 0 2 4 2
segmento neutro: 0 3 4 3
segmento neutro: 0 0 0 3
segmento neutro: 1 0 1 3
segmento neutro: 2 0 2 3
segmento neutro: 3 0 3 3
segmento neutro: 4 0 4 3
passo: Um caminho: D D C D C C D.
segmento verde: 0 0 2 0
segmento verde: 2 0 2 1
segmento verde: 2 1 3 1
segmento verde: 3 1 3 3
segmento verde: 3 3 4 3
ponto ambar: 0 0 | casa @ 0 -0.45
ponto ambar: 4 3 | cliente @ 3.9 3.4
passo: Outro: C D D C D D C. Sempre 4 D e 3 C.
segmento lilas: 0 0 0 1
segmento lilas: 0 1 2 1
segmento lilas: 2 1 2 2
segmento lilas: 2 2 4 2
segmento lilas: 4 2 4 3
ponto ambar: 0 0 | casa @ 0 -0.45
ponto ambar: 4 3 | cliente @ 3.9 3.4
passo: Dos 7 passos, escolha os 3 que sobem: C(7, 3) = 35.
ponto ambar: 0 0 | casa @ 0 -0.45
ponto ambar: 4 3 | cliente @ 3.9 3.4
```

## Passo a passo

### 1. Total de passos

$4 + 3 = 7$

### 2. Quais sobem?

escolha 3 dos 7

### 3. Conta

$\binom{7}{3} = 35$

```conta
De onde vem a combinação
\underbrace{\_\ \_\ \_\ \_\ \_\ \_\ \_}_{7 \text{ passos}} | cada caminho preenche 7 casas com 4 D e 3 C
\text{escolha 3 casas para os C} | os D ocupam as outras: não há mais o que decidir
\binom{7}{3} = \frac{7 \cdot 6 \cdot 5}{3 \cdot 2 \cdot 1} = \frac{210}{6} = 35 | a ordem da escolha não importa
\binom{7}{4} = \frac{7 \cdot 6 \cdot 5 \cdot 4}{24} = 35 | escolher as casas dos D dá o mesmo
```

## Passando pela padaria

**A padaria fica 2 à direita e 1 acima da casa. Quantos caminhos passam por ela?**

### 1. Casa até a padaria

$\binom{3}{1} = 3$

### 2. Padaria até o cliente

faltam 2 D e 2 C: $\binom{4}{2} = 6$

### 3. Um e outro

$3 \cdot 6 = 18$

**E quantos evitam a padaria?** $35 - 18 = 17$.

```conta
Os dois trechos, abertos
\binom{2 + 1}{1} = 3 | da casa à padaria: DDC, DCD, CDD
4 - 2 = 2 \quad\text{e}\quad 3 - 1 = 2 | o que falta à direita e o que falta para cima
\binom{4}{2} = \frac{4 \cdot 3}{2} = 6 | da padaria ao cliente
3 \cdot 6 = 18 | cada começo combina com cada fim
35 - 18 = 17 | o total menos os que passam: os que evitam
```

## O triângulo de Pascal escondido

Escreva em cada esquina quantos caminhos chegam nela. Só se chega vindo **da esquerda** ou **de baixo**, então cada número é a soma desses dois. Na borda, tudo é 1. É o [triângulo de Pascal](/conceitos/triangulo-de-pascal) deitado.

Na grade de 4 por 3, linha por linha, de baixo para cima:

```conta
Somar esquina por esquina
1 \quad 1 \quad 1 \quad 1 \quad 1 | a borda de baixo: um caminho reto até cada esquina
1 \quad 2 \quad 3 \quad 4 \quad 5 | cada número é o da esquerda mais o de baixo
1 \quad 3 \quad 6 \quad 10 \quad 15 | $1 + 2 = 3$, $3 + 3 = 6$, $6 + 4 = 10$, $10 + 5 = 15$
1 \quad 4 \quad 10 \quad 20 \quad 35 | $1 + 3 = 4$, $4 + 6 = 10$, $10 + 10 = 20$, $20 + 15 = 35$
```

O canto do cliente mostra 35, o mesmo da fórmula.

Esse jeito de somar esquina por esquina funciona mesmo quando há ruas bloqueadas, onde a fórmula falha: ponha **zero** na esquina bloqueada e continue somando.

> [!atencao] Só vale sem voltar
>
> Se puder andar para a esquerda ou para baixo, há infinitos caminhos. A conta é a dos caminhos **mais curtos**.

> [!sim] Em três dimensões
>
> Em um prédio, com 2 passos à direita, 2 para a frente e 2 para cima, são palavras com três letras: $\frac{6!}{2!\,2!\,2!} = 90$.

## Treine

**1.** Grade de 5 por 2.

> [!resposta] Ver a resposta
>
> São $5 + 2 = 7$ passos, e 2 deles sobem.
>
> $$
> \binom{7}{2} = \frac{7 \cdot 6}{2} = 21
> $$

**2.** Quantos caminhos em um tabuleiro de 3 por 3 quadras passam pelo ponto (1, 1)?

> [!resposta] Ver a resposta
>
> Até (1, 1): 2 passos, 1 deles sobe, $\binom{2}{1} = 2$.
>
> De (1, 1) a (3, 3): faltam 2 e 2, $\binom{4}{2} = 6$.
>
> $$
> 2 \cdot 6 = 12
> $$
>
> O total da grade é $\binom{6}{3} = 20$.

**3.** Na mesma grade, quantos evitam o (1, 1)?

> [!resposta] Ver a resposta
>
> Total menos os que passam por lá:
>
> $$
> \binom{6}{3} - 12 = 20 - 12 = 8
> $$
