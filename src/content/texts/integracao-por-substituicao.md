> [!definicao]
>
> Na **substituição**, você chama um pedaço da função de $u$. Se a derivada desse pedaço também estiver ali, a integral fica simples:

$$
\int f(\verde{g(x)}) \cdot \lilas{g'(x)\, dx} = \int f(\verde{u})\, \lilas{du}
$$

> [!analogia] O apelido
>
> “A filha mais velha da irmã do meu pai me ligou.” Cansativo. Dê um apelido: “a Bia me ligou”. A frase ficou curta, e ninguém mudou de assunto. No fim, se alguém perguntar quem é a Bia, você desfaz o apelido. $u$ é o apelido de um pedaço comprido.

```figura
titulo: Os retângulos mudam de forma, a área não
plano: -0.4 9.6 -0.6 6.6
altura: 270
marcas: 1 1
passo: ∫ 2x·√x dx, de 1 a 2: estreita e alta.
curva verde: 2*x*x^0.5 0 2.3
area verde: 2*x*x^0.5 1 2
texto verde: 1 5.8 | em x
passo: Com u = x², a mesma área fica mais larga e mais baixa.
curva lilas: x^0.25 0 9.4
area lilas: x^0.25 1 4
texto lilas: 5.6 2.6 | em u
```

## O roteiro

**$\int 2x(x^2 + 1)^5\, dx$.**

### 1. Escolha u

O de dentro: $u = x^2 + 1$

### 2. Derive

$du = 2x\, dx$

### 3. Troque tudo

$\int u^5\, du = \frac{u^6}{6} + C$

### 4. Desfaça

$\frac{(x^2 + 1)^6}{6} + C$

Abrir a quinta potência daria uma página. A troca deu uma linha.

## Quando falta um número

**$\int x^2 e^{x^3}\, dx$.** $u = x^3$, $du = 3x^2\, dx$. Mas só há $x^2\, dx$. Sem problema: $x^2\, dx = \frac{du}{3}$.

$$
\int e^u \cdot \frac{du}{3} = \frac{1}{3}e^{x^3} + C
$$

> [!atencao] Número pode faltar, x não
>
> Constantes entram e saem da integral à vontade. Se faltar um $x$, você **não** pode inventá-lo. $\int e^{x^3}\, dx$ não tem o $x^2$ e não sai por aqui.

## Como escolher o u

| Se há | Tente $u =$ |
| --- | --- |
| parêntese elevado | o de dentro |
| raiz | o de dentro |
| $e^{\text{algo}}$ | o algo |
| $\frac{\text{algo}'}{\text{algo}}$ | o de baixo |
| $\ln x$ e $\frac{1}{x}$ | $\ln x$ |

**$\int \frac{\ln x}{x}\, dx$.** $u = \ln x$, $du = \frac{1}{x}\, dx$: $\int u\, du = \frac{(\ln x)^2}{2} + C$.

**$\int \tg x\, dx = \int \frac{\operatorname{sen} x}{\cos x}\, dx$.** $u = \cos x$, $du = -\operatorname{sen} x\, dx$: $-\int \frac{1}{u}\, du = -\ln\lvert \cos x \rvert + C$.

## Quando sobra um x

**$\int x\sqrt{x + 1}\, dx$.** $u = x + 1$, $du = dx$. Sobrou o $x$: escreva-o com $u$, $x = u - 1$.

$$
\int (u - 1)\sqrt{u}\, du = \int \left(u^{\frac{3}{2}} - u^{\frac{1}{2}}\right) du = \frac{2}{5}(x + 1)^{\frac{5}{2}} - \frac{2}{3}(x + 1)^{\frac{3}{2}} + C
$$

## Com limites

Troque os limites **junto**. Aí não é preciso desfazer o apelido.

**$\int_0^2 x(x^2 + 1)^3\, dx$.** $u = x^2 + 1$. Quando $x = 0$, $u = 1$. Quando $x = 2$, $u = 5$:

$$
\frac{1}{2}\int_1^5 u^3\, du = \frac{1}{8}\left[u^4\right]_1^5 = \frac{624}{8} = 78
$$

> [!nao] Misturar limites de x com função de u
>
> $\frac{1}{8}\left[u^4\right]_0^2$ dá 2, errado. Ou troca os limites, ou volta para $x$ antes de usar os antigos.

> [!nao] Esquecer de trocar o dx
>
> $dx$ não é $du$. $\int \cos(5x)\, dx$ com $u = 5x$ pede $dx = \frac{du}{5}$. É daí que vem o $\frac{1}{5}$.

## Indo mais fundo: o du é uma régua

Por que $du = g'(x)\, dx$? Porque trocar de variável **estica** o eixo. Com $u = x^2$, o pedaço de 1 a 2 em $x$ vira o pedaço de 1 a 4 em $u$: três vezes mais largo. Perto de $x$, o fator é $2x$. O $du$ registra o quanto cada largurinha esticou, para que a área não mude.

É o câmbio de moeda: ao passar de reais para dólares, muda o número da etiqueta **e** o tamanho da unidade. Se você troca só um dos dois, perde dinheiro.

Em duas dimensões, o fator de esticamento é de **área**, e se chama [jacobiano](/conceitos/jacobiano). O famoso $r$ que aparece em $r\, dr\, d\theta$ nas coordenadas polares é exatamente isto: o $du$ do plano.

## Treine

**1.** $\int \cos x \cdot e^{\operatorname{sen} x}\, dx$

> [!resposta] Ver a resposta
>
> $u = \operatorname{sen} x$: $e^{\operatorname{sen} x} + C$.

**2.** $\int \frac{x}{x^2 + 9}\, dx$

> [!resposta] Ver a resposta
>
> $u = x^2 + 9$: $\frac{1}{2}\ln(x^2 + 9) + C$.

**3.** $\int_0^1 3x^2(x^3 + 1)^4\, dx$

> [!resposta] Ver a resposta
>
> $\int_1^2 u^4\, du = \frac{32 - 1}{5} = \frac{31}{5}$.
