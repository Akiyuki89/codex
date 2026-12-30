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
> 30%.

**2.** Começando de (1, 1), vieram 9 sucessos e 1 falha. Que beta?

> [!resposta] Ver a resposta
>
> Beta(10, 2), com média 83,3%.

**3.** Qual é mais fina: Beta(2, 2) ou Beta(50, 50)?

> [!resposta] Ver a resposta
>
> Beta(50, 50): mesma média, muito mais dados.
