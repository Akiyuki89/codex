> [!definicao]
>
> As **propriedades das integrais** são regras para reorganizar a conta sem mudar o resultado. As duas primeiras valem para toda integral. As outras são sobre os **limites**.

> [!analogia] Pintar um muro
>
> Dobrar a altura do muro **dobra** a tinta: a constante sai para fora. Pintar o muro em dois dias gasta o mesmo que em um: o intervalo se **divide**. Se o lado esquerdo é igual ao direito, meça só um e **dobre**. As propriedades são o bom senso de quem já pintou muro.

```figura
titulo: Emendar intervalos
plano: -0.4 6 -0.5 4
altura: 260
curva neutro: 2+sen(x) 0.5 5.6
passo: De 1 até 3.
area verde: 2+sen(x) 1 3
texto verde: 2 1.2 | parte 1
passo: De 3 até 5.
area lilas: 2+sen(x) 3 5
texto lilas: 4 0.6 | parte 2
passo: Juntas, são a integral de 1 até 5.
area verde: 2+sen(x) 1 3
area lilas: 2+sen(x) 3 5
texto verde: 2 1.2 | parte 1
texto lilas: 4 0.6 | parte 2
```

## A lista

| Nome | Propriedade |
| --- | --- |
| múltiplo | $\int_a^b kf = k\int_a^b f$ |
| soma | $\int_a^b (f + g) = \int_a^b f + \int_a^b g$ |
| diferença | $\int_a^b (f - g) = \int_a^b f - \int_a^b g$ |
| constante | $\int_a^b k\, dx = k(b - a)$ |
| intervalo nulo | $\int_a^a f = 0$ |
| inverter | $\int_b^a f = -\int_a^b f$ |
| emendar | $\int_a^c f = \int_a^b f + \int_b^c f$ |
| comparar | se $f \le g$, então $\int_a^b f \le \int_a^b g$ |

As três primeiras valem também para a integral **indefinida**.

## Linearidade: quebrar em pedaços

$$
\int_0^2 (3x^2 - 4x + 1)\, dx = 3\int_0^2 x^2\, dx - 4\int_0^2 x\, dx + \int_0^2 1\, dx
$$

Com $\int_0^2 x^2\, dx = \frac{8}{3}$ e $\int_0^2 x\, dx = 2$: $8 - 8 + 2 = 2$.

## Inverter os limites

$\int_5^2$ anda para **trás**: cada largurinha $dx$ é negativa. Por isso o sinal troca. Isso faz a regra de emendar valer em qualquer ordem, até com $b$ fora do intervalo.

**Dado $\int_0^5 f = 10$ e $\int_0^3 f = 4$, quanto é $\int_3^5 f$?**

$$
\int_3^5 f = \int_0^5 f - \int_0^3 f = 10 - 4 = 6
$$

## Simetria: o maior poupador de contas

```figura
titulo: Par dobra, ímpar cancela
plano: -3 3 -3 4
altura: 260
passo: Par: os dois lados são iguais. Calcule um e dobre.
curva verde: 3-0.3*x^2
area verde: 3-0.3*x^2 -2.5 0
area lilas: 3-0.3*x^2 0 2.5
passo: Ímpar: um lado desconta o outro. Dá zero.
curva verde: 0.4*x^3-x
area verde: 0.4*x^3-x -2.5 0
area lilas: 0.4*x^3-x 0 2.5
```

Em intervalos de $-a$ até $a$:

$$
\text{par:} \int_{-a}^{a} f = 2\int_0^a f \qquad\qquad \text{ímpar:} \int_{-a}^{a} f = 0
$$

**$\int_{-4}^{4} \left(x^5 \cos x + 3\right) dx$.** O primeiro pedaço é ímpar vezes par: **ímpar**, dá zero. Sobra $3 \cdot 8 = 24$. Sem isso, seriam cinco integrações por partes.

## Comparar

Se uma função fica sempre embaixo da outra, a área dela é menor. Um caso útil:

$$
\left\lvert \int_a^b f(x)\, dx \right\rvert \le \int_a^b \lvert f(x) \rvert\, dx
$$

O saldo nunca é maior que a circulação.

## O que NÃO é propriedade

> [!nao] O produto não se separa
>
> $\int_a^b f \cdot g \neq \int_a^b f \cdot \int_a^b g$. Com $f = g = x$, de 0 a 1: $\frac{1}{3}$ de um lado, $\frac{1}{4}$ do outro.

> [!nao] Só constantes saem
>
> $\int x \cdot x^2\, dx$ **não é** $x\int x^2\, dx$. O $x$ varia dentro da soma. Só sai quem não depende da variável de integração.

> [!nao] Nem a divisão, nem a raiz, nem o quadrado
>
> $\int \frac{1}{x + 1}\, dx$ não é $\int \frac{1}{x} + \int 1$. Não há atalho: use uma [técnica](/conceitos/qual-tecnica-de-integracao-usar).

## Indo mais fundo: a troca que resolve sem calcular

Refletir o intervalo no meio não muda a área:

$$
\int_a^b f(x)\, dx = \int_a^b f(a + b - x)\, dx
$$

Parece inútil. Veja o que ela faz com $I = \int_0^{\frac{\pi}{2}} \frac{\operatorname{sen} x}{\operatorname{sen} x + \cos x}\, dx$. Trocando $x$ por $\frac{\pi}{2} - x$, seno vira cosseno:

$$
I = \int_0^{\frac{\pi}{2}} \frac{\cos x}{\cos x + \operatorname{sen} x}\, dx
$$

Some as duas versões de $I$. Os de cima completam o de baixo:

$$
2I = \int_0^{\frac{\pi}{2}} 1\, dx = \frac{\pi}{2} \quad\Rightarrow\quad I = \frac{\pi}{4}
$$

Nenhuma antiderivada foi usada. Às vezes a simetria vê o que a força bruta não alcança.

## Treine

**1.** $\int_1^4 f = 6$ e $\int_1^4 g = -2$. Quanto é $\int_1^4 (2f - 3g)$?

> [!resposta] Ver a resposta
>
> $12 + 6 = 18$.

**2.** Quanto é $\int_{-7}^{7} x^3\, dx$?

> [!resposta] Ver a resposta
>
> Ímpar, intervalo simétrico: **0**.

**3.** $\int_2^8 f = 5$. Quanto é $\int_8^2 f$?

> [!resposta] Ver a resposta
>
> $-5$.
