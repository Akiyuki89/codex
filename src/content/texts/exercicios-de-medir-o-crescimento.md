> [!analogia] O salário em dobro
>
> Um emprego paga um milhão por dia. O outro, um centavo no primeiro dia, e **o dobro** a cada dia. No dia 10, o segundo recebeu R\$ 5,12, e todos riem dele. No dia 30, são mais de R\$ 5 milhões. Quem cresce mais ganha; só não se sabe **quando** quem olha para o dia 10.

## Um exercício feito do começo ao fim

Uma recorrência que não está na lista: **resolva $T(n) = 9T(n/3) + n$, com $T(1) = 1$, somando por andares.**

```conta
A árvore, andar por andar
n | o andar 0: a chamada de fora gasta $n$
9 \cdot \frac{n}{3} = 3n | o andar 1: nove chamadas, cada uma gastando um terço
9^k \cdot \frac{n}{3^k} = 3^k n | o andar $k$: cada andar custa o triplo do de cima
k = \log_3 n | o último andar: quando $n$ dividido por $3^k$ chega a 1
3^k n = n \cdot n = n^2 | o custo do último andar, porque $3^{\log_3 n} = n$
\Theta(n^2) | com custos que triplicam, o último andar manda na soma
\log_3 9 = 2 > 1 | prova real pelo teorema: $2$ passa do expoente de $n$, e o resultado é $n^2$
```

## Fácil

**1.** Qual a ordem teta de $4n^2 + 100n$?

> [!resposta] Ver a resolução
>
> Para $n$ grande, o termo de maior potência manda. Em $n = 1000$: $4n^2 = 4.000.000$ e $100n = 100.000$.
>
> A ordem larga as constantes: $\Theta(n^2)$.

**2.** Quem cresce mais: $n$ ou $\log n$?

> [!resposta] Ver a resolução
>
> O $\log n$ só sobe 1 quando $n$ dobra. Em $n = 1.000.000$, $\log_2 n \approx 20$.
>
> Quem cresce mais é **$n$**, e com folga.

**3.** $5n = O(n^2)$?

> [!resposta] Ver a resolução
>
> O $O$ quer dizer “não passa de um múltiplo de”. $5n \le 5n^2$ para $n \ge 1$.
>
> **Sim**: o $O$ é só um teto, e pode ser folgado. O teto justo seria $O(n)$.

**4.** Quem cresce mais: $2^n$ ou $n^{50}$?

> [!resposta] Ver a resolução
>
> Cada vez que $n$ aumenta 1, $2^n$ dobra. Já $n^{50}$ é multiplicado por $\left(1 + \frac{1}{n}\right)^{50}$, que vai para perto de 1.
>
> **$2^n$** ganha, mesmo que demore: a ultrapassagem é perto de $n = 439$.

**5.** Em $T(n) = 4T(n/2) + n$, quem são $a$, $b$ e $d$?

> [!resposta] Ver a resolução
>
> A forma é $T(n) = a\,T(n/b) + n^d$. Compare:
>
> $a = 4$ chamadas, cada uma com $n$ dividido por $b = 2$, e um trabalho de fora $n^1$: $d = 1$.
>
> **4, 2 e 1**.

## Médio

**6.** Resolva $T(n) = 4T(n/2) + n$.

> [!resposta] Ver a resolução
>
> Compare $\log_b a$ com $d$: $\log_2 4 = 2$, porque $2^2 = 4$. E $2 > 1$.
>
> As chamadas ganham do trabalho de fora, e a ordem é $n^{\log_b a}$:
>
> $$
> \Theta(n^2)
> $$

**7.** Resolva $T(n) = 2T(n/2) + n$.

> [!resposta] Ver a resolução
>
> $\log_2 2 = 1$, e $d = 1$: **empate**.
>
> Cada andar da árvore custa o mesmo, $n$: duas metades de $\frac{n}{2}$, quatro quartos de $\frac{n}{4}$. São $\log_2 n$ andares.
>
> $$
> \Theta(n\log n)
> $$

**8.** Resolva $T(n) = 3T(n/4) + n$.

> [!resposta] Ver a resolução
>
> $\log_4 3 \approx 0,79$, porque $4^{0,79} \approx 3$. É menor que $d = 1$.
>
> O trabalho de fora ganha: os andares custam $n$, $\frac{3}{4}n$, $\frac{9}{16}n$… cada vez menos. A soma não passa de $4n$.
>
> $$
> \Theta(n)
> $$

**9.** $3^n = O(2^n)$?

> [!resposta] Ver a resolução
>
> Para haver teto, $\frac{3^n}{2^n}$ teria de ficar abaixo de alguma constante.
>
> $$
> \frac{3^n}{2^n} = 1,5^n
> $$
>
> Isso cresce sem parar: em $n = 20$ já passa de 3.000.
>
> **Não**. Em exponenciais, trocar a base muda a ordem.

**10.** Ponha em ordem: $n^3$, $n \log n$, $1,1^n$, $\sqrt n$, $\log n$.

> [!resposta] Ver a resolução
>
> A hierarquia: logaritmos, depois potências (da menor para a maior), depois exponenciais.
>
> $\sqrt n = n^{0,5}$; $\ n\log n$ fica entre $n$ e $n^2$; $\ 1,1^n$ é exponencial, mesmo com base tão perto de 1.
>
> $$
> \log n \prec \sqrt n \prec n\log n \prec n^3 \prec 1,1^n
> $$

## Difícil

**11.** Prove que $n^2 + 5n + 6 = O(n^2)$, achando $c$ e $n_0$.

> [!resposta] Ver a resolução
>
> Quer-se um $c$ com $n^2 + 5n + 6 \le c\,n^2$ a partir de algum $n_0$.
>
> Para $n \ge 1$, multiplicar por $n$ não diminui:
>
> $5n \le 5n^2$ e $6 \le 6n^2$.
>
> Some:
>
> $$
> n^2 + 5n + 6 \le n^2 + 5n^2 + 6n^2 = 12n^2
> $$
>
> Serve **$c = 12$, $n_0 = 1$**. $\blacksquare$
>
> Confira em $n = 1$: $12 \le 12$. Outros pares também servem, como $c = 2$ e $n_0 = 6$.

**12.** Resolva $T(n) = T(n - 1) + n$.

> [!resposta] Ver a resolução
>
> O tamanho diminui 1, e não é dividido: o teorema mestre não serve. Desenrole:
>
> $$
> T(n) = n + (n - 1) + (n - 2) + \cdots + 2 + 1
> $$
>
> É a soma de 1 a $n$:
>
> $$
> \frac{n(n + 1)}{2} = \Theta(n^2)
> $$

**13.** Resolva $T(n) = 8T(n/2) + n^3$.

> [!resposta] Ver a resolução
>
> $\log_2 8 = 3$, porque $2^3 = 8$. E $d = 3$: **empate**.
>
> Cada andar custa o mesmo: oito chamadas de $\left(\frac{n}{2}\right)^3 = \frac{n^3}{8}$ dão $n^3$ de novo. São $\log n$ andares:
>
> $$
> \Theta(n^3\log n)
> $$

**14.** Dobrar $n$ faz um trabalho passar de 10 para 80 segundos, e de 80 para 640. Qual a ordem provável?

> [!resposta] Ver a resolução
>
> Se o tempo é $cn^d$, dobrar $n$ multiplica por $2^d$:
>
> $\frac{80}{10} = 8$ e $\frac{640}{80} = 8$.
>
> $$
> 2^d = 8 \ \Rightarrow\ d = 3
> $$
>
> **$\Theta(n^3)$**, provavelmente. Duas medidas não provam, mas apontam.

**15.** Compare $\log(n!)$ com $n \log n$.

> [!resposta] Ver a resolução
>
> Mostre um teto e um piso da mesma ordem.
>
> **Teto.** $n! = 1 \cdot 2 \cdots n$, e cada fator é no máximo $n$: $n! \le n^n$. Logo $\log(n!) \le n\log n$.
>
> **Piso.** Fique só com a metade maior dos fatores. São $\frac{n}{2}$ fatores, cada um pelo menos $\frac{n}{2}$:
>
> $$
> \log(n!) \ge \frac{n}{2}\log\frac{n}{2}
> $$
>
> Isso é $\frac{n}{2}(\log n - \log 2)$, da ordem de $n\log n$.
>
> Entre os dois: **mesma ordem**, $\Theta(n\log n)$. É por isso que ordenar comparando não pode ser mais rápido que isso.

## Muito difícil

**16.** Um método faz $100n$ contas; o outro, $2n^2$. A partir de que $n$ o primeiro ganha?

> [!resposta] Ver a resolução
>
> Ache onde empatam: $100n = 2n^2$. Divida por $2n$: $n = 50$.
>
> Acima de 50, o quadrado passa: em $n = 100$, $10.000$ contra $20.000$. O primeiro ganha para **$n > 50$**.
>
> Até 50, o de ordem “pior” é melhor: em $n = 10$, $1.000$ contra $200$. A ordem fala do que é grande.

**17.** $T(n) = T(\sqrt n) + 1$. Resolva.

> [!resposta] Ver a resolução
>
> A raiz quadrada divide o **expoente** por 2. Escreva $n = 2^m$: $\sqrt n = 2^{m/2}$.
>
> Com $S(m) = T(2^m)$:
>
> $$
> S(m) = S\left(\frac{m}{2}\right) + 1
> $$
>
> Quantas vezes se divide $m$ por 2 até chegar a 1? $\log_2 m$. Então $S(m) = \Theta(\log m)$.
>
> **Volte:** $m = \log_2 n$, e fica:
>
> $$
> \Theta(\log\log n)
> $$
>
> Com $n = 2^{64}$, são só 6 passos: $64 \to 32 \to 16 \to 8 \to 4 \to 2 \to 1$.

**18.** $T(n) = 2T(n/2) + n\log n$. O teorema de bolso não serve. Some por andares.

> [!resposta] Ver a resolução
>
> **O andar $k$** tem $2^k$ chamadas, cada uma com tamanho $\frac{n}{2^k}$. O custo de cada uma é $\frac{n}{2^k}\log\frac{n}{2^k}$.
>
> Junte as $2^k$: o $2^k$ corta, e o logaritmo da divisão vira diferença (base 2):
>
> $$
> n(\log n - k)
> $$
>
> **Some os andares**, de $k = 0$ a $\log n$. Com $L = \log n$: $n(L + (L - 1) + \cdots + 1 + 0)$.
>
> $$
> n \cdot \frac{L(L + 1)}{2}
> $$
>
> A ordem é $n \cdot L^2$: $\Theta(n\log^2 n)$.
>
> Com $T(1) = 0$ e $n = 4$: $T(2) = 2$ e $T(4) = 2 \cdot 2 + 8 = 12$. Pela fórmula, $4 \cdot \frac{2 \cdot 3}{2} = 12$.

**19.** $T(n) = T(n/3) + T(2n/3) + n$. Resolva pela árvore.

> [!resposta] Ver a resolução
>
> Os pedaços são desiguais, e o teorema não serve. Desenhe a árvore.
>
> **Andar 0:** $n$. **Andar 1:** $\frac{n}{3} + \frac{2n}{3} = n$. Cada pedaço se parte em dois que somam ele mesmo: todo andar completo soma $n$.
>
> **Ramo mais curto:** sempre o terço. Chega a 1 em $\log_3 n$ andares. Até ali, todos estão completos: custo de pelo menos $n\log_3 n$.
>
> **Ramo mais longo:** sempre os dois terços. Dura $\log_{3/2} n$ andares, e nenhum passa de $n$: custo de no máximo $n\log_{3/2} n$.
>
> Trocar a base do logaritmo só multiplica por uma constante. Piso e teto têm a mesma ordem:
>
> $$
> \Theta(n\log n)
> $$
>
> Dividir torto custa quase o mesmo que dividir ao meio.

**20.** $f(n) = n^{\log n}$ cresce mais que toda potência $n^k$ e menos que $2^n$? Prove.

> [!resposta] Ver a resolução
>
> Compare com um lado de cada vez, pela razão.
>
> **Contra $n^k$**, com $k$ fixo:
>
> $$
> \frac{n^{\log n}}{n^k} = n^{\log n - k}
> $$
>
> O expoente $\log n - k$ cresce sem parar: a razão vai a infinito. $f$ cresce **mais** que toda potência.
>
> **Contra $2^n$.** Escreva $f$ com base 2: $n = 2^{\log n}$, então $n^{\log n} = 2^{(\log n)^2}$ (log na base 2).
>
> $$
> \frac{f(n)}{2^n} = 2^{(\log n)^2 - n}
> $$
>
> Qual é maior, $(\log n)^2$ ou $n$? Com $n = 2^{10} = 1024$: 100 contra 1024. Com $n = 2^{20}$: 400 contra um milhão. O expoente vai a $-\infty$, e a razão, a zero. $f$ cresce **menos** que $2^n$. $\blacksquare$
>
> Há mundos entre as potências e a exponencial.

## Errou algum? Volte aqui

- **1, 3, 9, 11 e 16:** [Notações O, Ômega e Teta](/conceitos/notacao-o-omega-e-teta)
- **2, 4, 10, 14, 15 e 20:** [Comparar crescimentos](/conceitos/comparar-crescimentos)
- **5, 6, 7, 8 e 13:** [Teorema mestre](/conceitos/teorema-mestre)
- **12 e 17:** [Desenrolar uma recorrência](/conceitos/desenrolar-uma-recorrencia)
- **18 e 19:** [Recorrências de dividir para conquistar](/conceitos/recorrencias-de-dividir-para-conquistar)
