> [!definicao]
>
> O **fluxo** mede quanto do campo **atravessa** uma superfície. Com $\vec{n}$ o vetor perpendicular a ela, de tamanho 1:

$$
\iint_S \vec{F} \cdot \vec{n}\, dS = \iint_D \vec{F} \cdot (\vec{r}_u \times \vec{r}_v)\, du\, dv
$$

> [!analogia] A rede no rio
>
> Segure uma rede de pesca **de frente** para a correnteza: passa muita água. Vá girando a rede: passa menos. Quando ela fica **paralela** ao rio, não passa nada: a água só escorrega ao lado. O rio não mudou, nem o tamanho da rede. Mudou o **ângulo**. O fluxo leva em conta os três.

```figura
titulo: Gire a rede e veja quanto passa
plano: -3 3 -2 2
altura: igual
eixos: nenhum
controle: a 0 180 30 5
leitura: ângulo {a}°   fluxo: {100*cos(a*pi/180)}% do máximo
seta neutro: -2.8 -1.5 2.8 -1.5
seta neutro: -2.8 -0.9 2.8 -0.9
seta neutro: -2.8 -0.3 2.8 -0.3
seta neutro: -2.8 0.3 2.8 0.3
seta neutro: -2.8 0.9 2.8 0.9
seta neutro: -2.8 1.5 2.8 1.5
segmento verde: 1.3*sen(a*pi/180) -1.3*cos(a*pi/180) -1.3*sen(a*pi/180) 1.3*cos(a*pi/180)
seta ambar: 0 0 1.1*cos(a*pi/180) 1.1*sen(a*pi/180) | n
```

Depois de 90°, o fluxo fica **negativo**: a água entra pelo lado que chamamos de saída.

## Plano: sem integral

Campo constante e superfície plana: $\vec{F} \cdot \vec{n}$ vezes a área.

**Correnteza de 2 m/s, rede de 3 m², inclinada 60°:** $2 \cdot 3 \cdot \cos 60° = 3$ m³ por segundo.

## Superfície torta: o roteiro

**$\vec{F} = (y, x, z)$, para cima, pela cúpula $z = 1 - x^2 - y^2$, com $z \ge 0$.**

Para um gráfico $z = g(x, y)$ orientado para cima, a normal é $(-g_x, -g_y, 1)$:

$$
\iint_D (-P g_x - Q g_y + R)\, dA
$$

### 1. Derivadas

$g_x = -2x$, $g_y = -2y$

### 2. Substitua

$2xy + 2xy + (1 - x^2 - y^2)$

### 3. Simetria

$4xy$ no disco dá zero

### 4. Polares

$2\pi\int_0^1 (1 - r^2)\, r\, dr = \frac{\pi}{2}$

> [!sim] O dS some
>
> $\vec{n}\, dS$ já é $(\vec{r}_u \times \vec{r}_v)\, du\, dv$. O tamanho que dividiria para fazer $\vec{n}$ se cancela com o fator do $dS$. Não calcule raiz nenhuma.

## Esfera: a normal é de graça

Na esfera de raio $R$, a normal para fora é $\frac{(x, y, z)}{R}$.

**$\vec{F} = (x, y, z)$:** $\vec{F} \cdot \vec{n} = \frac{R^2}{R} = R$, constante. Fluxo: $R \cdot 4\pi R^2 = 4\pi R^3$.

## Escolher o lado

Toda superfície tem **dois** lados, e o sinal do fluxo depende de qual você chama de “saída”. Isso é a **orientação**.

| Superfície | Padrão |
| --- | --- |
| fechada | normal para **fora** |
| gráfico | para cima |
| com borda | mão direita, no [Stokes](/conceitos/teorema-de-stokes) |

> [!nao] Não conferir a normal
>
> Depois do produto vetorial, teste um ponto. Se aponta para o lado errado, troque o sinal do resultado.

> [!nao] Esquecer a tampa
>
> Uma cúpula **com** o chão é uma superfície fechada, de duas peças. O fluxo total soma as duas.

## Onde aparece

| Campo | Fluxo |
| --- | --- |
| velocidade da água | vazão, em m³/s |
| calor | watts que atravessam a parede |
| campo magnético | gera eletricidade ao mudar |
| luz | energia no painel solar |

É por isso que o painel solar é **inclinado**: para ficar de frente para o Sol e aumentar o fluxo.

## Indo mais fundo: a superfície de um lado só

Eu disse que toda superfície tem dois lados. É mentira. Pegue uma tira de papel, dê **meia torção** e cole as pontas: é a **faixa de Möbius**.

```figura
titulo: Siga a seta: ela volta de cabeça para baixo
plano: -3.2 3.2 -2.1 2.1
altura: igual
eixos: nenhum
vista: 30 40
controle: volta 0 1 0.3 0.05
leitura: {volta} volta
superficie3 lilas: (2+v*cos(u/2))*cos(u) (2+v*cos(u/2))*sen(u) v*sen(u/2) 0 2*pi -0.6 0.6
seta3 ambar: 2*cos(2*pi*volta) 2*sen(2*pi*volta) 0 2*cos(2*pi*volta)-0.9*sen(pi*volta)*cos(2*pi*volta) 2*sen(2*pi*volta)-0.9*sen(pi*volta)*sen(2*pi*volta) 0.9*cos(pi*volta)
```

Uma formiga que ande pelo meio da faixa volta ao ponto de partida **do outro lado do papel**, sem ter cruzado nenhuma borda. Então não existe “lado de dentro” para escolher, e o fluxo por ela **não faz sentido**. Correias industriais já foram feitas assim, para gastar os “dois lados” por igual: como só há um, a correia inteira se desgasta junto.

## Treine

**1.** Fluxo de $(0, 0, 3)$, para cima, por um disco horizontal de raio 2.

> [!resposta] Ver a resposta
>
> $3 \cdot 4\pi = 12\pi$.

**2.** E por um disco vertical?

> [!resposta] Ver a resposta
>
> Zero: o campo passa rente.

**3.** Fluxo de $(x, y, z)$ para fora da esfera de raio 2.

> [!resposta] Ver a resposta
>
> $4\pi \cdot 8 = 32\pi$.
