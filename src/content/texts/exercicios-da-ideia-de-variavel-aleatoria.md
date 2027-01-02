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

## Um exercício feito do começo ao fim

Uma variável que não está na lista: **$X$ tem densidade $f(x) = c(2 - x)$ de 0 a 2, e zero fora. Ache $c$ e a chance de $X$ passar de 1.**

```conta
Primeiro a área toda, depois a área pedida
\int_0^2 c(2 - x)\,dx = 1 | a área embaixo da densidade é a chance total: tem de dar 1
c\left[2x - \frac{x^2}{2}\right]_0^2 = 1 | a primitiva de 2 é $2x$, e a de $x$ é $\frac{x^2}{2}$
c(4 - 2) = 1 \ \Rightarrow\ c = \frac{1}{2} | no 2 dá $4 - 2$; no 0 dá zero
P(X > 1) = \frac{1}{2}\left[2x - \frac{x^2}{2}\right]_1^2 | agora só a área de 1 a 2
= \frac{1}{2}\left(2 - \frac{3}{2}\right) = \frac{1}{4} | no 2 dá 2; no 1 dá $2 - \frac{1}{2} = \frac{3}{2}$
\frac{1 \cdot 1/2}{2} = \frac{1}{4} | prova real pelo desenho: um triângulo de base 1 e altura $f(1) = \frac{1}{2}$
```

## Fácil

**1.** O número de carros em um estacionamento é discreto ou contínuo?

> [!resposta] Ver a resolução
>
> Pergunte: dá para contar um por um? Dá: 0, 1, 2, 3 carros. Entre 2 e 3 carros não há valor nenhum.
>
> Variável de contagem: **discreta**.

**2.** E o peso de uma maçã?

> [!resposta] Ver a resolução
>
> Peso se **mede**. Entre 150 g e 151 g há 150,5 g, e entre esses dois sempre cabe outro.
>
> Sem saltos entre os valores: **contínua**. A balança arredonda, mas o peso em si, não.

**3.** $X$ vale 1, 2 ou 3, com chances 0,2, 0,5 e $c$. Quanto é $c$?

> [!resposta] Ver a resolução
>
> Algum dos três valores tem de sair, então as chances somam 1.
>
> $$
> 0,2 + 0,5 + c = 1
> $$
>
> $c = 1 - 0,7 = 0,3$.

**4.** Nessa variável, quanto é $P(X \le 2)$?

> [!resposta] Ver a resolução
>
> “No máximo 2” junta os valores 1 e 2. Eles não acontecem ao mesmo tempo, então some:
>
> $$
> P(X \le 2) = 0,2 + 0,5 = 0,7
> $$
>
> Confira pelo contrário: $1 - P(X = 3) = 1 - 0,3 = 0,7$.

**5.** $X$ é contínua. Quanto é $P(X = 3)$?

> [!resposta] Ver a resolução
>
> Em variável contínua, chance é **área** embaixo da densidade. De 3 até 3 a largura é zero:
>
> $$
> \int_3^3 f(x)\,dx = 0
> $$
>
> Não quer dizer que 3 seja impossível. Quer dizer que acertar 3 com infinitas casas exatas não tem peso. Pergunte por um intervalo, como de 2,9 a 3,1.

## Médio

**6.** Duas moedas, $X$ = número de caras. Escreva a distribuição.

> [!resposta] Ver a resolução
>
> Liste os 4 resultados iguais em chance e conte as caras de cada um: KK tem 0; CK e KC têm 1; CC tem 2.
>
> $$
> P(0) = \frac{1}{4}, \quad P(1) = \frac{2}{4}, \quad P(2) = \frac{1}{4}
> $$
>
> Confira: $\frac{1}{4} + \frac{1}{2} + \frac{1}{4} = 1$.

**7.** Na densidade do desenho, $f(x) = \frac{x}{2}$ de 0 a 2, confira a área e ache $P(X < 1)$.

> [!resposta] Ver a resolução
>
> **A área toda.** O desenho é um triângulo de base 2 e altura $f(2) = \frac{2}{2} = 1$:
>
> $$
> \frac{2 \cdot 1}{2} = 1
> $$
>
> **Até 1.** Um triângulo menor, de base 1 e altura $f(1) = \frac{1}{2}$: $\frac{1 \cdot 1/2}{2} = \frac{1}{4}$.
>
> Metade da base, mas só um quarto da área: a densidade é baixa no começo.

**8.** $F(2) = 0,3$ e $F(5) = 0,9$. Quanto é $P(2 < X \le 5)$? E $P(X > 5)$?

> [!resposta] Ver a resolução
>
> $F(x)$ é a chance acumulada até $x$. Entre 2 e 5: o que há até 5, menos o que há até 2.
>
> $$
> 0,9 - 0,3 = 0,6
> $$
>
> Acima de 5 é o que falta para 1: $1 - 0,9 = 0,1$.
>
> Confira as três fatias: $0,3 + 0,6 + 0,1 = 1$.

**9.** Uma densidade pode valer 3 em algum ponto?

> [!resposta] Ver a resolução
>
> **Pode.** Chance é a **área**, e não a altura. Quem não passa de 1 é a área.
>
> Exemplo: $f = 3$ em um intervalo de largura $\frac{1}{3}$. É um retângulo de área $3 \cdot \frac{1}{3} = 1$. Uma faixa estreita precisa ser alta para juntar toda a chance.

**10.** $P(X = k) = ck$ para $k = 1, 2, 3, 4$. Ache $c$ e $P(X \ge 3)$.

> [!resposta] Ver a resolução
>
> As chances são $c, 2c, 3c, 4c$, e somam 1:
>
> $$
> c(1 + 2 + 3 + 4) = 10c = 1
> $$
>
> Então $c = \frac{1}{10}$.
>
> $P(X \ge 3)$ junta o 3 e o 4: $\frac{3}{10} + \frac{4}{10} = 0,7$.

## Difícil

**11.** $f(x) = cx^2$ de 0 a 3. Ache $c$ e $P(X > 2)$.

> [!resposta] Ver a resolução
>
> **Ache $c$:** a área toda vale 1. A primitiva de $x^2$ é $\frac{x^3}{3}$.
>
> $$
> \int_0^3 cx^2\,dx = c \cdot \frac{27}{3} = 9c = 1
> $$
>
> Logo $c = \frac{1}{9}$.
>
> **A chance pedida** é a área de 2 a 3:
>
> $$
> \int_2^3 \frac{x^2}{9}\,dx = \frac{1}{9} \cdot \frac{27 - 8}{3} = \frac{19}{27}
> $$
>
> Cerca de 70%: a densidade cresce, e o fim pesa mais.

**12.** Ache a acumulada de $f(x) = \frac{x}{2}$ em $[0, 2]$ e a mediana.

> [!resposta] Ver a resolução
>
> A acumulada é a área de 0 até $x$. Use $t$ por dentro, porque $x$ é o fim:
>
> $$
> F(x) = \int_0^x \frac{t}{2}\,dt = \left[\frac{t^2}{4}\right]_0^x = \frac{x^2}{4}
> $$
>
> Confira a ponta: $F(2) = \frac{4}{4} = 1$.
>
> **Mediana** é onde metade da chance já passou: $\frac{x^2}{4} = \frac{1}{2}$, então $x^2 = 2$ e $x = \sqrt{2} \approx 1,41$.
>
> Passa do meio do intervalo, que é 1, porque o peso está à direita.

**13.** $F(x) = 1 - e^{-2x}$ para $x \ge 0$. Ache a densidade e $P(X > 1)$.

> [!resposta] Ver a resolução
>
> A acumulada é a área que cresce. A velocidade com que cresce é a densidade: derive.
>
> A derivada de 1 é 0. A de $-e^{-2x}$ é $2e^{-2x}$, pela regra da cadeia.
>
> $$
> f(x) = 2e^{-2x}, \quad x \ge 0
> $$
>
> $P(X > 1) = 1 - F(1) = 1 - (1 - e^{-2}) = e^{-2} \approx 13,5\%$.

**14.** Dois dados, $M$ = o **maior**. Ache $P(M = 4)$.

> [!resposta] Ver a resolução
>
> “O maior é no máximo 4” quer dizer: os **dois** são no máximo 4. Cada um tem 4 chances em 6.
>
> $$
> P(M \le 4) = \left(\frac{4}{6}\right)^2 = \frac{16}{36}
> $$
>
> Do mesmo jeito, $P(M \le 3) = \left(\frac{3}{6}\right)^2 = \frac{9}{36}$.
>
> Ser exatamente 4 é chegar até 4 sem parar no 3: $\frac{16}{36} - \frac{9}{36} = \frac{7}{36}$.
>
> A acumulada foi o caminho mais curto.

**15.** Uma moeda é jogada até sair cara. $X$ = número de lançamentos. Escreva $P(X = k)$ e confira que soma 1.

> [!resposta] Ver a resolução
>
> Para a primeira cara sair no lançamento $k$, os $k - 1$ anteriores têm de ser coroa. São $k$ resultados pedidos, cada um com $\frac{1}{2}$:
>
> $$
> P(X = k) = \frac{1}{2^k}
> $$
>
> **A soma.** $S = \frac{1}{2} + \frac{1}{4} + \frac{1}{8} + \cdots$. Dobre: $2S = 1 + \frac{1}{2} + \frac{1}{4} + \cdots = 1 + S$. Então $S = 1$.
>
> São infinitos valores e, mesmo assim, uma tabela certa.

## Muito difícil

**16.** Um ponto cai ao acaso em um disco de raio 1. $R$ = distância ao centro. Ache a acumulada, a densidade e a mediana.

> [!resposta] Ver a resolução
>
> “Ao acaso” no disco: a chance é proporcional à **área**.
>
> **Acumulada.** Estar a menos de $r$ do centro é cair no disco de raio $r$:
>
> $$
> F(r) = \frac{\pi r^2}{\pi \cdot 1^2} = r^2
> $$
>
> **Densidade.** Derive: $f(r) = 2r$. Longe do centro há mais espaço, e por isso mais chance.
>
> **Mediana.** $r^2 = \frac{1}{2}$, então $r = \frac{1}{\sqrt{2}} \approx 0,71$.
>
> Não é $0,5$: o disco de raio $0,5$ tem só um quarto da área.

**17.** Para que valores de $c$ a função $f(x) = \dfrac{c}{x^2}$, de 1 ao infinito, é uma densidade? E $\dfrac{c}{x}$?

> [!resposta] Ver a resolução
>
> A área tem de dar 1. Calcule até $b$ e deixe $b$ crescer.
>
> **Com $\frac{c}{x^2}$.** A primitiva é $-\frac{c}{x}$:
>
> $$
> \int_1^b \frac{c}{x^2}\,dx = -\frac{c}{b} + c
> $$
>
> Com $b \to \infty$, $\frac{c}{b}$ vai a zero, e sobra $c$. Serve com $c = 1$.
>
> **Com $\frac{c}{x}$.** A primitiva é $c\ln x$:
>
> $$
> \int_1^b \frac{c}{x}\,dx = c\ln b
> $$
>
> Isso cresce sem fim. **Nenhum** $c$ conserta: se $c > 0$, a área é infinita; se $c = 0$, é zero.
>
> As duas funções descem para zero, mas uma cauda tem de cair depressa o bastante.

**18.** Um semáforo tem 40% de chance de estar verde (espera zero). Se não, a espera é uniforme de 0 a 60 s. Desenhe $F$ em palavras. A variável é discreta ou contínua?

> [!resposta] Ver a resolução
>
> Monte $F(x) = P(\text{espera} \le x)$ por partes.
>
> **Antes de 0:** ninguém espera tempo negativo. $F = 0$.
>
> **Em 0:** 40% das vezes a espera é exatamente zero. $F$ **salta** para $0,4$.
>
> **De 0 a 60:** os 60% que faltam se espalham por igual, em reta:
>
> $$
> F(x) = 0,4 + 0,6 \cdot \frac{x}{60}
> $$
>
> Em 30 s, por exemplo: $0,4 + 0,3 = 0,7$. **De 60 em diante:** 1.
>
> Discreta não é, porque há um pedaço contínuo. Contínua também não, porque o ponto 0 tem peso. **Nem uma nem outra**. A acumulada descreve as duas partes de uma vez.

**19.** $U$ é uniforme em $[0, 1]$. Mostre que $X = F^{-1}(U)$ tem acumulada $F$. Sorteie com isso de $F(x) = 1 - e^{-x}$.

> [!resposta] Ver a resolução
>
> **A prova.** Queremos $P(X \le x)$, com $X = F^{-1}(U)$.
>
> $F$ cresce, então aplicar $F$ dos dois lados mantém a ordem: $F^{-1}(U) \le x$ é o mesmo que $U \le F(x)$.
>
> $U$ é uniforme: a chance de ficar abaixo de um número entre 0 e 1 é o próprio número.
>
> $$
> P(X \le x) = P(U \le F(x)) = F(x)
> $$
>
> **O sorteio.** Resolva $u = 1 - e^{-x}$ em $x$: $e^{-x} = 1 - u$, e então $x = -\ln(1 - u)$.
>
> Exemplo: saiu $u = 0,3$; então $x = -\ln 0,7 \approx 0,36$. Confira: $1 - e^{-0,36} \approx 0,3$.
>
> De um sorteio uniforme saem todos os outros. É como os computadores fazem.

**20.** $X$ não tem memória: $P(X > s + t \mid X > s) = P(X > t)$. Mostre que a cauda é exponencial.

> [!resposta] Ver a resolução
>
> Chame $G(t) = P(X > t)$, a cauda.
>
> **Traduza a condição.** Quem passou de $s + t$ passou também de $s$. Então $P(X > s + t \mid X > s) = \frac{G(s + t)}{G(s)}$, e isso é igual a $G(t)$:
>
> $$
> G(s + t) = G(s)\,G(t)
> $$
>
> **Derive em $s$**, com $t$ parado: $G'(s + t) = G'(s)\,G(t)$.
>
> **Ponha $s = 0$:** $G'(t) = G'(0)\,G(t)$. A velocidade é proporcional ao tamanho.
>
> **Resolva.** $G'(0)$ é negativo, porque a cauda desce. Chame de $-\lambda$. Com $G(0) = 1$:
>
> $$
> G(t) = e^{-\lambda t}
> $$
>
> Não ter memória **obriga** a fórmula. Confira: $e^{-\lambda(s + t)} = e^{-\lambda s} \cdot e^{-\lambda t}$.

## Errou algum? Volte aqui

- **1, 2 e 18:** [O que é uma variável aleatória](/conceitos/variavel-aleatoria)
- **3, 4, 6, 10 e 15:** [Distribuição de uma variável discreta](/conceitos/distribuicao-de-uma-variavel-discreta)
- **5, 7, 9, 11 e 17:** [Função densidade](/conceitos/funcao-densidade)
- **8, 12, 13, 14, 16, 19 e 20:** [Função de distribuição acumulada](/conceitos/funcao-de-distribuicao-acumulada)
