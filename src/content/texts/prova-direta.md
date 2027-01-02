> [!definicao]
>
> Para provar $P \to Q$ de forma **direta**: **suponha** $P$ verdadeira e deduza, passo a passo, que $Q$ é verdadeira.

> [!analogia] Seguir a receita
>
> “Se você tem farinha, ovo e leite, então sai panqueca.” Você põe os ingredientes na mesa (a suposição) e segue os passos: mistura, bate, frita. No fim, panqueca. Ninguém pergunta “e se não houver farinha?”. A promessa só fala de quem **tem**.

```figura
titulo: Quadrado de ímpar é ímpar
plano: 0 10 0 6.2
altura: 270
eixos: nenhum
retangulo verde: 0.6 4.6 1 1
retangulo verde: 1.6 4.6 1 1
retangulo verde: 2.6 4.6 1 1
retangulo verde: 3.6 4.6 1 1
retangulo ambar: 4.6 4.6 1 1
retangulo verde: 0.6 3.6 1 1
retangulo verde: 1.6 3.6 1 1
retangulo verde: 2.6 3.6 1 1
retangulo verde: 3.6 3.6 1 1
retangulo ambar: 4.6 3.6 1 1
retangulo verde: 0.6 2.6 1 1
retangulo verde: 1.6 2.6 1 1
retangulo verde: 2.6 2.6 1 1
retangulo verde: 3.6 2.6 1 1
retangulo ambar: 4.6 2.6 1 1
retangulo verde: 0.6 1.6 1 1
retangulo verde: 1.6 1.6 1 1
retangulo verde: 2.6 1.6 1 1
retangulo verde: 3.6 1.6 1 1
retangulo ambar: 4.6 1.6 1 1
retangulo ambar: 0.6 0.6 1 1
retangulo ambar: 1.6 0.6 1 1
retangulo ambar: 2.6 0.6 1 1
retangulo ambar: 3.6 0.6 1 1
retangulo erro: 4.6 0.6 1 1
texto verde: 8 4.6 | 4 × 4: par
texto ambar: 8 3.2 | 4 + 4: par
texto erro: 8 1.8 | sobra 1
```

## O roteiro

### 1. “Suponha que…”

escreva $P$

### 2. Abra a definição

troque a palavra pela conta

### 3. Trabalhe

contas, teoremas já provados

### 4. Feche a definição

volte da conta para a palavra: é $Q$

## Exemplo 1: o quadrado de um ímpar é ímpar

**Suponha** que $n$ é ímpar. Então $n = 2k + 1$, para algum inteiro $k$.

```conta
O quadrado de um ímpar
n^2 = (2k + 1)^2 | troque $n$ por $2k + 1$
= (2k)^2 + 2 \cdot 2k \cdot 1 + 1^2 | quadrado da soma: $a^2 + 2ab + b^2$
= 4k^2 + 4k + 1 | $(2k)^2 = 4k^2$
= 2(2k^2 + 2k) + 1 | ponha 2 em evidência nos dois primeiros: é “dobro mais 1”
```

Com $n = 7$, temos $k = 3$: $2(2 \cdot 9 + 2 \cdot 3) + 1 = 2 \cdot 24 + 1 = 49$ ✓.

$2k^2 + 2k$ é inteiro. Logo $n^2$ é “dobro de um inteiro, mais 1”: **ímpar**. $\blacksquare$

## Exemplo 2: dividir passa adiante

**Se $a$ divide $b$ e $b$ divide $c$, então $a$ divide $c$.**

“Divide” quer dizer: $b = a \cdot m$ e $c = b \cdot n$, com $m$ e $n$ inteiros.

```conta
Um divisor que passa adiante
b = a \cdot m \quad (12 = 3 \cdot 4) | $a$ divide $b$
c = b \cdot n \quad (60 = 12 \cdot 5) | $b$ divide $c$
c = (a \cdot m) \cdot n \quad (60 = (3 \cdot 4) \cdot 5) | troque $b$ pelo que ele vale
= a \cdot (mn) \quad (60 = 3 \cdot 20) | mude os parênteses: $c$ é $a$ vezes um inteiro
```

$mn$ é inteiro, então $a$ divide $c$. $\blacksquare$

> [!atencao] Uma letra para cada um
>
> “Sejam $a$ e $b$ pares: $a = 2k$ e $b = 2k$.” Epa! Isso diz que $a = b$. Cada número ganha a **sua** letra: $a = 2k$ e $b = 2m$.

## Exemplo 3: às vezes se anda de costas

**Para $a, b > 0$: $\frac{a + b}{2} \ge \sqrt{ab}$.**

```conta
O rascunho, de trás para a frente
\frac{a + b}{2} \ge \sqrt{ab} | o que queremos
a + b \ge 2\sqrt{ab} | multiplique por 2
a - 2\sqrt{ab} + b \ge 0 | passe tudo para um lado
(\sqrt{a} - \sqrt{b})^2 \ge 0 | é um quadrado perfeito: **sempre** verdade
```

Agora escreva a prova **para a frente**, na ordem que vale:

```conta
A prova
(\sqrt{a} - \sqrt{b})^2 \ge 0 | nenhum quadrado é negativo
(\sqrt{a})^2 - 2\sqrt{a}\sqrt{b} + (\sqrt{b})^2 \ge 0 | abra o quadrado da diferença
a - 2\sqrt{ab} + b \ge 0 | $(\sqrt{a})^2 = a$, e as raízes se juntam
a + b \ge 2\sqrt{ab} | some $2\sqrt{ab}$ dos dois lados
\frac{a + b}{2} \ge \sqrt{ab} | divida por 2, que é positivo $\;\blacksquare$
```

Com $a = 4$ e $b = 16$: a média é $10$, e $\sqrt{64} = 8$. De fato, $10 \ge 8$.

> [!sim] Rascunho e prova são coisas diferentes
>
> No rascunho vale tudo: andar para trás, desenhar, testar. Na versão final, cada passo sai do anterior.

## Treine

**1.** Prove que a soma de dois ímpares é par.

> [!resposta] Ver a resposta
>
> $a = 2k + 1$ e $b = 2m + 1$, cada um com a sua letra.
>
> $$
> a + b = 2k + 2m + 2
> $$
>
> $$
> = 2(k + m + 1)
> $$
>
> É o dobro de um inteiro: **par**. Exemplo: $7 + 5 = 12$.

**2.** Prove que a soma de três inteiros seguidos é múltipla de 3.

> [!resposta] Ver a resposta
>
> Chame o primeiro de $n$.
>
> $$
> n + (n + 1) + (n + 2) = 3n + 3
> $$
>
> $$
> = 3(n + 1)
> $$
>
> É **3 vezes o do meio**. Exemplo: $4 + 5 + 6 = 15 = 3 \cdot 5$.

**3.** Prove que, se $a$ divide $b$ e $a$ divide $c$, então $a$ divide $b + c$.

> [!resposta] Ver a resposta
>
> $b = am$ e $c = an$.
>
> $b + c = am + an = a(m + n)$.
>
> É $a$ vezes um inteiro: $a$ divide a soma. Exemplo: 3 divide 6 e 15, e $21 = 3 \cdot 7$.
