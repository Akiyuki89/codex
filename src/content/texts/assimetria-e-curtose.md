> [!definicao]
>
> A **assimetria** e a **curtose** são médias de potências do [escore z](/conceitos/escore-z):

$$
\text{assimetria} = \frac{1}{n}\sum z_i^3 \qquad \text{curtose} = \frac{1}{n}\sum z_i^4
$$

> [!analogia] O escorregador
>
> Uma duna simétrica desce igual dos dois lados. Um escorregador tem a escada curta de um lado e a **descida comprida** do outro. A assimetria diz para que lado está a descida. A curtose diz se, lá embaixo, o chão acaba logo ou se a rampa continua por muito tempo, quase plana.

```figura
titulo: Vire a cauda para um lado e para o outro
plano: -4.2 4.2 -0.06 0.84
altura: 260
eixos: x
marcas: 1 0
controle: a -6 6 4 1
leitura: assimetria {0.4292*(a/raiz(1+a^2)*0.79788)^3/(1-0.63662*a^2/(1+a^2))^1.5}
curva neutro: 0.3989*exp(-x^2/2)
curva verde: 0.79788*exp(-(x)^2/2)*normal(a*x)
```

## Por que o cubo

O cubo guarda o **sinal**: distâncias para a direita dão positivo, e para a esquerda, negativo. E aumenta muito as grandes: uma a 3 desvios pesa 27, e uma a 1 pesa 1. A cauda mais comprida ganha a briga.

```conta
O lado comprido ganha
-1, \ -1, \ -1, \ +3 | três um pouco à esquerda, um longe à direita
-1 - 1 - 1 + 3 = 0 | as distâncias empatam: o centro é mesmo 0
-1 - 1 - 1 + 27 = 24 | os cubos não empatam: a cauda da direita vence
```

| Assimetria | Formato |
| --- | --- |
| perto de 0 | simétrico |
| entre 0,5 e 1 | um pouco torto |
| acima de 1 | muito torto |

Com sinal negativo, vale o mesmo para a **esquerda**.

## Passo a passo

**Dados: 1, 1, 1, 1, 6.**

### 1. Média e desvio (população)

$\mu = 2$ e $\sigma = 2$

### 2. Escores z

$-0{,}5$ quatro vezes, e $2$

### 3. Cubos

$-0{,}125$ quatro vezes, e $8$

### 4. Média

$\frac{8 - 0{,}5}{5} = 1{,}5$: bem torto para a direita

### 5. Curtose

$\frac{4 \cdot 0{,}0625 + 16}{5} = 3{,}25$

```conta
O exemplo inteiro
\mu = \frac{1 + 1 + 1 + 1 + 6}{5} = 2 | a média
\sigma^2 = \frac{1 + 1 + 1 + 1 + 16}{5} = 4 \Rightarrow \sigma = 2 | quadrados das distâncias até o 2
\frac{1 - 2}{2} = -0,5 \qquad \frac{6 - 2}{2} = 2 | os escores z
\frac{4 \cdot (-0,125) + 8}{5} = \frac{7,5}{5} = 1,5 | média dos cubos: a assimetria
\frac{4 \cdot 0,0625 + 16}{5} = \frac{16,25}{5} = 3,25 | média das quartas potências: a curtose
```

## Curtose: as pontas

A quarta potência quase ignora quem está perto (0,5 vira 0,06) e explode quem está longe (4 vira 256). Por isso ela mede **caudas**.

| Distribuição | Curtose |
| --- | --- |
| uniforme | 1,8 |
| normal | 3 |
| exponencial | 9 |

```conta
Uniforme entre $-1$ e $1$: curtose $1,8$
E(X^2) = \int_{-1}^{1} x^2 \cdot \frac{1}{2}\,dx = \frac{1}{3} | a variância, pois a média é 0
E(X^4) = \int_{-1}^{1} x^4 \cdot \frac{1}{2}\,dx = \frac{1}{5} | a média da quarta potência
\frac{E(X^4)}{\sigma^4} = \frac{1/5}{(1/3)^2} = \frac{9}{5} = 1,8 | dividir por $\sigma^4$ é o mesmo que usar $z^4$
```

```conta
Exponencial de taxa 1: curtose $9$
E(X) = 1 \quad E(X^2) = 2 \quad E(X^3) = 6 \quad E(X^4) = 24 | os momentos são os fatoriais
\sigma^2 = 2 - 1^2 = 1 | o desvio é 1: $z = X - 1$
(X-1)^4 = X^4 - 4X^3 + 6X^2 - 4X + 1 | binômio de Newton
24 - 24 + 12 - 4 + 1 = 9 | troque cada potência pela média dela
```

Muitos programas mostram a curtose **em excesso**, que desconta 3: a normal fica com 0. Confira qual é a sua.

> [!atencao] Curtose não é “pico”
>
> Livros antigos dizem que ela mede se o topo é pontudo. Não mede. Dá para ter topo achatado e curtose alta. Quem manda são as caudas.

> [!sim] O que isso custa
>
> Retornos diários de ações têm curtose entre 5 e 20. Um modelo normal, com o mesmo desvio, diz que uma queda de 5 desvios acontece uma vez em milhares de anos. Com essas caudas, acontece algumas vezes por **década**.

```conta
Uma queda de 5 desvios na normal
P(Z < -5) \approx 0,000000287 | a cauda da normal, em um dia
\frac{1}{0,000000287} \approx 3\,490\,000 | dias de espera, em média
\frac{3\,490\,000}{252} \approx 13\,800 | em anos de bolsa, com 252 dias cada
```

> [!nao] Precisa de muitos dados
>
> Com 30 valores, a assimetria e a curtose balançam demais, por dependerem dos extremos. Com menos de uns 200, confie mais no [histograma](/conceitos/histograma).

## Treine

**1.** Renda das famílias: assimetria positiva ou negativa?

> [!resposta] Ver a resposta
>
> Positiva: cauda dos ricos, à direita.

**2.** Notas de uma prova muito fácil?

> [!resposta] Ver a resposta
>
> Negativa: quase todos perto de 10, com uma cauda para baixo.

**3.** Um programa diz “curtose 0,1” para dados em sino. Está errado?

> [!resposta] Ver a resposta
>
> Não: é a curtose em excesso.
>
> $$
> 0{,}1 + 3 = 3{,}1
> $$
>
> Bem perto dos 3 da normal.
