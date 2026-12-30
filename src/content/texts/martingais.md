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

**E quanto dura o jogo, em média?** $S_n^2 - n$ também é martingal. O mesmo raciocínio dá $k(N - k) = 20 \cdot 80 = 1600$ rodadas.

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
> 50.

**2.** Um passeio aleatório para em $+5$ ou $-15$. Chance de parar em $+5$?

> [!resposta] Ver a resposta
>
> $5P - 15(1 - P) = 0$: $P = 75\%$.

**3.** Quantos passos ele dura, em média?

> [!resposta] Ver a resposta
>
> $5 \cdot 15 = 75$.
