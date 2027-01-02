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

```conta
Da escada à velocidade do topo
x^2 + y^2 = 5^2 = 25 | a relação, válida em qualquer instante: Pitágoras
2x\frac{dx}{dt} + 2y\frac{dy}{dt} = 0 | derive no tempo; cada letra traz a sua taxa
3^2 + y^2 = 25 \Rightarrow y = 4 | agora os números do instante: falta a altura
2 \cdot 3 \cdot 1 + 2 \cdot 4 \cdot \frac{dy}{dt} = 0 | troque $x = 3$, $y = 4$ e $\frac{dx}{dt} = 1$
8\frac{dy}{dt} = -6 | isole
\frac{dy}{dt} = -\frac{6}{8} = -0,75\ \text{m/s} | o topo desce a 75 cm por segundo
```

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

```conta
Do ar que entra ao raio que cresce
V = \frac{4}{3}\pi r^3 | a relação entre volume e raio
\frac{dV}{dt} = \frac{4}{3}\pi \cdot 3r^2 \cdot \frac{dr}{dt} = 4\pi r^2\frac{dr}{dt} | derive no tempo, com a cadeia
100 = 4\pi \cdot 5^2 \cdot \frac{dr}{dt} | os números do instante
100 = 100\pi\frac{dr}{dt} | $4 \cdot 25 = 100$
\frac{dr}{dt} = \frac{1}{\pi} \approx 0,32\ \text{cm/s} | divida
```

Com raio 10, $100 = 400\pi\frac{dr}{dt}$: a mesma entrada de ar daria um **quarto** disso, $0,08$ cm/s. O balão grande parece crescer mais devagar, e cresce mesmo.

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

O volume é $\frac{1}{3}\pi r^2 h$, com duas letras. Elimine o $r$ por [semelhança](/conceitos/triangulos-e-semelhanca).

```conta
Do volume ao nível
\frac{r}{h} = \frac{4}{12} \Rightarrow r = \frac{h}{3} | o cone de água é uma cópia menor do funil
V = \frac{1}{3}\pi\left(\frac{h}{3}\right)^2 h = \frac{\pi h^3}{27} | uma letra só: $3 \cdot 9 = 27$
\frac{dV}{dt} = \frac{3\pi h^2}{27}\frac{dh}{dt} = \frac{\pi h^2}{9}\frac{dh}{dt} | derive no tempo e simplifique
2 = \frac{36\pi}{9}\frac{dh}{dt} = 4\pi\frac{dh}{dt} | $h = 6$ e entram 2 cm³ por segundo
\frac{dh}{dt} = \frac{2}{4\pi} = \frac{1}{2\pi} \approx 0,16\ \text{cm/s} | isole
```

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

```conta
O que o radar lê
z^2 = 30^2 + x^2 | Pitágoras: o 30 não muda
2z\frac{dz}{dt} = 2x\frac{dx}{dt} | derive no tempo; a constante some
\frac{dz}{dt} = \frac{x}{z} \cdot \frac{dx}{dt} | isole e corte o 2
= \frac{40}{50} \cdot \frac{dx}{dt} = 0,8\frac{dx}{dt} | no instante dado
0,8 \cdot 100 = 80\ \text{km/h} | um carro a 100 aparece a 80 no visor
```

O aparelho lê só **80%** da velocidade real. Quanto mais de lado, menos lê. Quando você passa bem em frente, $x = 0$, e ele marcaria **zero**. É o “efeito cosseno”: o radar sempre erra a favor do motorista, e por isso é instalado o mais perto possível da direção da pista.

## Treine

**1.** O lado de um quadrado cresce a 2 cm/s. Com que rapidez cresce a área, quando o lado mede 7 cm?

> [!resposta] Ver a resposta
>
> $A = x^2$. Derive no tempo: $\frac{dA}{dt} = 2x\frac{dx}{dt}$.
>
> Com $x = 7$ e $\frac{dx}{dt} = 2$: $2 \cdot 7 \cdot 2$ = **28 cm²/s**.

**2.** Dois carros saem do mesmo cruzamento, um para o norte a 60 km/h, outro para o leste a 80. Com que rapidez se afastam?

> [!resposta] Ver a resposta
>
> $z^2 = x^2 + y^2$, então $z\frac{dz}{dt} = x\frac{dx}{dt} + y\frac{dy}{dt}$.
>
> Depois de 1 h: $x = 80$, $y = 60$ e $z = \sqrt{6.400 + 3.600} = 100$.
>
> $100z' = 80 \cdot 80 + 60 \cdot 60 = 10.000$: **100 km/h**.

**3.** Na escada, quem anda mais rápido quando $x = y$?

> [!resposta] Ver a resposta
>
> $2x\frac{dx}{dt} + 2y\frac{dy}{dt} = 0$ dá $\frac{dy}{dt} = -\frac{x}{y} \cdot \frac{dx}{dt}$.
>
> Com $x = y$, a fração vale 1: $\frac{dy}{dt} = -\frac{dx}{dt}$. **Empatam**: um se afasta tanto quanto o outro desce.
