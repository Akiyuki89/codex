> [!definicao]
>
> O **teste t de uma amostra** compara a média $\bar{x}$ com um valor de referência $\mu_0$:

$$
t = \frac{\bar{x} - \mu_0}{s/\sqrt{n}} \qquad \text{com } n - 1 \text{ graus de liberdade}
$$

> [!analogia] A padaria e o pão de 50 gramas
>
> A placa diz “pão de 50 g”. Você pesa dez pães e a média dá 48. Vai reclamar? Se todos pesaram entre 47 e 49, sim. Se foram de 35 a 61, o padeiro é bagunceiro, e 48 pode ser azar. O t faz essa conversa em um número: **quanto falta, dividido por quanto balança**.

```figura
titulo: A diferença, medida em erros padrão
plano: 43.4 53.6 -0.045 0.88
altura: 260
eixos: x
marcas: 1 0
controle: s 1 4 2.5 0.25
leitura: média 48, desvio {s}, 10 pães: t = {(48-50)/(s/raiz(10))}. Limite: ±2,26
curva neutro: 0.3989*3.1623/s*exp(-((x-50)*3.1623/s)^2/2)/1.55
segmento ambar: 48 0 48 0.6 | 48 @ 48 0.66
segmento lilas: 50 0 50 0.6
texto lilas: 51.6 0.6 | 50, a placa
```

## Passo a passo

**Dez pães: média 48 g, desvio 2,5 g. A placa mente?**

### 1. Hipóteses

$H_0$: $\mu = 50$. $H_1$: $\mu \ne 50$

### 2. Erro padrão

$\frac{2{,}5}{\sqrt{10}} \approx 0{,}79$

### 3. Calcule t

$\frac{48 - 50}{0{,}79} \approx -2{,}53$

### 4. Limite com 9 graus

$2{,}26$

### 5. Conclua

$2{,}53 > 2{,}26$: rejeita. O valor-p é de uns 3%

```conta
O mesmo teste desde os dados: 48, 50, 47, 49, 46
\bar{x} = \frac{240}{5} = 48 | cinco pães
s = \sqrt{\frac{0 + 4 + 1 + 1 + 4}{4}} = \sqrt{2,5} \approx 1,58 | os quadrados dos desvios, sobre $n - 1$
EP = \frac{1,58}{\sqrt{5}} \approx 0,707 | o balanço da média
t = \frac{48 - 50}{0,707} \approx -2,83 | quantos erros padrão abaixo de 50
2,83 > 2,78 | o limite com 4 graus: rejeita, por pouco
```

**E em gramas?** O intervalo de 95% é $48 \pm 1{,}79$: de 46,2 a 49,8. O pão sai com 0,2 a 3,8 g a menos.

```conta
O intervalo dos dez pães
2,26 \cdot 0,79 \approx 1,79 | o limite vezes o erro padrão
48 - 1,79 = 46,21 \qquad 48 + 1,79 = 49,79 | as pontas
50 - 49,79 \approx 0,2 \qquad 50 - 46,21 \approx 3,8 | quanto falta em cada pão
```

## Teste z ou teste t?

| Desvio | Teste |
| --- | --- |
| $\sigma$ conhecido de outras fontes | z |
| $s$ calculado destes dados | **t** |

Quase sempre é o t.

## Condições

### 1. Independência

dez pães de **fornadas** diferentes, e não da mesma bandeja

### 2. Formato

com $n < 15$, dados quase simétricos; com $n > 40$, quase tanto faz

### 3. Sem extremos

um pão de 90 g estraga a média e infla o desvio

> [!atencao] Uma média, uma pergunta
>
> Se você testar cada um de 20 produtos contra a sua placa, um deles vai “falhar” só por acaso. Veja [comparações múltiplas](/conceitos/comparacoes-multiplas).

> [!sim] Para uma proporção
>
> A mesma ideia, com outro erro padrão: $z = \frac{\hat{p} - p_0}{\sqrt{p_0(1-p_0)/n}}$. Repare que se usa o $p_0$ da **hipótese** embaixo da raiz. Está em [teste para proporções](/conceitos/teste-para-proporcoes).

> [!nao] Se os dados não ajudam
>
> Poucos dados e muito tortos? Teste o logaritmo, use a mediana com um [teste não paramétrico](/conceitos/testes-nao-parametricos) ou o [bootstrap](/conceitos/bootstrap-em-estatistica).

## Treine

**1.** $\bar{x} = 105$, $\mu_0 = 100$, $s = 15$, $n = 36$. Calcule $t$.

> [!resposta] Ver a resposta
>
> Erro padrão: $\frac{15}{\sqrt{36}} = 2{,}5$.
>
> $$
> t = \frac{105 - 100}{2{,}5} = \frac{5}{2{,}5} = 2
> $$

**2.** Com 35 graus, o limite é 2,03. Rejeita?

> [!resposta] Ver a resposta
>
> $2 < 2{,}03$: **não**, por pouco.
>
> O intervalo é $105 \pm 2{,}03 \cdot 2{,}5$, de 99,9 a 110,1: o 100 cabe.

**3.** O que aconteceria com $n = 144$ e os mesmos números?

> [!resposta] Ver a resposta
>
> Erro padrão: $\frac{15}{\sqrt{144}} = 1{,}25$.
>
> $$
> t = \frac{5}{1{,}25} = 4
> $$
>
> Rejeita com folga. Quatro vezes mais dados dobram o $t$.
