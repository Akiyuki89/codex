> [!definicao]
>
> Se a opinião inicial sobre uma taxa $p$ é [Beta](/conceitos/distribuicao-beta)$(a, b)$ e os dados trazem $s$ sucessos e $f$ falhas, a opinião atualizada é

$$
\text{Beta}(a + s,\; b + f)
$$

> [!analogia] Dois potes de grãos
>
> Para cada restaurante, dois potes: um de feijão (gostei) e um de milho (não gostei). Você já começa com alguns grãos em cada, pela fama do lugar. Cada visita põe **um grão** em um dos potes. Sua opinião é a proporção de feijão, e a quantidade total diz o quanto você está seguro.

```figura
titulo: Ponha os grãos nos potes
plano: -0.05 1.05 -0.4 7.4
altura: 270
eixos: x
marcas: 0.25 0
controle: s 0 20 6 1
controle: f 0 20 14 1
leitura: Beta({1+s}, {1+f}): média {100*(1+s)/(2+s+f)}%
segmento neutro: 0 1 1 1
curva verde: gama(2+s+f)/(gama(1+s)*gama(1+f))*x^s*(1-x)^f 0 1
```

## Passo a passo

**Um anúncio novo. Os antigos têm uns 5% de cliques. Mostrei a 200 pessoas, e 18 clicaram.**

### 1. Priori

Beta(5, 95): média 5%, com o peso de 100 pessoas

### 2. Some os dados

$5 + 18 = 23$ e $95 + 182 = 277$

### 3. Média nova

$\frac{23}{300} \approx 7{,}7\%$

### 4. Compare

os dados sozinhos dizem 9%, e a experiência, 5%

A posteriori ficou no meio, mais perto dos dados, que tinham o dobro do peso.

## Por que é só somar

A priori é $p^{a-1}(1-p)^{b-1}$. A chance dos dados é $p^s(1-p)^f$. Multiplique:

$$
p^{a+s-1}(1-p)^{b+f-1}
$$

É outra beta. Os expoentes somam, e nada mais acontece.

## O amanhecer de Laplace

**O sol nasceu todos os dias que você viu, $n$ dias seguidos. Qual a chance de nascer amanhã?** Começando de Beta(1, 1):

$$
\frac{n + 1}{n + 2}
$$

Nunca chega a 100%. Um produto com **uma** avaliação positiva não tem 100% de aprovação: tem $\frac{2}{3}$. É a **regra de sucessão**, e serve para não acreditar demais em amostras pequenas.

## Ordenar por nota do jeito certo

| Produto | Avaliações | Simples | Com (5, 1) |
| --- | --- | --- | --- |
| A | 4 de 4 | 100% | 90% |
| B | 190 de 200 | 95% | 94,7% |
| C | 9 de 10 | 90% | 87,5% |

A média simples põe no topo um produto com 4 votos. Com uma priori vinda dos **outros produtos da loja**, B passa na frente. Lojas e sites de filmes usam essa ideia.

> [!atencao] A priori tem peso em gente
>
> Beta(5, 95) e Beta(500, 9500) têm média de 5%. A primeira vale por 100 pessoas, e a segunda, por **10 mil**. Pergunte: “quantas observações vale o que eu já sei?”.

> [!sim] E para contagens
>
> Pedidos por hora, com taxa de [Poisson](/conceitos/distribuicao-de-poisson) desconhecida: priori Gama$(k, \lambda)$. Depois de ver $c$ eventos em $t$ horas, vira Gama$(k + c, \lambda + t)$. A mesma mágica de somar.

## Treine

**1.** Beta(2, 2) e depois 6 sucessos e 2 falhas. Posteriori e média?

> [!resposta] Ver a resposta
>
> Beta(8, 4): 66,7%.

**2.** Começando de (1, 1), 0 sucessos em 8. Média?

> [!resposta] Ver a resposta
>
> $\frac{1}{10} = 10\%$, e não zero.

**3.** O sol nasceu em 10 mil dias seguidos. Chance de amanhã?

> [!resposta] Ver a resposta
>
> $\frac{10\,001}{10\,002} \approx 99{,}99\%$.
