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

Agora a irmã parecida:

```conta
Calcular $\int_1^{\infty} \frac{1}{x}\, dx$
\int_1^b \frac{1}{x}\, dx = \big[\ln x\big]_1^b | o mesmo começo: uma letra no lugar do infinito
= \ln b - \ln 1 = \ln b | $\ln 1 = 0$
\lim_{b \to \infty} \ln b = \infty | o logaritmo cresce devagar, mas nunca para: **diverge**
```

Ponha números e veja a diferença:

| Até $b$ | $\int \frac{1}{x^2}$ | $\int \frac{1}{x}$ |
| --- | --- | --- |
| 10 | 0,9 | 2,3 |
| 1.000 | 0,999 | 6,9 |
| 1.000.000 | 0,999999 | 13,8 |

## A fronteira

| Integral | Converge quando |
| --- | --- |
| $\int_1^{\infty} \frac{1}{x^p}\, dx$ | $p > 1$ |
| $\int_0^1 \frac{1}{x^p}\, dx$ | $p < 1$ |
| $\int_0^{\infty} e^{-kx}\, dx$ | $k > 0$, e vale $\frac{1}{k}$ |

O caso $p = 1$ é a fronteira, e perde dos **dois** lados.

```conta
De onde vem a regra do $p$ (com $p \neq 1$)
\int_1^b x^{-p}\, dx = \left[\frac{x^{1 - p}}{1 - p}\right]_1^b | regra da potência: $-p + 1 = 1 - p$
= \frac{b^{1 - p} - 1}{1 - p} | ponha as pontas; $1$ elevado a qualquer coisa é 1
p > 1: \; b^{1 - p} = \frac{1}{b^{p - 1}} \to 0 | expoente negativo: o $b$ desce e a fração some
\int_1^{\infty} \frac{1}{x^p}\, dx = \frac{-1}{1 - p} = \frac{1}{p - 1} | converge, e este é o valor
p < 1: \; b^{1 - p} \to \infty | expoente positivo: cresce sem parar e diverge
```

Com $p = 2$: $\frac{1}{2 - 1} = 1$, como achamos. Com $p = 3$: $\frac{1}{2}$.

```conta
De onde vem o $\frac{1}{k}$
\int_0^b e^{-kx}\, dx = \left[-\frac{1}{k}e^{-kx}\right]_0^b | o $-k$ de dentro divide
= -\frac{1}{k}e^{-kb} + \frac{1}{k} | ponta de cima menos ponta de baixo; $e^0 = 1$
\to 0 + \frac{1}{k} = \frac{1}{k} | com $k > 0$, $e^{-kb}$ vai a zero
```

> [!nao] “Se a função vai a zero, converge”
>
> $\frac{1}{x} \to 0$ e a área é infinita. Ir a zero é **necessário** para as funções comuns, mas não basta.

## Tipo 2: a função explode

**$\int_0^4 \frac{1}{\sqrt{x}}\, dx$.** Em 0, a altura é infinita. Comece em $\varepsilon$, um número pequenininho, e aproxime.

```conta
Chegar perto da parede
\int_{\varepsilon}^4 x^{-\frac{1}{2}}\, dx = \big[2\sqrt{x}\big]_{\varepsilon}^4 | $-\frac{1}{2} + 1 = \frac{1}{2}$; dividir por $\frac{1}{2}$ dá o 2
= 2\sqrt{4} - 2\sqrt{\varepsilon} = 4 - 2\sqrt{\varepsilon} | ponha as pontas
\varepsilon = 0,01 \Rightarrow 4 - 0,2 = 3,8 | um teste: quase tudo já está aqui
\lim_{\varepsilon \to 0^+} (4 - 2\sqrt{\varepsilon}) = 4 | $\sqrt{\varepsilon}$ some: converge e vale 4
```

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

```conta
Uma das metades, com cuidado
\int_{\varepsilon}^1 x^{-2}\, dx = \left[-\frac{1}{x}\right]_{\varepsilon}^1 = \frac{1}{\varepsilon} - 1 | pare em $\varepsilon$, antes da explosão
\varepsilon = 0,01 \Rightarrow 100 - 1 = 99 | já está grande
\lim_{\varepsilon \to 0^+} \left(\frac{1}{\varepsilon} - 1\right) = \infty | cresce sem parar: esta metade diverge, e a integral toda também
```

## Dos dois lados

$\int_{-\infty}^{\infty} f$: parta em qualquer ponto, e **cada** pedaço tem de convergir.

```conta
Calcular $\int_{-\infty}^{\infty} \frac{1}{1 + x^2}\, dx$
\int_0^b \frac{1}{1 + x^2}\, dx = \arctg b - \arctg 0 = \arctg b | metade da direita, pela tabela
\lim_{b \to \infty} \arctg b = \frac{\pi}{2} | o ângulo cuja tangente cresce sem parar chega a 90°
\int_{-\infty}^0 \frac{1}{1 + x^2}\, dx = \frac{\pi}{2} | a função é par: a metade da esquerda é igual
\frac{\pi}{2} + \frac{\pi}{2} = \pi | as duas convergem: some
```

> [!nao] Não cancele infinitos
>
> $\int_{-\infty}^{\infty} x\, dx$ **não é** zero “por simetria”. Cada metade diverge, então a integral não existe. Seria $\infty - \infty$.

## Saber se converge, sem calcular

**Comparação.** Se $0 \le f \le g$:

- $g$ converge $\Rightarrow$ $f$ converge: está presa embaixo.
- $f$ diverge $\Rightarrow$ $g$ diverge: é empurrada para cima.

$\int_1^{\infty} e^{-x^2}\, dx$ não tem fórmula. Dá para saber que converge mesmo assim:

```conta
Prender embaixo de uma conhecida
x \ge 1 \Rightarrow x^2 \ge x | multiplique $x \ge 1$ por $x$, que é positivo
e^{-x^2} \le e^{-x} | expoente mais negativo, número menor
\int_1^{\infty} e^{-x}\, dx = \big[-e^{-x}\big]_1^{\infty} = 0 + e^{-1} | a maior se calcula
\int_1^{\infty} e^{-x^2}\, dx \le 0,368 | a menor está presa: converge
```

O valor verdadeiro, achado por computador, é perto de $0,139$. Cabe embaixo de $0,368$.

**Comparação no limite.** Lá longe, só os termos mais fortes contam. Para $\frac{x}{x^3 + 5}$, fica $\frac{x}{x^3} = \frac{1}{x^2}$. A divisão entre as duas confirma:

```conta
As duas se comportam igual?
\frac{x}{x^3 + 5} \div \frac{1}{x^2} = \frac{x^3}{x^3 + 5} | dividir por $\frac{1}{x^2}$ é multiplicar por $x^2$
= \frac{1}{1 + \frac{5}{x^3}} \to 1 | divida em cima e embaixo por $x^3$; $\frac{5}{x^3}$ vai a zero
\int_1^{\infty} \frac{x}{x^3 + 5}\, dx \text{ converge} | o limite é um número positivo: as duas têm o mesmo destino, e $\frac{1}{x^2}$ converge
```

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

```conta
O volume
\pi\left(\frac{1}{x}\right)^2 dx = \frac{\pi}{x^2}\, dx | uma fatia é um disco de raio $\frac{1}{x}$ e espessura $dx$
\pi\int_1^{\infty} \frac{1}{x^2}\, dx = \pi \cdot 1 = \pi | é a integral que já calculamos: converge
```

```conta
A área da superfície
2\pi \cdot \frac{1}{x} \cdot \sqrt{1 + \frac{1}{x^4}}\, dx | um anel: comprimento da volta vezes a largura inclinada
\ge 2\pi \cdot \frac{1}{x}\, dx | a raiz é maior que 1, então tirá-la só diminui
\int_1^b \frac{2\pi}{x}\, dx = 2\pi\ln b \to \infty | a menor já não para: a superfície **diverge**
```

Então dá para **encher** a trombeta com $\pi$ litros de tinta, mas não há tinta no mundo que chegue para **pintar** a parede dela. Como, se ao enchê-la a tinta encosta em toda a parede? A saída está na palavra “pintar”. Tinta de verdade tem espessura. Lá no fundo, a corneta fica mais fina que qualquer camada. Encher usa camadas cada vez mais finas. Pintar, com espessura fixa, não.

O paradoxo é de **Torricelli**, em 1643, e virou assunto de filósofos por décadas. Uma forma infinita com volume finito parecia ofensa ao bom senso.

## Treine

**1.** $\int_0^{\infty} e^{-2x}\, dx$

> [!resposta] Ver a resposta
>
> $$
> \int_0^b e^{-2x}\, dx = \left[-\frac{e^{-2x}}{2}\right]_0^b = \frac{1}{2} - \frac{e^{-2b}}{2}
> $$
>
> Com $b \to \infty$, $e^{-2b}$ vai a zero. Sobra **$\frac{1}{2}$**.

**2.** $\int_1^{\infty} \frac{1}{\sqrt{x}}\, dx$ converge?

> [!resposta] Ver a resposta
>
> $\frac{1}{\sqrt{x}} = \frac{1}{x^{1/2}}$: $p = \frac{1}{2}$, que não é maior que 1. **Diverge.**
>
> $$
> \int_1^b x^{-\frac{1}{2}}\, dx = 2\sqrt{b} - 2 \to \infty
> $$

**3.** $\int_2^{\infty} \frac{1}{x^4 + x}\, dx$ converge? Por quê?

> [!resposta] Ver a resposta
>
> Converge. Para $x \ge 2$, $x^4 + x > x^4$. Denominador maior, fração menor:
>
> $$
> \frac{1}{x^4 + x} < \frac{1}{x^4}
> $$
>
> A da direita converge ($p = 4$), e vale $\int_2^{\infty} x^{-4}\, dx = \frac{1}{3 \cdot 8} = \frac{1}{24}$. A da esquerda está presa embaixo dela.
