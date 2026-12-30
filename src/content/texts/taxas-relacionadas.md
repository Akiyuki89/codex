> [!definicao]
>
> Quando duas quantidades que mudam no tempo estão ligadas por uma **equação**, as **taxas** delas também estão. Derive a equação em relação ao tempo e descubra uma pela outra.

> [!analogia] A escada que escorrega
>
> Uma escada de 5 metros está encostada na parede. Alguém puxa o pé dela para trás, devagar. O topo **desce**. Com que rapidez? As duas pontas não são livres: a escada continua com 5 metros. Quem puxa o pé está, sem querer, puxando o topo.

```figura
titulo: Puxe o pé da escada, a 1 m por segundo
plano: -0.6 6 -0.5 5.5
altura: igual
controle: x 0.5 4.8 3 0.1
leitura: pé a {x} m   topo desce a {x/raiz(25-x^2)} m/s
marcas: 1 1
segmento neutro: 0 0 0 5.5
segmento verde: x 0 0 raiz(25-x^2)
ponto ambar: x 0
ponto lilas: 0 raiz(25-x^2)
```

Perto do chão, o topo **dispara**, com o pé sempre no mesmo passo.

## O roteiro

**O pé se afasta a 1 m/s. Com que rapidez o topo desce, quando o pé está a 3 m da parede?**

### 1. A relação

Pitágoras: $x^2 + y^2 = 25$

### 2. Derive no tempo

$2x\frac{dx}{dt} + 2y\frac{dy}{dt} = 0$

### 3. Os números do instante

$x = 3$, $y = 4$, $\frac{dx}{dt} = 1$

### 4. Resolva

$6 + 8\frac{dy}{dt} = 0$: $-0,75$ m/s

O sinal negativo diz que **desce**.

> [!nao] Substituir antes de derivar
>
> Se você põe $x = 3$ no começo, $x$ vira constante, e a derivada some. Primeiro a **fórmula geral**, depois a derivada, por último os números.

## Por que aparece dx/dt em todo lugar

$x$ e $y$ são funções do **tempo**. Derivar $x^2$ em relação a $t$ pede a [cadeia](/conceitos/regra-da-cadeia):

$$
\frac{d}{dt}(x^2) = 2x \cdot \frac{dx}{dt}
$$

É a [derivação implícita](/conceitos/derivacao-implicita), com o tempo no papel de variável.

## Exemplo 2: o balão

**Entra ar a 100 cm³ por segundo. Com que rapidez o raio cresce, quando é de 5 cm?**

$$
V = \frac{4}{3}\pi r^3 \;\Rightarrow\; \frac{dV}{dt} = 4\pi r^2 \frac{dr}{dt}
$$

$$
100 = 4\pi \cdot 25 \cdot \frac{dr}{dt} \;\Rightarrow\; \frac{dr}{dt} = \frac{1}{\pi} \approx 0,32 \text{ cm/s}
$$

Com raio 10, a mesma entrada de ar daria um **quarto** disso. O balão grande parece crescer mais devagar, e cresce mesmo.

## Exemplo 3: o funil

**Um funil cônico tem 12 cm de altura e 4 cm de raio no topo. Entra água a 2 cm³/s. Com que rapidez o nível sobe, quando a água tem 6 cm?**

```figura
titulo: A água é um cone parecido com o funil
plano: -7 9 -1 13.5
altura: igual
eixos: nenhum
poligono neutro: 0 0 4 12 -4 12
poligono verde: 0 0 2 6 -2 6
segmento lilas: 4.8 0 4.8 12 | 12 @ 5.8 6
segmento ambar: 0 6 2 6 | r @ 1 6.7
segmento ambar: 0 12 4 12 | 4 @ 2 12.8
segmento verde: -3 0 -3 6 | h @ -3.8 3
```

O volume é $\frac{1}{3}\pi r^2 h$, com duas letras. Por [semelhança](/conceitos/triangulos-e-semelhanca), $\frac{r}{h} = \frac{4}{12}$, então $r = \frac{h}{3}$:

$$
V = \frac{\pi h^3}{27} \;\Rightarrow\; \frac{dV}{dt} = \frac{\pi h^2}{9} \cdot \frac{dh}{dt}
$$

Com $h = 6$: $2 = 4\pi\frac{dh}{dt}$, então $\frac{dh}{dt} = \frac{1}{2\pi} \approx 0,16$ cm/s.

> [!sim] Diminua as letras
>
> Se uma quantidade não aparece na pergunta nem nos dados, elimine-a com a geometria **antes** de derivar.

## Os sinais

| Frase | Taxa |
| --- | --- |
| “enche”, “se afasta”, “aumenta” | positiva |
| “vaza”, “se aproxima”, “encolhe” | negativa |

> [!atencao] Unidades avisam
>
> $\frac{dV}{dt}$ é em cm³/s, e $\frac{dh}{dt}$, em cm/s. Se a conta der a unidade errada, a fórmula está errada.

## Indo mais fundo: o velocímetro do radar

Uma viatura parada a 30 m da estrada mede a rapidez com que a **distância** até você muda. Não é a sua velocidade. Se você está 40 m adiante, a distância é $\sqrt{30^2 + 40^2} = 50$:

$$
z^2 = 30^2 + x^2 \;\Rightarrow\; z\frac{dz}{dt} = x\frac{dx}{dt} \;\Rightarrow\; \frac{dz}{dt} = \frac{40}{50}\frac{dx}{dt}
$$

O aparelho lê só **80%** da velocidade real. Quanto mais de lado, menos lê. Quando você passa bem em frente, $x = 0$, e ele marcaria **zero**. É o “efeito cosseno”: o radar sempre erra a favor do motorista, e por isso é instalado o mais perto possível da direção da pista.

## Treine

**1.** O lado de um quadrado cresce a 2 cm/s. Com que rapidez cresce a área, quando o lado mede 7 cm?

> [!resposta] Ver a resposta
>
> $\frac{dA}{dt} = 2x\frac{dx}{dt} = 28$ cm²/s.

**2.** Dois carros saem do mesmo cruzamento, um para o norte a 60 km/h, outro para o leste a 80. Com que rapidez se afastam?

> [!resposta] Ver a resposta
>
> Em 1 h: 60 e 80, distância 100. $100z' = 60 \cdot 60 + 80 \cdot 80 = 10000$: **100 km/h**.

**3.** Na escada, quem anda mais rápido quando $x = y$?

> [!resposta] Ver a resposta
>
> Empatam: $\frac{dy}{dt} = -\frac{x}{y}\frac{dx}{dt} = -\frac{dx}{dt}$.
