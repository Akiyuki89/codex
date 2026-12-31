> [!analogia] Três irmãs
>
> Elipse, hipérbole e parábola são irmãs: todas saem de cortar um cone. A elipse **fecha**. A parábola **quase** fecha, só que nunca. A hipérbole **desistiu** e tem dois pedaços. Olhe os sinais dos quadrados e você sabe qual irmã chegou.

```figura
titulo: A soma não muda
plano: -5.8 5.8 -3.8 3.8
altura: 260
controle: t 0 360 60 10
leitura: {5-4*cos(t*pi/180)} + {5+4*cos(t*pi/180)} = 10
parametrica verde: 5*cos(t) 3*sen(t) 0 2*pi
segmento ambar: 4 0 5*cos(t*pi/180) 3*sen(t*pi/180)
segmento lilas: -4 0 5*cos(t*pi/180) 3*sen(t*pi/180)
ponto ambar: 4 0
ponto lilas: -4 0
ponto verde: 5*cos(t*pi/180) 3*sen(t*pi/180)
```

## Fácil

**1.** Até onde vai $\frac{x^2}{36} + \frac{y^2}{9} = 1$ para os lados e para cima?

> [!resposta] Ver a resolução
>
> Raízes dos números: 6 para os lados e 3 para cima.

**2.** $\frac{x^2}{4} - \frac{y^2}{9} = 1$ é elipse ou hipérbole? Abre para onde?

> [!resposta] Ver a resolução
>
> Sinais diferentes: **hipérbole**. O $x^2$ é o positivo: abre para os **lados**.

**3.** Onde fica o foco de $y^2 = 12x$?

> [!resposta] Ver a resolução
>
> $y^2 = 4px$: $p = 3$. Foco $(3, 0)$.

**4.** Uma cônica tem $e = 1$. Qual é? E com $e = 0,3$?

> [!resposta] Ver a resolução
>
> $e = 1$: **parábola**. Menor que 1: **elipse**.

**5.** Quais são as assíntotas de $\frac{x^2}{9} - \frac{y^2}{16} = 1$?

> [!resposta] Ver a resolução
>
> $y = \pm\frac{4}{3}x$

## Médio

**6.** Ache os focos de $\frac{x^2}{100} + \frac{y^2}{64} = 1$ e a excentricidade.

> [!resposta] Ver a resolução
>
> $c^2 = 100 - 64 = 36$: focos $(\pm 6, 0)$.
>
> $e = \frac{6}{10} = 0,6$

**7.** Ache os focos de $\frac{y^2}{144} - \frac{x^2}{25} = 1$.

> [!resposta] Ver a resolução
>
> Na hipérbole, **some**: $c^2 = 144 + 25 = 169$.
>
> O $y^2$ é o positivo: focos $(0, \pm 13)$.

**8.** Escreva a elipse com focos $(\pm 3, 0)$ que passa por $(5, 0)$.

> [!resposta] Ver a resolução
>
> $c = 3$ e $a = 5$: $b^2 = 25 - 9 = 16$.
>
> $\frac{x^2}{25} + \frac{y^2}{16} = 1$

**9.** Escreva a parábola com foco $(0, -2)$ e diretriz $y = 2$.

> [!resposta] Ver a resolução
>
> Vértice na origem, abrindo para baixo, com $p = 2$.
>
> $x^2 = -8y$

**10.** Coloque $9x^2 + 4y^2 = 36$ na forma padrão. Os focos ficam em que eixo?

> [!resposta] Ver a resolução
>
> $\frac{x^2}{4} + \frac{y^2}{9} = 1$
>
> O maior número está no $y$: eixo **vertical**. $c = \sqrt{5}$, focos $(0, \pm\sqrt{5})$.

## Difícil

**11.** Um túnel tem a forma de meia elipse, com 12 m de largura e 4 m de altura no meio. Um caminhão de 4 m de largura e 3,6 m de altura passa pelo centro?

> [!resposta] Ver a resolução
>
> $\frac{x^2}{36} + \frac{y^2}{16} = 1$. O canto do caminhão está em $x = 2$.
>
> $y = 4\sqrt{1 - \frac{4}{36}} \approx 3,77$ m
>
> **Passa**, com 17 cm de folga.

**12.** Uma antena parabólica tem 2 m de largura e 25 cm de fundo. Onde fica o receptor?

> [!resposta] Ver a resolução
>
> $x^2 = 4py$ passa por $(1;\ 0,25)$: $1 = p$.
>
> O foco fica a **1 m** do fundo, fora do prato.

**13.** Duas estações ouvem um trovão com 2 s de diferença e estão a 2 km uma da outra. O som faz 340 m/s. Em que curva está o raio?

> [!resposta] Ver a resolução
>
> A diferença das distâncias é $2 \cdot 340 = 680$ m, fixa: **hipérbole** com focos nas estações.
>
> $a = 340$, $c = 1000$ e $b = \sqrt{1000^2 - 340^2} \approx 940$ m.

**14.** Prove que, na elipse, o foco e a ponta do eixo menor ficam a uma distância $a$.

> [!resposta] Ver a resolução
>
> Na ponta do eixo menor, as duas distâncias aos focos são **iguais**, por simetria.
>
> A soma delas é $2a$. Então cada uma vale $a$.
>
> Por isso $a^2 = b^2 + c^2$.

**15.** Dobre uma folha: marque um ponto $F$ dentro de um círculo e dobre a borda até encostar em $F$, muitas vezes. Que curva aparece?

> [!resposta] Ver a resolução
>
> Cada dobra é a mediatriz entre $F$ e um ponto $P$ da borda.
>
> O ponto da dobra que está no raio de $P$ dista igual de $F$ e de $P$. Então a soma das distâncias até $F$ e até o centro é o **raio**.
>
> É uma **elipse** com focos em $F$ e no centro.

## Muito difícil

**16.** Um ponto anda com distância até $(4, 0)$ igual à **metade** da distância até a reta $x = 16$. Que curva é?

> [!resposta] Ver a resolução
>
> $(x - 4)^2 + y^2 = \frac{(x - 16)^2}{4}$.
>
> $4x^2 - 32x + 64 + 4y^2 = x^2 - 32x + 256$, então $3x^2 + 4y^2 = 192$.
>
> $\frac{x^2}{64} + \frac{y^2}{48} = 1$: **elipse** com $e = \frac{1}{2}$. Confira: $c = \sqrt{16} = 4$.

**17.** Mostre que uma elipse e uma hipérbole com os mesmos focos se cruzam em ângulo reto. Faça com $\frac{x^2}{25} + \frac{y^2}{16} = 1$ e $\frac{x^2}{4} - \frac{y^2}{5} = 1$.

> [!resposta] Ver a resolução
>
> Mesmos focos: $25 - 16 = 9$ e $4 + 5 = 9$.
>
> As normais: $\left(\frac{x}{25}, \frac{y}{16}\right)$ e $\left(\frac{x}{4}, -\frac{y}{5}\right)$. Produto: $\frac{x^2}{100} - \frac{y^2}{80}$.
>
> Subtraia as duas equações: $x^2\left(\frac{1}{4} - \frac{1}{25}\right) = y^2\left(\frac{1}{5} + \frac{1}{16}\right)$, ou $\frac{21x^2}{100} = \frac{21y^2}{80}$. O produto é zero.

**18.** Uma escada de 5 m escorrega na parede. Um balde está pendurado a 2 m da ponta de baixo. Que curva ele desenha?

> [!resposta] Ver a resolução
>
> Com o ângulo $\theta$ no chão, o balde está a $x = 3\cos\theta$ da parede e $y = 2\operatorname{sen}\theta$ do chão.
>
> $\frac{x^2}{9} + \frac{y^2}{4} = 1$: um quarto de **elipse**.
>
> No meio da escada, seria um quarto de círculo.

**19.** Um avião voa mais rápido que o som, a 10 km de altura. O estrondo no chão chega ao longo de que curva? Por quê?

> [!resposta] Ver a resolução
>
> As ondas formam um **cone** com ponta no avião e eixo na direção do voo, horizontal.
>
> O chão é um plano paralelo ao eixo do cone.
>
> Cortar um cone assim dá um ramo de **hipérbole**. Todos em cima dela ouvem ao mesmo tempo.

**20.** Uma corda da parábola $y^2 = 4px$ passa pelo foco e corta a curva em dois pontos. Mostre que $\frac{1}{d_1} + \frac{1}{d_2}$ é sempre a mesma coisa, com $d_1$ e $d_2$ as distâncias ao foco.

> [!resposta] Ver a resolução
>
> Em polares, com o foco na origem: $r = \frac{2p}{1 - \cos\theta}$.
>
> O outro lado da corda é $\theta + 180°$: $r = \frac{2p}{1 + \cos\theta}$.
>
> $\frac{1 - \cos\theta}{2p} + \frac{1 + \cos\theta}{2p} = \frac{1}{p}$. O ângulo sumiu.

## Errou algum? Volte aqui

- **1, 8, 10, 11, 14 e 17:** [Focos e eixos da elipse](/conceitos/focos-e-eixos-da-elipse)
- **2, 7 e 19:** [Hipérbole](/conceitos/hiperbole)
- **3, 9, 12 e 20:** [Parábola: foco e diretriz](/conceitos/parabola-foco-e-diretriz)
- **4, 6 e 16:** [Excentricidade](/conceitos/excentricidade)
- **5:** [Assíntotas da hipérbole](/conceitos/assintotas-da-hiperbole)
- **13, 15 e 18:** [Desenhar cônicas com barbante e papel](/conceitos/desenhar-conicas-com-barbante)
