> [!definicao]
>
> A **integral tripla** soma $f(x, y, z)$ em todos os cubinhos de um **sólido** $E$:

$$
\iiint_E f(x, y, z)\, dV \qquad\qquad dV = dx\, dy\, dz
$$

> [!analogia] O panetone
>
> Quantas frutas há em um panetone? Elas não estão espalhadas por igual: há mais no fundo. Divida-o em **cubinhos**. Em cada um, frutas por cm³ vezes o volume do cubinho. Some todos. A função é a **densidade** de frutas. O gráfico precisaria de quatro dimensões, mas a conta é só mais uma soma.

```figura
titulo: Monte de dentro para fora
plano: -2.6 2.6 -1.4 3.4
altura: igual
eixos: nenhum
passo: Um cubinho dV dentro do sólido.
poligono3 neutro: 2 0 0 0 2 0 0 0 3
eixos3 neutro: 2.6 2.6 3.4 | x y z
poligono3 ambar: 0.7 0.5 0.6 0.7 0.75 0.6 0.7 0.75 0.85 0.7 0.5 0.85
poligono3 ambar: 0.45 0.75 0.6 0.7 0.75 0.6 0.7 0.75 0.85 0.45 0.75 0.85
poligono3 ambar: 0.45 0.5 0.85 0.7 0.5 0.85 0.7 0.75 0.85 0.45 0.75 0.85
passo: Em z: uma coluna, do chão até o teto.
poligono3 neutro: 2 0 0 0 2 0 0 0 3
eixos3 neutro: 2.6 2.6 3.4 | x y z
poligono3 verde: 0.7 0.5 0 0.7 0.75 0 0.7 0.75 0.825 0.7 0.5 1.2
poligono3 verde: 0.45 0.75 0 0.7 0.75 0 0.7 0.75 0.825 0.45 0.75 1.2
passo: Embaixo, a sombra: é uma integral dupla.
poligono3 neutro: 2 0 0 0 2 0 0 0 3
eixos3 neutro: 2.6 2.6 3.4 | x y z
poligono3 lilas: 0 0 0 2 0 0 0 2 0 | sombra
```

## Em uma caixa

Limites todos numéricos, e vale qualquer ordem. **$\iiint xyz^2\, dV$, em $[0, 1] \times [0, 2] \times [0, 3]$:**

$$
\int_0^1 x\, dx \cdot \int_0^2 y\, dy \cdot \int_0^3 z^2\, dz = \frac{1}{2} \cdot 2 \cdot 9 = 9
$$

## Montar os limites: teto, chão e sombra

**Volume do sólido embaixo de $3x + 3y + 2z = 6$, no primeiro octante.**

### 1. Em z

Do chão $z = 0$ ao teto $z = 3 - \frac{3x + 3y}{2}$

### 2. A sombra

Ponha $z = 0$: $x + y = 2$, um triângulo

### 3. A sombra é dupla

$0 \le y \le 2 - x$, $0 \le x \le 2$

### 4. Monte

$\int_0^2\int_0^{2-x}\int_0^{3 - \frac{3x + 3y}{2}} 1\, dz\, dy\, dx$

A de dentro dá a **altura**. Sobra uma integral dupla, já conhecida. Resultado: **2**. Confere com a pirâmide: $\frac{1}{3} \cdot 2 \cdot 3$.

## As regras dos limites

| Integral | Limites podem depender de |
| --- | --- |
| de dentro | das duas de fora |
| do meio | só da de fora |
| de fora | nada: números |

> [!nao] Letra repetida nos limites
>
> $\int_0^z \ldots dz$ na integral de dentro, com $z$ no próprio limite, não faz sentido.

## O que a tripla mede

| Função $f$ | Resultado |
| --- | --- |
| $1$ | volume |
| densidade $\rho$ | massa |
| $\rho \cdot x$ | momento, para o [centro de massa](/conceitos/centro-de-massa) |
| carga por volume | carga total |
| probabilidade por volume | chance |

## Com densidade

**Cubo de lado 1, com densidade $\rho = 1 + z$ kg/m³.**

$$
\int_0^1\int_0^1\int_0^1 (1 + z)\, dz\, dy\, dx = \frac{3}{2} \text{ kg}
$$

O centro de massa em $z$ é $\frac{\int z(1 + z)\, dz}{3/2} = \frac{5/6}{3/2} = \frac{5}{9}$: um pouco acima do meio, porque o alto é mais denso.

> [!sim] Escolha a sombra mais simples
>
> A coluna não precisa ser em $z$. Se a sombra no plano $yz$ for um retângulo, comece por $x$. São **seis** ordens, e quase sempre uma é bem melhor.

> [!sim] Use simetria
>
> Se o sólido é simétrico em $x$ e a função é ímpar em $x$, dá **zero**. Se é par, dobre a metade.

## Indo mais fundo: bolas em dimensões altas

Por que parar em três? Integrais com $n$ variáveis dão o “volume” de bolas em $n$ dimensões. Para raio 1:

| Dimensão | Volume |
| --- | --- |
| 1 | $2$ |
| 2 | $\pi \approx 3,14$ |
| 3 | $\frac{4\pi}{3} \approx 4,19$ |
| 5 | $5,26$ |
| 10 | $2,55$ |
| 20 | $0,026$ |

Cresce até a dimensão **5** e depois despenca para **zero**. O cubo em volta da bola, de lado 2, tem volume $2^n$, cada vez maior. Em dimensão alta, a bola ocupa uma parte desprezível da caixa. Quase todo o espaço está nos **cantos**.

Isso atrapalha a vida de quem trabalha com dados. Com 100 características por cliente, todos os clientes ficam longe uns dos outros, e “o vizinho mais próximo” quase perde o sentido. Tem até nome: a **maldição da dimensionalidade**.

## Treine

**1.** $\iiint 2\, dV$ em uma caixa de lados 1, 2 e 3.

> [!resposta] Ver a resposta
>
> $2 \cdot 6 = 12$.

**2.** Monte o volume entre $z = x^2 + y^2$ e $z = 4$. Qual é a sombra?

> [!resposta] Ver a resposta
>
> Disco de raio 2. $z$ vai de $x^2 + y^2$ a 4.

**3.** $\int_0^1\int_0^x\int_0^{y} dz\, dy\, dx$

> [!resposta] Ver a resposta
>
> $\int_0^1 \frac{x^2}{2}\, dx = \frac{1}{6}$.
