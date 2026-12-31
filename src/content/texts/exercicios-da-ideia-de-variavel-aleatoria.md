> [!analogia] O placar do sorteio
>
> A bola parou na casa vermelha 7. Para o seu bolso, o que importa é um **número**: ganhei 35 ou perdi 1. Variável aleatória é esse placar: uma regra que olha o que o acaso fez e escreve um número. Depois disso dá para somar, tirar média e desenhar.

```figura
titulo: A área é a chance
plano: -0.3 2.4 -0.2 1.3
controle: a 0 2 1 0.1
leitura: chance de ficar até {a}: {a^2/4}
area ambar: x/2 0 a
curva verde: x/2 0 2
segmento verde: 2 0 2 1
```

## Fácil

**1.** O número de carros em um estacionamento é discreto ou contínuo?

> [!resposta] Ver a resolução
>
> **Discreto**: conta-se.

**2.** E o peso de uma maçã?

> [!resposta] Ver a resolução
>
> **Contínuo**: mede-se, e entre dois pesos sempre cabe outro.

**3.** $X$ vale 1, 2 ou 3, com chances 0,2, 0,5 e $c$. Quanto é $c$?

> [!resposta] Ver a resolução
>
> Somam 1: $0,3$.

**4.** Nessa variável, quanto é $P(X \le 2)$?

> [!resposta] Ver a resolução
>
> $0,2 + 0,5 = 0,7$

**5.** $X$ é contínua. Quanto é $P(X = 3)$?

> [!resposta] Ver a resolução
>
> **Zero**: um ponto não tem área.

## Médio

**6.** Duas moedas, $X$ = número de caras. Escreva a distribuição.

> [!resposta] Ver a resolução
>
> $P(0) = \frac{1}{4}$, $P(1) = \frac{1}{2}$, $P(2) = \frac{1}{4}$

**7.** Na densidade do desenho, $f(x) = \frac{x}{2}$ de 0 a 2, confira a área e ache $P(X < 1)$.

> [!resposta] Ver a resolução
>
> Triângulo de base 2 e altura 1: área 1.
>
> Até 1: base 1, altura $\frac{1}{2}$: $\frac{1}{4}$.

**8.** $F(2) = 0,3$ e $F(5) = 0,9$. Quanto é $P(2 < X \le 5)$? E $P(X > 5)$?

> [!resposta] Ver a resolução
>
> $0,9 - 0,3 = 0,6$ e $1 - 0,9 = 0,1$.

**9.** Uma densidade pode valer 3 em algum ponto?

> [!resposta] Ver a resolução
>
> **Pode**: a altura não é chance, a **área** é. $f = 3$ em um intervalo de largura $\frac{1}{3}$ tem área 1.

**10.** $P(X = k) = ck$ para $k = 1, 2, 3, 4$. Ache $c$ e $P(X \ge 3)$.

> [!resposta] Ver a resolução
>
> $c(1 + 2 + 3 + 4) = 1$: $c = \frac{1}{10}$.
>
> $\frac{3 + 4}{10} = 0,7$

## Difícil

**11.** $f(x) = cx^2$ de 0 a 3. Ache $c$ e $P(X > 2)$.

> [!resposta] Ver a resolução
>
> $\int_0^3 cx^2\,dx = 9c = 1$: $c = \frac{1}{9}$.
>
> $\int_2^3 \frac{x^2}{9}\,dx = \frac{27 - 8}{27} = \frac{19}{27}$

**12.** Ache a acumulada de $f(x) = \frac{x}{2}$ em $[0, 2]$ e a mediana.

> [!resposta] Ver a resolução
>
> $F(x) = \int_0^x \frac{t}{2}\,dt = \frac{x^2}{4}$.
>
> $\frac{x^2}{4} = \frac{1}{2}$: $x = \sqrt{2} \approx 1,41$.

**13.** $F(x) = 1 - e^{-2x}$ para $x \ge 0$. Ache a densidade e $P(X > 1)$.

> [!resposta] Ver a resolução
>
> Derive: $f(x) = 2e^{-2x}$.
>
> $P(X > 1) = e^{-2} \approx 13,5\%$

**14.** Dois dados, $M$ = o **maior**. Ache $P(M = 4)$.

> [!resposta] Ver a resolução
>
> $P(M \le 4) = \left(\frac{4}{6}\right)^2 = \frac{16}{36}$ e $P(M \le 3) = \frac{9}{36}$.
>
> Diferença: $\frac{7}{36}$. A acumulada foi o caminho mais curto.

**15.** Uma moeda é jogada até sair cara. $X$ = número de lançamentos. Escreva $P(X = k)$ e confira que soma 1.

> [!resposta] Ver a resolução
>
> $k - 1$ coroas e uma cara: $\frac{1}{2^k}$.
>
> $\frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \cdots = 1$: infinitos valores e, mesmo assim, uma tabela certa.

## Muito difícil

**16.** Um ponto cai ao acaso em um disco de raio 1. $R$ = distância ao centro. Ache a acumulada, a densidade e a mediana.

> [!resposta] Ver a resolução
>
> $P(R \le r) = \frac{\pi r^2}{\pi} = r^2$.
>
> $f(r) = 2r$: longe do centro há mais espaço.
>
> Mediana: $r^2 = \frac{1}{2}$, $r \approx 0,71$, e não $0,5$.

**17.** Para que valores de $c$ a função $f(x) = \dfrac{c}{x^2}$, de 1 ao infinito, é uma densidade? E $\dfrac{c}{x}$?

> [!resposta] Ver a resolução
>
> $\int_1^{\infty} \frac{c}{x^2}\,dx = c$: serve com $c = 1$.
>
> $\int_1^{\infty} \frac{c}{x}\,dx$ é infinita: **nenhum** $c$ conserta.
>
> Uma cauda tem de cair depressa o bastante.

**18.** Um semáforo tem 40% de chance de estar verde (espera zero). Se não, a espera é uniforme de 0 a 60 s. Desenhe $F$ em palavras. A variável é discreta ou contínua?

> [!resposta] Ver a resolução
>
> $F$ salta de 0 a $0,4$ em $x = 0$ e depois sobe em reta até 1, em 60.
>
> **Nem uma nem outra**: tem um ponto com peso e um pedaço contínuo. A acumulada descreve as duas partes de uma vez.

**19.** $U$ é uniforme em $[0, 1]$. Mostre que $X = F^{-1}(U)$ tem acumulada $F$. Sorteie com isso de $F(x) = 1 - e^{-x}$.

> [!resposta] Ver a resolução
>
> $P(F^{-1}(U) \le x) = P(U \le F(x)) = F(x)$, porque $F$ cresce.
>
> Resolva $u = 1 - e^{-x}$: $x = -\ln(1 - u)$.
>
> De um sorteio simples saem todos os outros. É como os computadores fazem.

**20.** $X$ não tem memória: $P(X > s + t \mid X > s) = P(X > t)$. Mostre que a cauda é exponencial.

> [!resposta] Ver a resolução
>
> Seja $G(t) = P(X > t)$. A condição diz $G(s + t) = G(s)\,G(t)$.
>
> Derive em $s$, no zero: $G'(t) = G'(0)\,G(t)$.
>
> Solução: $G(t) = e^{-\lambda t}$, com $\lambda = -G'(0)$. Não ter memória **obriga** a fórmula.

## Errou algum? Volte aqui

- **1, 2 e 18:** [O que é uma variável aleatória](/conceitos/variavel-aleatoria)
- **3, 4, 6, 10 e 15:** [Distribuição de uma variável discreta](/conceitos/distribuicao-de-uma-variavel-discreta)
- **5, 7, 9, 11 e 17:** [Função densidade](/conceitos/funcao-densidade)
- **8, 12, 13, 14, 16, 19 e 20:** [Função de distribuição acumulada](/conceitos/funcao-de-distribuicao-acumulada)
