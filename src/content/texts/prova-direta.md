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

$$
n^2 = (2k + 1)^2 = 4k^2 + 4k + 1 = 2(2k^2 + 2k) + 1
$$

$2k^2 + 2k$ é inteiro. Logo $n^2$ é “dobro de um inteiro, mais 1”: **ímpar**. $\blacksquare$

## Exemplo 2: dividir passa adiante

**Se $a$ divide $b$ e $b$ divide $c$, então $a$ divide $c$.**

“Divide” quer dizer: $b = a \cdot m$ e $c = b \cdot n$, com $m$ e $n$ inteiros.

$$
c = b \cdot n = (a \cdot m) \cdot n = a \cdot (mn)
$$

$mn$ é inteiro, então $a$ divide $c$. $\blacksquare$

> [!atencao] Uma letra para cada um
>
> “Sejam $a$ e $b$ pares: $a = 2k$ e $b = 2k$.” Epa! Isso diz que $a = b$. Cada número ganha a **sua** letra: $a = 2k$ e $b = 2m$.

## Exemplo 3: às vezes se anda de costas

**Para $a, b > 0$: $\frac{a + b}{2} \ge \sqrt{ab}$.**

De onde partir? No rascunho, comece pelo **fim** e simplifique: $a + b \ge 2\sqrt{ab}$, ou seja, $(\sqrt{a} - \sqrt{b})^2 \ge 0$. Isso é sempre verdade!

Agora escreva a prova **para a frente**: como $(\sqrt{a} - \sqrt{b})^2 \ge 0$, temos $a - 2\sqrt{ab} + b \ge 0$, e daí $\frac{a + b}{2} \ge \sqrt{ab}$. $\blacksquare$

> [!sim] Rascunho e prova são coisas diferentes
>
> No rascunho vale tudo: andar para trás, desenhar, testar. Na versão final, cada passo sai do anterior.

## Treine

**1.** Prove que a soma de dois ímpares é par.

> [!resposta] Ver a resposta
>
> $a = 2k + 1$ e $b = 2m + 1$. Soma: $2k + 2m + 2 = 2(k + m + 1)$, par.

**2.** Prove que a soma de três inteiros seguidos é múltipla de 3.

> [!resposta] Ver a resposta
>
> $n + (n + 1) + (n + 2) = 3n + 3 = 3(n + 1)$

**3.** Prove que, se $a$ divide $b$ e $a$ divide $c$, então $a$ divide $b + c$.

> [!resposta] Ver a resposta
>
> $b = am$ e $c = an$. Então $b + c = a(m + n)$.
