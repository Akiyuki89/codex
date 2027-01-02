> [!definicao]
>
> **Indução forte:** prove os primeiros casos; depois, supondo que a afirmação vale para **todos** os números até $n$, prove que ela vale para $n + 1$.

> [!analogia] A escada com memória
>
> Na [indução comum](/conceitos/inducao-matematica), você sobe olhando só o degrau de baixo. Na forte, você se lembra de **toda** a escada que já subiu. Precisa de um apoio lá no terceiro degrau? Está lá, firme. É como montar uma prateleira usando qualquer peça que já ficou pronta.

```figura
titulo: Em quem o próximo se apoia
plano: 0 10 0 5.4
altura: 230
eixos: nenhum
passo: Comum: só no anterior.
retangulo verde: 0.6 1.2 1.4 1.2
texto verde: 1.3 1.8 | 1
retangulo verde: 2 1.2 1.4 1.2
texto verde: 2.7 1.8 | 2
retangulo verde: 3.4 1.2 1.4 1.2
texto verde: 4.1 1.8 | 3
retangulo verde: 4.8 1.2 1.4 1.2
texto verde: 5.5 1.8 | 4
retangulo verde: 6.2 1.2 1.4 1.2
texto verde: 6.9 1.8 | 5
retangulo ambar: 7.6 1.2 1.4 1.2
texto ambar: 8.3 1.8 | 6
segmento ambar: 6.9 2.5 6.9 3.4
segmento ambar: 6.9 3.4 8.3 3.4
seta ambar: 8.3 3.4 8.3 2.5
passo: Forte: em qualquer um dos de baixo.
retangulo verde: 0.6 1.2 1.4 1.2
texto verde: 1.3 1.8 | 1
retangulo verde: 2 1.2 1.4 1.2
texto verde: 2.7 1.8 | 2
retangulo verde: 3.4 1.2 1.4 1.2
texto verde: 4.1 1.8 | 3
retangulo verde: 4.8 1.2 1.4 1.2
texto verde: 5.5 1.8 | 4
retangulo verde: 6.2 1.2 1.4 1.2
texto verde: 6.9 1.8 | 5
retangulo ambar: 7.6 1.2 1.4 1.2
texto ambar: 8.3 1.8 | 6
segmento ambar: 1.3 2.5 1.3 4.6
segmento ambar: 2.7 2.5 2.7 4.6
segmento ambar: 4.1 2.5 4.1 4.6
segmento ambar: 5.5 2.5 5.5 4.6
segmento ambar: 6.9 2.5 6.9 4.6
segmento ambar: 1.3 4.6 8.3 4.6
seta ambar: 8.3 4.6 8.3 2.5
```

## Todo número maior que 1 é produto de primos

Tente a comum: saber que $11$ é primo ajuda a fatorar $12$? Nada.

Com a forte:

### 1. Começo

$2$ é primo: ele mesmo é o produto.

### 2. Suponha

todos os números de 2 até $n$ são produtos de primos.

### 3. Prove para $n + 1$

Se $n + 1$ é primo, pronto. Se não, $n + 1 = a \cdot b$, com $a$ e $b$ **menores**. Pela suposição, os dois são produtos de primos. Junte os dois produtos. $\blacksquare$

O $12$ se apoiou no $3$ e no $4$, e não no $11$.

```conta
A prova em ação, no 60
60 = 6 \cdot 10 | não é primo: parta em dois menores
6 = 2 \cdot 3 | o 6 já estava garantido
10 = 2 \cdot 5 | o 10 também
60 = 2 \cdot 3 \cdot 2 \cdot 5 | junte os dois produtos: só primos
```

## Selos de 4 e de 5

**Todo valor a partir de 12 centavos se paga com selos de 4 e de 5.**

### 1. Quatro começos

$12 = 4 + 4 + 4$, $\ 13 = 4 + 4 + 5$, $\ 14 = 4 + 5 + 5$, $\ 15 = 5 + 5 + 5$

### 2. O passo

Para $n + 1 \ge 16$: tire um selo de 4. Sobra $n - 3 \ge 12$, que já sabemos pagar. Ponha o selo de volta. $\blacksquare$

O apoio está **quatro** degraus abaixo, e por isso foram precisos quatro começos.

```conta
Como pagar 23 centavos
23 - 4 = 19 | tire um selo de 4: sei pagar 19?
19 - 4 = 15 | tire outro: sei pagar 15?
15 = 5 + 5 + 5 | é um dos quatro começos
19 = 5 + 5 + 5 + 4 | ponha um selo de volta
23 = 5 + 5 + 5 + 4 + 4 | e o outro: pronto
```

```conta
O passo, para qualquer $n + 1 \ge 16$
n + 1 - 4 = n - 3 | tire um selo de 4
n - 3 \ge 12 | porque $n + 1 \ge 16$: ainda está na faixa garantida
n - 3 = 4x + 5y | a hipótese forte vale para **todos** os valores de 12 até $n$
n + 1 = 4(x + 1) + 5y | ponha o selo de volta: também se paga $\;\blacksquare$
```

> [!atencao] Quantos começos?
>
> Tantos quantos o passo alcança para trás. Se ele olha dois degraus abaixo (como Fibonacci), prove **dois** casos iniciais. Com um só, o segundo dominó fica em pé.

> [!nao] Mais forte mesmo?
>
> Não: tudo que uma prova, a outra prova. “Forte” é só porque você supõe mais coisas. Pode usar sempre a forte, se quiser.

## Treine

**1.** Para provar algo sobre $a_n = a_{n-1} + a_{n-2}$, quantos casos iniciais?

> [!resposta] Ver a resposta
>
> **Dois**. Para chegar em $a_3$, o passo usa $a_2$ e $a_1$. Com um só começo, $a_2$ ficaria sem apoio.

**2.** Uma barra de chocolate com $n$ quadradinhos é partida até sobrar só quadradinho solto. Prove que são $n - 1$ quebras.

> [!resposta] Ver a resposta
>
> Base: $n = 1$ já é um quadradinho, zero quebras, e $1 - 1 = 0$ ✓.
>
> Passo: a primeira quebra separa em $a$ e $b$, com $a + b = n$. Pela hipótese forte, eles pedem $a - 1$ e $b - 1$.
>
> $$
> 1 + (a - 1) + (b - 1) = a + b - 1
> $$
>
> $$
> = n - 1 \;\blacksquare
> $$

**3.** Que valores **não** se pagam com selos de 3 e 5?

> [!resposta] Ver a resposta
>
> Dá para pagar 3, 5 e 6. Não dá para pagar 1, 2, 4 e **7**.
>
> $8 = 3 + 5$, $9 = 3 + 3 + 3$ e $10 = 5 + 5$: três começos seguidos.
>
> Daí em diante, some um selo de 3: todos.
