> [!definicao]
>
> **Combinação** de $n$ objetos, $p$ a $p$, é uma escolha de $p$ deles **sem ordem** e sem repetir.

$$
C_{n,p} = \binom{n}{p} = \frac{n!}{p!\,(n-p)!}
$$

Lê-se “$n$ escolhe $p$”.

> [!analogia] A vitamina
>
> Você tem 5 frutas e põe 2 no liquidificador. Banana e morango, ou morango e banana? Depois de bater, ninguém sabe qual entrou primeiro. O que importa é **quem está dentro**, e não a ordem em que entrou.

```figura
titulo: Cada aperto de mão liga dois
plano: -2.9 2.9 -2.7 2.9
altura: igual
eixos: nenhum
passo: Cinco pessoas. Quem aperta a mão de quem?
ponto verde: 0 2 | A @ 0 2.5
ponto verde: 1.9 0.62 | B @ 2.4 0.7
ponto verde: 1.18 -1.62 | C @ 1.6 -2
ponto verde: -1.18 -1.62 | D @ -1.6 -2
ponto verde: -1.9 0.62 | E @ -2.4 0.7
passo: De A saem 4 apertos.
segmento lilas: 0 2 1.9 0.62
segmento lilas: 0 2 1.18 -1.62
segmento lilas: 0 2 -1.18 -1.62
segmento lilas: 0 2 -1.9 0.62
ponto ambar: 0 2 | A @ 0 2.5
ponto verde: 1.9 0.62 | B @ 2.4 0.7
ponto verde: 1.18 -1.62 | C @ 1.6 -2
ponto verde: -1.18 -1.62 | D @ -1.6 -2
ponto verde: -1.9 0.62 | E @ -2.4 0.7
passo: 5 × 4 = 20 conta cada linha pelos dois lados. São 20 ÷ 2 = 10.
segmento lilas: 0 2 1.9 0.62
segmento lilas: 0 2 1.18 -1.62
segmento lilas: 0 2 -1.18 -1.62
segmento lilas: 0 2 -1.9 0.62
segmento lilas: 1.9 0.62 1.18 -1.62
segmento lilas: 1.9 0.62 -1.18 -1.62
segmento lilas: 1.9 0.62 -1.9 0.62
segmento lilas: 1.18 -1.62 -1.18 -1.62
segmento lilas: 1.18 -1.62 -1.9 0.62
segmento lilas: -1.18 -1.62 -1.9 0.62
ponto verde: 0 2 | A @ 0 2.5
ponto verde: 1.9 0.62 | B @ 2.4 0.7
ponto verde: 1.18 -1.62 | C @ 1.6 -2
ponto verde: -1.18 -1.62 | D @ -1.6 -2
ponto verde: -1.9 0.62 | E @ -2.4 0.7
```

## De onde vem o p! embaixo

**Trio entre 5 pessoas.** Se a ordem importasse, seriam $5 \cdot 4 \cdot 3 = 60$. Mas o trio ABC apareceu como ABC, ACB, BAC, BCA, CAB, CBA: **6 vezes**, que é $3!$. Então:

$$
\binom{5}{3} = \frac{5 \cdot 4 \cdot 3}{3 \cdot 2 \cdot 1} = 10
$$

> [!sim] O jeito rápido
>
> Em cima, $p$ números para baixo a partir de $n$. Embaixo, $p!$. Para $\binom{9}{4}$: $\frac{9 \cdot 8 \cdot 7 \cdot 6}{4 \cdot 3 \cdot 2 \cdot 1} = 126$.

## Mega-Sena

**Escolher 6 números entre 60.**

### 1. Em cima

$60 \cdot 59 \cdot 58 \cdot 57 \cdot 56 \cdot 55$

### 2. Embaixo

$6! = 720$

### 3. Resultado

$50\,063\,860$ jogos

Um jogo simples tem uma chance em 50 milhões. Quem marca **7** números leva $\binom{7}{6} = 7$ jogos de uma vez, e por isso paga 7 vezes mais.

## Grupos com partes

**De 6 mulheres e 5 homens, montar uma comissão com 2 mulheres e 2 homens.**

### 1. As mulheres

$\binom{6}{2} = 15$

### 2. Os homens

$\binom{5}{2} = 10$

### 3. Uma e outra: multiplique

$150$

## Contas que viram combinação

- **Jogos de um turno** com 20 times: $\binom{20}{2} = 190$.
- **Diagonais** de um polígono de $n$ lados: $\binom{n}{2} - n$. No hexágono, $15 - 6 = 9$.
- **Triângulos** com vértices em 7 pontos sem três alinhados: $\binom{7}{3} = 35$.

> [!atencao] “Pelo menos” não é “escolha e complete”
>
> Para uma comissão de 4 com **pelo menos** 1 mulher, não faça $6 \cdot \binom{10}{3}$: conta várias vezes a mesma. Vá pelo contrário: $\binom{11}{4} - \binom{5}{4} = 325$.

## Treine

**1.** Duplas entre 12 pessoas.

> [!resposta] Ver a resposta
>
> $\frac{12 \cdot 11}{2} = 66$.

**2.** Pizzas com 3 sabores diferentes, entre 8.

> [!resposta] Ver a resposta
>
> $\frac{8 \cdot 7 \cdot 6}{6} = 56$.

**3.** De 10 jogadores, 5 entram, e o capitão já é titular. Quantos times?

> [!resposta] Ver a resposta
>
> Faltam 4 entre 9: $\binom{9}{4} = 126$.
