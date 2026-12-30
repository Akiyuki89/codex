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

No exemplo: perto, $\frac{3}{1,5} = 2$; longe, $\frac{3}{0,5} = 6$. O eixo maior é $2 + 6 = 8$, então $a = 4$. E $c = 4 - 2 = 2$. Confira: $\frac{c}{a} = 0,5$.

E o $\ell$? É o $r$ em $\theta = 90°$, onde o cosseno é zero: a distância do foco até a curva, medida em ângulo reto com o eixo. Vale $\frac{b^2}{a}$.

## E se a curva não fecha?

- **$e = 1$:** em $\theta = 180°$ o denominador é zero. $r$ cresce sem limite: é a parábola indo embora.
- **$e > 1$:** o denominador zera antes, em $\cos\theta = -\frac{1}{e}$. Esses ângulos são as direções das [assíntotas](/conceitos/assintotas-da-hiperbole).

## De onde vem

Use a definição por [foco e diretriz](/conceitos/excentricidade): distância ao foco igual a $e$ vezes a distância à reta. Com o foco na origem e a diretriz em $x = d$, a distância à reta é $d - r\cos\theta$. Logo

$$
r = e(d - r\cos\theta) \quad\Rightarrow\quad r(1 + e\cos\theta) = ed
$$

e $\ell = ed$. Três linhas, sem nenhum quadrado. Em coordenadas comuns, a mesma dedução dava duas raízes e uma página.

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
> $e = 1$: **parábola**, a 2 do foco no ponto mais próximo.

**2.** E $r = \frac{10}{2 - 3\cos\theta}$?

> [!resposta] Ver a resposta
>
> $\frac{5}{1 - 1,5\cos\theta}$: $e = 1,5$, **hipérbole**.

**3.** Perto 4 e longe 12. Ache $e$.

> [!resposta] Ver a resposta
>
> $a = 8$, $c = 4$: $e = 0,5$.
