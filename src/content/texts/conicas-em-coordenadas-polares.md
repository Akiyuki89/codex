> [!definicao]
>
> Com a origem em um **foco**, toda cônica se escreve em [coordenadas polares](/conceitos/coordenadas-polares) como

$$
r = \frac{\ell}{1 + e\cos\theta}
$$

$r$ é a distância ao foco, $\theta$ é o ângulo, $e$ é a [excentricidade](/conceitos/excentricidade) e $\ell$ dá o tamanho.

> [!analogia] Contar a viagem de dentro do carro
>
> De um mapa, você descreve a cidade a partir da praça central. De dentro do carro, descreve a partir de **você**: “a farmácia está 200 metros à frente”. O centro da elipse é bonito no mapa, mas não há nada lá. No **foco** está o Sol. Medir a partir dele é medir de onde importa.

```figura
titulo: Uma fórmula, quatro curvas
plano: -7 4.4 -4.8 4.8
altura: igual
controle: e1 0 1.6 0.5 0.1
leitura: e = {e1}   r = 2 / (1 + {e1}·cos θ)
nivel verde: x^2+y^2-(2-e1*x)^2 0
ponto ambar: 0 0 | F @ 0 0.6
```

## Ler

**$r = \frac{6}{2 + \cos\theta}$.**

### 1. Quero 1 embaixo

divida tudo por 2

### 2. Fica

$r = \frac{3}{1 + 0,5\cos\theta}$

### 3. Excentricidade

$e = 0,5$

### 4. Curva

**Elipse**

> [!nao] O 1 vem antes
>
> Em $\frac{6}{2 + \cos\theta}$, a excentricidade não é 1. Só leia $e$ depois que o termo sozinho for **1**.

## Perto e longe

O cosseno vai de $1$ a $-1$. Então:

$$
r_{\text{perto}} = \frac{\ell}{1 + e} \quad (\theta = 0) \qquad\qquad r_{\text{longe}} = \frac{\ell}{1 - e} \quad (\theta = 180°)
$$

```conta
No exemplo, $\ell = 3$ e $e = 0,5$
r_{\text{perto}} = \frac{3}{1 + 0,5} = 2 | em $\theta = 0$, o cosseno é 1
r_{\text{longe}} = \frac{3}{1 - 0,5} = 6 | em $\theta = 180°$, o cosseno é $-1$
2a = 2 + 6 = 8 \;\Rightarrow\; a = 4 | os dois pontos são as pontas do eixo maior
c = a - r_{\text{perto}} = 4 - 2 = 2 | do centro ao foco
\frac{c}{a} = \frac{2}{4} = 0,5 | confira: é a excentricidade
```

E o $\ell$? É o $r$ em $\theta = 90°$, onde o cosseno é zero: a distância do foco até a curva, medida em ângulo reto com o eixo. Vale $\frac{b^2}{a}$.

```conta
Por que $\ell = \frac{b^2}{a}$
2a = \frac{\ell}{1 + e} + \frac{\ell}{1 - e} | perto mais longe é o eixo maior
2a = \frac{\ell(1 - e) + \ell(1 + e)}{(1 + e)(1 - e)} | mesmo denominador
2a = \frac{2\ell}{1 - e^2} | em cima, $-\ell e$ cancela com $+\ell e$; embaixo, soma pela diferença
\ell = a(1 - e^2) | isole o $\ell$
\ell = \frac{a^2(1 - e^2)}{a} = \frac{b^2}{a} | na elipse, $b^2 = a^2(1 - e^2)$
```

No exemplo: $b^2 = 16 - 4 = 12$, e $\frac{12}{4} = 3$. Confere.

## E se a curva não fecha?

- **$e = 1$:** em $\theta = 180°$ o denominador é zero. $r$ cresce sem limite: é a parábola indo embora.
- **$e > 1$:** o denominador zera antes, em $\cos\theta = -\frac{1}{e}$. Esses ângulos são as direções das [assíntotas](/conceitos/assintotas-da-hiperbole).

Por exemplo, com $e = 2$: $1 + 2\cos\theta = 0$ dá $\cos\theta = -\frac{1}{2}$, ou $\theta = 120°$. A curva foge nessa direção, e em $-120°$ também.

## De onde vem

Use a definição por [foco e diretriz](/conceitos/excentricidade): distância ao foco igual a $e$ vezes a distância à reta. Ponha o foco na origem e a diretriz em $x = d$.

```conta
De foco e diretriz para a fórmula
x = r\cos\theta | em polares, é o quanto o ponto está para o lado
\text{distância à reta} = d - r\cos\theta | da posição do ponto até a reta em pé
r = e\,(d - r\cos\theta) | distância ao foco é $e$ vezes a distância à reta
r + er\cos\theta = ed | abra e junte os $r$
r(1 + e\cos\theta) = ed | ponha o $r$ em evidência
r = \frac{\ell}{1 + e\cos\theta} | divida, e chame $ed$ de $\ell$
```

Sem nenhum quadrado. Em coordenadas comuns, a mesma dedução dava duas raízes e uma página.

## As variações

| Fórmula | Ponto mais próximo |
| --- | --- |
| $1 + e\cos\theta$ | à direita |
| $1 - e\cos\theta$ | à esquerda |
| $1 + e\operatorname{sen}\theta$ | em cima |
| $1 - e\operatorname{sen}\theta$ | embaixo |

É a mesma curva, virada. O $r$ é menor onde o denominador é maior.

## Treine

**1.** Que curva é $r = \frac{4}{1 + \cos\theta}$?

> [!resposta] Ver a resposta
>
> O termo sozinho já é 1, e o número do cosseno é $e = 1$: **parábola**.
>
> O ponto mais próximo é em $\theta = 0$: $\frac{4}{1 + 1} = 2$ do foco.

**2.** E $r = \frac{10}{2 - 3\cos\theta}$?

> [!resposta] Ver a resposta
>
> Divida em cima e embaixo por 2: $r = \frac{5}{1 - 1,5\cos\theta}$.
>
> $e = 1,5$, maior que 1.
>
> **Hipérbole.**

**3.** Perto 4 e longe 12. Ache $e$.

> [!resposta] Ver a resposta
>
> Eixo maior: $4 + 12 = 16$, então $a = 8$.
>
> $c = 8 - 4 = 4$.
>
> **$e = \frac{4}{8} = 0,5$**.
