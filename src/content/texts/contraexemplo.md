> [!definicao]
>
> Um **contraexemplo** para “todo $x$ com $P$ tem $Q$” é um caso em que **$P$ vale e $Q$ falha**. Um só basta: a frase é falsa.

> [!analogia] O cisne negro
>
> Por séculos, na Europa, todo cisne visto era branco. Milhares. “Todo cisne é branco” parecia certeza. Aí alguém foi à Austrália e viu **um** cisne negro. Um. E a frase morreu.

```figura
titulo: Um ponto fora derruba a regra
plano: 0 10 0 5
altura: 220
eixos: nenhum
retangulo verde: 1.75 2.7 1.3 1.3
texto verde: 2.4 3.35 | 2
retangulo verde: 3.05 2.7 1.3 1.3
texto verde: 3.7 3.35 | 3
retangulo verde: 4.35 2.7 1.3 1.3
texto verde: 5 3.35 | 5
retangulo verde: 5.65 2.7 1.3 1.3
texto verde: 6.3 3.35 | 7
retangulo erro: 6.95 2.7 1.3 1.3
texto erro: 7.6 3.35 | 11
texto neutro: 5 2 | 3, 7, 31 e 127 são primos
texto neutro: 5 4.6 | p primo dá 2 elevado a p, menos 1, primo?
texto erro: 5 0.9 | p = 11 dá 2047 = 23 · 89
```

## Para ser contraexemplo de verdade

“Todo número **primo** é ímpar.”

- O 9 serve? Não: ele é ímpar, e nem é primo.
- O 4? É par, mas não é primo. Não cumpre a hipótese.
- O **2**: é primo e é par. Achamos.

Precisa das duas coisas: **cumprir** a hipótese e **falhar** na conclusão. É a [negação do “se”](/conceitos/leis-de-de-morgan): $P$ e não $Q$.

## Onde procurar

| Lugar | Derruba |
| --- | --- |
| Zero | “$x^2 > 0$ para todo $x$” |
| Um | “$x^2 > x$ para todo $x > 0$” |
| Frações | “elevar ao quadrado aumenta”: $0,5^2 = 0,25$ |
| Negativos | “se $a < b$, então $a^2 < b^2$”: $-3 < 1$ |
| Iguais | “entre dois números há outro”: e se forem o mesmo? |

Cada linha, conferida:

```conta
Cinco frases derrubadas
0^2 = 0 | não é maior que 0: cai “$x^2 > 0$ para todo $x$”
1^2 = 1 | não é maior que 1: cai “$x^2 > x$ para todo $x > 0$”
0,5 \cdot 0,5 = 0,25 < 0,5 | metade da metade: o quadrado **diminuiu**
-3 < 1, \quad (-3)^2 = 9 > 1 = 1^2 | cumpre a hipótese, e a conclusão falha
a = b = 2 | não há nenhum número entre 2 e 2
```

## Alguns traiçoeiros

- “$2^p - 1$ é primo quando $p$ é primo”: vale para 2, 3, 5, 7. Falha em $p = 11$: $2047 = 23 \cdot 89$.
- “$n^2 + n + 41$ é primo”: vale 40 vezes. Falha em $n = 40$.

```conta
Procurar a falha em $2^p - 1$
2^2 - 1 = 3, \quad 2^3 - 1 = 7 | primos: a frase resiste
2^5 - 1 = 31, \quad 2^7 - 1 = 127 | primos também
2^{11} - 1 = 2047 | o próximo primo é 11
2047 = 23 \cdot 89 | dividindo por 3, 7, 11, 13, 17, 19, 23…: o 23 entra exato
\text{11 é primo, e 2047 não} | cumpre a hipótese e falha na conclusão
```

> [!atencao] Não achei, logo é verdade?
>
> Não! Você testou poucos. Há conjecturas que valem para **trilhões** de números e falham depois. Sem demonstração, continua sendo palpite.

> [!sim] O contraexemplo ensina
>
> Ele não é só um “perdeu”. Mostra **o que faltou** na frase. O 2 ensina: “todo primo **maior que 2** é ímpar”. Agora sim.

> [!nao] Contra “existe”, não funciona
>
> Para derrubar “existe um número que…”, um caso ruim não basta. É preciso mostrar que **todos** falham.

## Treine

**1.** Ache um contraexemplo: “se $ab$ é múltiplo de 6, então $a$ ou $b$ é”.

> [!resposta] Ver a resposta
>
> $a = 2$ e $b = 3$: $ab = 6$, que é múltiplo de 6.
>
> Nem 2 nem 3 são múltiplos de 6. A hipótese vale, e a conclusão falha.

**2.** “Todo quadrilátero com quatro lados iguais é um quadrado.”

> [!resposta] Ver a resposta
>
> O **losango** com ângulos de $60°$ e $120°$: tem quatro lados iguais e não tem ângulo reto.

**3.** “$\sqrt{a + b} = \sqrt{a} + \sqrt{b}$.”

> [!resposta] Ver a resposta
>
> $a = 9$ e $b = 16$.
>
> Esquerda: $\sqrt{25} = 5$.
>
> Direita: $3 + 4 = 7$.
>
> $5 \ne 7$: a frase é falsa.
