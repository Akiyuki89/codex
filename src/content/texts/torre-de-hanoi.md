> [!definicao]
>
> Na **Torre de Hanói**, $n$ discos estão empilhados do maior ao menor em um de três pinos. Leve todos a outro pino, **um por vez**, sem nunca pôr um disco **sobre um menor**. O mínimo é $2^n - 1$ movimentos.

> [!analogia] Mudar o guarda-roupa de lugar
>
> Para arrastar o guarda-roupa, primeiro você tira o que está **em cima** dele e põe em um canto. Arrasta. Depois devolve tudo. E para tirar o que está em cima? Tem coisa em cima dela também: mesma receita, com uma pilha menor.

```figura
titulo: Três frases resolvem
plano: 0 12 0 5
altura: 210
eixos: nenhum
passo: Quero levar a torre do pino A para o C.
segmento neutro: 2 0.8 2 4.4
segmento neutro: 6 0.8 6 4.4
segmento neutro: 10 0.8 10 4.4
retangulo ambar: 0.4 0.8 3.2 0.8
retangulo verde: 0.8 1.6 2.4 0.8
retangulo verde: 1.3 2.4 1.4 0.8
passo: 1. Os de cima vão para o pino do meio.
segmento neutro: 2 0.8 2 4.4
segmento neutro: 6 0.8 6 4.4
segmento neutro: 10 0.8 10 4.4
retangulo ambar: 0.4 0.8 3.2 0.8
retangulo verde: 4.8 0.8 2.4 0.8
retangulo verde: 5.3 1.6 1.4 0.8
passo: 2. O maior vai para o destino.
segmento neutro: 2 0.8 2 4.4
segmento neutro: 6 0.8 6 4.4
segmento neutro: 10 0.8 10 4.4
retangulo ambar: 8.4 0.8 3.2 0.8
retangulo verde: 4.8 0.8 2.4 0.8
retangulo verde: 5.3 1.6 1.4 0.8
passo: 3. Os outros vão para cima dele.
segmento neutro: 2 0.8 2 4.4
segmento neutro: 6 0.8 6 4.4
segmento neutro: 10 0.8 10 4.4
retangulo ambar: 8.4 0.8 3.2 0.8
retangulo verde: 8.8 1.6 2.4 0.8
retangulo verde: 9.3 2.4 1.4 0.8
```

## Contar os movimentos

Seja $H_n$ o mínimo para $n$ discos.

$$
H_n = \underbrace{H_{n-1}}_{\text{tirar}} + \underbrace{1}_{\text{o maior}} + \underbrace{H_{n-1}}_{\text{devolver}} = 2H_{n-1} + 1
$$

```conta
Os primeiros valores
H_1 = 1 | um disco só: um movimento
H_2 = 2 \cdot 1 + 1 = 3 | tire 1 disco, mova o maior, devolva 1
H_3 = 2 \cdot 3 + 1 = 7 | tirar custa 3, o maior 1, devolver 3
H_4 = 2 \cdot 7 + 1 = 15 | a mesma regra
H_5 = 2 \cdot 15 + 1 = 31 | e assim vai
2, \; 4, \; 8, \; 16, \; 32 | some 1 a cada resposta: são as **potências de 2**
```

Sempre um a menos que uma potência de 2.

$$
H_n = 2^n - 1
$$

## A prova

```conta
Indução: base e passo
2^1 - 1 = 1 = H_1 | **base:** com um disco, a fórmula acerta
H_{n-1} = 2^{n-1} - 1 | **hipótese:** suponha certo para $n - 1$ discos
H_n = 2H_{n-1} + 1 | a regra da torre
H_n = 2(2^{n-1} - 1) + 1 | troque $H_{n-1}$ pela hipótese
H_n = 2^n - 2 + 1 | distribua o 2: $2 \cdot 2^{n-1} = 2^n$
H_n = 2^n - 1 | a fórmula vale no degrau seguinte $\blacksquare$
```

E por que não dá para fazer com **menos**? O disco maior precisa andar em algum momento. Nessa hora, os outros $n - 1$ têm de estar **todos** juntos no terceiro pino. Chegar lá custa ao menos $H_{n-1}$, e sair, outros $H_{n-1}$.

## Os 3 discos, na mão

Pequeno (P), médio (M), grande (G), de A para C:

1. P para C
2. M para B
3. P para B
4. **G para C**
5. P para A
6. M para C
7. P para C

Sete, como prometido: $3$ para tirar, $1$ do grande, $3$ para devolver.

## A lenda

Monges moveriam 64 discos de ouro, um por segundo. Quando acabassem, o mundo acabaria.

```conta
De segundos para anos
2^{64} - 1 \approx 1{,}845 \times 10^{19} | o número de movimentos, um por segundo
365{,}25 \cdot 86.400 = 31.557.600 | os segundos de um ano: dias vezes segundos do dia
\frac{1{,}845 \times 10^{19}}{3{,}156 \times 10^{7}} | divida os segundos do total pelos de um ano
\approx 5{,}85 \times 10^{11} | $1{,}845 \div 3{,}156 \approx 0{,}585$, e $10^{19-7} = 10^{12}$
\approx 585 \text{ bilhões de anos} | bilhão é $10^9$
```

Pode dormir tranquilo. (A lenda foi inventada em 1883 por quem vendia o brinquedo.)

> [!atencao] Não tente ver tudo
>
> Quem tenta imaginar os 31 movimentos de 5 discos se perde. A recursão pede só uma coisa: confiar que os 4 de cima sabem se mudar.

> [!sim] O menor manda
>
> Um jeito de executar sem pensar: em um movimento sim, outro não, mexe-se o disco **menor**, sempre girando no mesmo sentido. Nos outros, só há um movimento permitido.

## Treine

**1.** Quantos movimentos para 10 discos?

> [!resposta] Ver a resposta
>
> $2^{10} = 1.024$
>
> $2^{10} - 1 =$ **1.023**

**2.** Cada disco a mais faz o quê com o trabalho?

> [!resposta] Ver a resposta
>
> $H_{n+1} = 2H_n + 1$: praticamente **dobra**.
>
> De 10 para 11 discos: $2 \cdot 1.023 + 1 = 2.047$.

**3.** Em 7 movimentos com 3 discos, quantas vezes se move o maior? E o menor?

> [!resposta] Ver a resposta
>
> Na lista acima: o G só no movimento 4, **1** vez. O M nos movimentos 2 e 6, 2 vezes. O P em 1, 3, 5 e 7, **4** vezes.
>
> Confere: $1 + 2 + 4 = 7$.
