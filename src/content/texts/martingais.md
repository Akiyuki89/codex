> [!definicao]
>
> Uma sequência $M_0, M_1, M_2, \dots$ é um **martingal** se, sabendo tudo o que já aconteceu, a média do próximo valor é o valor atual:

$$
E(M_{n+1} \mid M_0, \dots, M_n) = M_n
$$

> [!analogia] O saldo do jogo honesto
>
> Seu saldo é R\$ 80, e a próxima aposta é justa. Quanto você espera ter depois dela? R\$ 80. Você pode ter chegado ali subindo de 10 ou caindo de 500: não importa. O passado explica **como** você chegou, e não ajuda a prever para onde vai.

```figura
titulo: Dobrar a aposta: quase sempre ganha, às vezes perde tudo
plano: -1100 160 -0.12 1.12
altura: 230
eixos: x
marcas: 200 0
controle: d 1 10 6 1
leitura: aguentando {d} derrotas: ganha 1 em {100*(1-0.5^d)}% das vezes, perde {2^d-1} em {100*0.5^d}%. Média: 0
retangulo verde: -14 0 30 1-0.5^d
retangulo erro: 1-2^d-15 0 30 0.5^d+0.01
```

## Conferir se é um martingal

```conta
O saldo de uma aposta justa
M_{n+1} = M_n + X, \qquad X = \pm 1 | ganhou ou perdeu R\$ 1, com chance $\frac{1}{2}$
E(M_{n+1} \mid \text{passado}) = M_n + E(X) | o saldo atual já é conhecido: sai da média
E(X) = 1 \cdot \frac{1}{2} - 1 \cdot \frac{1}{2} = 0 | aposta justa
E(M_{n+1} \mid \text{passado}) = M_n | é a definição de martingal
```

E no fim de $n$ rodadas? Pela [lei da torre](/conceitos/esperanca-condicional), $E(M_{n+1}) = E(M_n)$. Descendo degrau por degrau, $E(M_n) = E(M_{n-1}) = \cdots = M_0$.

## O teorema da parada

**Se você pode parar quando quiser, consegue ganhar de um jogo justo?** Não. Se $T$ é a regra de parada e o tempo ou o dinheiro são **limitados**:

$$
E(M_T) = M_0
$$

“Paro quando estiver ganhando 10”, “paro depois de três derrotas”, “só jogo às terças”: a média no fim é o que você tinha no começo.

## Resolver problemas com ele

**Com R\$ 20, jogando moeda a R\$ 1, qual a chance de chegar a R\$ 100 antes de quebrar?**

### 1. O saldo é martingal

a média no fim é 20

### 2. No fim, só há dois valores

100 com chance $P$, ou 0

### 3. Iguale

$100P = 20$

### 4. Resposta

$P = 20\%$

É a [ruína do apostador](/conceitos/ruina-do-apostador), sem recorrência nenhuma.

**E quanto dura o jogo, em média?** $S_n^2 - n$ também é martingal, com $S_n$ o lucro até a rodada $n$:

```conta
Por que $S_n^2 - n$ é um martingal
E\big((S_n + X)^2 \mid S_n\big) = S_n^2 + 2S_n E(X) + E(X^2) | abra o quadrado; $S_n$ já é conhecido
= S_n^2 + 0 + 1 | $E(X) = 0$, e $X^2$ vale sempre 1
E\big(S_{n+1}^2 - (n+1) \mid S_n\big) = S_n^2 - n | tire $n + 1$ dos dois lados
```

```conta
A duração do jogo
E(S_T^2 - T) = 0 | o teorema da parada: começa em zero, termina em zero, na média
E(T) = E(S_T^2) | passe o $T$ para o outro lado
S_T = +80 \text{ com } 0,2; \qquad -20 \text{ com } 0,8 | chegou a 100, ou quebrou
E(T) = 6\,400 \cdot 0,2 + 400 \cdot 0,8 = 1\,280 + 320 | quadrados vezes as chances
= 1\,600 = 20 \cdot 80 | em geral, $k(N - k)$ rodadas
```

## A estratégia que deu o nome

Na França do século 18, “martingale” era o truque de **dobrar a aposta** a cada derrota. Quem ganha recupera tudo e lucra 1.

Aguentando no máximo 10 derrotas:

| | Chance | Resultado |
| --- | --- | --- |
| ganha | $\frac{1023}{1024}$ | $+1$ |
| perde | $\frac{1}{1024}$ | $-1023$ |

$$
E = \frac{1023}{1024} - \frac{1023}{1024} = 0
$$

Exatamente zero. A estratégia não cria vantagem: só **esconde** a perda em um canto raro.

> [!atencao] A letra miúda
>
> O teorema exige limite. Com dinheiro **infinito** e tempo **infinito**, dobrar ganharia com certeza. Ninguém tem nenhum dos dois, e as mesas de cassino ainda têm aposta máxima.

## Prima favorável, prima desfavorável

- **Submartingal:** a média sobe. Você é a casa.
- **Supermartingal:** a média desce. Você é o jogador.

Uma regra de parada também não transforma uma na outra.

> [!sim] Fora do cassino
>
> Uma boa previsão que se atualiza com novas informações é um martingal: a chance de vitória exibida durante um jogo não deveria ter tendência previsível. Se você **sabe** que ela vai subir, ela já está errada agora.

## Treine

**1.** Seu saldo em um jogo justo é 50. Qual a média daqui a 100 rodadas?

> [!resposta] Ver a resposta
>
> Cada rodada mantém a média: $E(M_{100}) = E(M_{99}) = \cdots = M_0$.
>
> **50.**

**2.** Um passeio aleatório para em $+5$ ou $-15$. Chance de parar em $+5$?

> [!resposta] Ver a resposta
>
> Começa em 0, então a média no fim é 0:
>
> $$
> 5P - 15(1 - P) = 0
> $$
>
> $5P - 15 + 15P = 0$, logo $20P = 15$.
>
> $$
> P = \frac{15}{20} = 75\%
> $$

**3.** Quantos passos ele dura, em média?

> [!resposta] Ver a resposta
>
> $E(T) = E(S_T^2)$, com $+5$ em 75% e $-15$ em 25%:
>
> $$
> 25 \cdot 0{,}75 + 225 \cdot 0{,}25 = 18,75 + 56,25 = 75
> $$
>
> É o produto das distâncias: $5 \cdot 15 = 75$.
