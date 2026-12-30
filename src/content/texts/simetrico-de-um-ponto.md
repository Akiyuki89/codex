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

As diagonais de um paralelogramo se cortam no meio. Então $D$ é o simétrico de $B$ em relação ao meio de $AC$. **Com $A(0, 0)$, $B(4, 1)$, $C(5, 4)$:**

$$
D = A + C - B = (1, 3)
$$

## Dois espelhos seguidos

Reflita em um ponto $M$ e depois em outro, $N$. O resultado é $2N - (2M - P) = P + 2(N - M)$: uma **[translação](/conceitos/translacao-de-figuras)**, pelo dobro da distância entre os dois. $P$ nem importa: tudo anda igual.

> [!sim] Simetria central é meia-volta
>
> Refletir em um ponto é girar 180° em torno dele. Nada fica “do avesso”, ao contrário do espelho em uma reta. Um S continua S, e a letra N continua N.

## Gráficos simétricos

Função **par** ($f(-x) = f(x)$): o gráfico é o próprio reflexo no eixo $y$. Função **ímpar** ($f(-x) = -f(x)$): é o próprio simétrico na origem. Função **inversa**: reflexo na reta $y = x$, porque troca entrada por saída.

## Treine

**1.** Simétrico de $(-4, 7)$ no eixo $y$.

> [!resposta] Ver a resposta
>
> $(4, 7)$.

**2.** Simétrico de $(2, -1)$ em relação a $(0, 3)$.

> [!resposta] Ver a resposta
>
> $(-2, 7)$.

**3.** Quem é simétrico de si mesmo na reta $y = x$?

> [!resposta] Ver a resposta
>
> Os pontos **da reta**: $(k, k)$.
