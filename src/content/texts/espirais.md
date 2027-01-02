> [!definicao]
>
> Uma **espiral** gira em volta de um ponto enquanto se afasta dele. Em [polares](/conceitos/coordenadas-polares), as duas principais:

$$
r = a\theta \;\text{ (Arquimedes)} \qquad r = ae^{b\theta} \;\text{ (logarítmica)}
$$

> [!analogia] Soma ou juros
>
> Guardar 10 reais por mês é a espiral de **Arquimedes**: cresce sempre o mesmo tanto. Dinheiro a **juros** é a logarítmica: cresce na proporção do que já tem. Um rolo de papel engrossa por folhas iguais. Uma concha cresce conforme o bicho cresce.

```figura
titulo: Uma soma, a outra multiplica
plano: -10.6 8.4 -5.4 5.4
altura: igual
eixos: nenhum
parametrica verde: -5.4+0.25*t*cos(t) 0.25*t*sen(t) 0 18.85
parametrica ambar: 3+0.1*exp(0.2*t)*cos(t) 0.1*exp(0.2*t)*sen(t) 0 18.85
texto verde: -5.4 -5 | Arquimedes
texto ambar: 4.6 -5 | logarítmica
```

## Arquimedes

A cada volta, $r$ aumenta $2\pi a$. Sempre igual.

```conta
Por que é sempre igual
r(\theta) = a\theta | a distância em um ângulo
r(\theta + 2\pi) = a\theta + 2\pi a | uma volta depois, no mesmo raio
r(\theta + 2\pi) - r(\theta) = 2\pi a | o $a\theta$ cancela: não depende de onde se está
```

### 1. Um rolo de fita

voltas a $0,1$ mm uma da outra

### 2. Ache a

$2\pi a = 0,1$: $a \approx 0,016$

### 3. Raio na volta 100

$10$ mm a mais que o miolo

```conta
Quanta fita há no rolo
a = \frac{0,1}{2\pi} \approx 0,016 \text{ mm} | isole o $a$
100 \cdot 0,1 = 10 \text{ mm} | 100 voltas de $0,1$ mm
\text{raio médio} = \frac{20 + 30}{2} = 25 \text{ mm} | com um miolo de raio 20 mm
100 \cdot 2\pi \cdot 25 \approx 15708 \text{ mm} | 100 voltas de tamanho médio
\approx 15,7 \text{ m} | a fita toda
```

Está no sulco do disco de vinil, na mola do relógio, no mosquiteiro em caracol. Um braço que gira por igual e sai por igual desenha uma: serve para transformar giro em avanço.

## Logarítmica

A cada volta, $r$ é multiplicado por $e^{2\pi b}$.

```conta
Por que multiplica
\frac{ae^{b(\theta + 2\pi)}}{ae^{b\theta}} = e^{b\theta + 2\pi b - b\theta} | divida uma volta pela anterior: subtraia os expoentes
= e^{2\pi b} | o $\theta$ some: o fator é sempre o mesmo
b = 0,2: \quad e^{1,257} \approx 3,51 | cada volta é 3,51 vezes a de dentro
```

**A propriedade rara:** ela corta todo raio com o **mesmo ângulo** $\alpha$, com $\tan\alpha = \frac{1}{b}$. Por isso também se chama equiangular.

```conta
De onde vem o ângulo constante
\text{para fora} = dr = r'\,d\theta | em um passinho, o quanto se afastou
\text{de lado} = r\,d\theta | e o arco que andou em volta
\tan\alpha = \frac{r\,d\theta}{r'\,d\theta} = \frac{r}{r'} | oposto sobre adjacente, medido a partir do raio
r' = b \cdot ae^{b\theta} = b\,r | a derivada da exponencial é ela vezes $b$
\tan\alpha = \frac{r}{br} = \frac{1}{b} | o $r$ cancela: o ângulo não muda
b = 0,2: \quad \alpha = \arctan 5 \approx 78,7° | quase de lado
```

**E a mágica:** aumente a figura 2 vezes. $2ae^{b\theta} = ae^{b(\theta + \frac{\ln 2}{b})}$: é a mesma, só **girada**. Crescer sem mudar de forma é justamente o que uma concha precisa.

Jacob Bernoulli gostou tanto que pediu uma no túmulo, com a frase “renasço a mesma, embora mudada”. O pedreiro gravou uma de **Arquimedes**.

> [!nao] O náutilo não é áureo
>
> A espiral **áurea** cresce $1,618$ a cada **quarto** de volta, cerca de $6,85$ por volta. O náutilo cresce perto de 3 por volta. É logarítmica, sim. Áurea, não, apesar de tanto cartaz.

## Voo de falcão e braço de galáxia

O falcão enxerga melhor uns 40° para o lado. Para mergulhar na presa sem virar a cabeça, ele mantém o ângulo com ela **constante**, e isso o faz descer em espiral logarítmica. Insetos em volta da lâmpada, algumas galáxias e furacões têm formas próximas.

## O girassol

Ponha a semente número $n$ em

$$
r = \sqrt{n} \qquad \theta = n \cdot 137,5°
$$

```figura
titulo: O ângulo entre uma semente e a próxima
plano: -9 9 -6.4 6.4
altura: igual
eixos: nenhum
passo: Com 120°, só três braços, e muito espaço perdido.
parametrica neutro: (0.4+t)*cos(0) 0 0 5.6
parametrica neutro: (0.4+t)*cos(2.0944) (0.4+t)*sen(2.0944) 0 5.6
parametrica neutro: (0.4+t)*cos(4.18879) (0.4+t)*sen(4.18879) 0 5.6
passo: Com 137,5°, nenhuma direção se repete, e o disco se enche por igual.
disco ambar: -0.457 0.419 0.2
disco ambar: 0.077 -0.873 0.2
disco ambar: 0.653 0.852 0.2
disco ambar: -1.221 -0.216 0.2
disco ambar: 1.17 -0.744 0.2
disco ambar: -0.394 1.467 0.2
disco ambar: -0.756 -1.456 0.2
disco ambar: 1.647 0.602 0.2
disco ambar: -1.719 0.71 0.2
disco ambar: 0.831 -1.776 0.2
disco ambar: 0.615 1.962 0.2
disco ambar: -1.858 -1.077 0.2
disco ambar: 2.183 -0.48 0.2
disco ambar: -1.334 1.898 0.2
disco ambar: -0.308 -2.381 0.2
disco ambar: 1.896 1.598 0.2
disco ambar: -2.554 0.105 0.2
disco ambar: 1.865 -1.855 0.2
disco ambar: -0.125 2.7 0.2
disco ambar: -1.776 -2.129 0.2
disco ambar: 2.816 0.379 0.2
disco ambar: -2.387 1.661 0.2
disco ambar: 0.653 -2.901 0.2
disco ambar: 1.51 2.636 0.2
disco ambar: -2.953 -0.943 0.2
disco ambar: 2.87 -1.326 0.2
disco ambar: -1.244 2.972 0.2
disco ambar: -1.11 -3.087 0.2
disco ambar: 2.955 1.554 0.2
disco ambar: -3.284 0.865 0.2
disco ambar: 1.867 -2.903 0.2
disco ambar: 0.594 3.457 0.2
disco ambar: -2.816 -2.181 0.2
disco ambar: 3.603 -0.298 0.2
disco ambar: -2.491 2.692 0.2
disco ambar: 0.019 -3.72 0.2
disco ambar: 2.533 2.794 0.2
disco ambar: -3.806 -0.353 0.2
disco ambar: 3.085 -2.34 0.2
disco ambar: -0.702 3.858 0.2
disco ambar: -2.114 -3.36 0.2
disco ambar: 3.875 1.063 0.2
disco ambar: -3.617 1.856 0.2
disco ambar: 1.43 -3.856 0.2
disco ambar: 1.567 3.852 0.2
disco ambar: -3.8 -1.802 0.2
disco ambar: 4.062 -1.252 0.2
disco ambar: -2.173 3.706 0.2
disco ambar: -0.91 -4.243 0.2
disco ambar: 3.574 2.54 0.2
disco ambar: -4.394 0.547 0.2
disco ambar: 2.899 -3.404 0.2
disco ambar: 0.164 4.511 0.2
disco ambar: -3.197 -3.246 0.2
disco ambar: 4.592 0.236 0.2
disco ambar: -3.577 2.954 0.2
disco ambar: 0.648 -4.636 0.2
disco ambar: 2.677 3.89 0.2
disco ambar: -4.641 -1.069 0.2
disco ambar: 4.179 -2.366 0.2
disco ambar: -1.495 4.606 0.2
disco ambar: -2.025 -4.442 0.2
disco ambar: 4.53 1.923 0.2
disco ambar: -4.676 1.655 0.2
disco ambar: 2.348 -4.413 0.2
disco ambar: 1.259 4.877 0.2
disco ambar: -4.254 -2.767 0.2
disco ambar: 5.043 -0.84 0.2
disco ambar: -3.174 4.055 0.2
disco ambar: -0.402 -5.172 0.2
disco ambar: 3.817 3.567 0.2
disco ambar: -5.261 -0.053 0.2
disco ambar: 3.942 -3.539 0.2
disco ambar: -0.52 5.308 0.2
disco ambar: -3.224 -4.294 0.2
disco ambar: 5.313 0.995 0.2
disco ambar: -4.62 2.874 0.2
disco ambar: 1.475 -5.273 0.2
disco ambar: 2.49 4.916 0.2
disco ambar: -5.19 -1.955 0.2
disco ambar: 5.179 -2.077 0.2
disco ambar: -2.431 5.061 0.2
disco ambar: -1.636 -5.406 0.2
disco ambar: 4.887 2.899 0.2
disco ambar: -5.595 1.171 0.2
disco ambar: 3.354 -4.67 0.2
disco ambar: 0.685 5.742 0.2
disco ambar: -4.409 -3.793 0.2
disco ambar: 5.846 -0.182 0.2
disco ambar: -4.211 4.106 0.2
```

É $360°$ dividido pela razão áurea, ao quadrado. Como ela é “a mais difícil de aproximar por fração”, as sementes nunca se enfileiram. As espirais que você vê e conta são sempre números de **Fibonacci**: 34 e 55, por exemplo. Aqui a razão áurea é verdadeira.

```conta
O ângulo do girassol
\varphi \approx 1,618 \qquad \varphi^2 \approx 2,618 | a razão áurea e o quadrado dela
\frac{360°}{2,618} \approx 137,5° | o ângulo entre uma semente e a próxima
n = 4: \quad r = 2,\; \theta = 550° - 360° = 190° | a quarta semente
n = 9: \quad r = 3,\; \theta = 1237,5° - 1080° = 157,5° | a nona
```

Por que $\sqrt{n}$? Porque a área do disco é $\pi r^2 = \pi n$: cada semente nova ganha o mesmo espaço, $\pi$.

> [!sim] Espirais por toda parte
>
> $r = \sqrt{\theta}$ é a de Fermat (o girassol). $r = \frac{a}{\theta}$, a hiperbólica. E a **clotoide**, cuja curvatura cresce por igual, é a curva de entrada de rodovias e montanhas-russas: você gira o volante no mesmo ritmo, sem solavanco.

## Treine

**1.** Em $r = 2\theta$, quanto $r$ aumenta por volta?

> [!resposta] Ver a resposta
>
> $a = 2$: aumenta $2\pi a = 4\pi$.
>
> $\approx 12,6$ por volta.

**2.** Em $r = e^{0,1\theta}$, por quanto multiplica a cada volta?

> [!resposta] Ver a resposta
>
> $b = 0,1$: o fator é $e^{2\pi \cdot 0,1} = e^{0,628}$.
>
> $\approx 1,87$.

**3.** Que $b$ dá um círculo na logarítmica?

> [!resposta] Ver a resposta
>
> Círculo é $r$ constante: o fator por volta tem de ser 1.
>
> $e^{2\pi b} = 1$ pede $b = 0$.
>
> Aí $r = a$, um círculo de raio $a$.
