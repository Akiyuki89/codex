> [!definicao]
>
> A **astroide** de tamanho $a$ é a curva

$$
x^{2/3} + y^{2/3} = a^{2/3}
$$

ou, com parâmetro, $x = a\cos^3 t$ e $y = a\operatorname{sen}^3 t$.

> [!analogia] A escada que escorrega
>
> Uma escada apoiada na parede começa a escorregar. Tire uma foto por segundo e ponha todas uma sobre a outra. As escadas são retas, e o espaço que elas **não** cobrem tem a borda curva. Essa borda é um quarto de astroide.

```figura
titulo: Escorregue a escada
plano: -0.6 5.6 -0.6 5.6
altura: igual
controle: g 1 89 50 2
leitura: a ponta no chão está a {5*cos(g*pi/180)}, a da parede a {5*sen(g*pi/180)}. A escada mede sempre 5
parametrica verde: 5*cos(t)^3 5*sen(t)^3 0 1.5708
segmento neutro: 4.924 0 0 0.868
segmento neutro: 4.33 0 0 2.5
segmento neutro: 2.5 0 0 4.33
segmento neutro: 0.868 0 0 4.924
segmento lilas: 5*cos(g*pi/180) 0 0 5*sen(g*pi/180)
ponto ambar: 5*cos(g*pi/180)^3 5*sen(g*pi/180)^3
```

## Ir de uma forma à outra

### 1. Eleve a dois terços

$x^{2/3} = a^{2/3}\cos^2 t$ e $y^{2/3} = a^{2/3}\operatorname{sen}^2 t$

### 2. Some

$a^{2/3}(\cos^2 t + \operatorname{sen}^2 t) = a^{2/3}$ ✓

Pontos fáceis: $(a, 0)$, $(0, a)$, e em $t = 45°$, $\left(\frac{a\sqrt{2}}{4}, \frac{a\sqrt{2}}{4}\right)$: só $0,35a$ para cada lado.

> [!nao] O expoente faz a curva entrar
>
> Com expoente 2, círculo. Com 1, losango. Com $\frac{2}{3}$, a curva **afunda** para dentro. Quanto menor o expoente, mais espinhuda.

```figura
titulo: O expoente escolhe a forma
plano: -1.7 1.7 -1.4 1.4
altura: igual
controle: p 0.5 6 0.6667 0.0834
leitura: |x|^p + |y|^p = 1, com p = {p}
nivel verde: abs(x)^p+abs(y)^p 1
```

## É também uma roda na roda

É a [hipocicloide](/conceitos/epicicloides-e-hipocicloides) de $\frac{R}{r} = 4$. Prova: com $R = a$ e $r = \frac{a}{4}$, $x = \frac{3a}{4}\cos t + \frac{a}{4}\cos 3t$. E $\cos 3t = 4\cos^3 t - 3\cos t$. Substitua: sobra $a\cos^3 t$ ✓.

## Medidas

| | |
| --- | --- |
| perímetro | $6a$ |
| área | $\frac{3}{8}\pi a^2$ |

A área é $\frac{3}{8}$ da do círculo em volta. O perímetro, sem $\pi$, é quase igual ao do círculo: $6a$ contra $6,28a$.

## A escada no corredor

Levar uma escada por um **canto** entre dois corredores de larguras $p$ e $q$: qual a maior que passa? Ela varre uma astroide, e o canto da parede não pode ficar dentro. A resposta:

$$
L = \left(p^{2/3} + q^{2/3}\right)^{3/2}
$$

**Corredores de 1 m e 1 m:** $2^{3/2} \approx 2,83$ m, deitada. **De 1 m e 8 m:** $(1 + 4)^{1,5} \approx 11,2$ m.

> [!sim] Portas de ônibus
>
> A porta que dobra ao abrir tem as pontas guiadas por trilhos, como a escada. O degrau só precisa ficar fora da curva que ela varre: bem menos espaço que uma porta comum, que varre um quarto de círculo.

## Treine

**1.** Ponto da astroide de $a = 8$ com $x = 1$, no primeiro quadrante.

> [!resposta] Ver a resposta
>
> $1 + y^{2/3} = 4$: $y = 3^{3/2} \approx 5,2$.

**2.** Perímetro da astroide de $a = 5$.

> [!resposta] Ver a resposta
>
> $30$.

**3.** Maior escada pelo canto de corredores de 8 e 27 (em decímetros).

> [!resposta] Ver a resposta
>
> $(4 + 9)^{1,5} \approx 46,9$.
