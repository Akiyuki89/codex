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

**$y = x + 1$ e $x^2 + y^2 = 25$.** Troque o $y$:

$$
x^2 + (x + 1)^2 = 25 \;\Rightarrow\; 2x^2 + 2x - 24 = 0 \;\Rightarrow\; x^2 + x - 12 = 0
$$

As raízes são $3$ e $-4$. Volte na **reta** para o $y$: os pontos são $(3, 4)$ e $(-4, -3)$.

> [!nao] Volte na reta, não no círculo
>
> Pondo $x = 3$ no círculo, saem $y = 4$ **e** $y = -4$, e um deles é intruso. A reta dá um $y$ só: o certo.

## O delta conta a mesma história

| $\Delta$ | Pontos | A reta |
| --- | --- | --- |
| positivo | 2 | secante |
| zero | 1 | tangente |
| negativo | 0 | externa |

> [!sim] Qual método?
>
> Só quer a **posição**? Distância. Quer os **pontos**? Troque e resolva.

## O tamanho da corda

O pedaço da reta dentro do círculo é a **corda**. O raio que sai do centro em ângulo reto a corta no meio, e Pitágoras dá

$$
\text{corda} = 2\sqrt{r^2 - d^2}
$$

Com $r = 5$ e $d = 3$: $2 \cdot 4 = 8$. Com $d = 0$, a reta passa no centro e a corda é o **diâmetro**.

## Que valor deixa tangente?

**Para que $k$ a reta $y = x + k$ encosta em $x^2 + y^2 = 8$?**

A reta é $x - y + k = 0$. Exija $d = r$:

$$
\frac{|k|}{\sqrt{2}} = \sqrt{8} \quad\Rightarrow\quad |k| = 4
$$

São duas: $k = 4$ e $k = -4$, uma por cima e outra por baixo. Entre elas, corta. Fora delas, passa longe.

## Onde aparece

O sinal da torre cobre este trecho de estrada? Quantos quilômetros? É a corda. O tiro acerta o alvo redondo em um jogo? É a reta e a circunferência. Em 3D, a mesma equação do segundo grau decide se um [raio de luz acerta uma bola](/conceitos/intersecao-de-raio-com-objetos).

## Treine

**1.** $y = 5$ e $x^2 + y^2 = 25$.

> [!resposta] Ver a resposta
>
> $d = 5 = r$: **tangente**, em $(0, 5)$.

**2.** Onde $x = 3$ corta $x^2 + y^2 = 25$?

> [!resposta] Ver a resposta
>
> $y = \pm 4$: em $(3, 4)$ e $(3, -4)$.

**3.** Raio 13, reta a 5 do centro. Qual é a corda?

> [!resposta] Ver a resposta
>
> $2\sqrt{169 - 25} = 24$.
