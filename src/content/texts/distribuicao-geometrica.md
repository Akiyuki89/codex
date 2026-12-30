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

$$
m = 1 + (1 - p)\,m \quad\Rightarrow\quad m = \frac{1}{p}
$$

## Sem memória

**Já errei 10 vezes. Quantas tentativas faltam, em média?** As mesmas 5.

$$
P(X > m + n \mid X > m) = P(X > n)
$$

O que passou não conta. É a única distribuição de contagem com essa propriedade, e é a matemática por trás da [falácia do apostador](/conceitos/falacia-do-apostador).

> [!atencao] Duas definições no mundo
>
> Alguns livros contam só as **falhas** antes do sucesso: começam em 0, com média $\frac{1-p}{p}$. Antes de usar uma fórmula pronta, veja se o primeiro valor possível é 0 ou 1.

> [!nao] Média não é o comum
>
> Com $p = 0{,}2$, a média é 5, mas o valor mais provável é **1**, e metade das vezes se resolve em até 4 tentativas. Uma cauda comprida puxa a média para cima.

## O prêmio dentro do salgadinho

**1 em 8 pacotes tem prêmio. Quantos comprar para ter 90% de chance de ganhar algum?** $1 - \left(\frac{7}{8}\right)^n \ge 0{,}9$ dá $n \ge 17{,}2$: 18 pacotes. A média é 8, mas a **garantia** custa caro.

## Treine

**1.** Dado: chance de o primeiro 6 sair no 4º lançamento?

> [!resposta] Ver a resposta
>
> $\left(\frac{5}{6}\right)^3 \cdot \frac{1}{6} \approx 9{,}6\%$.

**2.** Um servidor falha com 0,1% de chance por dia. Dias até a primeira falha, em média?

> [!resposta] Ver a resposta
>
> 1000 dias.

**3.** $p = 0{,}5$. $P(X > 6)$?

> [!resposta] Ver a resposta
>
> $\frac{1}{64}$.
