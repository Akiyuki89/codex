> [!definicao]
>
> O tempo de vida $X$ tem distribuição de **Weibull**, com forma $k$ e escala $\lambda$, se

$$
P(X > x) = e^{-(x/\lambda)^k} \quad (x \ge 0)
$$

A **taxa de falha** (o risco de quebrar agora, tendo chegado até aqui) é

$$
h(x) = \frac{k}{\lambda}\left(\frac{x}{\lambda}\right)^{k-1}
$$

> [!analogia] Celular, lâmpada e pneu
>
> O celular com defeito de fábrica quebra na **primeira semana**; se passar dela, dura anos. Um raio queima a lâmpada velha e a nova com a **mesma** chance. O pneu, quanto mais roda, **mais perto** está do fim. São três histórias, e a Weibull conta as três girando um botão.

```figura
titulo: O botão k muda a história
plano: -0.12 2.62 -0.1 2.1
altura: 270
marcas: 0.5 0.5
controle: k 0.5 4 2 0.25
leitura: k = {k}: verde, quando quebra. Âmbar, o risco com a idade
curva verde: k*x^(k-1)*exp(-x^k) 0.01 2.6
curva ambar: k*x^(k-1) 0.01 2.6
```

## De onde vem a taxa de falha

Risco agora é a chance de quebrar no próximo instante, **entre os que chegaram até aqui**.

```conta
Da sobrevivência ao risco
S(x) = e^{-(x/\lambda)^k} | a chance de passar de $x$
f(x) = -S'(x) | densidade: o quanto a sobrevivência cai por unidade de tempo
-\left[-\left(\frac{x}{\lambda}\right)^k\right]' = \frac{k}{\lambda}\left(\frac{x}{\lambda}\right)^{k-1} | a derivada do expoente: desce o $k$, e sai $\frac{1}{\lambda}$ de dentro
f(x) = \frac{k}{\lambda}\left(\frac{x}{\lambda}\right)^{k-1}e^{-(x/\lambda)^k} | regra da cadeia: a exponencial se repete
h(x) = \frac{f(x)}{S(x)} = \frac{k}{\lambda}\left(\frac{x}{\lambda}\right)^{k-1} | divida por quem sobreviveu: a exponencial cancela
```

```conta
Com $k = 2$ e $\lambda = 10$ mil horas
h(5) = \frac{2}{10} \cdot \frac{5}{10} = 0,10 | com 5 mil horas: 10% por mil horas
h(10) = \frac{2}{10} \cdot \frac{10}{10} = 0,20 | com 10 mil horas: o risco dobrou
k = 1:\ h(x) = \frac{1}{\lambda} | com $k = 1$, o $x$ some: risco igual em toda idade
```

## Ler o k

| $k$ | O risco | Exemplo |
| --- | --- | --- |
| $< 1$ | cai com a idade | defeito de fábrica |
| $= 1$ | não muda | acidente |
| $> 1$ | sobe com a idade | desgaste |
| $\approx 3{,}5$ | sobe muito | quase um sino |

Com $k = 1$, é a [exponencial](/conceitos/distribuicao-exponencial).

## Passo a passo

**Rolamentos com $k = 2$ e escala $\lambda = 10$ mil horas.**

### 1. Sobrevivem a 5 mil horas?

$e^{-(0,5)^2} = e^{-0,25} \approx 77{,}9\%$

### 2. E a 10 mil?

$e^{-1} \approx 36{,}8\%$

### 3. Quando 10% já quebraram?

$\left(\frac{x}{10}\right)^2 = -\ln 0{,}9$: $x \approx 3{,}25$ mil horas

```conta
A vida B10, passo a passo
e^{-(x/10)^2} = 0,9 | se 10% quebraram, 90% sobrevivem
-\left(\frac{x}{10}\right)^2 = \ln 0,9 \approx -0,1054 | o logaritmo desfaz a exponencial
\frac{x}{10} = \sqrt{0,1054} \approx 0,3246 | troque o sinal e tire a raiz
x \approx 3,25 | multiplique por 10: 3,25 mil horas
```

O passo 3 é a **vida B10**, o número que os fabricantes publicam. É com ela que se decide a troca preventiva.

A escala $\lambda$ tem um significado fixo: seja qual for o $k$, em $x = \lambda$ já falharam $1 - e^{-1} \approx 63{,}2\%$.

## A curva da banheira

A vida de um produto tem três fases: no começo, o risco **cai** (defeitos de fábrica); no meio, fica **plano** (acidentes); no fim, **sobe** (desgaste). O desenho parece uma banheira.

É por isso que fábricas ligam aparelhos por algumas horas antes de vender: gastam a primeira fase dentro de casa.

> [!atencao] Trocar peça velha nem sempre ajuda
>
> Se $k \le 1$, a peça usada é igual ou **melhor** que a nova. Trocar “por prevenção” gasta dinheiro e ainda traz de volta os defeitos de fábrica. Descubra o $k$ antes.

## Achar o k nos dados

Tire o logaritmo duas vezes da sobrevivência $S(x) = P(X > x)$:

```conta
Dois logaritmos, uma reta
S(x) = e^{-(x/\lambda)^k} | comece pela sobrevivência
-\ln S(x) = \left(\frac{x}{\lambda}\right)^k | primeiro logaritmo: cai a exponencial
\ln\big(-\ln S(x)\big) = k\ln\frac{x}{\lambda} | segundo logaritmo: o $k$ desce
= k\ln x - k\ln\lambda | logaritmo de divisão é diferença: uma reta em $\ln x$
```

É uma **reta** em $\ln x$, e a inclinação é o próprio $k$. Dados que não formam reta não são Weibull.

> [!sim] Vento
>
> A velocidade do vento em um lugar costuma ser Weibull com $k$ perto de 2. Parques eólicos são planejados com essa curva.

## Treine

**1.** $k = 1$, $\lambda = 5$ anos. Chance de durar mais de 10?

> [!resposta] Ver a resposta
>
> $$
> P(X > 10) = e^{-(10/5)^1} = e^{-2} \approx 0,135
> $$
>
> Chance de **13,5%**.

**2.** $k = 3$, $\lambda = 100$. Chance de durar mais de 50?

> [!resposta] Ver a resposta
>
> $\frac{50}{100} = 0{,}5$, e $0{,}5^3 = 0{,}125$.
>
> $$
> P(X > 50) = e^{-0,125} \approx 0,882
> $$
>
> Chance de **88,2%**.

**3.** Um produto falha muito no primeiro mês e quase nada depois. $k$ maior ou menor que 1?

> [!resposta] Ver a resposta
>
> O risco **cai** com a idade. Em $h(x)$, a potência $x^{k-1}$ só diminui se o expoente for negativo:
>
> $$
> k - 1 < 0 \quad\Rightarrow\quad k < 1
> $$
>
> **Menor.**
