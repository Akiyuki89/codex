> [!definicao]
>
> Se $z = f(x, y)$, e $x$ e $y$ dependem de $t$, então $t$ influencia $z$ por **dois caminhos**. Some os dois:

$$
\frac{dz}{dt} = \verde{\frac{\partial z}{\partial x}\frac{dx}{dt}} + \lilas{\frac{\partial z}{\partial y}\frac{dy}{dt}}
$$

> [!analogia] O aumento que chega por dois lados
>
> O dólar subiu. A gasolina encarece, e o seu gasto no carro aumenta. O trigo também encarece, e o pão aumenta. O efeito do dólar no seu bolso é a **soma** dos dois caminhos. Em cada caminho, os efeitos se **multiplicam**: dólar no trigo, vezes trigo no pão.

```figura
titulo: A árvore: multiplique nos ramos, some os ramos
plano: -0.5 10.5 -0.6 6.6
altura: 270
eixos: nenhum
disco neutro: 5 6 0.45 | z
disco neutro: 2.5 3 0.45 | x
disco neutro: 7.5 3 0.45 | y
disco neutro: 5 0 0.45 | t
passo: De z saem dois ramos: x e y.
segmento neutro: 4.7 5.5 2.8 3.5
segmento neutro: 5.3 5.5 7.2 3.5
passo: Caminho 1: por x. Multiplique.
segmento verde: 4.7 5.5 2.8 3.5 | ∂z/∂x @ 2.4 4.8
segmento verde: 2.8 2.5 4.7 0.5 | dx/dt @ 2.4 1.2
passo: Caminho 2: por y. Multiplique. No fim, some os dois.
segmento verde: 4.7 5.5 2.8 3.5 | ∂z/∂x @ 2.4 4.8
segmento verde: 2.8 2.5 4.7 0.5 | dx/dt @ 2.4 1.2
segmento lilas: 5.3 5.5 7.2 3.5 | ∂z/∂y @ 7.7 4.8
segmento lilas: 7.2 2.5 5.3 0.5 | dy/dt @ 7.7 1.2
```

## Usar

**$z = x^2 y$, com $x = \cos t$ e $y = t^3$.**

### 1. Parciais

$2xy$ e $x^2$

### 2. Derivadas em t

$-\operatorname{sen} t$ e $3t^2$

### 3. Monte

$2xy(-\operatorname{sen} t) + x^2 \cdot 3t^2$

### 4. Volte para t

$-2t^3\cos t\operatorname{sen} t + 3t^2\cos^2 t$

Dava para substituir antes e derivar o produto. O resultado é o mesmo. A cadeia vale a pena quando a substituição é horrível ou quando só se conhecem as **taxas**, sem as fórmulas.

## Só com taxas

**O raio de um cilindro cresce 2 cm/s, e a altura diminui 3 cm/s. Com $r = 4$ e $h = 10$, o volume cresce ou diminui?**

$$
\frac{dV}{dt} = 2\pi rh \cdot 2 + \pi r^2 \cdot (-3) = 160\pi - 48\pi = 112\pi
$$

Cresce, a 112π cm³/s.

## Duas variáveis no fim

Se $x$ e $y$ dependem de $s$ **e** $t$, há uma derivada parcial para cada:

$$
\frac{\partial z}{\partial s} = \frac{\partial z}{\partial x}\frac{\partial x}{\partial s} + \frac{\partial z}{\partial y}\frac{\partial y}{\partial s}
$$

A de $t$ é igual, trocando $s$ por $t$. A árvore tem mais folhas, e a regra é a mesma.

**Polares:** $z = f(x, y)$, $x = r\cos\theta$, $y = r\operatorname{sen}\theta$:

$$
\frac{\partial z}{\partial r} = f_x\cos\theta + f_y\operatorname{sen}\theta
$$

## Quando t aparece direto

Se $z = f(x, y, t)$, com $x$ e $y$ também dependendo de $t$, há um **terceiro** ramo, direto:

$$
\frac{dz}{dt} = f_x\frac{dx}{dt} + f_y\frac{dy}{dt} + \frac{\partial f}{\partial t}
$$

Você caminha pela praia ao entardecer. A temperatura que sente muda porque você **mudou de lugar** e porque **o tempo passou**. O último termo é o segundo motivo.

> [!nao] Esquecer um caminho
>
> O erro clássico. Desenhe a árvore **sempre**. Conte os caminhos de cima até a letra: é o número de parcelas.

> [!nao] Trocar d e ∂
>
> Use $d$ quando a função depende de uma variável só, e $\partial$ quando há mais. Em $\frac{dz}{dt}$, no fim, tudo depende só de $t$.

## Indo mais fundo: como uma rede neural aprende

Uma rede neural é uma composta enorme: a entrada passa por centenas de camadas, cada uma com milhões de botões, os **pesos**. No fim, sai um número: o **erro**. Para melhorar, é preciso saber quanto o erro muda com **cada** botão.

Calcular caminho por caminho seria impossível: há mais caminhos que átomos no universo. A saída é percorrer a árvore **uma vez só, de trás para a frente**, guardando em cada nó a soma do que já foi calculado abaixo dele. Assim se obtêm as derivadas de **todos** os botões por um custo de poucas vezes o de rodar a rede. É a **retropropagação**, popularizada em 1986.

É a regra deste tópico, com uma ideia de organização. Sem ela, nenhum dos modelos de IA de hoje poderia ser treinado.

## Treine

**1.** $z = xy$, $x = 2t$, $y = t^2$. Ache $\frac{dz}{dt}$.

> [!resposta] Ver a resposta
>
> $y \cdot 2 + x \cdot 2t = 2t^2 + 4t^2 = 6t^2$. Confere: $z = 2t^3$.

**2.** $z = f(x, y)$, com $f_x = 3$, $f_y = -1$, $x' = 2$, $y' = 5$. Quanto é $z'$?

> [!resposta] Ver a resposta
>
> $6 - 5 = 1$.

**3.** $w$ depende de $x$, $y$, $z$, e cada um depende de $s$ e $t$. Quantas parcelas tem $\frac{\partial w}{\partial s}$?

> [!resposta] Ver a resposta
>
> Três.
