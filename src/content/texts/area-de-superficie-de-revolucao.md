> [!definicao]
>
> Gire uma curva em torno do eixo $x$. A **área da superfície** gerada é:

$$
S = 2\pi\int_a^b \verde{f(x)} \cdot \lilas{\sqrt{1 + [f'(x)]^2}\, dx}
$$

> [!analogia] Enfaixar o vaso
>
> Para cobrir um vaso com fita, você dá voltas, uma ao lado da outra. Cada volta mede $2\pi \cdot \text{raio}$. A largura da fita acompanha a **inclinação** da parede. Onde a parede é inclinada, a fita cobre mais parede do que altura. A área total é a soma das voltas.

```figura
titulo: A curva gira e forma a parede do vaso
plano: -1.4 5.6 -2.9 2.9
altura: 290
eixos: nenhum
vista: giro 20
controle: giro -90 0 -65 5
controle: faixa 0.4 4.2 2 0.2
leitura: raio da faixa: {1.2+0.7*sen(1.4*faixa)}
superficie3 lilas: u (1.2+0.7*sen(1.4*u))*cos(v) (1.2+0.7*sen(1.4*u))*sen(v) 0 4.6 0 2*pi
curva3 ambar: faixa (1.2+0.7*sen(1.4*faixa))*cos(t) (1.2+0.7*sen(1.4*faixa))*sen(t) 0 2*pi
curva3 ambar: faixa+0.2 (1.2+0.7*sen(1.4*faixa+0.28))*cos(t) (1.2+0.7*sen(1.4*faixa+0.28))*sen(t) 0 2*pi
curva3 verde: t 0 1.2+0.7*sen(1.4*t) 0 4.6
```

## Ler a fórmula

| Pedaço | O que é |
| --- | --- |
| $2\pi f(x)$ | a volta que o ponto dá |
| $\sqrt{1 + [f']^2}\, dx$ | a largura da fita, $ds$ |

É [comprimento de arco](/conceitos/comprimento-de-arco) com uma volta em cada pedacinho.

```conta
De onde vem a fórmula
\text{fita} = \verde{2\pi f(x)} \cdot \lilas{ds} | corte a fita e estique: comprimento da volta vezes largura
ds = \sqrt{1 + [f'(x)]^2}\, dx | a largura é o pedacinho **inclinado** da curva: Pitágoras
S = 2\pi\int_a^b f(x)\sqrt{1 + [f'(x)]^2}\, dx | some todas as fitas; o $2\pi$ sai
```

## Usar: o cone

**Gire $y = \frac{3}{4}x$, de 0 a 4.** É um cone de raio 3 e altura 4.

```conta
Montar e integrar
f'(x) = \frac{3}{4} | é uma reta: a inclinação não muda
\sqrt{1 + \frac{9}{16}} = \sqrt{\frac{25}{16}} = \frac{5}{4} | some $\frac{16}{16} + \frac{9}{16}$
S = 2\pi\int_0^4 \frac{3x}{4} \cdot \frac{5}{4}\, dx = 2\pi \cdot \frac{15}{16}\int_0^4 x\, dx | raio vezes largura; as constantes saem
= 2\pi \cdot \frac{15}{16} \cdot \frac{16}{2} | a integral de $x$ de 0 a 4 é 8
= 2\pi \cdot \frac{15}{2} = 15\pi | o 16 cancela com o 16
```

A fórmula da escola, $\pi r g$, com a geratriz $g = \sqrt{3^2 + 4^2} = 5$: $\pi \cdot 3 \cdot 5 = 15\pi$. Confere.

## A esfera

Gire $y = \sqrt{r^2 - x^2}$, meio círculo.

```conta
A largura da fita
f'(x) = \frac{-2x}{2\sqrt{r^2 - x^2}} = \frac{-x}{\sqrt{r^2 - x^2}} | regra da cadeia na raiz; o 2 cancela
1 + [f'(x)]^2 = 1 + \frac{x^2}{r^2 - x^2} | o quadrado tira a raiz e o menos
= \frac{r^2 - x^2 + x^2}{r^2 - x^2} = \frac{r^2}{r^2 - x^2} | mesmo denominador; o $x^2$ cancela
\sqrt{1 + [f'(x)]^2} = \frac{r}{\sqrt{r^2 - x^2}} | tire a raiz em cima e embaixo
```

```conta
A área
\sqrt{r^2 - x^2} \cdot \frac{r}{\sqrt{r^2 - x^2}} = r | raio vezes largura: a raiz de cima cancela a de baixo
S = 2\pi\int_{-r}^{r} r\, dx | sobrou uma constante
= 2\pi \cdot r \cdot 2r = 4\pi r^2 | altura $r$ vezes comprimento $2r$
```

Uma bola de raio 10 cm: $4\pi \cdot 100 \approx 1.257$ cm² de couro.

## Em torno do eixo y

O raio vira $x$, e a largura da fita não muda:

$$
S = 2\pi\int_a^b x\sqrt{1 + [f'(x)]^2}\, dx
$$

```conta
Uma antena: $y = x^2$, de 0 a 1, em torno do eixo $y$
f'(x) = 2x \Rightarrow \sqrt{1 + 4x^2} | a largura da fita
S = 2\pi\int_0^1 x\sqrt{1 + 4x^2}\, dx | o raio é $x$
u = 1 + 4x^2 \qquad x\, dx = \frac{du}{8} | $du = 8x\, dx$; os limites viram 1 e 5
= \frac{2\pi}{8}\int_1^5 u^{\frac{1}{2}}\, du = \frac{\pi}{4} \cdot \frac{2}{3}\left[u^{\frac{3}{2}}\right]_1^5 | troque e integre a potência
= \frac{\pi}{6}\left(5\sqrt{5} - 1\right) \approx 5,33 | $5^{\frac{3}{2}} = 5\sqrt{5}$
```

> [!nao] Usar dx no lugar de ds
>
> $2\pi\int f(x)\, dx$ trata a parede inclinada como se fosse uma escadinha de cilindros. Dá **menos** que a área real. No cone, daria $2\pi \cdot \frac{3}{4} \cdot 8 = 12\pi$ em vez de $15\pi$.

> [!atencao] No volume pode, na área não
>
> No volume por discos, ignorar a inclinação da borda não faz diferença: o erro some no limite. Na área, a inclinação **é** o assunto, e o erro não some.

## Indo mais fundo: o chapéu da esfera

Volte à conta da esfera. A função dentro da integral é constante, $2\pi r$. Logo, a área de uma **faixa** entre duas alturas depende só da **distância** entre elas:

$$
S = 2\pi r \cdot h
$$

```conta
Duas fatias de uma laranja de raio 4 cm, com 1 cm de espessura
\text{do meio:}\; \int_0^1 2\pi \cdot 4\, dx = 8\pi | de $x = 0$ a 1: larga
\text{da ponta:}\; \int_3^4 2\pi \cdot 4\, dx = 8\pi | de $x = 3$ a 4: o chapeuzinho
8\pi \approx 25\ \text{cm}^2 | a mesma casca nas duas
```

Corte uma laranja em fatias paralelas da mesma espessura. A fatia do meio é larga, a da ponta é um chapeuzinho. As duas têm **a mesma quantidade de casca**. A do meio dá uma volta maior. A da ponta é mais inclinada. As duas coisas se compensam **exatamente**.

Arquimedes descobriu isso: a esfera tem a mesma área do cilindro que a embrulha. Ficou tão orgulhoso que pediu a figura no seu túmulo. Cartógrafos usam o fato para desenhar mapas em que as **áreas** dos países são verdadeiras, ainda que as formas fiquem esticadas.

## Treine

**1.** Gire $y = 2$, de 0 a 5, em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> $f' = 0$, então a raiz vale $\sqrt{1 + 0} = 1$.
>
> $$
> 2\pi\int_0^5 2 \cdot 1\, dx = 2\pi \cdot 10 = 20\pi
> $$
>
> É a lateral de um cilindro: volta $4\pi$ vezes comprimento 5.

**2.** Qual a área de uma esfera de raio 3?

> [!resposta] Ver a resposta
>
> $$
> 4\pi r^2 = 4\pi \cdot 3^2 = 4\pi \cdot 9 = 36\pi
> $$
>
> Perto de **113**, na unidade de área.

**3.** Monte a integral para $y = x^3$, de 0 a 1, em torno do eixo $x$, e diga o $u$.

> [!resposta] Ver a resposta
>
> $f' = 3x^2$, e $(3x^2)^2 = 9x^4$.
>
> $$
> S = 2\pi\int_0^1 x^3\sqrt{1 + 9x^4}\, dx
> $$
>
> Com $u = 1 + 9x^4$, $du = 36x^3\, dx$, e os limites viram 1 e 10:
>
> $$
> \frac{2\pi}{36} \cdot \frac{2}{3}\left[u^{\frac{3}{2}}\right]_1^{10} = \frac{\pi}{27}\left(10\sqrt{10} - 1\right) \approx 3,56
> $$
