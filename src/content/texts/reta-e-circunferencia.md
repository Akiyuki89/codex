> [!definicao]
>
> Seja $d$ a [distância do centro à reta](/conceitos/distancia-de-ponto-a-reta). A reta é

- **secante**, se $d < r$: corta em **dois** pontos;
- **tangente**, se $d = r$: encosta em **um**;
- **externa**, se $d > r$: não toca.

> [!analogia] A faca e a laranja
>
> Desça uma faca perto de uma laranja. Longe, corta só o ar. Chegue mais perto: raspa a casca em **um** pontinho. Mais um pouco e ela entra por um lado e sai pelo outro: **dois** pontos. Quanto mais perto do centro, maior a fatia.

```figura
titulo: Longe, raspando, cortando
plano: -5 5 -4.4 4.4
altura: igual
controle: h -4 4 1.5 0.25
leitura: d = {abs(h)}   r = 3   corda = {2*raiz((9-h^2+abs(9-h^2))/2)}
circulo verde: 0 0 3
curva neutro: h
segmento ambar: -raiz((9-h^2+abs(9-h^2))/2) h raiz((9-h^2+abs(9-h^2))/2) h
tracejado lilas: 0 0 0 h
ponto neutro: 0 0
```

## Decidir sem achar os pontos

**$3x + 4y - 20 = 0$ e $x^2 + y^2 = 9$.**

### 1. Centro e raio

$(0, 0)$ e $3$

### 2. Distância

$\frac{|-20|}{5} = 4$

### 3. Compare

$4 > 3$

### 4. Leia

**Externa**

## Achar os pontos

```conta
Trocar o $y$ e resolver
x^2 + (x + 1)^2 = 25 | no cruzamento, o $y$ da reta vale também no círculo
x^2 + x^2 + 2x + 1 = 25 | abra o quadrado
2x^2 + 2x - 24 = 0 | junte os $x^2$ e passe o 25
x^2 + x - 12 = 0 | divida tudo por 2
\Delta = 1^2 - 4 \cdot 1 \cdot (-12) = 49 | o delta: positivo, então são dois pontos
x = \frac{-1 \pm 7}{2} | $\sqrt{49} = 7$
x = 3 \quad\text{ou}\quad x = -4 | $\frac{6}{2}$ e $\frac{-8}{2}$
(3, 4) \quad\text{e}\quad (-4, -3) | volte na **reta**, $y = x + 1$, para achar cada $y$
```

> [!nao] Volte na reta, não no círculo
>
> Pondo $x = 3$ no círculo, saem $y = 4$ **e** $y = -4$, e um deles é intruso. A reta dá um $y$ só: o certo.

## O delta conta a mesma história

| $\Delta$ | Pontos | A reta |
| --- | --- | --- |
| positivo | 2 | secante |
| zero | 1 | tangente |
| negativo | 0 | externa |

Confira com o $k$ da reta $y = x + k$ e o círculo $x^2 + y^2 = 8$:

```conta
Quando o delta zera
x^2 + (x + k)^2 = 8 | troque o $y$
2x^2 + 2kx + k^2 - 8 = 0 | abra o quadrado e passe o 8
\Delta = (2k)^2 - 4 \cdot 2 \cdot (k^2 - 8) | $b^2 - 4ac$, com $a = 2$, $b = 2k$, $c = k^2 - 8$
\Delta = 4k^2 - 8k^2 + 64 = 64 - 4k^2 | abra e junte
\Delta = 0 \;\Rightarrow\; k^2 = 16 | um ponto só: $k = 4$ ou $k = -4$
```

É o valor que a distância vai dar mais adiante, por outro caminho.

> [!sim] Qual método?
>
> Só quer a **posição**? Distância. Quer os **pontos**? Troque e resolva.

## O tamanho da corda

O pedaço da reta dentro do círculo é a **corda**. O raio que sai do centro em ângulo reto a corta no meio, e Pitágoras dá

$$
\text{corda} = 2\sqrt{r^2 - d^2}
$$

```conta
De onde vem o tamanho da corda
r^2 = d^2 + m^2 | o raio até a ponta da corda é a hipotenusa; $m$ é a metade da corda
m^2 = r^2 - d^2 | isole a metade
m = \sqrt{r^2 - d^2} | tire a raiz
\text{corda} = 2\sqrt{r^2 - d^2} | são duas metades
2\sqrt{25 - 9} = 2 \cdot 4 = 8 | com $r = 5$ e $d = 3$
```

Com $d = 0$, a reta passa no centro e a corda é o **diâmetro**.

## Que valor deixa tangente?

**Para que $k$ a reta $y = x + k$ encosta em $x^2 + y^2 = 8$?**

```conta
Exigir distância igual ao raio
x - y + k = 0 | a reta na forma geral
d = \frac{|0 - 0 + k|}{\sqrt{1 + 1}} = \frac{|k|}{\sqrt{2}} | distância do centro $(0, 0)$ até ela
\frac{|k|}{\sqrt{2}} = \sqrt{8} | tangente: $d = r$, e $r^2 = 8$
|k| = \sqrt{8} \cdot \sqrt{2} = \sqrt{16} | multiplique por $\sqrt{2}$
|k| = 4 | a raiz de 16
```

São duas: $k = 4$ e $k = -4$, uma por cima e outra por baixo. Entre elas, corta. Fora delas, passa longe.

## Onde aparece

O sinal da torre cobre este trecho de estrada? Quantos quilômetros? É a corda. O tiro acerta o alvo redondo em um jogo? É a reta e a circunferência. Em 3D, a mesma equação do segundo grau decide se um [raio de luz acerta uma bola](/conceitos/intersecao-de-raio-com-objetos).

## Treine

**1.** $y = 5$ e $x^2 + y^2 = 25$.

> [!resposta] Ver a resposta
>
> O centro é $(0, 0)$, e a reta $y = 5$ está a $d = 5$ dele.
>
> O raio é $\sqrt{25} = 5$: $d = r$.
>
> **Tangente**, em $(0, 5)$.

**2.** Onde $x = 3$ corta $x^2 + y^2 = 25$?

> [!resposta] Ver a resposta
>
> Troque o $x$: $9 + y^2 = 25$.
>
> $y^2 = 16$, então $y = \pm 4$.
>
> Em **$(3, 4)$ e $(3, -4)$**.

**3.** Raio 13, reta a 5 do centro. Qual é a corda?

> [!resposta] Ver a resposta
>
> $$
> 2\sqrt{13^2 - 5^2} = 2\sqrt{169 - 25} = 2\sqrt{144}
> $$
>
> $2 \cdot 12$ = **24**.
