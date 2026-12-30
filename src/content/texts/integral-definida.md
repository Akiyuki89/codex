> [!definicao]
>
> A **integral definida** de $f$ entre $a$ e $b$ é um **número**: a área acima do eixo **menos** a área abaixo dele.

$$
\int_{\lilas{a}}^{\lilas{b}} f(x)\, dx = \verde{\text{área acima}} - \erro{\text{área abaixo}}
$$

> [!analogia] O extrato do banco
>
> Em alguns dias entra dinheiro. Em outros, sai. O **saldo** do mês soma as entradas e **desconta** as saídas. A integral é o saldo. Se você quer saber quanto dinheiro **circulou** ao todo, somando entradas e saídas sem sinal, é outra conta: a área total.

```figura
titulo: Entrada em verde, saída em vermelho
plano: -0.4 6.8 -1.7 1.9
altura: 260
marcas: pi/2 1
controle: b 0.25 6.25 3 0.25
leitura: integral de 0 a {b} = {1-cos(b)}
curva neutro: sen(x)
area verde: sen(x) 0 (pi+b-abs(b-pi))/2
area erro: sen(x) pi (pi+b+abs(b-pi))/2
ponto ambar: b 0
```

## Os limites

$a$ é onde começa, embaixo. $b$ é onde termina, em cima. O $x$ de dentro é uma letra **provisória**, que some no resultado:

$$
\int_0^2 x^2\, dx = \int_0^2 t^2\, dt = \frac{8}{3}
$$

## Com geometria, sem Cálculo

Algumas saem do desenho:

**$\int_{-3}^{3} \sqrt{9 - x^2}\, dx$.** $y = \sqrt{9 - x^2}$ é a metade de cima do círculo de raio 3. Área: $\frac{9\pi}{2}$.

**$\int_0^4 (x - 1)\, dx$.** Uma reta que cruza o eixo em 1:

```figura
titulo: Dois triângulos, um desconta do outro
plano: -0.6 4.8 -1.6 3.6
altura: igual
curva neutro: x-1 -0.4 4.4
poligono erro: 0 0 1 0 0 -1
poligono verde: 1 0 4 0 4 3
texto erro: 0.75 -1 | −0,5
texto verde: 3.1 0.8 | 4,5
```

$$
4,5 - 0,5 = 4
$$

## O valor e a área não são a mesma coisa

$$
\int_0^{2\pi} \operatorname{sen} x\, dx = 0
$$

A função não é zero. Meia onda em cima cancela meia onda embaixo. Para a **área pintada**, use o módulo e separe nos zeros:

$$
\int_0^{2\pi} \lvert \operatorname{sen} x \rvert\, dx = \int_0^{\pi} \operatorname{sen} x\, dx - \int_{\pi}^{2\pi} \operatorname{sen} x\, dx = 2 + 2 = 4
$$

> [!nao] Responder negativo para uma área
>
> Se a pergunta é “qual a área da região”, a resposta é **positiva**. Se é “calcule a integral”, pode ser negativa. Leia o que foi pedido.

## Saldo e circulação no movimento

Com $v(t)$ a velocidade:

| Conta | Resultado |
| --- | --- |
| $\int_a^b v(t)\, dt$ | deslocamento: onde parou em relação ao início |
| $\int_a^b \lvert v(t) \rvert\, dt$ | distância: quanto andou ao todo |

Foi à padaria e voltou: deslocamento zero, distância não.

## Quais funções têm integral

Toda função **contínua** em $[a, b]$ tem. Com alguns saltos, também. As que **explodem** no caminho precisam de cuidado, com as [integrais impróprias](/conceitos/integrais-improprias).

> [!atencao] Olhe o intervalo inteiro
>
> $\int_{-1}^{1} \frac{1}{x^2}\, dx$ parece comum, mas a função explode em 0, bem no meio. A receita normal daria $-2$, um número **negativo** para uma função sempre positiva. Absurdo, e sinal de que a regra não podia ser usada.

## Estimar antes de calcular

Se $m \le f(x) \le M$ no intervalo, a área cabe entre dois retângulos:

$$
m(b - a) \le \int_a^b f(x)\, dx \le M(b - a)
$$

Exemplo: em $\int_0^1 e^{-x^2}\, dx$, a função fica entre $\frac{1}{e} \approx 0,37$ e $1$. A integral está entre $0,37$ e $1$. O valor é $0,747$. Faça essa conta de cabeça **antes**: ela pega erros grosseiros.

## Indo mais fundo: a função que Riemann não consegue medir

Lembra da função que vale 1 nas frações e 0 nos outros números? Tente fazer retângulos. Em cada pedaço, por menor que seja, há frações e não frações. Escolhendo sempre frações, a soma dá 1. Escolhendo os outros, dá 0. O limite depende da escolha, então **não existe**: ela não tem integral de Riemann.

Em 1902, **Henri Lebesgue** propôs outra maneira de somar. Em vez de fatiar o eixo **deitado**, fatie o **em pé**: pergunte “em quanto espaço a função vale 1?”. É como contar o dinheiro do caixa. Riemann soma as notas na ordem em que chegaram. Lebesgue separa por valor e conta cada pilha. Para aquela função, as frações ocupam espaço **zero**, e a integral é **0**. Toda a teoria moderna da probabilidade é construída sobre essa ideia.

## Treine

**1.** Calcule $\int_{-2}^{2} x\, dx$ pelo desenho.

> [!resposta] Ver a resposta
>
> Dois triângulos iguais, um de cada lado do eixo: **0**.

**2.** Calcule $\int_0^5 3\, dx$.

> [!resposta] Ver a resposta
>
> Retângulo 5 por 3: **15**.

**3.** A área acima do eixo é 7, e a abaixo, 2. Qual é a integral? E a área total?

> [!resposta] Ver a resposta
>
> Integral **5**, área total **9**.
