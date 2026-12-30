> [!definicao]
>
> O **comprimento** da curva $y = f(x)$, de $a$ até $b$, é:

$$
L = \int_a^b \sqrt{1 + \big[f'(x)\big]^2}\, dx
$$

> [!analogia] O barbante no mapa
>
> Para medir uma estrada cheia de curvas no mapa, ponha um **barbante** em cima dela. Depois, estique e meça na régua. Sem barbante? Marque pontos na estrada e some os segmentos retos entre eles. Quanto mais pontos, mais perto do barbante.

```figura
titulo: Mais segmentos, mais perto da curva
plano: -0.4 6.6 -0.4 4.6
altura: 270
controle: n 1 20 2 1
leitura: {n} segmentos: {soma(raiz((6/n)^2+(1.6*sen(6*k/n)-1.6*sen(6*(k-1)/n))^2),1,n)}
trapezios neutro: 2.2+1.6*sen(x) 0 6 n
curva verde: 2.2+1.6*sen(x) 0 6
```

## De onde vem

Ande $dx$ para o lado. A curva sobe $dy$. O pedacinho de curva é quase reto: é a **hipotenusa**.

```figura
titulo: Pitágoras em miniatura
plano: -0.5 5.4 -0.8 4
altura: igual
eixos: nenhum
poligono neutro: 0.5 0 4.5 0 4.5 3
segmento verde: 0.5 0 4.5 3 | pedacinho @ 1.5 1.75
segmento ambar: 0.5 0 4.5 0 | dx @ 2.5 -0.45
segmento lilas: 4.5 0 4.5 3 | dy @ 4.95 1.5
```

$$
\sqrt{dx^2 + dy^2} = \sqrt{1 + \left(\frac{dy}{dx}\right)^2}\, dx
$$

Só pus o $dx$ para fora da raiz. Somando todos, sai a fórmula.

## Usar

**$y = \frac{2}{3}x^{\frac{3}{2}}$, de 0 a 3.**

### 1. Derive

$f'(x) = \sqrt{x}$

### 2. Quadrado, mais 1

$1 + x$

### 3. Integre a raiz

$\int_0^3 \sqrt{1 + x}\, dx = \left[\frac{2}{3}(1 + x)^{\frac{3}{2}}\right]_0^3$

### 4. Resultado

$\frac{16 - 2}{3} = \frac{14}{3} \approx 4,67$

**Confira o bom senso:** a linha reta entre as pontas $(0, 0)$ e $(3,\; 3,46)$ mede $4,58$. A curva tem de ser um pouco **maior**. É.

## A má notícia

Este exemplo foi escolhido a dedo. Para quase todas as curvas, a raiz impede a fórmula. Até $y = x^3$ não tem resposta com funções comuns. Use a [integração numérica](/conceitos/integracao-numerica): o comprimento de $y = \operatorname{sen} x$, de 0 a $\pi$, dá $3,820$.

## Curvas paramétricas

Se a curva é dada por $x(t)$ e $y(t)$, a conta fica mais natural. É velocidade vezes tempo:

$$
L = \int_{t_0}^{t_1} \sqrt{x'(t)^2 + y'(t)^2}\, dt
$$

**O círculo de raio $r$:** $x = r\cos t$, $y = r\operatorname{sen} t$. A raiz vira $r$, e $\int_0^{2\pi} r\, dt = 2\pi r$. A volta do círculo, provada em uma linha.

> [!nao] Esquecer de elevar a derivada
>
> É $1 + (f')^2$. E a raiz não separa: $\sqrt{1 + (f')^2} \neq 1 + f'$.

> [!atencao] O resultado nunca é menor que a reta
>
> A distância em linha reta entre as pontas é o mínimo possível. Se o seu $L$ ficou abaixo, há erro.

## Indo mais fundo: quanto mede o litoral?

Meça a costa de um país com uma régua de 100 km: dá um valor. Com uma de 10 km, você entra nas baías, e dá **mais**. Com uma de 1 metro, contorna cada pedra, e dá muito mais. O número **não para** de crescer.

Nas curvas do Cálculo, isso não acontece: quando se amplia, elas ficam **retas**, e a medida se estabiliza. O litoral não fica reto nunca. Sempre há mais detalhe. O matemático **Benoît Mandelbrot** partiu dessa pergunta, em 1967, para falar de formas com dimensão **quebrada**, entre a linha e a superfície: os **fractais**. “Qual é o comprimento do litoral?” não tem resposta. Tem resposta “com qual régua?”.

## Treine

**1.** Comprimento de $y = 3x + 1$, de 0 a 2.

> [!resposta] Ver a resposta
>
> $\int_0^2 \sqrt{10}\, dx = 2\sqrt{10}$. Confere com Pitágoras: catetos 2 e 6.

**2.** Monte, sem resolver, o comprimento de $y = x^2$, de 0 a 1.

> [!resposta] Ver a resposta
>
> $\int_0^1 \sqrt{1 + 4x^2}\, dx \approx 1,479$.

**3.** Um ponto anda com $x = 3t$ e $y = 4t$, de $t = 0$ a $5$. Quanto andou?

> [!resposta] Ver a resposta
>
> $\int_0^5 5\, dt = 25$.
