> [!definicao]
>
> $X$ tem distribuição **beta** com parâmetros $a, b > 0$ se

$$
f(x) = \frac{\Gamma(a+b)}{\Gamma(a)\Gamma(b)}\,x^{a-1}(1-x)^{b-1} \quad (0 < x < 1)
$$

$$
E(X) = \frac{a}{a+b} \qquad \text{Var}(X) = \frac{ab}{(a+b)^2(a+b+1)}
$$

> [!analogia] A nota do restaurante novo
>
> Um tem 3 avaliações, todas boas. Outro tem 300, com 270 boas. Qual é melhor? O primeiro tem “100%”, mas você desconfia: são só 3. A beta desenha essa desconfiança. O dos 3 vira uma curva **larga**, que admite de 40% a 100%. O dos 300 vira um **pico fino** em 90%.

```figura
titulo: Acertos puxam para a direita, dados afinam
plano: -0.06 1.06 -0.4 7.2
altura: 270
marcas: 0.25 0
controle: a 1 40 4 1
controle: b 1 40 2 1
leitura: {a} a favor e {b} contra: média {100*a/(a+b)}%, desvio {100*raiz(a*b/((a+b)^2*(a+b+1)))} pontos
curva verde: gama(a+b)/(gama(a)*gama(b))*x^(a-1)*(1-x)^(b-1) 0 1
segmento ambar: a/(a+b) 0 a/(a+b) 6.6
```

## De onde vem a média

A constante da frente existe para a área dar 1. Isso quer dizer que $\int_0^1 x^{a-1}(1-x)^{b-1}dx = \frac{\Gamma(a)\Gamma(b)}{\Gamma(a+b)}$. Guarde esse resultado, e use também $\Gamma(a+1) = a\,\Gamma(a)$.

```conta
A média da beta
E(X) = \frac{\Gamma(a+b)}{\Gamma(a)\Gamma(b)}\int_0^1 x \cdot x^{a-1}(1-x)^{b-1}\,dx | valor vezes densidade
\int_0^1 x^{a}(1-x)^{b-1}\,dx = \frac{\Gamma(a+1)\Gamma(b)}{\Gamma(a+b+1)} | o resultado guardado, com $a + 1$ no lugar de $a$
E(X) = \frac{\Gamma(a+b)}{\Gamma(a)} \cdot \frac{\Gamma(a+1)}{\Gamma(a+b+1)} | $\Gamma(b)$ cancela
= \frac{\Gamma(a+b)}{\Gamma(a)} \cdot \frac{a\,\Gamma(a)}{(a+b)\,\Gamma(a+b)} | desça um degrau em cada gama
= \frac{a}{a+b} | tudo cancela, menos isto
```

```conta
A variância
E(X^2) = \frac{a(a+1)}{(a+b)(a+b+1)} | a mesma conta com $x^2$: dois degraus em vez de um
\text{Var}(X) = \frac{a(a+1)}{s(s+1)} - \frac{a^2}{s^2} | escreva $s = a + b$ e tire o quadrado da média
= \frac{a\left[(a+1)s - a(s+1)\right]}{s^2(s+1)} | mesmo denominador, com $a$ em evidência
= \frac{a(s - a)}{s^2(s+1)} | $as + s - as - a = s - a$
= \frac{ab}{(a+b)^2(a+b+1)} | pois $s - a = b$
```

## Os formatos

| $a$ e $b$ | Formato | Diz |
| --- | --- | --- |
| $1, 1$ | reta | não sei nada |
| $5, 5$ | sino no meio | perto de 50% |
| $8, 2$ | torta | perto de 80% |
| $0{,}5;\;0{,}5$ | U | quase 0 ou quase 1 |

Com $a = b = 1$, é a [uniforme](/conceitos/distribuicao-uniforme-continua).

## Passo a passo

**Um botão foi mostrado a 20 pessoas, e 6 clicaram. O que dizer da taxa de clique?**

### 1. Antes dos dados

nenhuma ideia: Beta(1, 1)

### 2. Some os acertos em $a$ e os erros em $b$

Beta(7, 15)

### 3. Média

$\frac{7}{22} \approx 31{,}8\%$

### 4. Desvio

$\sqrt{\frac{7 \cdot 15}{22^2 \cdot 23}} \approx 9{,}7$ pontos

```conta
As contas do botão
a = 1 + 6 = 7 \qquad b = 1 + 14 = 15 | 6 clicaram e $20 - 6 = 14$ não
E(X) = \frac{7}{7 + 15} = \frac{7}{22} \approx 0,318 | acertos sobre o total
\text{Var}(X) = \frac{7 \cdot 15}{22^2 \cdot 23} = \frac{105}{11\,132} \approx 0,00943 | $22^2 = 484$, vezes 23
\sigma = \sqrt{0,00943} \approx 0,097 | 9,7 pontos percentuais
```

A taxa está em torno de 32%, e 15% ou 50% ainda são possíveis. Por que somar funciona está em [atualizar uma taxa com a beta](/conceitos/atualizar-uma-taxa-com-a-beta).

## Os restaurantes

| | Beta | Média |
| --- | --- | --- |
| 3 de 3 | (4, 1) | 80% |
| 270 de 300 | (271, 31) | 89,7% |

O de 300 avaliações passa na frente. Começar com (1, 1) equivale a imaginar **um voto bom e um ruim** antes de tudo, e isso protege contra o entusiasmo com três avaliações.

> [!atencao] Densidade alta não é chance alta
>
> A curva pode passar de 6 na altura. É densidade: o que vale é a [área](/conceitos/funcao-densidade), e a área toda é 1.

> [!sim] Outra aparição
>
> Sorteie 9 números uniformes entre 0 e 1 e ponha em ordem. O do meio, o 5º, tem distribuição Beta(5, 5). Em geral, o $k$-ésimo de $n$ é Beta$(k, n - k + 1)$.

## Treine

**1.** Média da Beta(3, 7)?

> [!resposta] Ver a resposta
>
> $$
> E(X) = \frac{a}{a + b} = \frac{3}{3 + 7} = \frac{3}{10} = 30\%
> $$

**2.** Começando de (1, 1), vieram 9 sucessos e 1 falha. Que beta?

> [!resposta] Ver a resposta
>
> Some os sucessos em $a$ e as falhas em $b$: $1 + 9 = 10$ e $1 + 1 = 2$.
>
> É a **Beta(10, 2)**, com média
>
> $$
> \frac{10}{12} \approx 83{,}3\%
> $$

**3.** Qual é mais fina: Beta(2, 2) ou Beta(50, 50)?

> [!resposta] Ver a resposta
>
> As duas têm média 50%. Compare as variâncias:
>
> Beta(2, 2): $\frac{2 \cdot 2}{4^2 \cdot 5} = \frac{4}{80} = 0{,}05$, desvio $0{,}22$.
>
> Beta(50, 50): $\frac{2500}{100^2 \cdot 101} \approx 0{,}0025$, desvio $0{,}05$.
>
> **Beta(50, 50)**: muito mais dados.
