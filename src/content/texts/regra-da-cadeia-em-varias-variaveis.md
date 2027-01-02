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

## De onde vem

```conta
Somar os dois efeitos e dividir pelo tempo
\Delta z \approx \verde{f_x\, \Delta x} + \lilas{f_y\, \Delta y} | perto do ponto, a superfície é quase o plano tangente
\frac{\Delta z}{\Delta t} \approx \verde{f_x \frac{\Delta x}{\Delta t}} + \lilas{f_y \frac{\Delta y}{\Delta t}} | divida tudo pelo tempo que passou
\Delta t \to 0 \Rightarrow \frac{dz}{dt} = \verde{f_x \frac{dx}{dt}} + \lilas{f_y \frac{dy}{dt}} | as divisões viram derivadas, e o erro some
```

Com números: se cada passo em $x$ vale 3 de altura, e $x$ anda 2 por segundo, esse caminho dá $3 \cdot 2 = 6$ por segundo. Se o outro dá $-1 \cdot 5 = -5$, a altura sobe $6 - 5 = 1$ por segundo.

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

```conta
A conta inteira
\frac{dz}{dt} = \verde{z_x \cdot x'} + \lilas{z_y \cdot y'} | dois ramos, duas parcelas
= \verde{2xy \cdot (-\operatorname{sen} t)} + \lilas{x^2 \cdot 3t^2} | $z_x = 2xy$ e $z_y = x^2$; derive $\cos t$ e $t^3$
= \verde{2\cos t \cdot t^3 \cdot (-\operatorname{sen} t)} + \lilas{\cos^2 t \cdot 3t^2} | troque $x$ por $\cos t$ e $y$ por $t^3$
= -2t^3\cos t\operatorname{sen} t + 3t^2\cos^2 t | arrume a ordem dos fatores
```

```conta
A prova: substituir antes e derivar o produto
z = \cos^2 t \cdot t^3 | ponha $x = \cos t$ e $y = t^3$ em $x^2 y$
z' = (\cos^2 t)' \cdot t^3 + \cos^2 t \cdot (t^3)' | regra do produto
(\cos^2 t)' = 2\cos t \cdot (-\operatorname{sen} t) | cadeia de uma variável
z' = -2t^3\cos t\operatorname{sen} t + 3t^2\cos^2 t | o mesmo resultado
```

Se dá no mesmo, por que usar a árvore? A cadeia vale a pena quando a substituição é horrível ou quando só se conhecem as **taxas**, sem as fórmulas.

## Só com taxas

**O raio de um cilindro cresce 2 cm/s, e a altura diminui 3 cm/s. Com $r = 4$ e $h = 10$, o volume cresce ou diminui?**

```conta
O volume sente o raio e a altura
V = \pi r^2 h | $r$ e $h$ mudam com o tempo
\frac{dV}{dt} = V_r \cdot r' + V_h \cdot h' | um ramo para cada medida
= 2\pi r h \cdot r' + \pi r^2 \cdot h' | as duas parciais do cilindro
= 2\pi \cdot 4 \cdot 10 \cdot 2 + \pi \cdot 16 \cdot (-3) | $r' = 2$; a altura diminui, então $h' = -3$
= 160\pi - 48\pi = 112\pi | o raio ganha da altura
```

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

```conta
As duas derivadas em polares, com $z = x^2 + y^2$
\frac{\partial x}{\partial r} = \cos\theta \qquad \frac{\partial y}{\partial r} = \operatorname{sen}\theta | em $r$, o ângulo fica parado
\frac{\partial z}{\partial r} = 2x\cos\theta + 2y\operatorname{sen}\theta | as parciais de $z$ são $2x$ e $2y$
= 2r\cos^2\theta + 2r\operatorname{sen}^2\theta = 2r | troque $x$ e $y$; $\cos^2\theta + \operatorname{sen}^2\theta = 1$
\frac{\partial z}{\partial \theta} = 2x(-r\operatorname{sen}\theta) + 2y(r\cos\theta) | em $\theta$, o raio fica parado
= -2r^2\cos\theta\operatorname{sen}\theta + 2r^2\operatorname{sen}\theta\cos\theta = 0 | os dois caminhos se cancelam
```

Faz sentido: $z = x^2 + y^2$ é $r^2$. Em $r$, a derivada é $2r$. E girar não muda a distância.

## Quando t aparece direto

Se $z = f(x, y, t)$, com $x$ e $y$ também dependendo de $t$, há um **terceiro** ramo, direto:

$$
\frac{dz}{dt} = f_x\frac{dx}{dt} + f_y\frac{dy}{dt} + \frac{\partial f}{\partial t}
$$

```conta
Com números: $f = xy + t^2$, $x = 2t$, $y = 3t$
\frac{dz}{dt} = y \cdot 2 + x \cdot 3 + 2t | os ramos de $x$ e de $y$, e o ramo direto, $\frac{\partial f}{\partial t} = 2t$
= 3t \cdot 2 + 2t \cdot 3 + 2t = 14t | troque $x$ e $y$ por $t$
z = 2t \cdot 3t + t^2 = 7t^2 \Rightarrow z' = 14t | substituindo antes: confere
```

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

Uma rede de um botão só, para ver a conta: a entrada é 3, o botão é $p$, a saída é $s = 3p$, e o certo era 10.

```conta
Quanto o erro muda com o botão, em $p = 4$
s = 3p = 12 | a saída da rede com o botão em 4
E = (s - 10)^2 = 4 | o erro, ao quadrado
\frac{dE}{ds} = 2(s - 10) = 4 | de trás para a frente: primeiro o erro em relação à saída
\frac{ds}{dp} = 3 | depois a saída em relação ao botão
\frac{dE}{dp} = 4 \cdot 3 = 12 | multiplique no caminho: é positivo, então **diminua** o $p$
```

É a regra deste tópico, com uma ideia de organização. Sem ela, nenhum dos modelos de IA de hoje poderia ser treinado.

## Treine

**1.** $z = xy$, $x = 2t$, $y = t^2$. Ache $\frac{dz}{dt}$.

> [!resposta] Ver a resposta
>
> Parciais: $z_x = y$ e $z_y = x$. Derivadas: $x' = 2$ e $y' = 2t$.
>
> $$
> y \cdot 2 + x \cdot 2t = t^2 \cdot 2 + 2t \cdot 2t
> $$
>
> $2t^2 + 4t^2$ = **$6t^2$**.
>
> Confere: $z = 2t \cdot t^2 = 2t^3$, cuja derivada é $6t^2$.

**2.** $z = f(x, y)$, com $f_x = 3$, $f_y = -1$, $x' = 2$, $y' = 5$. Quanto é $z'$?

> [!resposta] Ver a resposta
>
> $f_x \cdot x' + f_y \cdot y' = 3 \cdot 2 + (-1) \cdot 5$.
>
> $6 - 5$ = **1**.

**3.** $w$ depende de $x$, $y$, $z$, e cada um depende de $s$ e $t$. Quantas parcelas tem $\frac{\partial w}{\partial s}$?

> [!resposta] Ver a resposta
>
> De $w$ até $s$ há um caminho por $x$, um por $y$ e um por $z$.
>
> $$
> w_s = w_x x_s + w_y y_s + w_z z_s
> $$
>
> **Três**.
