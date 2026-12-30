> [!definicao]
>
> As **leis de Kepler**: (1) cada planeta descreve uma **elipse** com o Sol em um **foco**; (2) a linha do Sol ao planeta varre **áreas iguais em tempos iguais**; (3) o quadrado do período é proporcional ao cubo do semieixo maior, $T^2 = k\,a^3$.

> [!analogia] A bola no funil
>
> Jogue uma bolinha de lado em um funil largo. Ela não cai direto: dá voltas. Quando desce para perto do buraco, **dispara**. Quando sobe para a borda, quase para. O caminho não é um círculo perfeito, é ovalado, e o buraco não fica no meio dele. Os planetas fazem isso em volta do Sol, sem atrito para estragar.

```figura
titulo: Fatias de mesma área
plano: -9 4 -5.2 5.2
altura: igual
passo: O Sol está no foco, e não no centro.
parametrica neutro: 5*cos(t)-3 4*sen(t) 0 2*pi
ponto ambar: 0 0 | Sol @ 0.2 -0.8
ponto neutro: -3 0 | centro @ -3 0.7
passo: Perto do Sol, em um mês, ele anda muito.
parametrica neutro: 5*cos(t)-3 4*sen(t) 0 2*pi
poligono verde: 0 0 -0.298 -3.366 0.362 -2.961 0.929 -2.473 1.388 -1.918 1.725 -1.309 1.931 -0.664 2 0 1.931 0.664 1.725 1.309 1.388 1.918 0.929 2.473 0.362 2.961 -0.298 3.366
ponto ambar: 0 0
passo: Longe, em um mês, ele anda pouco. A fatia tem a mesma área.
parametrica neutro: 5*cos(t)-3 4*sen(t) 0 2*pi
poligono verde: 0 0 -0.298 -3.366 0.362 -2.961 0.929 -2.473 1.388 -1.918 1.725 -1.309 1.931 -0.664 2 0 1.931 0.664 1.725 1.309 1.388 1.918 0.929 2.473 0.362 2.961 -0.298 3.366
poligono lilas: 0 0 -7.76 1.225 -7.833 1.026 -7.893 0.824 -7.94 0.62 -7.973 0.414 -7.993 0.207 -8 0 -7.993 -0.207 -7.973 -0.414 -7.94 -0.62 -7.893 -0.824 -7.833 -1.026 -7.76 -1.225
ponto ambar: 0 0
```

## Primeira lei: a elipse

O ponto mais próximo do Sol é o **periélio**; o mais distante, o **afélio**:

$$
r_{\text{perto}} = a(1 - e) \qquad r_{\text{longe}} = a(1 + e)
$$

**A Terra: $a \approx 149,6$ milhões de km e $e \approx 0,017$.**

### 1. Quanto foge do centro

$149,6 \cdot 0,017 \approx 2,5$

### 2. Perto

$\approx 147,1$ milhões de km

### 3. Longe

$\approx 152,1$ milhões de km

> [!nao] As estações não vêm daí
>
> A Terra passa **mais perto** do Sol em janeiro. Se a distância mandasse, janeiro seria verão no mundo inteiro, e no hemisfério norte é inverno. As estações vêm da **inclinação** do eixo da Terra.

E o desenho dos livros exagera. Com $e = 0,017$, o eixo menor é $99,99\%$ do maior. A órbita é, a olho, um círculo, com o Sol um pouquinho fora do centro.

## Segunda lei: as áreas

Perto do Sol a fatia é curta, então precisa ser **larga**: o planeta corre. Longe, a fatia é comprida e estreita: ele vai devagar. No periélio e no afélio, a conta é direta:

$$
r_{\text{perto}} \cdot v_{\text{perto}} = r_{\text{longe}} \cdot v_{\text{longe}}
$$

O cometa Halley chega a 0,59 UA do Sol e se afasta até 35 UA. (Uma **UA**, unidade astronômica, é a distância média da Terra ao Sol.) A razão é $\frac{35}{0,59} \approx 59$: ele é **59 vezes** mais rápido perto do Sol.

## Terceira lei: o ano de cada um

Em anos e UA, a constante vale 1:

$$
T^2 = a^3
$$

| Planeta | $a$ (UA) | $T = \sqrt{a^3}$ (anos) |
| --- | --- | --- |
| Terra | $1$ | $1$ |
| Marte | $1,524$ | $1,88$ |
| Júpiter | $5,20$ | $11,9$ |
| Netuno | $30,1$ | $165$ |

Conhecendo só o ano de um planeta, acha-se a distância dele. Foi assim que se montou o mapa do sistema solar.

> [!sim] O tamanho decide, a forma não
>
> $T$ só depende de $a$. Uma órbita redonda e uma fininha, com o mesmo eixo maior, levam **o mesmo tempo**.

## Por que cônicas?

Kepler descobriu as leis em medidas, sem saber o motivo. Newton mostrou depois: uma força que cai com o **quadrado da distância** obriga o caminho a ser uma cônica com o foco no centro da força. E qual delas? Depende da pressa:

| Velocidade | Órbita |
| --- | --- |
| a certa para o círculo | circunferência |
| até a de fuga | elipse |
| igual à de fuga | parábola |
| acima | hipérbole |

Perto da superfície da Terra, a velocidade de fuga é cerca de 11,2 km/s. Acima disso, a nave vai embora por uma hipérbole.

> [!atencao] E uma pedra jogada?
>
> Costuma-se dizer que faz uma parábola. A rigor, sem ar, é um pedacinho de uma **elipse** muito comprida, com um foco no centro da Terra. Em 20 metros, ninguém percebe a diferença.

## Treine

**1.** Uma órbita tem $a = 4$ UA. Qual é o período?

> [!resposta] Ver a resposta
>
> $\sqrt{64} = 8$ anos.

**2.** Periélio 2 UA e afélio 6 UA. Ache $a$ e $e$.

> [!resposta] Ver a resposta
>
> $a = 4$, $c = 2$, $e = 0,5$.

**3.** Nela, quantas vezes ele é mais rápido no periélio?

> [!resposta] Ver a resposta
>
> $\frac{6}{2} = 3$ vezes.
