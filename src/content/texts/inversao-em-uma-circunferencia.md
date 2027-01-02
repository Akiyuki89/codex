> [!definicao]
>
> A **inversão** na circunferência de centro $O$ e raio $r$ leva $P$ ao ponto $P'$ da mesma semirreta com

$$
OP \cdot OP' = r^2
$$

> [!analogia] A colher
>
> Olhe-se no lado de fora de uma colher de sopa. O quarto inteiro, até a parede do fundo, cabe ali dentro, espremido perto da borda. Quanto mais longe a coisa está, mais ela se aperta em direção ao centro. A inversão faz isso com o plano **inteiro**.

```figura
titulo: Mova o ponto, veja o par
plano: -4 7 -3.4 3.4
altura: igual
controle: d 0.8 6 1.6 0.1
controle: g 0 360 25 5
leitura: {d} × {4/d} = 4
circulo neutro: 0 0 2
tracejado neutro: 0 0 6*cos(g*pi/180) 6*sen(g*pi/180)
ponto verde: d*cos(g*pi/180) d*sen(g*pi/180) | P
ponto ambar: 4/d*cos(g*pi/180) 4/d*sen(g*pi/180) | P′
ponto lilas: 0 0
```

## Em coordenadas

Com centro na origem:

$$
(x, y) \to \frac{r^2}{x^2 + y^2}\,(x, y)
$$

```conta
De onde vem
P' = t\,P | mesma direção: um múltiplo positivo de $P$
OP' = t \cdot OP | a distância cresce junto
OP \cdot t \cdot OP = r^2 | a regra da inversão
t = \frac{r^2}{OP^2} = \frac{r^2}{x^2 + y^2} | isole o $t$
```

**Inverta $(3, 4)$ no círculo de raio 10.**

### 1. Distância ao quadrado

$25$

### 2. Fator

$\frac{100}{25} = 4$

### 3. O par

$(12, 16)$

### 4. Confira

$5 \cdot 20 = 100$ ✓

- Na borda: parado.
- Dentro vai para fora, e vice-versa.
- Duas vezes: volta tudo. É um espelho.
- O centro não tem par: vai “para o infinito”.

```conta
Duas vezes volta tudo
(3, 4) \to (12, 16) | a primeira inversão, com $r = 10$
12^2 + 16^2 = 400 | a nova distância ao quadrado
\frac{100}{400} = \frac{1}{4} | o fator agora
\tfrac{1}{4}(12, 16) = (3, 4) | de volta ao começo
```

## Círculos e retas trocam de lugar

| Antes | Depois |
| --- | --- |
| reta que passa por $O$ | ela mesma |
| reta que não passa por $O$ | círculo por $O$ |
| círculo por $O$ | **reta** |
| círculo que não passa por $O$ | outro círculo |

```figura
titulo: A reta vira círculo
plano: -3.4 5 -3.4 3.4
altura: igual
controle: g -75 75 35 5
leitura: o ponto anda na reta, o par anda no círculo
circulo neutro: 0 0 2
segmento verde: 3 -3.4 3 3.4
circulo ambar: 0.66667 0 0.66667
tracejado neutro: 0 0 3 3*tan(g*pi/180)*1
ponto verde: 3 3*tan(g*pi/180)
ponto ambar: 4/3*cos(g*pi/180)^2 4/3*cos(g*pi/180)*sen(g*pi/180)
```

**Prova para $x = 3$ e $r = 2$:**

```conta
A reta vira círculo
x = \frac{4x'}{x'^2 + y'^2} | a inversão desfaz a si mesma: o ponto velho é o par do novo
\frac{4x'}{x'^2 + y'^2} = 3 | o ponto velho estava na reta
x'^2 + y'^2 = \frac{4}{3}x' | multiplique e divida por 3
\left(x' - \frac{2}{3}\right)^2 + y'^2 = \frac{4}{9} | complete o quadrado
\text{centro } \left(\tfrac{2}{3}, 0\right),\; \text{raio } \tfrac{2}{3} | passa pela origem: **círculo por** $O$
```

Com números: $(3, 0)$ vai para $\left(\frac{4}{3}, 0\right)$, o ponto do círculo oposto à origem. E $(3, 1000)$ vai quase para $(0, 0)$.

> [!nao] O centro não vai para o centro
>
> O círculo vira círculo, e o centro de um **não** é o par do centro do outro. A inversão aperta mais de um lado que do outro.

```conta
Um círculo que não passa por $O$, com $r = 2$
\text{centro } (5, 0),\; \text{raio } 3 | corta o eixo em 2 e em 8
\frac{4}{2} = 2 \qquad \frac{4}{8} = 0,5 | os pares desses dois pontos
\text{centro } \frac{2 + 0,5}{2} = 1,25,\; \text{raio } 0,75 | o novo círculo, entre $0,5$ e 2
\frac{4}{5} = 0,8 \neq 1,25 | o par do centro velho **não** é o centro novo
```

## Os ângulos sobrevivem

Se duas curvas se cruzam a 40°, os pares também se cruzam a 40°. Encostadas continuam encostadas. É por isso que a inversão é útil: ela muda a forma e guarda os encontros.

## Para que serve

**Transformar o difícil em fácil.** Problemas com círculos tangentes entre si: inverta com centro no ponto de contato. Dois deles viram **retas paralelas**, e os outros, uma fila de moedas entre elas. Resolva, e inverta de volta.

**Uma máquina de fazer reta.** Durante um século, engenheiros procuraram um mecanismo de hastes que transformasse giro em linha reta exata. Em 1864, Peaucellier conseguiu: sete hastes que fazem uma inversão. Se um ponto roda em um círculo que passa por $O$, o par anda em uma **reta**.

> [!sim] Curvas do avesso
>
> A inversão da [parábola](/conceitos/conicas-em-coordenadas-polares) com centro no foco é a [cardioide](/conceitos/cardioide-e-limacons). Da [hipérbole equilátera](/conceitos/hiperbole-equilatera), pelo centro, a [lemniscata](/conceitos/lemniscata). Da espiral logarítmica, ela mesma.

## Treine

**1.** $r = 6$ e $OP = 4$. $OP'$?

> [!resposta] Ver a resposta
>
> $OP \cdot OP' = r^2$: $4 \cdot OP' = 36$.
>
> $OP' = 9$.

**2.** Par de $(0, 5)$ com $r = 5$.

> [!resposta] Ver a resposta
>
> A distância é 5, igual ao raio: está na borda.
>
> Fator $\frac{25}{25} = 1$: **ele mesmo**.

**3.** Em que vira um círculo de raio 1 com centro $O$, com $r = 3$?

> [!resposta] Ver a resposta
>
> Todo ponto está a 1 de $O$.
>
> O par fica a $\frac{9}{1} = 9$.
>
> Um círculo de raio $9$, mesmo centro.
