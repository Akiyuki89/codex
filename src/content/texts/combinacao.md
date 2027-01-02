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

**Trio entre 5 pessoas.** Se a ordem importasse, seriam $5 \cdot 4 \cdot 3 = 60$. Mas o trio ABC apareceu como ABC, ACB, BAC, BCA, CAB, CBA: **6 vezes**, que é $3!$. Isso acontece com todo trio.

```conta
Trios entre 5 pessoas
5 \cdot 4 \cdot 3 = 60 | trios **em ordem**: é o arranjo de 5 em 3
3! = 3 \cdot 2 \cdot 1 = 6 | as ordens de um mesmo trio
60 = \binom{5}{3} \cdot 6 | cada trio foi contado 6 vezes
\binom{5}{3} = \frac{60}{6} = 10 | divida para contar cada trio uma vez
```

Agora com letras. Montar uma fila de $p$ pessoas é fazer duas coisas: escolher **quem** entra e depois **pôr em ordem**.

```conta
Da fila para o grupo
A_{n,p} = \binom{n}{p} \cdot p! | escolha o grupo; depois arrume os $p$ escolhidos
\binom{n}{p} = \frac{A_{n,p}}{p!} | passe o $p!$ dividindo
= \frac{1}{p!} \cdot \frac{n!}{(n-p)!} | troque o arranjo pela fórmula dele
= \frac{n!}{p!\,(n-p)!} | multiplique as frações: em cima $n!$, embaixo os dois fatoriais
```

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

```conta
A conta inteira, cancelando antes
\frac{60 \cdot 59 \cdot 58 \cdot 57 \cdot 56 \cdot 55}{6 \cdot 5 \cdot 4 \cdot 3 \cdot 2 \cdot 1} | seis números para baixo sobre $6!$
\frac{60}{6 \cdot 5 \cdot 2} = 1 | o 60 cancela com $6 \cdot 5 \cdot 2$
\frac{57}{3} = 19 \qquad \frac{56}{4} = 14 | o 57 cancela com o 3, e o 56, com o 4
59 \cdot 58 = 3\,422 | os que não cancelaram, aos pares
19 \cdot 14 \cdot 55 = 14\,630 | $19 \cdot 14 = 266$, vezes 55
3\,422 \cdot 14\,630 = 50\,063\,860 | o total de jogos
```

Um jogo simples tem uma chance em 50 milhões. Quem marca **7** números leva $\binom{7}{6} = 7$ jogos de uma vez, e por isso paga 7 vezes mais.

## Grupos com partes

**De 6 mulheres e 5 homens, montar uma comissão com 2 mulheres e 2 homens.**

### 1. As mulheres

$\binom{6}{2} = 15$

### 2. Os homens

$\binom{5}{2} = 10$

### 3. Uma e outra: multiplique

$150$

```conta
Cada grupo aberto
\binom{6}{2} = \frac{6 \cdot 5}{2 \cdot 1} = \frac{30}{2} = 15 | duplas de mulheres
\binom{5}{2} = \frac{5 \cdot 4}{2 \cdot 1} = \frac{20}{2} = 10 | duplas de homens
15 \cdot 10 = 150 | para cada dupla de mulheres, 10 de homens
```

## Contas que viram combinação

- **Jogos de um turno** com 20 times: $\binom{20}{2} = 190$.
- **Diagonais** de um polígono de $n$ lados: $\binom{n}{2} - n$. No hexágono, $15 - 6 = 9$.
- **Triângulos** com vértices em 7 pontos sem três alinhados: $\binom{7}{3} = 35$.

```conta
As três contas, abertas
\binom{20}{2} = \frac{20 \cdot 19}{2} = \frac{380}{2} = 190 | cada jogo é uma dupla de times
\binom{6}{2} - 6 = \frac{6 \cdot 5}{2} - 6 = 15 - 6 = 9 | ligue todos os pares de vértices e tire os 6 lados
\binom{7}{3} = \frac{7 \cdot 6 \cdot 5}{6} = 7 \cdot 5 = 35 | cada triângulo é um trio de pontos
```

> [!atencao] “Pelo menos” não é “escolha e complete”
>
> Para uma comissão de 4 com **pelo menos** 1 mulher, não faça $6 \cdot \binom{10}{3}$: conta várias vezes a mesma. Vá pelo contrário: $\binom{11}{4} - \binom{5}{4} = 325$.

```conta
Pelo menos 1 mulher, pelo contrário
\binom{11}{4} = \frac{11 \cdot 10 \cdot 9 \cdot 8}{24} = \frac{7\,920}{24} = 330 | todas as comissões de 4 entre 11 pessoas
\binom{5}{4} = \frac{5 \cdot 4 \cdot 3 \cdot 2}{24} = 5 | as que não têm mulher: 4 entre os 5 homens
330 - 5 = 325 | total menos as que não servem
```

## Treine

**1.** Duplas entre 12 pessoas.

> [!resposta] Ver a resposta
>
> A ordem não importa: escolha 2 entre 12.
>
> $$
> \binom{12}{2} = \frac{12 \cdot 11}{2 \cdot 1} = \frac{132}{2} = 66
> $$

**2.** Pizzas com 3 sabores diferentes, entre 8.

> [!resposta] Ver a resposta
>
> Três números para baixo a partir de 8, sobre $3! = 6$.
>
> $$
> \binom{8}{3} = \frac{8 \cdot 7 \cdot \cancel{6}}{\cancel{6}} = 56
> $$

**3.** De 10 jogadores, 5 entram, e o capitão já é titular. Quantos times?

> [!resposta] Ver a resposta
>
> O capitão ocupa uma vaga. Faltam $5 - 1 = 4$ vagas, e sobraram $10 - 1 = 9$ jogadores.
>
> $$
> \binom{9}{4} = \frac{9 \cdot 8 \cdot 7 \cdot 6}{24} = \frac{3\,024}{24} = 126
> $$
