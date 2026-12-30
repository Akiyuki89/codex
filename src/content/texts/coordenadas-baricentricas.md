> [!definicao]
>
> As **coordenadas baricêntricas** de $P$ no triângulo $ABC$ são os números $\alpha, \beta, \gamma$ com

$$
P = \alpha A + \beta B + \gamma C \qquad \alpha + \beta + \gamma = 1
$$

> [!analogia] Três pessoas puxando uma argola
>
> Uma em cada canto. Se puxam igual, a argola para no meio. Se a de $A$ puxa mais forte, a argola vai para perto de $A$. O lugar onde ela para é descrito pela **força** de cada um. Em vez de “3 para a direita, 2 para cima”, diga “60% de $A$, 30% de $B$, 10% de $C$”.

```figura
titulo: Mova os pesos
plano: -0.8 8.8 -0.8 7
altura: igual
eixos: nenhum
controle: a 0 1 0.5 0.05
controle: b 0 1 0.3 0.05
leitura: A: {a}, B: {b}, C: {1-a-b}. Se C fica negativo, o ponto saiu
poligono neutro: 0 0 8 0 3 6
poligono verde: a*0+b*8+(1-a-b)*3 (1-a-b)*6 8 0 3 6
ponto lilas: 0 0 | A @ -0.4 -0.4
ponto lilas: 8 0 | B @ 8.4 -0.4
ponto lilas: 3 6 | C @ 3 6.5
ponto ambar: b*8+(1-a-b)*3 (1-a-b)*6 | P
```

O triângulo verde, **oposto** a $A$, tem área igual a $\alpha$ vezes a do todo.

## Pontos famosos

| Ponto | $(\alpha, \beta, \gamma)$ |
| --- | --- |
| $A$ | $(1, 0, 0)$ |
| meio de $AB$ | $\left(\frac{1}{2}, \frac{1}{2}, 0\right)$ |
| [baricentro](/conceitos/baricentro-de-um-triangulo) | $\left(\frac{1}{3}, \frac{1}{3}, \frac{1}{3}\right)$ |
| [incentro](/conceitos/pontos-notaveis-do-triangulo) | proporcional aos lados |

## Calcular

**$P(4, 2)$ em $A(0, 0)$, $B(8, 0)$, $C(3, 6)$.**

### 1. Área toda (o dobro)

$8 \cdot 6 - 0 = 48$

### 2. Peso de C: triângulo ABP

$8 \cdot 2 = 16$: $\gamma = \frac{1}{3}$

### 3. Peso de B: triângulo CAP

$4 \cdot 6 - 3 \cdot 2 = 18$: $\beta = \frac{3}{8}$

### 4. O que falta

$\alpha = 1 - \frac{1}{3} - \frac{3}{8} = \frac{7}{24}$

### 5. Confira

$x = 8 \cdot \frac{3}{8} + 3 \cdot \frac{1}{3} = 4$ ✓

## Dentro ou fora

- Os três positivos: **dentro**.
- Algum zero: na borda.
- Algum negativo: **fora**, do lado oposto àquele canto.

É o teste que decide se o clique acertou o triângulo, ou se o [raio](/conceitos/intersecao-de-raio-com-objetos) acertou o monstro do jogo.

> [!nao] Precisam somar 1
>
> Pesos $(2, 1, 1)$ indicam a mesma proporção, e para usar na fórmula divida por 4. Se a soma não é 1, o ponto depende da origem dos eixos, e a mistura não faz sentido.

## Pintar o triângulo

Canto $A$ vermelho, $B$ verde, $C$ azul. A cor em $P$ é a mistura com os mesmos pesos:

$$
\text{cor}(P) = \alpha\,\text{cor}_A + \beta\,\text{cor}_B + \gamma\,\text{cor}_C
$$

Vale para altura, luz, posição na textura, temperatura. Tudo o que você vê em um jogo 3D são triângulos, e cada pixel tem três pesos calculados, bilhões de vezes por segundo.

## Diagramas de três partes

O químico que mistura areia, argila e silte marca a receita em um triângulo: cada ponto é uma proporção que soma 100%. São coordenadas baricêntricas, usadas desde o século 19 para classificar solos e ligas de metal.

> [!sim] Provas em uma linha
>
> Os pontos $(\alpha, \beta, \gamma)$ com $\alpha = \beta$ formam a mediana por $C$. As três medianas pedem $\alpha = \beta = \gamma$: um ponto só. Pronto, está provado que elas se cruzam.

> [!atencao] Um tetraedro, quatro pesos
>
> No espaço, com quatro cantos. Em uma reta, dois: é o [ponto que divide um segmento](/conceitos/dividir-um-segmento). E curvas de [Bézier](/conceitos/curvas-de-bezier) são a mesma ideia com pesos que mudam com o tempo.

## Treine

**1.** Pesos $(0,\; 0,25;\; 0,75)$. Onde está?

> [!resposta] Ver a resposta
>
> Na aresta $BC$, mais perto de $C$.

**2.** $\alpha = 0,5$ e $\beta = 0,7$. Dentro?

> [!resposta] Ver a resposta
>
> $\gamma = -0,2$: **fora**.

**3.** Alturas 10, 20 e 30 nos cantos. No baricentro?

> [!resposta] Ver a resposta
>
> $20$.
