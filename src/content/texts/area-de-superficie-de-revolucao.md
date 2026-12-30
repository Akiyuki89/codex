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

## Usar: o cone

**Gire $y = \frac{3}{4}x$, de 0 a 4.** É um cone de raio 3 e altura 4.

### 1. Derive

$f' = \frac{3}{4}$

### 2. A raiz

$\sqrt{1 + \frac{9}{16}} = \frac{5}{4}$

### 3. Monte

$2\pi\int_0^4 \frac{3x}{4} \cdot \frac{5}{4}\, dx$

### 4. Integre

$2\pi \cdot \frac{15}{16} \cdot 8 = 15\pi$

A fórmula da escola, $\pi r g$, com a geratriz $g = 5$: $15\pi$. Confere.

## A esfera

Gire $y = \sqrt{r^2 - x^2}$. $f' = \frac{-x}{\sqrt{r^2 - x^2}}$, e:

$$
\sqrt{1 + \frac{x^2}{r^2 - x^2}} = \frac{r}{\sqrt{r^2 - x^2}}
$$

A raiz de baixo **cancela** com $f(x)$, e sobra uma constante:

$$
S = 2\pi\int_{-r}^{r} r\, dx = 4\pi r^2
$$

## Em torno do eixo y

O raio vira $x$, e a largura da fita não muda:

$$
S = 2\pi\int_a^b x\sqrt{1 + [f'(x)]^2}\, dx
$$

**A parábola $y = x^2$, de 0 a 1, em torno do eixo $y$** (uma antena): $u = 1 + 4x^2$ resolve.

$$
2\pi\int_0^1 x\sqrt{1 + 4x^2}\, dx = \frac{\pi}{6}\left(5\sqrt{5} - 1\right) \approx 5,33
$$

> [!nao] Usar dx no lugar de ds
>
> $2\pi\int f(x)\, dx$ trata a parede inclinada como se fosse uma escadinha de cilindros. Dá **menos** que a área real. No cone, daria $12\pi$ em vez de $15\pi$.

> [!atencao] No volume pode, na área não
>
> No volume por discos, ignorar a inclinação da borda não faz diferença: o erro some no limite. Na área, a inclinação **é** o assunto, e o erro não some.

## Indo mais fundo: o chapéu da esfera

Volte à conta da esfera. A função dentro da integral é constante, $2\pi r$. Logo, a área de uma **faixa** entre duas alturas depende só da **distância** entre elas:

$$
S = 2\pi r \cdot h
$$

Corte uma laranja em fatias paralelas da mesma espessura. A fatia do meio é larga, a da ponta é um chapeuzinho. As duas têm **a mesma quantidade de casca**. A do meio dá uma volta maior. A da ponta é mais inclinada. As duas coisas se compensam **exatamente**.

Arquimedes descobriu isso: a esfera tem a mesma área do cilindro que a embrulha. Ficou tão orgulhoso que pediu a figura no seu túmulo. Cartógrafos usam o fato para desenhar mapas em que as **áreas** dos países são verdadeiras, ainda que as formas fiquem esticadas.

## Treine

**1.** Gire $y = 2$, de 0 a 5, em torno do eixo $x$.

> [!resposta] Ver a resposta
>
> Cilindro: $2\pi \cdot 2 \cdot 5 = 20\pi$.

**2.** Qual a área de uma esfera de raio 3?

> [!resposta] Ver a resposta
>
> $36\pi$.

**3.** Monte a integral para $y = x^3$, de 0 a 1, em torno do eixo $x$, e diga o $u$.

> [!resposta] Ver a resposta
>
> $2\pi\int_0^1 x^3\sqrt{1 + 9x^4}\, dx$, com $u = 1 + 9x^4$.
