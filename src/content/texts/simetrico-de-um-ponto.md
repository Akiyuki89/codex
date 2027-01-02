> [!definicao]
>
> O **simétrico** de $P$ em relação a um ponto $M$ é o $P'$ que faz de $M$ o [ponto médio](/conceitos/ponto-medio) de $PP'$:

$$
P' = 2M - P
$$

> [!analogia] A mesma caminhada de novo
>
> Você sai de casa, anda até o poste, e **repete** o mesmo passo: mesma direção, mesma distância. Onde parou é o simétrico da casa em relação ao poste. O poste ficou bem no meio.

```figura
titulo: Mova o ponto e veja os espelhos
plano: -5 5 -4 4
altura: igual
controle: a -4 4 3 0.5
controle: b -3 3 2 0.5
leitura: P = ({a}, {b}). No eixo x: ({a}, {-b}). No eixo y: ({-a}, {b}). Na origem: ({-a}, {-b})
tracejado neutro: a b -a -b
ponto verde: a b | P
ponto lilas: a -b | eixo x
ponto ambar: -a b | eixo y
ponto erro: -a -b | origem
```

## De onde vem a fórmula

O simétrico faz de $M$ o ponto do meio. Escreva isso e isole $P'$:

```conta
Isolar o ponto refletido
M = \frac{P + P'}{2} | $M$ é o meio do caminho entre os dois
2M = P + P' | multiplique os dois lados por 2
P' = 2M - P | passe o $P$ para o outro lado, subtraindo
```

A conta se faz uma vez para o $x$ e outra para o $y$.

## Os quatro atalhos

| Espelho | $(3, 2)$ vira |
| --- | --- |
| eixo $x$ | $(3, -2)$ |
| eixo $y$ | $(-3, 2)$ |
| origem | $(-3, -2)$ |
| reta $y = x$ | $(2, 3)$ |

> [!nao] Eixo x muda o y
>
> Parece trocado. Pense no lago: a água é o eixo $x$. A montanha refletida está na **mesma** posição para os lados e de cabeça para **baixo**. Mudou a altura.

Três dos atalhos saem da própria fórmula, pondo o espelho no lugar do $M$:

```conta
Os atalhos, a partir de $2M - P$
\text{origem: } M = (0, 0) | o ponto do meio é o centro dos eixos
P' = (0 - 3,\; 0 - 2) = (-3, -2) | trocaram os dois sinais
\text{eixo } x\text{: } M = (3, 0) | o meio é o ponto do eixo embaixo de $(3, 2)$
P' = (6 - 3,\; 0 - 2) = (3, -2) | o $x$ ficou, o $y$ trocou de sinal
\text{eixo } y\text{: } M = (0, 2) | o meio é o ponto do eixo ao lado de $(3, 2)$
P' = (0 - 3,\; 4 - 2) = (-3, 2) | o $y$ ficou, o $x$ trocou de sinal
```

No quarto, o meio entre $(3, 2)$ e $(2, 3)$ é $(2,5;\; 2,5)$, que está na reta $y = x$.

## Em torno de um ponto qualquer

**Simétrico de $P(1, 5)$ em relação a $M(4, 3)$.**

### 1. Dobre M

$(8, 6)$

### 2. Tire P

$P' = (7, 1)$

### 3. Confira

meio de $(1, 5)$ e $(7, 1)$: $(4, 3)$ ✓

Ou no olho: de $P$ a $M$ são $(+3, -2)$. Dê o mesmo passo outra vez: $(7, 1)$.

## Achar o quarto vértice

As diagonais de um paralelogramo se cortam no meio. Então $D$ é o simétrico de $B$ em relação ao meio de $AC$.

```conta
Com $A = (0, 0)$, $B = (4, 1)$, $C = (5, 4)$
M = \frac{A + C}{2} | o meio da diagonal $AC$
D = 2M - B | o simétrico de $B$ em relação a $M$
D = A + C - B | o 2 cancela com o $\frac{1}{2}$
D = (0 + 5 - 4,\; 0 + 4 - 1) | ponha os números
D = (1, 3) | o quarto canto
```

Confira: o meio de $B$ e $D$ é $\left(\frac{4 + 1}{2},\; \frac{1 + 3}{2}\right) = (2,5;\; 2)$, o mesmo de $A$ e $C$.

## Dois espelhos seguidos

Reflita em um ponto $M$ e depois em outro, $N$.

```conta
Aplicar a fórmula duas vezes
P' = 2M - P | o primeiro espelho
P'' = 2N - P' | o segundo espelho, agora sobre o ponto refletido
P'' = 2N - (2M - P) | troque $P'$ pelo que ele vale
P'' = 2N - 2M + P | o menos troca os dois sinais do parêntese
P'' = P + 2(N - M) | ponha o 2 em evidência
```

Com $P = (1, 0)$, $M = (2, 0)$ e $N = (5, 0)$: o primeiro espelho leva a $3$, o segundo leva a $10 - 3 = 7$. Andou 6, que é o dobro de $5 - 2$.

É uma **[translação](/conceitos/translacao-de-figuras)**, pelo dobro da distância entre os dois. $P$ nem importa: tudo anda igual.

> [!sim] Simetria central é meia-volta
>
> Refletir em um ponto é girar 180° em torno dele. Nada fica “do avesso”, ao contrário do espelho em uma reta. Um S continua S, e a letra N continua N.

## Gráficos simétricos

Função **par** ($f(-x) = f(x)$): o gráfico é o próprio reflexo no eixo $y$. Função **ímpar** ($f(-x) = -f(x)$): é o próprio simétrico na origem. Função **inversa**: reflexo na reta $y = x$, porque troca entrada por saída.

## Treine

**1.** Simétrico de $(-4, 7)$ no eixo $y$.

> [!resposta] Ver a resposta
>
> No eixo $y$, o $y$ fica e o $x$ troca de sinal: $-(-4) = 4$.
>
> **$(4, 7)$**.

**2.** Simétrico de $(2, -1)$ em relação a $(0, 3)$.

> [!resposta] Ver a resposta
>
> $P^\prime = 2M - P$:
>
> $$
> x = 2 \cdot 0 - 2 = -2
> $$
>
> $$
> y = 2 \cdot 3 - (-1) = 6 + 1 = 7
> $$
>
> **$(-2, 7)$**.

**3.** Quem é simétrico de si mesmo na reta $y = x$?

> [!resposta] Ver a resposta
>
> O reflexo de $(a, b)$ em $y = x$ é $(b, a)$.
>
> Para ser o mesmo ponto, $a = b$.
>
> São os pontos **da reta**: $(k, k)$, como $(3, 3)$.
