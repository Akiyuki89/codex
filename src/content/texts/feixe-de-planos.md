> [!definicao]
>
> O **feixe** de dois planos que se cortam, $\pi_1 = 0$ e $\pi_2 = 0$, é a família

$$
\pi_1 + k\,\pi_2 = 0
$$

São os planos que contêm a **reta** comum aos dois.

> [!analogia] O livro aberto
>
> A lombada é a reta. Cada página é um plano, e todas passam pela lombada. O número $k$ é em que página você está. Conhecendo **duas** páginas, você consegue escrever a equação de qualquer outra, sem nunca calcular onde está a lombada.

```figura
titulo: Vire a página
plano: -3.4 3.4 -2.4 3
altura: igual
eixos: nenhum
vista: 35 22
controle: g 0 170 120 5
leitura: página a {g}°
superficie3 neutro: u 0 v 0 1.9 -1.6 1.6
superficie3 neutro: 0 u v 0 1.9 -1.6 1.6
superficie3 verde: u*cos(g*pi/180) u*sen(g*pi/180) v 0 1.9 -1.6 1.6
segmento3 ambar: 0 0 -2 0 0 2
```

## Por que funciona

Um ponto da reta comum zera $\pi_1$ **e** $\pi_2$. Então zera $\pi_1 + k\pi_2$. É a mesma ideia do [feixe de retas](/conceitos/feixe-de-retas).

## Passo a passo

**O plano que contém a reta de $x + y - z - 1 = 0$ com $2x - y + z - 2 = 0$ e passa por $(0, 1, 2)$.**

### 1. O feixe

$(x + y - z - 1) + k(2x - y + z - 2) = 0$

### 2. Ponha o ponto

$-2 + k(-1) = 0$

### 3. Ache k

$k = -2$

### 4. Simplifique

$-3x + 3y - 3z + 3 = 0$, ou $x - y + z = 1$

Sem o feixe: achar dois pontos da reta, montar dois vetores, o vetorial, a equação. O dobro do trabalho.

## Outras condições

**Perpendicular a um plano dado.** O normal do feixe é $\vec{n}_1 + k\vec{n}_2$. Exija produto escalar zero. No exemplo, perpendicular a $z = 0$: $\vec{n} = (1 + 2k,\; 1 - k,\; -1 + k)$, terceira casa zero, $k = 1$: $3x - 3 = 0$, o plano $x = 1$.

**Paralelo a uma reta.** Produto escalar do normal com a direção dela, zero.

**Bissetor.** Os dois planos que partem ao meio o ângulo entre $\pi_1$ e $\pi_2$: divida cada equação pelo tamanho do seu normal e use $k = 1$ e $k = -1$.

> [!nao] Falta uma página
>
> Nenhum $k$ dá o próprio $\pi_2$. Se a conta em $k$ fica impossível, a resposta é ele. Para não perder nada, use $a\pi_1 + b\pi_2 = 0$, com $a$ e $b$ não ambos zero.

## Feixe paralelo

$ax + by + cz = k$, com $k$ livre: os **andares** do prédio. Mesma direção, sem reta em comum.

**Andares de $2x + y + 2z = 0$ à distância 3 da origem:** $\frac{|k|}{3} = 3$, $k = \pm 9$.

> [!sim] É uma reta disfarçada de família
>
> Todos os planos do feixe têm em comum só a reta. Dar o feixe é o mesmo que dar a reta, e em alguns livros a “equação da reta no espaço” é justamente um par de planos.

## Treine

**1.** Feixe dos planos que contêm o eixo $z$.

> [!resposta] Ver a resposta
>
> $x + ky = 0$, mais $y = 0$.

**2.** O desse feixe por $(2, 1, 7)$.

> [!resposta] Ver a resposta
>
> $k = -2$: $x - 2y = 0$.

**3.** Plano paralelo a $x + y + z = 0$ por $(1, 2, 3)$.

> [!resposta] Ver a resposta
>
> $x + y + z = 6$.
