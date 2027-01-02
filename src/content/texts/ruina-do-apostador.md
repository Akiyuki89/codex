> [!definicao]
>
> Um jogador começa com $k$ reais e aposta R\$ 1 por rodada, ganhando com chance $p$, até chegar a $N$ ou a **zero**. A chance de chegar a $N$ é

$$
P = \frac{k}{N} \;\text{ se } p = \tfrac{1}{2} \qquad P = \frac{1 - r^k}{1 - r^N} \;\text{ se não, com } r = \tfrac{1-p}{p}
$$

> [!analogia] O passeio na beira do penhasco
>
> Você anda ao acaso, um passo para a direita, um para a esquerda. O penhasco está a 10 passos à esquerda, e a casa segura, a 90 à direita. Passos iguais para os dois lados. Mesmo assim, você cai 9 em cada 10 vezes. Não é azar: o penhasco está **mais perto**.

```figura
titulo: Um tiquinho de vantagem da casa
plano: -5 105 -0.1 1.1
altura: 260
marcas: 20 0.5
controle: q 0.4 0.49 0.49 0.01
controle: k 5 95 50 5
leitura: com R$ {k}, meta 100 e {100*q}% por rodada: chega em {100*(1-((1-q)/q)^k)/(1-((1-q)/q)^100)}% das vezes
curva neutro: x/100 0 100
curva verde: (1-((1-q)/q)^x)/(1-((1-q)/q)^100) 0 100
ponto ambar: k (1-((1-q)/q)^k)/(1-((1-q)/q)^100)
```

## De onde vêm as fórmulas

Chame de $P_k$ a chance de chegar a $N$ tendo $k$ reais. Olhe só para a **próxima** rodada: ou você sobe para $k + 1$, ou desce para $k - 1$.

```conta
No jogo justo, a chance sobe em degraus iguais
P_k = \frac{1}{2}P_{k+1} + \frac{1}{2}P_{k-1} | ganhou ou perdeu a próxima rodada
2P_k = P_{k+1} + P_{k-1} | multiplique por 2
P_{k+1} - P_k = P_k - P_{k-1} | arrume: todo degrau tem a mesma altura
P_0 = 0 \qquad P_N = 1 | quebrado não chega; na meta, já chegou
P_k = \frac{k}{N} | de 0 a 1 em $N$ degraus iguais, cada um vale $\frac{1}{N}$
```

Com a casa levando vantagem, os degraus não são mais iguais: cada um é $r$ vezes o anterior.

```conta
No jogo desigual, cada degrau é $r$ vezes o anterior
P_k = pP_{k+1} + qP_{k-1} | $q = 1 - p$ é a chance de perder
(p + q)P_k = pP_{k+1} + qP_{k-1} | $p + q = 1$: escreva $P_k$ assim
p(P_{k+1} - P_k) = q(P_k - P_{k-1}) | junte os termos com $p$ de um lado e com $q$ do outro
P_{k+1} - P_k = r\,(P_k - P_{k-1}), \quad r = \tfrac{q}{p} | divida por $p$
P_k = d\,(1 + r + \cdots + r^{k-1}) = d\,\frac{1 - r^k}{1 - r} | some $k$ degraus; o primeiro mede $d$: soma geométrica
\frac{P_k}{P_N} = \frac{1 - r^k}{1 - r^N} | $P_N = 1$; o $d$ e o $1 - r$ cancelam
```

## Jogo justo, passo a passo

**Você tem R\$ 20 e para em R\$ 100. Moeda honesta. Qual a chance?**

### 1. Jogo justo

use $\frac{k}{N}$

### 2. Conta

$\frac{20}{100} = 20\%$

**Por quê:** em jogo justo, a média do seu dinheiro não muda. No fim você tem 100 (com chance $P$) ou 0.

```conta
A mesma resposta, pela média
20 | o dinheiro médio no começo e, como o jogo é justo, também no fim
100 \cdot P + 0 \cdot (1 - P) = 20 | no fim só há dois valores possíveis: 100 ou 0
P = \frac{20}{100} = 0,2 | divida por 100
```

## Na roleta

Apostando na cor, a chance é $\frac{18}{37} \approx 48{,}6\%$: o zero verde é da casa. Parece quase meio a meio.

**R\$ 50, com meta de R\$ 100, apostando R\$ 1 por vez:**

### 1. A razão

$r = \frac{19}{18} \approx 1{,}0556$

### 2. A fórmula

$\frac{1 - r^{50}}{1 - r^{100}} = \frac{1}{1 + r^{50}}$

### 3. Resultado

$\approx 6{,}3\%$

```conta
Os 6,3%, com as contas do meio
r = \frac{19/37}{18/37} = \frac{19}{18} | chance de perder sobre chance de ganhar; o 37 cancela
1 - r^{100} = (1 - r^{50})(1 + r^{50}) | diferença de quadrados, pois $r^{100} = (r^{50})^2$
\frac{\cancel{1 - r^{50}}}{\cancel{(1 - r^{50})}(1 + r^{50})} = \frac{1}{1 + r^{50}} | cancele o fator repetido
r^{50} = 1,0556^{50} \approx 14,9 | a potência
\frac{1}{1 + 14,9} = \frac{1}{15,9} \approx 0,063 | 6,3%
```

De quase 50% por rodada para **6%** no total. E apostando os R\$ 50 de uma vez? $48{,}6\%$. Quanto mais rodadas, mais a vantagem da casa aparece.

> [!atencao] O golpe de dobrar a aposta
>
> “Perdi 1, aposto 2. Perdi, aposto 4. Quando ganhar, recupero tudo e lucro 1.” Dez derrotas seguidas pedem R\$ 1024 na próxima, para lucrar R\$ 1. Na roleta isso acontece uma vez a cada 780 sequências. Você troca muitos ganhos de 1 por uma perda de 1023. A média continua negativa.

```conta
A conta da dobra
1 + 2 + 4 + \cdots + 512 = 1\,023 | o que se perde em dez derrotas
\left(\frac{19}{37}\right)^{10} \approx \frac{1}{784} | a chance de dez derrotas seguidas
\frac{783}{784} \cdot 1 - \frac{1}{784} \cdot 1\,023 \approx -0,31 | ganho médio por sequência: quase sempre 1, às vezes $-1\,023$
```

## Contra a banca infinita

Se o adversário nunca quebra, faça $N \to \infty$. No jogo justo, $\frac{k}{N} \to 0$: a sua ruína é **certa**. Só com vantagem a seu favor ($p > \frac{1}{2}$) há chance de nunca quebrar: com $r < 1$, o $r^N$ de baixo encolhe até zero, e sobra $1 - r^k$.

> [!sim] Fora do cassino
>
> Uma empresa com pouco caixa e lucro oscilando está no mesmo passeio: pode ser boa na média e quebrar em uma sequência ruim. O remédio é o mesmo: começar **longe do penhasco**, com reserva, e fazer apostas pequenas perto do que se tem.

## Treine

**1.** Jogo justo, R\$ 30, meta R\$ 40. Chance de chegar?

> [!resposta] Ver a resposta
>
> No jogo justo, a chance é o que você tem dividido pela meta.
>
> $$
> \frac{k}{N} = \frac{30}{40} = \frac{3}{4} = 75\%
> $$

**2.** E quanto se ganha em média?

> [!resposta] Ver a resposta
>
> Chegando à meta, você lucra $40 - 30 = 10$. Quebrando, perde 30.
>
> $$
> 0{,}75 \cdot 10 - 0{,}25 \cdot 30 = 7,5 - 7,5 = 0
> $$
>
> **Nada**: ganha mais vezes, mas perde mais de cada vez.

**3.** Com $p = 0{,}6$ e R\$ 5, qual a chance de nunca quebrar?

> [!resposta] Ver a resposta
>
> $r = \frac{1 - 0{,}6}{0{,}6} = \frac{0{,}4}{0{,}6} = \frac{2}{3}$.
>
> Contra a banca infinita, use $1 - r^k$ com $k = 5$:
>
> $$
> 1 - \left(\frac{2}{3}\right)^5 = 1 - \frac{32}{243} \approx 1 - 0,132
> $$
>
> Chance de **86,8%**.
