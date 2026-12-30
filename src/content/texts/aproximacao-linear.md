> [!definicao]
>
> Bem perto de um ponto, a curva quase não se distingue da **reta tangente**. Então use a reta, que é fácil de calcular:

$$
f(x) \approx \underbrace{f(a)}_{\text{valor conhecido}} + \underbrace{f'(a)(x - a)}_{\text{correção}}
$$

> [!analogia] O atalho na calçada
>
> Para ir até a padaria da esquina, ninguém leva em conta que a Terra é redonda. O chão, ali, é **reto o bastante**. Para ir ao Japão, a curvatura importa. A aproximação linear é fingir que o mundo é plano, **perto de casa**.

```figura
titulo: Afaste-se do ponto e o erro aparece
plano: 0 10 0 4.2
altura: 270
controle: x 0.25 9.75 5 0.25
leitura: √{x} = {raiz(x)}   pela reta: {2+(x-4)/4}
curva verde: raiz(x)
curva lilas: 2+(x-4)/4
ponto neutro: 4 2
ponto verde: x raiz(x)
ponto lilas: x 2+(x-4)/4
```

## Usar: raiz de cabeça

**Quanto é $\sqrt{26}$?**

### 1. Um vizinho fácil

$a = 25$, $\sqrt{25} = 5$

### 2. A inclinação

$\frac{1}{2\sqrt{25}} = 0,1$

### 3. A correção

$0,1 \cdot (26 - 25) = 0,1$

### 4. Some

$\sqrt{26} \approx 5,1$

O valor real é $5,0990$. Erro de **um milésimo**.

## As que valem decorar

Perto de $x = 0$:

| Função | Aproximação |
| --- | --- |
| $\operatorname{sen} x$ | $x$ |
| $\cos x$ | $1$ |
| $e^x$ | $1 + x$ |
| $\ln(1 + x)$ | $x$ |
| $(1 + x)^n$ | $1 + nx$ |
| $\frac{1}{1 + x}$ | $1 - x$ |

Com elas: $1,02^5 \approx 1 + 5 \cdot 0,02 = 1,10$. O exato é $1,104$. E $\frac{1}{1,03} \approx 0,97$. O exato é $0,9709$.

> [!atencao] Radianos
>
> $\operatorname{sen} x \approx x$ só vale com $x$ em radianos.

## A diferencial

É a mesma ideia com outra roupa. $dx$ é um passinho na entrada, e $dy$, o quanto a **reta** sobe:

$$
dy = f'(x)\, dx
$$

```figura
titulo: dy na reta, Δy na curva
plano: -0.4 5 -0.5 6.5
altura: 280
marcas: 0 0
curva verde: 0.6+0.32*x^2 0 4.3
segmento lilas: 1.2 0.6 4 4.44
ponto ambar: 2 1.88
passo: Ande dx para o lado.
segmento neutro: 2 1.88 3.6 1.88 | dx @ 2.8 1.4
passo: A reta tangente sobe dy.
segmento neutro: 2 1.88 3.6 1.88 | dx @ 2.8 1.4
segmento lilas: 3.6 1.88 3.6 3.928 | dy @ 4 2.9
passo: A curva sobe um pouco mais, Δy. A sobra é o erro.
segmento neutro: 2 1.88 3.6 1.88 | dx @ 2.8 1.4
segmento lilas: 3.6 1.88 3.6 3.928 | dy @ 4 2.9
segmento erro: 3.6 3.928 3.6 4.747 | erro @ 3 4.6
```

## Erros de medida

**O raio de uma esfera mede 10 cm, com erro de até 0,1 cm. Qual é o erro no volume?**

$V = \frac{4}{3}\pi r^3$, então:

$$
dV = 4\pi r^2\, dr = 4\pi \cdot 100 \cdot 0,1 = 40\pi \approx 126 \text{ cm}^3
$$

Em porcentagem, o erro no raio é 1%, e no volume, **3%**. O expoente multiplica o erro relativo.

## Quão boa é?

O erro é controlado pela [segunda derivada](/conceitos/derivadas-de-ordem-superior), que mede o quanto a curva **entorta**:

$$
\lvert \text{erro} \rvert \le \frac{M}{2}(x - a)^2
$$

$M$ é o maior valor de $\lvert f'' \rvert$ no caminho. O quadrado é a boa notícia: na **metade** da distância, o erro é um **quarto**.

E o sinal de $f''$ diz o lado: em uma tigela, a reta passa **por baixo**, e a estimativa é menor que o real. Em um boné, como a raiz, é maior.

> [!nao] Usar longe do ponto
>
> $\sqrt{100}$ a partir de $a = 25$ daria $5 + 0,1 \cdot 75 = 12,5$. O certo é 10. Mude de vizinho.

## Indo mais fundo: o relógio de pêndulo

A força que puxa um pêndulo de volta depende de $\operatorname{sen}\theta$, e a equação com o seno **não** tem solução com funções comuns. Trocando $\operatorname{sen}\theta$ por $\theta$, ela vira a da mola, e a solução é uma onda simples. Daí sai a fórmula famosa do período:

$$
T \approx 2\pi\sqrt{\frac{\ell}{g}}
$$

O ângulo não aparece: por isso o pêndulo serve de **relógio**. Mas é uma aproximação. Com balanço de 10°, o erro é de $0,2\%$, quase 3 minutos por dia. Os relojoeiros sabiam disso e faziam os pêndulos longos, com balanço curto. A física está cheia dessas trocas. “Para ângulos pequenos” é o jeito educado de dizer “usei a reta tangente”.

## Treine

**1.** Estime $\sqrt{98}$.

> [!resposta] Ver a resposta
>
> $a = 100$: $10 + \frac{1}{20}(-2) = 9,9$. O exato é $9,8995$.

**2.** Estime $e^{0,05}$.

> [!resposta] Ver a resposta
>
> $1,05$. O exato é $1,0513$.

**3.** A estimativa de $\ln(1,1)$ pela reta dá mais ou menos que o real?

> [!resposta] Ver a resposta
>
> $0,1$. O logaritmo é um boné, a reta passa por cima: dá **mais**. O exato é $0,0953$.
