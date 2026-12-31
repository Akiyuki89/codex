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

Com $H_1 = 1$: 1, 3, 7, 15, 31, 63… Sempre um a menos que uma potência de 2.

$$
H_n = 2^n - 1
$$

## A prova

Base: $2^1 - 1 = 1$. Passo: se $H_{n-1} = 2^{n-1} - 1$, então

$$
H_n = 2(2^{n-1} - 1) + 1 = 2^n - 1 \quad \blacksquare
$$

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

Sete, como prometido.

## A lenda

Monges moveriam 64 discos de ouro, um por segundo. Quando acabassem, o mundo acabaria.

$$
2^{64} - 1 \approx 1{,}8 \times 10^{19} \text{ segundos} \approx 585 \text{ bilhões de anos}
$$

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
> $2^{10} - 1 = 1.023$

**2.** Cada disco a mais faz o quê com o trabalho?

> [!resposta] Ver a resposta
>
> Praticamente o **dobra**.

**3.** Em 7 movimentos com 3 discos, quantas vezes se move o maior? E o menor?

> [!resposta] Ver a resposta
>
> O maior **1**, o do meio 2, o menor **4**.
