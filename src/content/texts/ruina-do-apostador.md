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

## Jogo justo, passo a passo

**Você tem R\$ 20 e para em R\$ 100. Moeda honesta. Qual a chance?**

### 1. Jogo justo

use $\frac{k}{N}$

### 2. Conta

$\frac{20}{100} = 20\%$

**Por quê:** em jogo justo, a média do seu dinheiro não muda. No fim você tem 100 (com chance $P$) ou 0. Então $100P = 20$.

## Na roleta

Apostando na cor, a chance é $\frac{18}{37} \approx 48{,}6\%$: o zero verde é da casa. Parece quase meio a meio.

**R\$ 50, com meta de R\$ 100, apostando R\$ 1 por vez:**

### 1. A razão

$r = \frac{19}{18} \approx 1{,}0556$

### 2. A fórmula

$\frac{1 - r^{50}}{1 - r^{100}} = \frac{1}{1 + r^{50}}$

### 3. Resultado

$\approx 6{,}3\%$

De quase 50% por rodada para **6%** no total. E apostando os R\$ 50 de uma vez? $48{,}6\%$. Quanto mais rodadas, mais a vantagem da casa aparece.

> [!atencao] O golpe de dobrar a aposta
>
> “Perdi 1, aposto 2. Perdi, aposto 4. Quando ganhar, recupero tudo e lucro 1.” Dez derrotas seguidas pedem R\$ 1024 na próxima, para lucrar R\$ 1. Na roleta isso acontece uma vez a cada 780 sequências. Você troca muitos ganhos de 1 por uma perda de 1023. A média continua negativa.

## Contra a banca infinita

Se o adversário nunca quebra, faça $N \to \infty$. No jogo justo, $\frac{k}{N} \to 0$: a sua ruína é **certa**. Só com vantagem a seu favor ($p > \frac{1}{2}$) há chance de nunca quebrar: $1 - r^k$.

> [!sim] Fora do cassino
>
> Uma empresa com pouco caixa e lucro oscilando está no mesmo passeio: pode ser boa na média e quebrar em uma sequência ruim. O remédio é o mesmo: começar **longe do penhasco**, com reserva, e fazer apostas pequenas perto do que se tem.

## Treine

**1.** Jogo justo, R\$ 30, meta R\$ 40. Chance de chegar?

> [!resposta] Ver a resposta
>
> $\frac{3}{4} = 75\%$.

**2.** E quanto se ganha em média?

> [!resposta] Ver a resposta
>
> $0{,}75 \cdot 10 - 0{,}25 \cdot 30 = 0$: nada.

**3.** Com $p = 0{,}6$ e R\$ 5, qual a chance de nunca quebrar?

> [!resposta] Ver a resposta
>
> $1 - \left(\frac{2}{3}\right)^5 \approx 86{,}8\%$.
