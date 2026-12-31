> [!analogia] O adesivo na mesa
>
> Você pode **arrastar** o adesivo, **girar** ou **virar** do avesso. Ele nunca estica. Todo movimento rígido é uma dessas coisas (ou virar e arrastar). E virar é diferente: o texto fica ao contrário, e nenhum giro na mesa conserta.

```figura
titulo: Gire a bandeira
plano: -4.4 4.4 -3.3 3.3
altura: igual
controle: g 0 360 60 15
leitura: giro de {g}°
poligono neutro: 1 0 3 0 3 1 1 0.5
poligono verde: cos(g*pi/180) sen(g*pi/180) 3*cos(g*pi/180) 3*sen(g*pi/180) 3*cos(g*pi/180)-sen(g*pi/180) 3*sen(g*pi/180)+cos(g*pi/180) cos(g*pi/180)-0.5*sen(g*pi/180) sen(g*pi/180)+0.5*cos(g*pi/180)
```

## Fácil

**1.** Leve $(4, -2)$ pelo vetor $(-1, 6)$.

> [!resposta] Ver a resolução
>
> $(3, 4)$

**2.** Gire $(5, 2)$ de $90°$ em torno da origem.

> [!resposta] Ver a resolução
>
> $(x, y) \to (-y, x)$: $(-2, 5)$.

**3.** Reflita $(3, 8)$ no eixo $x$ e depois no eixo $y$. Que movimento único é esse?

> [!resposta] Ver a resolução
>
> $(3, -8)$ e depois $(-3, -8)$.
>
> É um **giro de $180°$**.

**4.** $(x, y) \to (x + 2, -y)$ conserva as distâncias?

> [!resposta] Ver a resolução
>
> **Sim.** Vira no eixo $x$ e anda 2: reflexão com deslizamento.

**5.** Uma figura foi refletida 3 vezes. O texto dela está legível?

> [!resposta] Ver a resolução
>
> Número ímpar: **espelhado**.

## Médio

**6.** Gire $(6, 1)$ de $90°$ em torno de $(2, 1)$.

> [!resposta] Ver a resolução
>
> Leve o centro para a origem: $(4, 0)$. Gire: $(0, 4)$. Volte: $(2, 5)$.

**7.** Gire $(2, 0)$ de $60°$ em torno da origem.

> [!resposta] Ver a resolução
>
> $(2\cos 60°, 2\operatorname{sen} 60°) = (1, \sqrt{3})$

**8.** Reflita em $x = 1$ e depois em $x = 5$. Onde vai parar $(0, 3)$? Que movimento é?

> [!resposta] Ver a resolução
>
> $(0, 3) \to (2, 3) \to (8, 3)$.
>
> **Translação** de 8: o dobro da distância entre os espelhos.

**9.** Escreva a parábola $y = x^2$ depois de girada $180°$ em torno de $(0, 2)$.

> [!resposta] Ver a resolução
>
> $(x, y) \to (-x, 4 - y)$.
>
> $4 - y = x^2$, ou $y = 4 - x^2$.

**10.** Um giro leva $(1, 0)$ em $(0, 1)$ e $(0, 1)$ em $(-1, 0)$. E $(3, 5)$?

> [!resposta] Ver a resolução
>
> $(3, 5) = 3(1, 0) + 5(0, 1) \to 3(0, 1) + 5(-1, 0) = (-5, 3)$

## Difícil

**11.** Um movimento leva $(0, 0)$ em $(4, 0)$ e $(1, 0)$ em $(4, 1)$, sem espelhar. Ache o centro do giro.

> [!resposta] Ver a resolução
>
> $(1, 0)$ virou $(0, 1)$: giro de $90°$. $(x, y) \to (4 - y, x)$.
>
> Ponto parado: $x = 4 - y$ e $y = x$: $(2, 2)$.

**12.** Gire $90°$ em torno de $(0, 0)$ e depois $-90°$ em torno de $(4, 0)$. O que dá?

> [!resposta] Ver a resolução
>
> Os ângulos somam zero: é uma **translação**.
>
> Siga a origem: fica em $(0, 0)$, e o segundo giro a leva a $(4, 4)$.
>
> Translação por $(4, 4)$.

**13.** Dois espelhos se cruzam a $30°$. Quantas imagens de um objeto entre eles você vê?

> [!resposta] Ver a resolução
>
> O par gira $60°$. Em uma volta cabem 6 giros, e cada um tem a versão espelhada: 12 figuras.
>
> Tirando o próprio objeto: **11** imagens. É o caleidoscópio.

**14.** Prove que toda translação é a composição de dois giros de $180°$.

> [!resposta] Ver a resolução
>
> Giro em torno de $A$: $P \to 2A - P$. Depois em torno de $B$: $2B - (2A - P) = P + 2(B - A)$.
>
> É a translação pelo **dobro** do vetor de $A$ a $B$.

**15.** Quantos pontos (e as suas imagens) bastam para saber uma isometria do plano inteira?

> [!resposta] Ver a resolução
>
> **Três**, que não estejam alinhados.
>
> Qualquer outro ponto fica determinado pelas distâncias até os três. Com dois, sobraria a dúvida “espelhado ou não”.

## Muito difícil

**16.** Ache o ângulo e o centro do movimento $x' = -y + 6$, $y' = x + 2$.

> [!resposta] Ver a resolução
>
> $(x, y) \to (-y, x)$ é o giro de $90°$, e depois vem uma translação. O total também é um giro de $90°$.
>
> O centro não se mexe: $x = -y + 6$ e $y = x + 2$.
>
> $x = 2$ e $y = 4$. Centro $(2, 4)$.

**17.** Napoleão: em um triângulo qualquer, monte triângulos equiláteros para fora de cada lado. Teste que os centros deles formam um equilátero, com $(0, 0)$, $(6, 0)$ e $(0, 6)$.

> [!resposta] Ver a resolução
>
> O centro de cada um fica no meio do lado, afastado $\frac{L}{2\sqrt{3}}$.
>
> Dois lados de 6: centros $(3, -\sqrt{3})$ e $(-\sqrt{3}, 3)$. O lado de $6\sqrt{2}$: $(3 + \sqrt{3}, 3 + \sqrt{3})$.
>
> As três distâncias são $3\sqrt{2} + \sqrt{6} \approx 6,69$. Iguais!

**18.** Reflita na reta $y = x$ e depois na reta $y = x + 2$. Que movimento é? Ache o vetor.

> [!resposta] Ver a resolução
>
> Reflexos em retas paralelas dão uma translação, de 2 vezes a distância, perpendicular a elas.
>
> Teste a origem: fica em $(0, 0)$, depois vai para $(-2, 2)$.
>
> Vetor $(-2, 2)$, de tamanho $2\sqrt{2}$, que é o dobro de $\sqrt{2}$.

**19.** Em um triângulo de ângulos agudos, ponha um ponto em cada lado para formar o triângulo de **menor** perímetro. Como usar reflexão?

> [!resposta] Ver a resolução
>
> Fixe $P$ em $BC$ e reflita-o nos outros dois lados: $P'$ e $P''$. O perímetro é o caminho de $P'$ a $P''$, e o menor é a reta.
>
> $AP' = AP'' = AP$, com ângulo $2A$ entre eles: $P'P'' = 2 \cdot AP \cdot \operatorname{sen} A$.
>
> Menor quando $AP$ é a **altura**. Os três pontos são os pés das alturas.

**20.** Mostre que todo giro é a composição de duas reflexões e que toda isometria do plano usa no máximo três.

> [!resposta] Ver a resolução
>
> Giro de $\theta$ em torno de $O$: reflita em duas retas por $O$ com $\frac{\theta}{2}$ entre elas.
>
> Isometria: três pontos $A$, $B$, $C$ dizem tudo. Uma reflexão põe $A$ no lugar, outra põe $B$ sem tirar $A$, e a terceira, se preciso, põe $C$.
>
> No máximo **três**.

## Errou algum? Volte aqui

- **1:** [Translação de figuras](/conceitos/translacao-de-figuras)
- **2, 6, 7, 10, 11 e 16:** [Rotação de figuras por coordenadas](/conceitos/rotacao-de-figuras)
- **3, 5, 8, 9, 13, 18 e 19:** [Reflexão de figuras por coordenadas](/conceitos/reflexao-de-figuras)
- **4:** [Reflexão com deslizamento](/conceitos/reflexao-com-deslizamento)
- **12 e 14:** [Os quatro movimentos do plano](/conceitos/os-quatro-movimentos-do-plano)
- **15, 17 e 20:** [O que é uma isometria](/conceitos/isometrias)
