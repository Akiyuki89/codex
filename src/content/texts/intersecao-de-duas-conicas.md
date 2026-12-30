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

## Truque 3: substituir

Uma das duas é parábola? $y = x^2 - 2$ em $x^2 + y^2 = 4$: com $x^2 = y + 2$, vira $y^2 + y - 2 = 0$, $y = 1$ ou $-2$. Pontos $(\pm\sqrt{3}, 1)$ e $(0, -2)$: **três**. No terceiro, as curvas se **encostam**, e ele conta duas vezes.

## Truque 4: a mistura que quebra

Qualquer mistura $C_1 + kC_2 = 0$ passa pelos mesmos cruzamentos. Escolha $k$ para que ela seja [degenerada](/conceitos/conicas-degeneradas): duas retas. Depois é só [reta e cônica](/conceitos/reta-e-conica), duas vezes.

**$xy = 2$ e $x^2 + y^2 = 5$.** Some o dobro da primeira:

$$
x^2 + 2xy + y^2 = 9 \;\Rightarrow\; x + y = \pm 3
$$

Com $x + y = 3$ e $xy = 2$: $(1, 2)$ e $(2, 1)$. Com $-3$: $(-1, -2)$ e $(-2, -1)$.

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
> $X = 16$, $Y = 9$: $(\pm 4, \pm 3)$, quatro pontos.

**2.** $y = x^2$ e $x = y^2$.

> [!resposta] Ver a resposta
>
> $x = x^4$: $(0, 0)$ e $(1, 1)$.

**3.** Duas elipses de mesmo centro e eixos, uma dentro da outra. Quantos cruzamentos?

> [!resposta] Ver a resposta
>
> **Nenhum**.
