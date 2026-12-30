> [!definicao]
>
> Uma integral é **imprópria** quando o intervalo é **infinito** ou quando a função **explode** dentro dele. Calcula-se com um limite:

$$
\int_a^{\infty} f(x)\, dx = \lim_{b \to \infty} \int_a^b f(x)\, dx
$$

> [!analogia] A dieta infinita
>
> Você come metade do bolo hoje, metade do que sobrou amanhã, e assim por diante, **para sempre**. Quantos bolos no total? Um. Infinitos dias, quantidade finita. Agora troque: hoje um bolo, amanhã meio, depois um terço, um quarto… Também diminui sempre. E o total é **infinito**. Diminuir não basta: é preciso diminuir **rápido o suficiente**.

```figura
titulo: Duas caudas que parecem iguais
plano: 0 12 -0.15 1.3
altura: 260
marcas: 2 0.5
controle: b 1.5 12 4 0.5
leitura: ∫1/x² = {1-1/b} (vai para 1)   ∫1/x = {ln(b)} (não para)
curva verde: 1/x^2 0.9 12
curva lilas: 1/x 0.8 12
area lilas: 1/x 1 b
area verde: 1/x^2 1 b
```

## Tipo 1: até o infinito

**$\int_1^{\infty} \frac{1}{x^2}\, dx$.**

### 1. Ponha uma letra

$\int_1^b x^{-2}\, dx$

### 2. Integre

$\left[-\frac{1}{x}\right]_1^b = 1 - \frac{1}{b}$

### 3. Faça o limite

$b \to \infty$: $1 - 0 = 1$

### 4. Conclua

**Converge** e vale 1

Já $\int_1^{\infty} \frac{1}{x}\, dx = \lim \ln b = \infty$: **diverge**.

## A fronteira

| Integral | Converge quando |
| --- | --- |
| $\int_1^{\infty} \frac{1}{x^p}\, dx$ | $p > 1$ |
| $\int_0^1 \frac{1}{x^p}\, dx$ | $p < 1$ |
| $\int_0^{\infty} e^{-kx}\, dx$ | $k > 0$, e vale $\frac{1}{k}$ |

O caso $p = 1$ é a fronteira, e perde dos **dois** lados.

> [!nao] “Se a função vai a zero, converge”
>
> $\frac{1}{x} \to 0$ e a área é infinita. Ir a zero é **necessário** para as funções comuns, mas não basta.

## Tipo 2: a função explode

**$\int_0^4 \frac{1}{\sqrt{x}}\, dx$.** Em 0, a altura é infinita. Comece em $\varepsilon$ e aproxime:

$$
\lim_{\varepsilon \to 0^+} \big[2\sqrt{x}\big]_{\varepsilon}^4 = 4 - 0 = 4
$$

```figura
titulo: Infinitamente alta, com área 4
plano: -0.3 4.6 -0.3 4.4
altura: 250
curva verde: 1/raiz(x) 0.04 4.5
area verde: 1/raiz(x) 0.06 4
```

> [!atencao] A explosão pode estar escondida no meio
>
> $\int_{-1}^{1} \frac{1}{x^2}\, dx$: explode em 0. Parta em dois: $\int_{-1}^{0}$ e $\int_0^1$. Os **dois** precisam convergir. Aqui, nenhum converge: a integral diverge. Quem não percebe responde $-2$.

## Dos dois lados

$\int_{-\infty}^{\infty} f$: parta em qualquer ponto, e **cada** pedaço tem de convergir.

$$
\int_{-\infty}^{\infty} \frac{1}{1 + x^2}\, dx = \frac{\pi}{2} + \frac{\pi}{2} = \pi
$$

> [!nao] Não cancele infinitos
>
> $\int_{-\infty}^{\infty} x\, dx$ **não é** zero “por simetria”. Cada metade diverge, então a integral não existe. Seria $\infty - \infty$.

## Saber se converge, sem calcular

**Comparação.** Se $0 \le f \le g$:

- $g$ converge $\Rightarrow$ $f$ converge: está presa embaixo.
- $f$ diverge $\Rightarrow$ $g$ diverge: é empurrada para cima.

$\int_1^{\infty} e^{-x^2}\, dx$ não tem fórmula. Mas, para $x \ge 1$, $e^{-x^2} \le e^{-x}$, cuja integral converge. Logo, a primeira **converge**.

**Comparação no limite.** $\frac{x}{x^3 + 5}$ se comporta como $\frac{1}{x^2}$ lá longe: converge. Fique com os termos mais fortes e use a tabela.

## Indo mais fundo: a trombeta de Gabriel

Gire a curva $y = \frac{1}{x}$, a partir de 1, em volta do eixo. Sai uma corneta infinita.

```figura
titulo: A trombeta de Gabriel
plano: 0 12 -2.4 2.4
altura: 220
marcas: 0 0
eixos: x
curva verde: 1/x 1 12
curva verde: -1/x 1 12
entre lilas: 1/x -1/x 1 12
segmento verde: 1 -1 1 1
```

O **volume** usa $\frac{1}{x^2}$, e converge: $\pi\int_1^{\infty} \frac{1}{x^2}\, dx = \pi$. A **área da superfície** usa algo maior que $\frac{1}{x}$, e **diverge**.

Então dá para **encher** a trombeta com $\pi$ litros de tinta, mas não há tinta no mundo que chegue para **pintar** a parede dela. Como, se ao enchê-la a tinta encosta em toda a parede? A saída está na palavra “pintar”. Tinta de verdade tem espessura. Lá no fundo, a corneta fica mais fina que qualquer camada. Encher usa camadas cada vez mais finas. Pintar, com espessura fixa, não.

O paradoxo é de **Torricelli**, em 1643, e virou assunto de filósofos por décadas. Uma forma infinita com volume finito parecia ofensa ao bom senso.

## Treine

**1.** $\int_0^{\infty} e^{-2x}\, dx$

> [!resposta] Ver a resposta
>
> $\frac{1}{2}$.

**2.** $\int_1^{\infty} \frac{1}{\sqrt{x}}\, dx$ converge?

> [!resposta] Ver a resposta
>
> Não: $p = \frac{1}{2} \le 1$.

**3.** $\int_2^{\infty} \frac{1}{x^4 + x}\, dx$ converge? Por quê?

> [!resposta] Ver a resposta
>
> Sim. É menor que $\frac{1}{x^4}$, que converge.
