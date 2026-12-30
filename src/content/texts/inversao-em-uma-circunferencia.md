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

**Prova para $x = 3$ e $r = 2$:** o par $(x', y')$ veio de $\frac{4x'}{x'^2 + y'^2} = 3$, ou seja $x'^2 + y'^2 = \frac{4}{3}x'$. Um círculo pela origem ✓.

> [!nao] O centro não vai para o centro
>
> O círculo vira círculo, e o centro de um **não** é o par do centro do outro. A inversão aperta mais de um lado que do outro.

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
> $9$.

**2.** Par de $(0, 5)$ com $r = 5$.

> [!resposta] Ver a resposta
>
> Ele mesmo.

**3.** Em que vira um círculo de raio 1 com centro $O$, com $r = 3$?

> [!resposta] Ver a resposta
>
> Um círculo de raio $9$, mesmo centro.
