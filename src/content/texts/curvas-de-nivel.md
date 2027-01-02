> [!definicao]
>
> A **curva de nível** $k$ de $f$ é o conjunto dos pontos em que a função vale $k$:

$$
f(x, y) = k
$$

Várias juntas, com alturas igualmente espaçadas, formam um **mapa de contorno**.

> [!analogia] A marca d'água na ilha
>
> Uma ilha está cercada de água. A água sobe **1 metro**: a linha molhada na areia marca todos os pontos com 1 metro de altura. Sobe mais 1 metro: outra linha, mais para dentro. Vista de avião, a ilha vira um conjunto de anéis. São as curvas de nível, as mesmas do mapa de trilha.

```figura
titulo: A montanha e o mapa dela
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
passo: O terreno, com três alturas marcadas.
superficie neutro: 2.4*exp(-(x^2+y^2)/3) -2.2 2.2 -2.2 2.2
curva3 verde: 2.06*cos(t) 2.06*sen(t) 0.58 0 2*pi
curva3 lilas: 1.44*cos(t) 1.44*sen(t) 1.2 0 2*pi
curva3 ambar: 0.75*cos(t) 0.75*sen(t) 1.99 0 2*pi
passo: Visto de cima: cada altura vira uma linha.
circulo verde: 0 0 2.06
circulo lilas: 0 0 1.44
circulo ambar: 0 0 0.75
ponto neutro: 0 0 | pico @ 0 0.35
texto verde: 0 -2.4 | baixa
texto lilas: 0 -1.75 | média
texto ambar: 0 -1.07 | alta
```

## Desenhar

**$f(x, y) = x^2 + 4y^2$.**

### 1. Iguale a k

$x^2 + 4y^2 = k$

### 2. Reconheça

Elipses, para $k > 0$

### 3. Escolha alturas

$k = 1, 4, 9$

### 4. Trace

$k = 0$ é só um ponto: o fundo

Como saber o tamanho de cada elipse? Veja onde ela corta cada eixo:

```conta
A curva de nível $k = 4$
x^2 + 4y^2 = 4 | iguale a função à altura 4
y = 0: \; x^2 = 4 \Rightarrow x = \pm 2 | no eixo $x$ não há $y$: sobra um quadrado, tire a raiz
x = 0: \; 4y^2 = 4 \Rightarrow y = \pm 1 | no eixo $y$: divida por 4 e tire a raiz
\frac{x^2}{4} + \frac{y^2}{1} = 1 | divida tudo por 4: a equação da elipse, de semieixos 2 e 1
```

```conta
O mesmo para qualquer altura $k > 0$
y = 0 \Rightarrow x = \pm\sqrt{k} | 1, 2 e 3 para $k = 1, 4, 9$
4y^2 = k \Rightarrow y = \pm\frac{\sqrt{k}}{2} | 0,5, 1 e 1,5: sempre a metade
```

Confira com um ponto que não está em eixo nenhum. Em $(1, 1)$, $f = 1 + 4 = 5$: fica entre a linha 4 e a linha 9, como no desenho.

```figura
titulo: Elipses: a subida é mais forte na vertical
plano: -4 4 -2.4 2.4
altura: igual
nivel verde: x^2+4*y^2 1 4 9 16
ponto ambar: 0 0
texto neutro: 1.45 0 | 1
texto neutro: 2.4 0.2 | 4
texto neutro: 3.35 0.2 | 9
```

As linhas estão mais **juntas** na vertical. Ali o terreno sobe mais rápido.

## Ler um mapa

| No mapa | No terreno |
| --- | --- |
| linhas juntas | subida íngreme |
| linhas afastadas | quase plano |
| anéis fechados | pico ou buraco |
| um X | passagem entre dois morros |
| andar em cima da linha | não sobe nem desce |

```figura
titulo: Dois morros e a passagem entre eles
plano: -3.2 3.2 -2.2 2.2
altura: igual
nivel verde: exp(-(x-1.3)^2-y^2)+exp(-(x+1.3)^2-y^2) 0.1 0.25 0.5 0.7 0.9
nivel ambar: exp(-(x-1.3)^2-y^2)+exp(-(x+1.3)^2-y^2) 0.369
ponto lilas: 1.29 0
ponto lilas: -1.29 0
ponto erro: 0 0 | passagem @ 0 1.75
```

A linha âmbar se cruza no meio: é a altura exata da **passagem**, um [ponto de sela](/conceitos/pontos-criticos-em-varias-variaveis).

> [!nao] Duas curvas de alturas diferentes não se cruzam
>
> Se cruzassem, o ponto teria duas alturas ao mesmo tempo. Uma função não permite. Uma linha pode cruzar **a si mesma**, como a do desenho.

> [!atencao] Espace as alturas por igual
>
> Linhas juntas só querem dizer “íngreme” se os valores de $k$ andam de quanto em quanto. Com $1, 2, 50, 51$, o mapa engana.

## Outros nomes

| Assunto | Nome |
| --- | --- |
| mapa de altitude | curva de nível |
| previsão do tempo, pressão | isóbara |
| temperatura | isoterma |
| economia, mesma satisfação | curva de indiferença |
| eletricidade | equipotencial |

## Com três variáveis

$f(x, y, z) = k$ é uma **superfície** de nível. Para $x^2 + y^2 + z^2 = k$, são esferas, uma dentro da outra, como cebola. É o único jeito de “ver” uma função de três entradas.

## Indo mais fundo: a trilha e a água

Duas perguntas sobre um mapa de trilha. **Que caminho a água da chuva faz?** O mais íngreme, que corta cada linha em **ângulo reto**. Se fosse torto, parte do passo seria “andar na linha”, que não desce, e seria desperdício. **Que caminho faz a estrada?** O contrário: quase **ao longo** das linhas, em zigue-zague, para subir pouco por metro.

Essa perpendicularidade não é acaso. Ela tem nome, [gradiente](/conceitos/gradiente-de-uma-funcao), e é o fato mais importante do Cálculo 3. Com ela, um mapa plano, sem nenhuma altura escrita em 3D, já diz para que lado a chuva corre em cada ponto.

Com números, no mapa de $x^2 + 4y^2$: de $(1, 1)$, ande um passo de $0,01$ em três direções e veja a altura, que era 5.

```conta
Para onde a altura muda mais
(1,01;\ 1): \; 1,0201 + 4 = 5,0201 | passo para a direita: subiu 0,02
(1;\ 1,01): \; 1 + 4,0804 = 5,0804 | passo para cima: subiu 0,08, quatro vezes mais
(1,0097;\ 0,9976): \; 1,0195 + 3,9808 = 5,0003 | passo ao longo da linha: quase não mudou
```

O passo que anda na linha foi $(0,0097;\ -0,0024)$. Ele é perpendicular à seta $(2, 8)$, que aponta a subida mais forte: $2 \cdot 0,0097 + 8 \cdot (-0,0024) = 0,0194 - 0,0192$, praticamente zero.

## Treine

**1.** Que forma têm as curvas de nível de $f(x, y) = x + y$?

> [!resposta] Ver a resposta
>
> Iguale à altura: $x + y = k$, ou $y = k - x$.
>
> Para $k = 0$, 1 e 2: $y = -x$, $y = 1 - x$, $y = 2 - x$. Todas têm inclinação $-1$.
>
> São **retas paralelas**. O gráfico é um plano inclinado.

**2.** E as de $f(x, y) = xy$?

> [!resposta] Ver a resposta
>
> $xy = k$ vira $y = \frac{k}{x}$: **hipérboles**. Para $k = 2$, passam por $(1, 2)$ e $(2, 1)$.
>
> Para $k = 0$, o produto só zera se $x = 0$ ou $y = 0$: são **os dois eixos**, que se cruzam na origem.

**3.** Em que curva de nível de $x^2 - y$ está o ponto $(3, 5)$?

> [!resposta] Ver a resposta
>
> A altura no ponto: $k = 3^2 - 5 = 9 - 5 = 4$.
>
> A curva é $x^2 - y = 4$. Isole o $y$: **$y = x^2 - 4$**, uma parábola.
>
> Confira: $3^2 - 4 = 5$, o ponto está nela.
