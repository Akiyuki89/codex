> [!definicao]
>
> Uma página de **consulta** para o módulo de integrais. Cada bloco leva ao tópico que explica o porquê.

> [!analogia] A caixa de ferramentas
>
> Ninguém guarda a furadeira na mesma gaveta dos parafusos. Aqui, cada gaveta tem um tipo de coisa: regras, tabela, técnicas, aplicações. Saber **em que gaveta procurar** já é metade do serviço.

```figura
titulo: Um pedacinho, três perguntas
plano: -0.4 5.4 -0.5 4.2
altura: 270
curva verde: 1.4+0.35*x+0.7*sen(1.3*x) 0.5 4.8
passo: Área: some retângulos finos, altura vezes dx.
area verde: 1.4+0.35*x+0.7*sen(1.3*x) 0.5 4.8
retangulo ambar: 2 0 0.2 2.461
texto ambar: 3.1 1 | f(x) dx
passo: Comprimento: some hipotenusas, √(dx² + dy²).
segmento ambar: 1 2.42 1.5 2.59
texto ambar: 1.25 2.95 | ds
passo: Volume: gire. Cada fatia é um disco, π·f(x)² dx.
area verde: 1.4+0.35*x+0.7*sen(1.3*x) 0.5 4.8
segmento ambar: 2 0 2 2.461 | raio f(x) @ 2.95 1.2
```

## As duas ideias

$$
\int_a^b f(x)\, dx = F(b) - F(a) \qquad\qquad \frac{d}{dx}\int_a^x f(t)\, dt = f(x)
$$

[Teorema fundamental](/conceitos/teorema-fundamental-do-calculo)

## Propriedades

| Regra | Fórmula |
| --- | --- |
| linear | $\int (kf + g) = k\int f + \int g$ |
| inverter | $\int_b^a = -\int_a^b$ |
| emendar | $\int_a^b + \int_b^c = \int_a^c$ |
| par | $\int_{-a}^a f = 2\int_0^a f$ |
| ímpar | $\int_{-a}^a f = 0$ |
| média | $\frac{1}{b - a}\int_a^b f$ |

## Tabela mínima

| $f$ | $\int f\, dx$ |
| --- | --- |
| $x^n$ | $\frac{x^{n+1}}{n+1}$ |
| $\frac{1}{x}$ | $\ln\lvert x \rvert$ |
| $e^{kx}$ | $\frac{1}{k}e^{kx}$ |
| $\operatorname{sen} x$ | $-\cos x$ |
| $\cos x$ | $\operatorname{sen} x$ |
| $\sec^2 x$ | $\tg x$ |
| $\frac{1}{a^2 + x^2}$ | $\frac{1}{a}\arctg\frac{x}{a}$ |
| $\frac{1}{\sqrt{a^2 - x^2}}$ | $\arcsen\frac{x}{a}$ |

A [tabela completa](/conceitos/tabela-de-integrais) tem as demais.

## Técnicas

| Pista | Técnica |
| --- | --- |
| função e a derivada dela | [substituição](/conceitos/integracao-por-substituicao) |
| produto de tipos diferentes | [partes](/conceitos/integracao-por-partes): $uv - \int v\, du$ |
| potências de seno e cosseno | [ímpar ou par](/conceitos/integrais-trigonometricas) |
| $\sqrt{a^2 \pm x^2}$ | [troca trigonométrica](/conceitos/substituicao-trigonometrica) |
| fração de polinômios | [parciais](/conceitos/fracoes-parciais) |
| sem fórmula | [Simpson](/conceitos/integracao-numerica) |

## Aplicações

| Quero | Integro |
| --- | --- |
| [área](/conceitos/area-entre-curvas) | cima $-$ baixo |
| [disco](/conceitos/volume-por-discos) | $\pi r^2$ |
| [anel](/conceitos/volume-por-discos) | $\pi(R^2 - r^2)$ |
| [casca](/conceitos/volume-por-cascas) | $2\pi x f(x)$ |
| [comprimento](/conceitos/comprimento-de-arco) | $\sqrt{1 + (f')^2}$ |
| [superfície](/conceitos/area-de-superficie-de-revolucao) | $2\pi f\sqrt{1 + (f')^2}$ |
| [trabalho](/conceitos/trabalho-de-uma-forca-variavel) | $F(x)$ |
| [centro](/conceitos/centro-de-massa) | $x f(x)$, sobre a área |

> [!sim] Uma receita para todas
>
> 1. Corte em pedacinhos. 2. Escreva quanto vale **um** pedacinho. 3. Ponha o $\int$ na frente. Quem faz isso não precisa decorar nenhuma dessas linhas.

## Impróprias

| Integral | Converge se |
| --- | --- |
| $\int_1^{\infty} \frac{1}{x^p}\, dx$ | $p > 1$ |
| $\int_0^1 \frac{1}{x^p}\, dx$ | $p < 1$ |

## Os erros mais caros

> [!nao] Leia antes de entregar
>
> A maioria se pega derivando a resposta.

- Esquecer o $+\,C$ na indefinida.
- Trocar para $u$ e manter os limites de $x$.
- $\int f \cdot g = \int f \cdot \int g$. **Não.**
- $(R - r)^2$ no lugar de $R^2 - r^2$.
- Não separar onde as curvas se cruzam.
- Integrar por cima de uma assíntota.

## Treine

**1.** $\int_0^1 x e^{x^2}\, dx$

> [!resposta] Ver a resposta
>
> $u = x^2$ e $x\, dx = \frac{du}{2}$; os limites continuam 0 e 1.
>
> $$
> \frac{1}{2}\int_0^1 e^u\, du = \frac{1}{2}\big[e^u\big]_0^1 = \frac{e - 1}{2}
> $$

**2.** $\int x e^x\, dx$

> [!resposta] Ver a resposta
>
> Partes, com $u = x$ e $dv = e^x\, dx$: $du = dx$ e $v = e^x$.
>
> $$
> x e^x - \int e^x\, dx = x e^x - e^x + C
> $$
>
> Em evidência: **$e^x(x - 1) + C$**.

**3.** Volume ao girar $y = e^x$, de 0 a 1, em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> Discos: o raio é $e^x$, e $(e^x)^2 = e^{2x}$.
>
> $$
> \pi\int_0^1 e^{2x}\, dx = \pi\left[\frac{e^{2x}}{2}\right]_0^1 = \frac{\pi(e^2 - 1)}{2}
> $$
