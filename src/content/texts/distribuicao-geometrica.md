> [!definicao]
>
> Repita tentativas independentes com chance $p$ até a **primeira** dar certo. O número de tentativas $X$ tem distribuição **geométrica**:

$$
P(X = k) = (1-p)^{k-1}\,p \qquad k = 1, 2, 3, \dots
$$

$$
E(X) = \frac{1}{p} \qquad \text{Var}(X) = \frac{1-p}{p^2}
$$

> [!analogia] A chave no escuro
>
> O chaveiro tem 5 chaves, e você, muito distraído, tenta uma ao acaso, erra, e mistura tudo de novo. Quantas tentativas até abrir? Para abrir só na terceira, é preciso **errar, errar e acertar**: $\frac{4}{5} \cdot \frac{4}{5} \cdot \frac{1}{5}$. Em média, 5 tentativas.

```figura
titulo: Cada barra é uma fração da anterior
plano: 0.2 16.8 -0.04 0.62
altura: 260
eixos: x
marcas: 2 0
controle: p 0.1 0.6 0.2 0.05
leitura: p = {p}: em média {1/p} tentativas, e em {100*(1-p)^10}% das vezes passa de 10
retangulos verde: (1-p)^(x-1)*p 0.5 16.5 16 0.5
segmento ambar: 1/p 0 1/p 0.55
```

## Passo a passo

**Você liga para clientes, e 1 em cada 5 atende.**

### 1. Atender só na 3ª ligação

$0{,}8^2 \cdot 0{,}2 = 12{,}8\%$

### 2. Precisar de mais de 10

as 10 primeiras falham: $0{,}8^{10} \approx 10{,}7\%$

### 3. Em média

$\frac{1}{0{,}2} = 5$ ligações

O passo 2 vale guardar: $P(X > k) = (1-p)^k$. Passar de $k$ é errar $k$ vezes.

## Por que a média é 1/p

Chame a média de $m$. Gaste uma tentativa. Com chance $p$, acabou. Com chance $1 - p$, você está **de volta ao começo**:

```conta
A média, recomeçando
m = 1 + (1 - p)\,m | uma tentativa gasta; se falhou, recomeça do zero
m = 1 + m - pm | distribua o $m$
0 = 1 - pm | tire $m$ dos dois lados
m = \frac{1}{p} | isole: com $p = \frac{1}{5}$, são 5 tentativas
```

A variância sai do mesmo truque, agora com os quadrados. Chame $s = E(X^2)$:

```conta
A variância, recomeçando
s = p \cdot 1^2 + (1-p)\,E\big((1 + X)^2\big) | acertou: vale 1; errou: gastou 1 e falta outro $X$
E\big((1 + X)^2\big) = 1 + 2m + s | abra o quadrado e tire a média
s = 1 + (1-p)(2m + s) | junte: $p + (1 - p) = 1$
ps = 1 + \frac{2(1-p)}{p} = \frac{2 - p}{p} | passe $(1-p)s$ para a esquerda e use $m = \frac{1}{p}$
s = \frac{2 - p}{p^2} | divida por $p$
\text{Var}(X) = \frac{2 - p}{p^2} - \frac{1}{p^2} = \frac{1 - p}{p^2} | menos o quadrado da média
```

```conta
Com $p = 0,2$
E(X) = \frac{1}{0,2} = 5 | ligações, em média
\text{Var}(X) = \frac{0,8}{0,04} = 20 | $\frac{1-p}{p^2}$
\sigma = \sqrt{20} \approx 4,5 | espalhamento quase do tamanho da média
```

## Sem memória

**Já errei 10 vezes. Quantas tentativas faltam, em média?** As mesmas 5.

```conta
Por que ela não tem memória
P(X > m + n \mid X > m) = \frac{P(X > m + n)}{P(X > m)} | a condicional: quem passou de $m + n$ também passou de $m$
= \frac{(1-p)^{m+n}}{(1-p)^m} | passar de $k$ é errar $k$ vezes
= (1-p)^n | na divisão, subtraia os expoentes: o $m$ some
= P(X > n) | a mesma chance de quem está começando agora
```

O que passou não conta. É a única distribuição de contagem com essa propriedade, e é a matemática por trás da [falácia do apostador](/conceitos/falacia-do-apostador).

> [!atencao] Duas definições no mundo
>
> Alguns livros contam só as **falhas** antes do sucesso: começam em 0, com média $\frac{1-p}{p}$. Antes de usar uma fórmula pronta, veja se o primeiro valor possível é 0 ou 1.

> [!nao] Média não é o comum
>
> Com $p = 0{,}2$, a média é 5, mas o valor mais provável é **1**, e metade das vezes se resolve em até 4 tentativas. Uma cauda comprida puxa a média para cima.

## O prêmio dentro do salgadinho

**1 em 8 pacotes tem prêmio. Quantos comprar para ter 90% de chance de ganhar algum?** A média é 8, mas a **garantia** custa caro:

```conta
Quantos pacotes para 90%
1 - \left(\frac{7}{8}\right)^n \ge 0,9 | pelo menos um prêmio é o contrário de nenhum
\left(\frac{7}{8}\right)^n \le 0,1 | passe o 1 e troque os sinais: a desigualdade vira
n \cdot \ln\frac{7}{8} \le \ln 0,1 | o logaritmo desce o expoente
n \ge \frac{-2,3026}{-0,1335} \approx 17,2 | dividir por número negativo vira o sinal de novo
n = 18 | pacote não se compra pela metade: arredonde para cima
```

## Treine

**1.** Dado: chance de o primeiro 6 sair no 4º lançamento?

> [!resposta] Ver a resposta
>
> Três falhas e, no fim, um acerto:
>
> $$
> \left(\frac{5}{6}\right)^3 \cdot \frac{1}{6} = \frac{125}{216} \cdot \frac{1}{6} = \frac{125}{1\,296}
> $$
>
> Dá **9,6%**.

**2.** Um servidor falha com 0,1% de chance por dia. Dias até a primeira falha, em média?

> [!resposta] Ver a resposta
>
> $p = 0{,}1\% = 0{,}001$.
>
> $$
> E(X) = \frac{1}{0{,}001} = 1\,000 \text{ dias}
> $$

**3.** $p = 0{,}5$. $P(X > 6)$?

> [!resposta] Ver a resposta
>
> Passar de 6 é errar as 6 primeiras:
>
> $$
> (1 - 0{,}5)^6 = \left(\frac{1}{2}\right)^6 = \frac{1}{64}
> $$
