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

## Passando pela padaria

**A padaria fica 2 à direita e 1 acima da casa. Quantos caminhos passam por ela?**

### 1. Casa até a padaria

$\binom{3}{1} = 3$

### 2. Padaria até o cliente

faltam 2 D e 2 C: $\binom{4}{2} = 6$

### 3. Um e outro

$3 \cdot 6 = 18$

**E quantos evitam a padaria?** $35 - 18 = 17$.

## O triângulo de Pascal escondido

Escreva em cada esquina quantos caminhos chegam nela. Só se chega vindo **da esquerda** ou **de baixo**, então cada número é a soma desses dois. Na borda, tudo é 1. É o [triângulo de Pascal](/conceitos/triangulo-de-pascal) deitado.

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
> $\binom{7}{2} = 21$.

**2.** Quantos caminhos em um tabuleiro de 3 por 3 quadras passam pelo ponto (1, 1)?

> [!resposta] Ver a resposta
>
> $\binom{2}{1} \cdot \binom{4}{2} = 12$, de $\binom{6}{3} = 20$.

**3.** Na mesma grade, quantos evitam o (1, 1)?

> [!resposta] Ver a resposta
>
> $20 - 12 = 8$.
