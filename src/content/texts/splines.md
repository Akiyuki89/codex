> [!definicao]
>
> Uma **spline** é uma curva feita de **pedaços** de polinômios, em geral de grau 3, emendados de modo que a passagem de um para o outro seja **suave**.

> [!analogia] A régua de madeira
>
> *Spline* era uma ripa fina e flexível. O projetista de barcos prendia a ripa em alguns pontos com pesos de chumbo e riscava ao longo dela. A madeira se curva sozinha do jeito mais **preguiçoso** possível: sem quinas, sem voltas à toa. A conta de hoje imita a ripa.

```figura
titulo: Mova um ponto: só a vizinhança muda
plano: -0.6 10.6 -1.4 5.4
altura: igual
eixos: nenhum
controle: h 0 5 4 0.25
leitura: ponto do meio na altura {h}. Longe dele, a curva não sente nada
parametrica verde: 0+1.25*t+(2.5)*t^2+(-1.25)*t^3 1+((3)-(1))/2*t+(3*((3)-(1))-2*((3)-(1))/2-((h)-(1))/2)*t^2+(2*((1)-(3))+((3)-(1))/2+((h)-(1))/2)*t^3 0 1
parametrica lilas: 2.5+2.5*t+(0)*t^2+(0)*t^3 3+((h)-(1))/2*t+(3*((h)-(3))-2*((h)-(1))/2-((1.5)-(3))/2)*t^2+(2*((3)-(h))+((h)-(1))/2+((1.5)-(3))/2)*t^3 0 1
parametrica verde: 5+2.5*t+(0)*t^2+(0)*t^3 h+((1.5)-(3))/2*t+(3*((1.5)-(h))-2*((1.5)-(3))/2-((3.5)-(h))/2)*t^2+(2*((h)-(1.5))+((1.5)-(3))/2+((3.5)-(h))/2)*t^3 0 1
parametrica lilas: 7.5+2.5*t+(1.25)*t^2+(-1.25)*t^3 1.5+((3.5)-(h))/2*t+(3*((3.5)-(1.5))-2*((3.5)-(h))/2-((3.5)-(1.5))/2)*t^2+(2*((1.5)-(3.5))+((3.5)-(h))/2+((3.5)-(1.5))/2)*t^3 0 1
ponto ambar: 0 1
ponto ambar: 2.5 3
ponto ambar: 5 h
ponto ambar: 7.5 1.5
ponto ambar: 10 3.5
```

## Por que não um polinômio só

Dez pontos, um [polinômio](/conceitos/interpolacao-polinomial) de grau 9: ele passa por todos e **balança** feito louco nas pontas. E mover um ponto muda a curva **inteira**. Pedaços de grau 3 resolvem os dois.

## Emenda boa e ruim

| Combina | Nome | O que se vê |
| --- | --- | --- |
| só a posição | $C^0$ | uma **quina** |
| e a [derivada](/conceitos/o-que-e-a-derivada) | $C^1$ | liso |
| e a segunda derivada | $C^2$ | liso até no reflexo |

Em carro, exige-se a última: na lataria brilhante, o reflexo denuncia uma emenda $C^1$. Em montanha-russa também: na $C^1$, a força no pescoço muda de repente.

## Com Bézier

Dois pedaços de [Bézier](/conceitos/curvas-de-bezier) se encontram em $P$. Para sair liso, o último ponto de controle de um, $P$, e o primeiro do outro têm de estar **alinhados**, com $P$ no **meio**. É a alcinha dupla dos programas de desenho: puxa de um lado, o outro acompanha.

```conta
Por que alinhados e com $P$ no meio
B'(1) = 3(P - C_1) | a velocidade com que o primeiro pedaço chega; $C_1$ é o último controle
B'(0) = 3(C_2 - P) | a velocidade com que o segundo sai
P - C_1 = C_2 - P | para não haver tranco, as duas têm de ser iguais
C_2 = 2P - C_1 | isole o controle novo
\frac{C_1 + C_2}{2} = P | $P$ é o **meio** dos dois
```

## Catmull-Rom, passo a passo

Passa por todos os pontos. A inclinação em cada um é tirada dos vizinhos: $\vec{m}_i = \frac{P_{i+1} - P_{i-1}}{2}$.

Entre $P_1$ e $P_2$, com $t$ de 0 a 1:

$$
P(t) = P_1 + \vec{m}_1t + \vec{b}\,t^2 + \vec{a}\,t^3
$$

$$
\vec{b} = 3(P_2 - P_1) - 2\vec{m}_1 - \vec{m}_2 \qquad \vec{a} = 2(P_1 - P_2) + \vec{m}_1 + \vec{m}_2
$$

```conta
De onde vêm os dois coeficientes
P(0) = P_1 \qquad P'(0) = \vec{m}_1 | já estão garantidos pelos dois primeiros termos
P_1 + \vec{m}_1 + \vec{b} + \vec{a} = P_2 | em $t = 1$ tem de chegar a $P_2$
\vec{m}_1 + 2\vec{b} + 3\vec{a} = \vec{m}_2 | e com a inclinação de $P_2$: derive e ponha $t = 1$
\vec{b} + \vec{a} = P_2 - P_1 - \vec{m}_1 | arrume a primeira
\vec{a} = \vec{m}_2 - \vec{m}_1 - 2(P_2 - P_1 - \vec{m}_1) | segunda menos o dobro dela: o $\vec{b}$ some
\vec{a} = 2(P_1 - P_2) + \vec{m}_1 + \vec{m}_2 | junte
\vec{b} = 3(P_2 - P_1) - 2\vec{m}_1 - \vec{m}_2 | volte na primeira
```

**Alturas $0, 1, 3, 2$: no meio do caminho entre 1 e 3?**

### 1. Inclinações

$m_1 = \frac{3 - 0}{2} = 1,5$; $m_2 = \frac{2 - 1}{2} = 0,5$

### 2. Coeficientes

$b = 6 - 3 - 0,5 = 2,5$; $a = -4 + 2 = -2$

### 3. Em t = 0,5

$1 + 0,75 + 0,625 - 0,25 = 2,125$

### 4. Confira a ponta

$1 + 1,5 + 2,5 - 2 = 3$ ✓

```conta
As contas do exemplo
b = 3(3 - 1) - 2 \cdot 1,5 - 0,5 = 2,5 | os pontos do meio são 1 e 3
a = 2(1 - 3) + 1,5 + 0,5 = -2 | com as duas inclinações
P(t) = 1 + 1,5t + 2,5t^2 - 2t^3 | o pedaço entre 1 e 3
P(0,5) = 1 + 0,75 + 0,625 - 0,25 | ponha $t = 0,5$
P(0,5) = 2,125 | um pouco acima do meio, que seria 2
P'(1) = 1,5 + 5 - 6 = 0,5 | confira: chega com a inclinação $m_2$
```

É o que faz a câmera de um filme animado passar por uma lista de posições sem trancos.

## A spline cúbica natural

Exige também a **segunda** derivada igual nas emendas. Aí as inclinações não saem só dos vizinhos: todas dependem de todas, em um sistema [tridiagonal](/conceitos/matrizes-esparsas), rápido de resolver. De todas as curvas suaves pelos pontos, é a que menos se dobra: a da **ripa**.

> [!nao] Passar ou aproximar
>
> Bézier e **B-spline** só são puxadas pelos pontos de controle, sem passar por eles. Catmull-Rom e a natural **passam**. Se a curva não encosta nos seus pontos, talvez seja a família errada, e não um defeito.

> [!sim] NURBS
>
> As B-splines com **pesos** desenham também círculos e elipses exatos, o que polinômio nenhum faz. São o padrão dos programas de projeto de carro, avião e sapato. As letras desta página são splines: umas de grau 2, outras de grau 3.

## Treine

**1.** Alturas $2, 4, 6, 8$. Catmull-Rom entre 4 e 6 dá o quê?

> [!resposta] Ver a resposta
>
> $m_1 = \frac{6 - 2}{2} = 2$ e $m_2 = \frac{8 - 4}{2} = 2$.
>
> $b = 3 \cdot 2 - 4 - 2 = 0$ e $a = -4 + 2 + 2 = 0$.
>
> Sobra $P(t) = 4 + 2t$: uma **reta**.

**2.** Bézier termina em $(5, 5)$ com último controle $(4, 3)$. Primeiro controle da seguinte?

> [!resposta] Ver a resposta
>
> O ponto de emenda é o meio: $C_2 = 2P - C_1$.
>
> $2(5, 5) - (4, 3) = (6, 7)$.

**3.** Uma emenda tem a mesma posição e inclinações 2 e −1. O que se vê?

> [!resposta] Ver a resposta
>
> A posição combina: $C^0$.
>
> As inclinações não: subia 2 e passa a descer 1.
>
> Uma **quina**.
