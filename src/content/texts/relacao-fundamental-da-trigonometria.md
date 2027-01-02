> [!definicao]
>
> Para **qualquer** ângulo, o quadrado do seno mais o quadrado do cosseno dá **1**. É a igualdade mais usada da trigonometria.

$$
\lilas{\operatorname{sen}^2 \theta} + \verde{\cos^2 \theta} = 1
$$

> [!analogia] O cobertor curto
>
> Você tem um cobertor de tamanho fixo para cobrir a **altura** e a **largura**. Se puxa para cima, falta para o lado. O total, medido em quadrados, é sempre 1. Seno grande **obriga** cosseno pequeno. Um não cresce sem o outro diminuir.

```figura
titulo: O raio não muda: 1 em qualquer posição
plano: -1.7 1.7 -1.35 1.35
altura: igual
marcas: 0 0
controle: graus 5 85 50 5
leitura: {sen(graus*pi/180)^2} + {cos(graus*pi/180)^2} = 1
circulo neutro: 0 0 1
segmento neutro: 0 0 cos(graus*pi/180) sen(graus*pi/180)
segmento verde: 0 0 cos(graus*pi/180) 0
segmento lilas: cos(graus*pi/180) 0 cos(graus*pi/180) sen(graus*pi/180)
ponto ambar: cos(graus*pi/180) sen(graus*pi/180)
```

## Por que é verdade

No [ciclo](/conceitos/ciclo-trigonometrico), o raio, a altura e o desvio formam um triângulo retângulo. Os catetos são o seno e o cosseno, e a hipotenusa é o raio, que mede 1. Pitágoras:

$$
(\text{altura})^2 + (\text{desvio})^2 = 1^2
$$

É só isso. Ela é o **teorema de Pitágoras** usando outro nome.

```conta
Três conferências
30°: \; \left(\frac{1}{2}\right)^2 + \left(\frac{\sqrt{3}}{2}\right)^2 = \frac{1}{4} + \frac{3}{4} = 1 | um quarto mais três quartos
45°: \; \left(\frac{\sqrt{2}}{2}\right)^2 + \left(\frac{\sqrt{2}}{2}\right)^2 = \frac{2}{4} + \frac{2}{4} = 1 | metade e metade
180°: \; 0^2 + (-1)^2 = 1 | vale até onde não há triângulo: o quadrado apaga o sinal
```

## A escrita do quadrado

$$
\operatorname{sen}^2 \theta = (\operatorname{sen} \theta)^2
$$

Calcule o seno **primeiro** e eleve o resultado.

> [!nao] Não é o seno do quadrado
>
> $\operatorname{sen}^2 30° = (0,5)^2 = 0,25$. Já $\operatorname{sen}(30^2)$ seria o seno de $900°$, que é 0. O expoente fica junto do nome só para economizar parênteses.

## Usar: de um para o outro

**$\operatorname{sen} \theta = 0,6$, com $\theta$ no 2º quadrante. Quanto vale o cosseno?**

### 1. Substitua

$0,6^2 + \cos^2 \theta = 1$

### 2. Isole

$\cos^2 \theta = 1 - 0,36 = 0,64$

### 3. Tire a raiz

$\cos \theta = \pm 0,8$

### 4. Escolha o sinal

No 2º quadrante, está à esquerda: $\cos \theta = -0,8$

> [!atencao] A raiz dá dois sinais
>
> A relação sozinha não sabe de que lado do círculo você está. Se o problema não disser o [quadrante](/conceitos/quadrantes-e-sinais), as **duas** respostas são possíveis.

Com os dois em mãos, a tangente sai de brinde: $\frac{0,6}{-0,8} = -0,75$.

## As duas irmãs

Divida a relação inteira por $\cos^2 \theta$:

```conta
A irmã da tangente
\frac{\operatorname{sen}^2 \theta}{\cos^2 \theta} + \frac{\cos^2 \theta}{\cos^2 \theta} = \frac{1}{\cos^2 \theta} | os três termos, divididos por $\cos^2\theta$
\left(\frac{\operatorname{sen}\theta}{\cos\theta}\right)^2 + 1 = \left(\frac{1}{\cos\theta}\right)^2 | quadrado em cima e embaixo é quadrado da fração
\tg^2 \theta + 1 = \sec^2 \theta | dê os nomes
45°: \; 1^2 + 1 = 2 = (\sqrt{2})^2 | conferência
```

Divida por $\operatorname{sen}^2 \theta$, e sai a outra:

```conta
A irmã da cotangente
\frac{\operatorname{sen}^2 \theta}{\operatorname{sen}^2 \theta} + \frac{\cos^2 \theta}{\operatorname{sen}^2 \theta} = \frac{1}{\operatorname{sen}^2 \theta} | os três termos, divididos por $\operatorname{sen}^2\theta$
1 + \operatorname{cotg}^2 \theta = \operatorname{cossec}^2 \theta | dê os nomes
30°: \; 1 + (\sqrt{3})^2 = 4 = 2^2 | conferência
```

Não decore as três. Guarde a primeira e **divida** quando precisar.

**Para que serve a segunda?** Quando se conhece a **tangente**. Se $\tg \theta = 2$, no 1º quadrante:

```conta
Da tangente ao cosseno e ao seno
\sec^2 \theta = 2^2 + 1 = 5 | $\tg^2\theta + 1$
\sec \theta = \sqrt{5} | no 1.º quadrante, positivo
\cos \theta = \frac{1}{\sqrt{5}} = \frac{\sqrt{5}}{5} | o cosseno é a secante virada
\operatorname{sen}\theta = \tg\theta \cdot \cos\theta = \frac{2\sqrt{5}}{5} | e o seno vem junto
\frac{5}{25} + \frac{20}{25} = 1 | prova: os quadrados somam 1
```

## Reconhecer os disfarces

Ela raramente aparece inteira. Aprenda a vê-la de lado:

| Você encontra | Troque por |
| --- | --- |
| $1 - \operatorname{sen}^2 \theta$ | $\cos^2 \theta$ |
| $1 - \cos^2 \theta$ | $\operatorname{sen}^2 \theta$ |
| $\operatorname{sen}^2 (5x) + \cos^2 (5x)$ | $1$ |
| $\sec^2 \theta - \tg^2 \theta$ | $1$ |

> [!sim] O ângulo pode ser qualquer coisa
>
> $5x$, $\frac{\alpha}{2}$, $x + 10°$. Só precisa ser o **mesmo** nos dois pedaços.

> [!nao] Sem o quadrado não vale
>
> $\operatorname{sen} \theta + \cos \theta$ **não é** 1. Com $45°$, dá $\sqrt{2} \approx 1,41$. E $\operatorname{sen} \theta \neq 1 - \cos \theta$.

## Indo mais fundo: é a equação do círculo

Os pontos do círculo de raio 1 são os que cumprem $x^2 + y^2 = 1$. Troque $x$ por cosseno e $y$ por seno: é a relação fundamental. As duas são a **mesma** frase.

E ela funciona como **detector**. Existe um ângulo com seno $0,7$ e cosseno $0,8$? Confira: $0,49 + 0,64 = 1,13$. Não dá 1. Esse ângulo **não existe**: o ponto $(0,8;\ 0,7)$ está fora do círculo.

## Treine

**1.** $\cos \theta = \frac{5}{13}$, no 4º quadrante. Quanto vale o seno?

> [!resposta] Ver a resposta
>
> $\operatorname{sen}^2 \theta = 1 - \left(\frac{5}{13}\right)^2 = \frac{169 - 25}{169} = \frac{144}{169}$.
>
> Raiz: $\operatorname{sen}\theta = \pm\frac{12}{13}$.
>
> No 4º, está embaixo: **$-\frac{12}{13}$**.

**2.** Simplifique $(1 - \operatorname{sen}^2 x) \cdot \tg^2 x$.

> [!resposta] Ver a resposta
>
> $1 - \operatorname{sen}^2 x = \cos^2 x$, e $\tg^2 x = \frac{\operatorname{sen}^2 x}{\cos^2 x}$.
>
> $\cos^2 x \cdot \frac{\operatorname{sen}^2 x}{\cos^2 x}$: o $\cos^2 x$ se cancela.
>
> **$\operatorname{sen}^2 x$**.

**3.** Quanto é $\operatorname{sen}^2 17° + \operatorname{sen}^2 73°$?

> [!resposta] Ver a resposta
>
> $17° + 73° = 90°$, então $\operatorname{sen} 73° = \cos 17°$.
>
> A conta vira $\operatorname{sen}^2 17° + \cos^2 17°$.
>
> **1**.
