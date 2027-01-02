> [!analogia] A bolinha entre os pinos
>
> Solte uma bolinha em uma tábua de pinos. Em cada pino, ela vai para a esquerda ou para a direita. Quantos trajetos levam a cada canaleta? No canto, só um. No meio, muitos. Escreva os números embaixo e aparece o triângulo de Pascal: ele é um mapa de **quantos caminhos chegam aqui**.

```figura
titulo: Um caminho em 4 por 3
plano: -0.5 5 -0.5 3.5
altura: igual
tracejado neutro: 0 1 4 1
tracejado neutro: 0 2 4 2
tracejado neutro: 0 3 4 3
tracejado neutro: 1 0 1 3
tracejado neutro: 2 0 2 3
tracejado neutro: 3 0 3 3
tracejado neutro: 4 0 4 3
seta verde: 0 0 1 0
seta ambar: 1 0 1 1
seta verde: 1 1 2 1
seta verde: 2 1 3 1
seta ambar: 3 1 3 2
seta ambar: 3 2 3 3
seta verde: 3 3 4 3
ponto lilas: 0 0
ponto lilas: 4 3
```

## Um exercício feito do começo ao fim

Um termo que não está na lista: **ache o coeficiente de $x^3$ em $(x + 3)^5$.**

```conta
De onde sai cada termo do binômio
(x + 3)(x + 3)(x + 3)(x + 3)(x + 3) | são 5 parênteses; de cada um sai um $x$ **ou** um 3
\text{3 vezes } x, \quad \text{2 vezes } 3 | para dar $x^3$, três parênteses dão $x$, e os outros dois dão 3
\binom{5}{2} = \frac{5 \cdot 4}{2} = 10 | quantos jeitos de escolher os dois que dão 3
3^2 = 9 | cada escolha traz os dois 3 multiplicados
10 \cdot 9 = 90 | o termo é $90x^3$
```

## Fácil

**1.** Escreva a linha 4 do triângulo de Pascal.

> [!resposta] Ver a resolução
>
> Cada número é a soma dos dois de cima, e as pontas são 1.
>
> A linha 3 é $1\ \ 3\ \ 3\ \ 1$. Some os vizinhos: $1 + 3 = 4$, $\ 3 + 3 = 6$ e $3 + 1 = 4$.
>
> $$
> 1 \quad 4 \quad 6 \quad 4 \quad 1
> $$
>
> A contagem das linhas começa no zero. Prova real: a soma é 16, que é $2^4$.

**2.** Abra $(x + 1)^3$.

> [!resposta] Ver a resolução
>
> Os coeficientes são a linha 3 do triângulo: $1, 3, 3, 1$. O expoente de $x$ desce de 3 a 0:
>
> $$
> x^3 + 3x^2 + 3x + 1
> $$
>
> Prova real em $x = 1$: $(1 + 1)^3 = 8$ e $1 + 3 + 3 + 1 = 8$.

**3.** Em uma grade de 2 por 2, só para a direita e para cima, quantos caminhos há?

> [!resposta] Ver a resolução
>
> Todo caminho tem 4 passos: 2 para a direita (D) e 2 para cima (C). Um caminho é uma palavra com essas letras.
>
> Escolha em quais passos sobe:
>
> $$
> \binom{4}{2} = \frac{4 \cdot 3}{2} = 6
> $$
>
> São DDCC, DCDC, DCCD, CDDC, CDCD e CCDD.

**4.** Quanto soma a linha 6?

> [!resposta] Ver a resolução
>
> A linha 6 é $1, 6, 15, 20, 15, 6, 1$. Some: $1 + 6 + 15 + 20 + 15 + 6 + 1 = 64$.
>
> Dá $2^6$. O motivo: ela conta os grupos de cada tamanho, e cada um dos 6 elementos entra ou não, 2 opções cada.

**5.** $\binom{8}{3} = 56$ e $\binom{8}{4} = 70$. Quanto é $\binom{9}{4}$?

> [!resposta] Ver a resolução
>
> No triângulo, cada número é a soma dos dois de cima:
>
> $$
> \binom{9}{4} = \binom{8}{3} + \binom{8}{4} = 56 + 70 = 126
> $$
>
> O motivo: nos grupos de 4 entre 9 pessoas, ou a última entra (faltam 3 entre 8), ou não entra (são 4 entre 8).

## Médio

**6.** Quantos caminhos há na grade de 4 por 3 do desenho?

> [!resposta] Ver a resolução
>
> São 4 passos para a direita e 3 para cima, 7 ao todo. Escolha os 3 que sobem:
>
> $$
> \binom{7}{3} = \frac{7 \cdot 6 \cdot 5}{3 \cdot 2 \cdot 1} = \frac{210}{6} = 35
> $$

**7.** Ache o coeficiente de $x^4$ em $(x + 2)^6$.

> [!resposta] Ver a resolução
>
> Para sair $x^4$, quatro dos seis parênteses dão $x$ e dois dão 2.
>
> Escolha os dois: $\binom{6}{2} = 15$. Cada escolha traz $2^2 = 4$.
>
> $$
> 15 \cdot 4 = 60
> $$

**8.** Abra $(2x - 1)^4$.

> [!resposta] Ver a resolução
>
> Use a linha 4, $1, 4, 6, 4, 1$, com $a = 2x$ e $b = -1$:
>
> $1 \cdot (2x)^4 = 16x^4$. $\ 4 \cdot (2x)^3 \cdot (-1) = -32x^3$. $\ 6 \cdot (2x)^2 \cdot 1 = 24x^2$. $\ 4 \cdot 2x \cdot (-1) = -8x$. $\ 1 \cdot 1 = 1$.
>
> $$
> 16x^4 - 32x^3 + 24x^2 - 8x + 1
> $$
>
> Os sinais se alternam porque $(-1)$ muda de sinal a cada potência. Prova real em $x = 1$: $1^4 = 1$ e $16 - 32 + 24 - 8 + 1 = 1$.

**9.** Na grade 4 por 3, quantos caminhos passam pelo ponto $(2, 1)$?

> [!resposta] Ver a resolução
>
> Passar por $(2, 1)$ é fazer dois caminhos, um depois do outro.
>
> **Até lá:** 3 passos, 1 para cima: $\binom{3}{1} = 3$.
>
> **De lá a $(4, 3)$:** faltam 2 para a direita e 2 para cima: $\binom{4}{2} = 6$.
>
> $$
> 3 \cdot 6 = 18
> $$
>
> Dos 35 caminhos, 18 passam ali.

**10.** Calcule $\dbinom{7}{3, 2, 2}$. O que esse número conta?

> [!resposta] Ver a resolução
>
> O fatorial de cima sobre os de baixo:
>
> $$
> \frac{7!}{3! \cdot 2! \cdot 2!} = \frac{5040}{6 \cdot 2 \cdot 2} = 210
> $$
>
> **O que conta:** repartir 7 pessoas em equipes de 3, 2 e 2 com nome. Por etapas: $\binom{7}{3} = 35$ para a primeira, $\binom{4}{2} = 6$ para a segunda, e o resto na terceira. $35 \cdot 6 = 210$.

## Difícil

**11.** Ache o termo sem $x$ de $\left(x^2 + \dfrac{1}{x}\right)^6$.

> [!resposta] Ver a resolução
>
> De cada um dos 6 parênteses sai $x^2$ ou $\frac{1}{x}$. Se $k$ deles dão $\frac{1}{x}$, os outros $6 - k$ dão $x^2$:
>
> $$
> \binom{6}{k} x^{2(6 - k)} \cdot x^{-k} = \binom{6}{k} x^{12 - 3k}
> $$
>
> Sem $x$ é expoente zero: $12 - 3k = 0$, então $k = 4$.
>
> $$
> \binom{6}{4} = \binom{6}{2} = 15
> $$
>
> Prova real: dois $x^2$ e quatro $\frac{1}{x}$ dão $x^4 \cdot \frac{1}{x^4} = 1$.

**12.** Quanto é $\binom{10}{0} - \binom{10}{1} + \binom{10}{2} - \cdots + \binom{10}{10}$?

> [!resposta] Ver a resolução
>
> É o binômio com $a = 1$ e $b = -1$. As potências de $-1$ fazem os sinais alternarem:
>
> $$
> (1 - 1)^{10} = \binom{10}{0} - \binom{10}{1} + \cdots + \binom{10}{10}
> $$
>
> O lado esquerdo é $0^{10} = 0$.
>
> Passe os negativos: os grupos de tamanho **par** são tantos quantos os de tamanho **ímpar**, $512$ de cada.
>
> Confira na linha 4: $1 - 4 + 6 - 4 + 1 = 0$.

**13.** Na grade 4 por 3, quantos caminhos **não** passam pelo ponto $(2, 1)$ nem pelo $(3, 2)$?

> [!resposta] Ver a resolução
>
> Conte todos, 35, e tire os que passam por algum dos dois pontos.
>
> **Por $(2, 1)$:** 18, do exercício 9.
>
> **Por $(3, 2)$:** até lá, 5 passos com 2 para cima, $\binom{5}{2} = 10$. Dali, 1 para cada lado, 2 caminhos. Total 20.
>
> **Pelos dois**, contados duas vezes: até $(2, 1)$, 3; de lá a $(3, 2)$, 2; dali ao fim, 2. Total 12.
>
> Passam por algum: $18 + 20 - 12 = 26$. Não passam por nenhum:
>
> $$
> 35 - 26 = 9
> $$

**14.** Use o binômio para calcular $1,01^{10}$ com quatro casas.

> [!resposta] Ver a resolução
>
> Escreva $1,01 = 1 + 0,01$ e use a linha 10: $1, 10, 45, 120, \ldots$
>
> $10 \cdot 0,01 = 0,1$. $\ 45 \cdot 0,01^2 = 45 \cdot 0,0001 = 0,0045$. $\ 120 \cdot 0,01^3 = 0,00012$.
>
> O próximo, $210 \cdot 0,01^4 = 0,0000021$, não mexe na quarta casa. Pare.
>
> $$
> 1 + 0,1 + 0,0045 + 0,00012 \approx 1,1046
> $$
>
> É o que 1% ao mês faz em 10 meses: $10,46\%$, e não 10%.

**15.** Some $\binom{3}{3} + \binom{4}{3} + \binom{5}{3} + \cdots + \binom{9}{3}$.

> [!resposta] Ver a resolução
>
> Troque a primeira parcela: $\binom{3}{3} = 1 = \binom{4}{4}$. Agora use a regra dos dois de cima, em fila.
>
> $\binom{4}{4} + \binom{4}{3} = \binom{5}{4}$. Junte o próximo: $\binom{5}{4} + \binom{5}{3} = \binom{6}{4}$. E assim até o fim:
>
> $$
> \binom{9}{4} + \binom{9}{3} = \binom{10}{4} = 210
> $$
>
> Prova real: $1 + 4 + 10 + 20 + 35 + 56 + 84 = 210$. No triângulo, o desenho parece um taco de hóquei.

## Muito difícil

**16.** Mostre, contando de dois jeitos, que $\binom{n}{0}^2 + \binom{n}{1}^2 + \cdots + \binom{n}{n}^2 = \binom{2n}{n}$.

> [!resposta] Ver a resolução
>
> Conte os caminhos de uma grade $n$ por $n$, do canto $(0, 0)$ ao canto $(n, n)$.
>
> **Direto:** $2n$ passos, $n$ para cima: $\binom{2n}{n}$.
>
> **Passando pelo meio.** Depois de $n$ passos, o caminho está na diagonal que liga os outros dois cantos. Se subiu $k$ vezes, chegou ali de $\binom{n}{k}$ jeitos.
>
> Dali ao fim faltam $n$ passos, com $n - k$ para cima: $\binom{n}{n - k} = \binom{n}{k}$ jeitos.
>
> Por esse ponto passam $\binom{n}{k}^2$ caminhos. Some em todos os pontos, de $k = 0$ a $n$: é a soma dos quadrados.
>
> As duas contagens falam dos mesmos caminhos, então são iguais. Com $n = 2$: $1 + 4 + 1 = 6 = \binom{4}{2}$.

**17.** Some $1\binom{n}{1} + 2\binom{n}{2} + 3\binom{n}{3} + \cdots + n\binom{n}{n}$.

> [!resposta] Ver a resolução
>
> Conte os times com **capitão**, tirados de $n$ pessoas, de qualquer tamanho.
>
> **Pelo tamanho.** Um time de $k$ pessoas: $\binom{n}{k}$ jeitos, e $k$ escolhas para o capitão. Some em $k$: é a soma do enunciado.
>
> **Pelo capitão.** Escolha primeiro o capitão: $n$. Cada uma das outras $n - 1$ pessoas entra ou não: $2^{n - 1}$.
>
> $$
> n \cdot 2^{n - 1}
> $$
>
> São a mesma coisa. Com $n = 3$: $1 \cdot 3 + 2 \cdot 3 + 3 \cdot 1 = 12$, e $3 \cdot 4 = 12$.

**18.** Em uma grade de 4 por 4, quantos caminhos nunca passam **acima** da diagonal?

> [!resposta] Ver a resolução
>
> Ao todo há $\binom{8}{4} = 70$ caminhos. Conte os **ruins**, que sobem acima da diagonal.
>
> Um caminho ruim toca a linha $y = x + 1$. No primeiro toque, **reflita** o começo dele nessa linha, trocando direita por cima. O começo passa a sair de $(-1, 1)$, e o fim continua em $(4, 4)$.
>
> De $(-1, 1)$ a $(4, 4)$ são 5 para a direita e 3 para cima: $\binom{8}{3} = 56$. E todo caminho desses cruza a linha, então a troca funciona nos dois sentidos.
>
> $$
> 70 - 56 = 14
> $$
>
> É um número de Catalan. Confira em 2 por 2: $\binom{4}{2} - \binom{4}{1} = 6 - 4 = 2$.

**19.** Pinte de preto os números ímpares das linhas 0 a 7 do triângulo. Quantos são? E nas linhas 0 a 63?

> [!resposta] Ver a resolução
>
> Escreva $n$ em binário. A linha $n$ tem $2^u$ ímpares, com $u$ a quantidade de uns. Por exemplo, $5 = 101$ tem $u = 2$: a linha $1, 5, 10, 10, 5, 1$ tem 4 ímpares.
>
> **Linhas 0 a 7:** são todos os números de 3 bits. Para cada bit, o 0 contribui com 1 e o 1 contribui com 2: some $1 + 2 = 3$ por bit.
>
> $$
> 3 \cdot 3 \cdot 3 = 27
> $$
>
> O total de números é $1 + 2 + \cdots + 8 = 36$.
>
> **Linhas 0 a 63:** 6 bits, $3^6 = 729$, de $\frac{64 \cdot 65}{2} = 2.080$. Só 35%.
>
> Quanto mais linhas, menor a fração. O desenho vira o triângulo de **Sierpinski**, um fractal.

**20.** Ache o coeficiente de $x^5$ em $(1 + x + x^2)^5$.

> [!resposta] Ver a resolução
>
> De cada um dos 5 parênteses sai $1$, $x$ ou $x^2$. Seja $b$ o número de $x$ e $c$ o de $x^2$. O expoente é $b + 2c = 5$, e $b + c \le 5$.
>
> $c = 0$, $b = 5$: todos dão $x$. **1** jeito.
>
> $c = 1$, $b = 3$, e sobra um 1: arrume 1, $x$, $x$, $x$, $x^2$ em fila, $\frac{5!}{1!\,3!\,1!} =$ **20**.
>
> $c = 2$, $b = 1$, e sobram dois 1: $\frac{5!}{2!\,1!\,2!} =$ **30**.
>
> $c = 3$ passaria de 5. Total: $1 + 20 + 30 =$ **51**.

## Errou algum? Volte aqui

- **1, 4, 5, 12, 15, 17 e 19:** [Triângulo de Pascal](/conceitos/triangulo-de-pascal)
- **2, 7, 8, 11 e 14:** [Binômio de Newton](/conceitos/binomio-de-newton)
- **3, 6, 9, 13, 16 e 18:** [Contar caminhos em uma grade](/conceitos/contar-caminhos-em-uma-grade)
- **10 e 20:** [Coeficiente multinomial](/conceitos/coeficiente-multinomial)
