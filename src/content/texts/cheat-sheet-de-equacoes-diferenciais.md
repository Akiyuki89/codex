> [!definicao]
>
> Uma página de **consulta** para equações diferenciais. O passo mais importante é o primeiro: **reconhecer o tipo**.

> [!analogia] A triagem do pronto-socorro
>
> Ninguém começa um tratamento pela porta. Primeiro, a triagem: o que você sente? Desde quando? A resposta leva à sala certa. Com equações é igual: ordem? linear? separa? Trinta segundos de triagem evitam uma hora no tratamento errado.

```figura
titulo: Os três finais possíveis
plano: -0.5 8 -2 2.4
altura: 280
passo: Some: todas as raízes com parte real negativa.
curva verde: 1.8*exp(-0.5*x)*cos(3*x) 0 8
passo: Fica: raízes imaginárias puras.
curva lilas: 1.3*cos(3*x) 0 8
passo: Explode: alguma parte real positiva.
curva erro: 0.12*exp(0.36*x)*cos(3*x) 0 8
```

## Primeira ordem

| Tipo | Forma | Método |
| --- | --- | --- |
| [separável](/conceitos/equacoes-separaveis) | $y' = g(x)h(y)$ | separe |
| [linear](/conceitos/equacoes-lineares-de-primeira-ordem) | $y' + py = q$ | $\mu = e^{\int p}$ |
| [exata](/conceitos/equacoes-exatas) | $M_y = N_x$ | $F = C$ |
| [homogênea](/conceitos/substituicoes-em-equacoes-diferenciais) | só $\frac{y}{x}$ | $v = \frac{y}{x}$ |
| [Bernoulli](/conceitos/substituicoes-em-equacoes-diferenciais) | $qy^n$ | $u = y^{1-n}$ |

## Prontas para usar

| Equação | Solução |
| --- | --- |
| $y' = ky$ | $y_0 e^{kt}$ |
| $y' + ay = b$ | $\frac{b}{a} + Ce^{-ax}$ |
| [logística](/conceitos/equacao-logistica) | $\frac{M}{1 + Ae^{-kt}}$ |
| $y'' + \omega^2 y = 0$ | $C_1\cos\omega t + C_2\operatorname{sen}\omega t$ |

Dobro e meia-vida: $\frac{\ln 2}{\lvert k \rvert}$.

## Segunda ordem, coeficientes constantes

$ar^2 + br + c = 0$:

| Raízes | $y_h$ |
| --- | --- |
| $r_1 \ne r_2$ | $C_1 e^{r_1 x} + C_2 e^{r_2 x}$ |
| dupla | $(C_1 + C_2 x)e^{rx}$ |
| $\alpha \pm \beta i$ | $e^{\alpha x}(C_1\cos\beta x + C_2\operatorname{sen}\beta x)$ |

**Com força:** $y = y_h + y_p$.

- $g$ é polinômio, exponencial ou seno: [chute igual](/conceitos/coeficientes-a-determinar). Repetiu $y_h$? Vezes $x$.
- $g$ é outra coisa: [variação de parâmetros](/conceitos/variacao-de-parametros).

## Mola

$\omega_0 = \sqrt{\frac{k}{m}}$, $\; T = \frac{2\pi}{\omega_0}$, crítico em $c = 2\sqrt{mk}$.

## Laplace

| $f$ | $F$ |
| --- | --- |
| $t^n$ | $\frac{n!}{s^{n+1}}$ |
| $e^{at}$ | $\frac{1}{s - a}$ |
| $\operatorname{sen} bt$, $\cos bt$ | $\frac{b}{s^2 + b^2}$, $\frac{s}{s^2 + b^2}$ |
| $f'$ | $sF - f(0)$ |
| $e^{at}f$ | $F(s - a)$ |
| $u(t - a)f(t - a)$ | $e^{-as}F$ |

## Sistemas

Autovalores: $r^2 - (a + d)r + (ad - bc) = 0$. Partes reais negativas: [estável](/conceitos/sistemas-de-equacoes-diferenciais).

## Fourier e EDP

- $b_n = \frac{1}{\pi}\int_{-\pi}^{\pi} f\operatorname{sen} nx\, dx$, e $a_n$ com cosseno.
- Calor: $e^{-kn^2 t}\operatorname{sen} nx$. Onda: $\cos(nct)\operatorname{sen} nx$.

## Numérico

| Método | Fórmula |
| --- | --- |
| [Euler](/conceitos/metodo-de-euler) | $y + hf(x, y)$ |
| [RK4](/conceitos/runge-kutta) | $y + \frac{h}{6}(k_1 + 2k_2 + 2k_3 + k_4)$ |

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> E sempre confira: derive a resposta e substitua na equação.

- Pôr o $C$ só no fim da conta.
- Perder a solução constante ao dividir por $y$.
- Usar o fator integrante sem a forma padrão.
- Aplicar as condições iniciais só em $y_h$.
- Esquecer o $f(0)$ na transformada da derivada.

## Treine

**1.** Que método usar em $y' = \frac{x}{y}$?

> [!resposta] Ver a resposta
>
> O lado direito é $x$ vezes $\frac{1}{y}$: **separável**.
>
> $y\, dy = x\, dx$, então $\frac{y^2}{2} = \frac{x^2}{2} + C$.
>
> $y^2 = x^2 + C$, com outro $C$.

**2.** E em $y'' + y = \tg x$?

> [!resposta] Ver a resposta
>
> Os coeficientes são constantes, mas $\tg x$ não está na tabela dos chutes: derivando, nunca se repete.
>
> **Variação de parâmetros**, com $y_1 = \cos x$, $y_2 = \operatorname{sen} x$ e $W = 1$.

**3.** E em $y' = \operatorname{sen}(xy)$?

> [!resposta] Ver a resposta
>
> Não separa: $x$ e $y$ estão presos dentro do seno.
>
> Não é linear: o $y$ está dentro do seno.
>
> **Nenhuma fórmula**: campo de direções para ver a forma e RK4 para os números.
