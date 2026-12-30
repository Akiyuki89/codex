> [!definicao]
>
> Uma **curva paramétrica** dá a posição em cada instante $t$. Junta-se tudo em um **vetor**:

$$
\vec{r}(t) = \big(x(t),\; y(t),\; z(t)\big)
$$

> [!analogia] O rastro do drone
>
> O gráfico comum mostra o **desenho** da trajetória, como o rastro de fumaça. A paramétrica é o **registro do voo**: às 14h02, estava aqui. Às 14h03, ali. Ela diz por onde passou, **quando**, para que lado e com que rapidez. E o drone pode voltar ao mesmo ponto, coisa que uma função $y = f(x)$ não permite.

```figura
titulo: A hélice: gira e sobe ao mesmo tempo
plano: -3 3 -1.8 4.4
altura: igual
eixos: nenhum
controle: t 0 12.5 4 0.25
leitura: t = {t}: ({1.6*cos(t)}; {1.6*sen(t)}; {0.28*t})
eixos3 neutro: 2.6 2.6 4.2 | x y z
curva3 lilas: 1.6*cos(t) 1.6*sen(t) 0.28*t 0 12.6
ponto3 verde: 1.6*cos(t) 1.6*sen(t) 0.28*t
seta3 ambar: 1.6*cos(t) 1.6*sen(t) 0.28*t 1.6*cos(t)-1.28*sen(t) 1.6*sen(t)+1.28*cos(t) 0.28*t+0.224
```

A seta âmbar é a velocidade: sempre encostada na curva, apontando para onde se vai.

## As parametrizações mais usadas

| Curva | $\vec{r}(t)$ |
| --- | --- |
| círculo de raio $r$ | $(r\cos t,\; r\operatorname{sen} t)$ |
| elipse | $(a\cos t,\; b\operatorname{sen} t)$ |
| gráfico $y = f(x)$ | $(t,\; f(t))$ |
| hélice | $(r\cos t,\; r\operatorname{sen} t,\; ct)$ |
| segmento de $A$ a $B$ | $A + t(B - A)$, $0 \le t \le 1$ |

**Segmento de $(1, 2)$ a $(4, 0)$:** $(1 + 3t,\; 2 - 2t)$. Em $t = 0$ está em $A$. Em $t = 1$, em $B$.

## Limite, derivada e integral

Tudo é feito **em cada coordenada**, separado:

$$
\vec{r}\,'(t) = \big(x'(t),\; y'(t),\; z'(t)\big)
$$

| Conta | Significado |
| --- | --- |
| $\vec{r}\,'(t)$ | velocidade: direção e rapidez |
| $\lVert \vec{r}\,'(t) \rVert$ | rapidez: o velocímetro |
| $\vec{r}\,''(t)$ | aceleração |

## Usar

**$\vec{r}(t) = (t^2,\; 2t)$. Reta tangente e rapidez em $t = 1$.**

### 1. Ponto

$\vec{r}(1) = (1, 2)$

### 2. Velocidade

$(2t, 2)$ em $t = 1$: $(2, 2)$

### 3. Rapidez

$\sqrt{4 + 4} = 2\sqrt{2}$

### 4. Tangente

$(1 + 2s,\; 2 + 2s)$

A inclinação no plano também sai daí: $\frac{dy}{dx} = \frac{y'(t)}{x'(t)} = \frac{2}{2} = 1$.

## Comprimento: rapidez vezes tempo

$$
L = \int_{t_0}^{t_1} \lVert \vec{r}\,'(t) \rVert\, dt
$$

**Uma volta da hélice $(\cos t, \operatorname{sen} t, t)$:** $\lVert (-\operatorname{sen} t, \cos t, 1) \rVert = \sqrt{2}$. Comprimento: $2\pi\sqrt{2}$. Desenrole o cilindro: a volta vira a **diagonal** de um quadrado de lado $2\pi$.

## A mesma estrada, motoristas diferentes

$(\cos t, \operatorname{sen} t)$ e $(\cos 3t, \operatorname{sen} 3t)$ desenham o **mesmo** círculo. O segundo anda três vezes mais rápido. $(\cos t, -\operatorname{sen} t)$ anda ao contrário. O comprimento da curva não depende do motorista.

> [!nao] Confundir curva com movimento
>
> “Que curva é?” pergunta do desenho: elimine o $t$. “Como se move?” pergunta da função. $x = \cos t$, $y = \operatorname{sen} t$ dá $x^2 + y^2 = 1$, e o tempo se perde.

> [!atencao] Velocidade perpendicular à posição
>
> Se a distância à origem é constante, $\vec{r} \cdot \vec{r}\,' = 0$. No círculo, a velocidade é sempre perpendicular ao raio. Por isso a pedra sai **em linha reta** quando a corda arrebenta.

## Indo mais fundo: a roda, o relógio e a rampa mais rápida

Prenda uma luz na borda de uma roda que anda. O rastro é a **cicloide**:

$$
\vec{r}(t) = \big(t - \operatorname{sen} t,\; 1 - \cos t\big)
$$

```figura
titulo: O rastro de um ponto da roda
plano: -0.6 13.2 -0.5 2.8
altura: igual
marcas: 0 0
controle: t 0 12.5 2.5 0.25
leitura: velocidade do ponto: {raiz(2-2*cos(t))}
parametrica lilas: t-sen(t) 1-cos(t) 0 4*pi
circulo neutro: t 1 1
segmento neutro: t 1 t-sen(t) 1-cos(t)
ponto ambar: t-sen(t) 1-cos(t)
```

Quando o ponto toca o chão, a velocidade dele é **zero**, mesmo com o carro a 100 km/h. É por isso que o pneu não derrapa.

Vire a cicloide de cabeça para baixo e você tem a **rampa mais rápida** entre dois pontos. Não é a reta: é mais vantajoso cair logo e ganhar velocidade. Johann Bernoulli lançou o problema como desafio em 1696. Newton o resolveu em uma noite e mandou a resposta sem assinar. Bernoulli reconheceu: “pelas garras se conhece o leão”.

## Treine

**1.** Parametrize o segmento de $(0, 0, 0)$ a $(2, 4, 6)$.

> [!resposta] Ver a resposta
>
> $(2t, 4t, 6t)$, com $0 \le t \le 1$.

**2.** $\vec{r}(t) = (3\cos t, 3\operatorname{sen} t)$. Qual é a rapidez?

> [!resposta] Ver a resposta
>
> 3, constante.

**3.** Que curva é $x = t + 1$, $y = t^2$?

> [!resposta] Ver a resposta
>
> $t = x - 1$: a parábola $y = (x - 1)^2$.
