> [!definicao]
>
> Achar a **interseção de duas cônicas** é resolver um sistema de duas equações do 2º grau. Há no máximo **4** soluções.

> [!analogia] Duas argolas ovais
>
> Ponha dois elásticos ovais sobre a mesa, um deitado e outro em pé, em cruz. Conte os cruzamentos: **quatro**. Separe um pouco, e são dois. Mais, nenhum. Por mais que você tente, cinco não dá.

```figura
titulo: Mude o tamanho e conte
plano: -5 5 -4 4
altura: igual
controle: r 1 4.5 2.5 0.25
leitura: círculo de raio {r}. Menor que 2 ou maior que 4: nenhum. Entre: quatro
parametrica verde: 4*cos(t) 2*sen(t) 0 6.2832
circulo lilas: 0 0 r
```

## Truque 1: só quadrados

**$x^2 + y^2 = 10$ e $x^2 + 3y^2 = 12$.** Chame $X = x^2$, $Y = y^2$.

### 1. Subtraia

$2Y = 2$: $Y = 1$

### 2. Volte

$X = 9$

### 3. Tire as raízes

$x = \pm 3$, $y = \pm 1$

### 4. Combine

$(3, 1)$, $(3, -1)$, $(-3, 1)$, $(-3, -1)$

> [!nao] São quatro, não dois
>
> Os sinais são independentes. Escrever só $(3, 1)$ e $(-3, -1)$ perde metade. E se desse $Y = -1$, não haveria ponto nenhum.

## Truque 2: subtrair e sobrar uma reta

Se os termos de 2º grau são proporcionais, eles se cancelam. [Duas circunferências](/conceitos/duas-circunferencias) sempre caem aqui: a diferença é o [eixo radical](/conceitos/potencia-de-um-ponto), uma **reta**. Por isso elas se cruzam em **no máximo dois** pontos.

```conta
Subtrair $x^2 + y^2 = 25$ e $x^2 + y^2 - 8x = 1$
(x^2 + y^2) - (x^2 + y^2 - 8x) = 25 - 1 | primeira menos segunda: os quadrados cancelam
8x = 24 \;\Rightarrow\; x = 3 | sobrou uma reta em pé
9 + y^2 = 25 \;\Rightarrow\; y = \pm 4 | volte na primeira
(3, 4) \quad\text{e}\quad (3, -4) | dois pontos
```

## Truque 3: substituir

Uma das duas é parábola? Troque o $x^2$ inteiro.

```conta
$y = x^2 - 2$ com $x^2 + y^2 = 4$
x^2 = y + 2 | isole o $x^2$ na parábola
(y + 2) + y^2 = 4 | ponha no círculo
y^2 + y - 2 = 0 | passe o 4
(y - 1)(y + 2) = 0 | dois números com soma $-1$ e produto $-2$: são $1$ e $-2$
y = 1: \quad x^2 = 3 \;\Rightarrow\; x = \pm\sqrt{3} | volte na parábola: dois pontos
y = -2: \quad x^2 = 0 \;\Rightarrow\; x = 0 | um ponto só
```

São os pontos $(\pm\sqrt{3}, 1)$ e $(0, -2)$: **três**. No terceiro, as curvas se **encostam**, e ele conta duas vezes.

## Truque 4: a mistura que quebra

Qualquer mistura $C_1 + kC_2 = 0$ passa pelos mesmos cruzamentos. Escolha $k$ para que ela seja [degenerada](/conceitos/conicas-degeneradas): duas retas. Depois é só [reta e cônica](/conceitos/reta-e-conica), duas vezes.

**$xy = 2$ e $x^2 + y^2 = 5$.** Some o dobro da primeira:

```conta
A mistura vira duas retas
x^2 + y^2 + 2xy = 5 + 2 \cdot 2 | a segunda mais o dobro da primeira
(x + y)^2 = 9 | à esquerda apareceu um quadrado perfeito
x + y = 3 \quad\text{ou}\quad x + y = -3 | duas retas
x(3 - x) = 2 | com a primeira, $y = 3 - x$; ponha em $xy = 2$
x^2 - 3x + 2 = 0 \;\Rightarrow\; x = 1 \text{ ou } x = 2 | duas raízes: soma 3, produto 2
(1, 2) \quad\text{e}\quad (2, 1) | com a outra reta, os sinais trocam: $(-1, -2)$ e $(-2, -1)$
```

```figura
titulo: Duas retas fazem o serviço
plano: -4 4 -4 4
altura: igual
circulo lilas: 0 0 2.23607
nivel verde: x*y 2
curva neutro: 3-x
curva neutro: -3-x
ponto ambar: 1 2
ponto ambar: 2 1
ponto ambar: -1 -2
ponto ambar: -2 -1
```

Achar esse $k$ em geral é resolver $\det(M_1 + kM_2) = 0$, uma equação do **3º grau**. Foi assim, trocando o quarto grau por um terceiro, que as equações de grau 4 foram vencidas no século 16.

## Por que quatro

O **teorema de Bézout**: curvas de graus $m$ e $n$ se cruzam em $mn$ pontos, se você contar os encostados com peso, os complexos e os do infinito. Aqui, $2 \cdot 2 = 4$. Reta e cônica, $1 \cdot 2 = 2$ ✓.

E os círculos, que só têm dois? Os outros dois são complexos **e** no infinito, e são os mesmos para todos os círculos do mundo.

> [!sim] GPS plano
>
> Um navio que sabe a **diferença** de distância a dois pares de antenas está em duas hipérboles ao mesmo tempo. O cruzamento é a posição. Foi o sistema LORAN, usado por navios por mais de 50 anos.

## Treine

**1.** $x^2 + y^2 = 25$ e $x^2 - y^2 = 7$.

> [!resposta] Ver a resposta
>
> Chame $X = x^2$ e $Y = y^2$. Some: $2X = 32$, então $X = 16$.
>
> $Y = 25 - 16 = 9$.
>
> $x = \pm 4$ e $y = \pm 3$: os sinais são independentes.
>
> **Quatro** pontos: $(\pm 4, \pm 3)$.

**2.** $y = x^2$ e $x = y^2$.

> [!resposta] Ver a resposta
>
> Troque o $y$: $x = (x^2)^2 = x^4$.
>
> $x^4 - x = 0$, ou $x(x^3 - 1) = 0$: $x = 0$ ou $x = 1$.
>
> Com $y = x^2$: **$(0, 0)$ e $(1, 1)$**.

**3.** Duas elipses de mesmo centro e eixos, uma dentro da outra. Quantos cruzamentos?

> [!resposta] Ver a resposta
>
> Por exemplo, $\frac{x^2}{4} + y^2 = 1$ e $\frac{x^2}{9} + \frac{y^2}{4} = 1$.
>
> Se $x^2 \leq 4$ e $y^2 \leq 1$, a segunda conta dá no máximo $\frac{4}{9} + \frac{1}{4} < 1$.
>
> **Nenhum** cruzamento.
