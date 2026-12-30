> [!definicao]
>
> A **interseção** de duas superfícies são os pontos que obedecem às **duas** equações ao mesmo tempo. Em geral é uma **curva**.

> [!analogia] A massa e o cortador
>
> Mergulhe um copo de boca para baixo em uma bola de sorvete. A borda do corte é uma curva que está, ao mesmo tempo, no copo **e** na bola. Encanador que emenda dois canos em T corta o cano exatamente nessa curva.

```figura
titulo: Um copo na bola
plano: -3 3 -2.8 3
altura: igual
eixos: nenhum
vista: 35 22
controle: r 0.4 1.9 1.2 0.1
leitura: cilindro de raio {r}, esfera de raio 2: corta na altura {raiz(4-r*r)}
superficie3 neutro: 2*cos(u)*sen(v) 2*sen(u)*sen(v) 2*cos(v) 0 6.2832 0 3.1416
superficie3 lilas: r*cos(u) r*sen(u) v 0 6.2832 -2.4 2.4
curva3 ambar: r*cos(t) r*sen(t) raiz(4-r*r) 0 6.2832
curva3 ambar: r*cos(t) r*sen(t) -raiz(4-r*r) 0 6.2832
```

## Passo a passo

**Esfera $x^2 + y^2 + z^2 = 25$ e plano $z = 3$.**

### 1. Substitua

$x^2 + y^2 = 16$

### 2. Junte com o plano

círculo de raio 4, na altura 3

### 3. Parametrize

$(4\cos t,\; 4\operatorname{sen}t,\; 3)$

> [!nao] Não esqueça a segunda equação
>
> $x^2 + y^2 = 16$ sozinha, no espaço, é um **cilindro**. A curva é o cilindro **e** $z = 3$.

## Eliminar dá a sombra

**Paraboloide $z = x^2 + y^2$ e plano $z = 2x + 3$.** Iguale: $x^2 + y^2 = 2x + 3$, ou $(x - 1)^2 + y^2 = 4$.

Isso é um círculo no **chão**: a projeção da curva. A curva de verdade está no plano inclinado, e é uma **elipse**. Vista de cima, parece um círculo.

$$
x = 1 + 2\cos t \quad y = 2\operatorname{sen}t \quad z = 5 + 4\cos t
$$

É a sombra que se usa como região de [integração](/conceitos/integrais-duplas) para achar o volume entre as duas.

## Duas esferas

Subtraia: sobra um **plano**. A interseção é um círculo nesse plano. É a versão 3D do [eixo radical](/conceitos/potencia-de-um-ponto).

## A direção da curva

Em cada superfície $F = 0$, o [gradiente](/conceitos/gradiente-de-uma-funcao) é perpendicular a ela. A tangente da curva é perpendicular aos **dois** gradientes:

$$
\vec{T} = \nabla F \times \nabla G
$$

É assim que um programa de projeto anda pela interseção: dá um passinho em $\vec{T}$, corrige para voltar às superfícies, repete.

> [!nao] Se os gradientes são paralelos
>
> As superfícies só se **encostam** ali. Pode ser um ponto, e o programa se perde. Dois canos de mesmo diâmetro em cruz têm dois pontos assim, onde a curva se cruza.

## Dois canos iguais em cruz

$x^2 + z^2 = 1$ e $y^2 + z^2 = 1$. Subtraia: $x^2 = y^2$, isto é, $y = x$ ou $y = -x$. Dois **planos**: a curva são duas elipses cruzadas. É o encontro das abóbadas de uma igreja. O sólido comum aos dois canos tem volume $\frac{16}{3}$, sem $\pi$.

## A janela de Viviani

Esfera de raio 2 e cilindro de raio 1 que passa pelo centro dela:

```figura
titulo: Um oito na esfera
plano: -3 3 -2.6 2.8
altura: igual
eixos: nenhum
vista: 60 18
superficie3 neutro: 2*cos(u)*sen(v) 2*sen(u)*sen(v) 2*cos(v) 0 6.2832 0 3.1416
curva3 ambar: 1+cos(t) sen(t) 2*sen(t/2) 0 12.5664
```

$$
x = 1 + \cos t \quad y = \operatorname{sen}t \quad z = 2\operatorname{sen}\frac{t}{2}
$$

> [!sim] O satélite que faz um oito
>
> Um satélite que dá uma volta por dia em órbita inclinada desenha, visto do chão, um oito no céu, parente próximo desta curva. É como o sistema japonês mantém um satélite sempre alto sobre Tóquio.

## Treine

**1.** Cone $z = \sqrt{x^2 + y^2}$ e plano $z = 2$.

> [!resposta] Ver a resposta
>
> Círculo de raio 2 na altura 2.

**2.** Esfera de raio 5 e esfera de raio 5 com centro em $(6, 0, 0)$.

> [!resposta] Ver a resposta
>
> Plano $x = 3$, círculo de raio $4$.

**3.** Cilindro $x^2 + y^2 = 1$ e plano $z = x$.

> [!resposta] Ver a resposta
>
> Elipse $(\cos t, \operatorname{sen}t, \cos t)$.
