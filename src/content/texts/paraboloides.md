> [!definicao]
>
> Os **paraboloides** têm duas letras ao quadrado e **uma sem**:

$$
\text{elíptico: } z = \frac{x^2}{a^2} + \frac{y^2}{b^2} \qquad \text{hiperbólico: } z = \frac{x^2}{a^2} - \frac{y^2}{b^2}
$$

> [!analogia] A tigela e a batata de lata
>
> Uma tigela sobe para **todos** os lados. Uma bolinha solta nela para no fundo. Agora pegue uma batata frita de lata, aquela curvada: para a frente e para trás ela sobe, para os lados desce. A bolinha no meio escorrega para fora. Um sinal trocado separa a tigela da batata.

```figura
titulo: Um sinal muda tudo
plano: -3.4 3.4 -3 3
altura: igual
eixos: nenhum
vista: 25 22
passo: Sinais iguais: a tigela.
superficie verde: 0.5*x^2+0.5*y^2-1.6 -1.9 1.9 -1.9 1.9
curva3 ambar: t 0 0.5*t^2-1.6 -1.9 1.9
curva3 ambar: 0 t 0.5*t^2-1.6 -1.9 1.9
passo: Sinais contrários: a sela.
superficie lilas: 0.5*x^2-0.5*y^2 -1.9 1.9 -1.9 1.9
curva3 ambar: t 0 0.5*t^2 -1.9 1.9
curva3 ambar: 0 t -0.5*t^2 -1.9 1.9
```

## Reconhecer pelos cortes

| Corte | Tigela $z = x^2 + y^2$ | Sela $z = x^2 - y^2$ |
| --- | --- | --- |
| $z = 4$ | círculo | hipérbole |
| $z = 0$ | um ponto | duas retas |
| $z = -4$ | nada | hipérbole, virada |
| $x = 0$ | parábola para cima | parábola para **baixo** |
| $y = 0$ | parábola para cima | parábola para cima |

O nome vem daí: **parábolas** nos cortes em pé, e elipses ou hipérboles nos deitados.

```conta
Os cortes da sela $z = x^2 - y^2$
z = 4: \quad x^2 - y^2 = 4 | sinais contrários: hipérbole
z = 0: \quad x^2 = y^2 \;\Rightarrow\; y = \pm x | duas retas cruzadas
z = -4: \quad y^2 - x^2 = 4 | troque os sinais: hipérbole que abre no $y$
x = 0: \quad z = -y^2 | parábola para baixo
y = 0: \quad z = x^2 | parábola para cima
```

## Um exemplo

**$z = 4x^2 + y^2$, na altura $z = 4$.**

```conta
O corte na altura 4
4x^2 + y^2 = 4 | troque o $z$ por 4
\frac{x^2}{1} + \frac{y^2}{4} = 1 | divida por 4
a = 1 \qquad b = 2 | uma elipse: 1 no $x$, 2 no $y$
```

A tigela é mais **estreita** na direção $x$, porque ali sobe mais rápido.

> [!nao] Coeficiente maior, tigela mais apertada
>
> $4x^2$ sobe 4 vezes mais depressa que $x^2$. Muita gente espera o contrário e desenha a elipse deitada no eixo errado.

## Onde está o vértice

**$z = x^2 + y^2 - 4x + 6y + 15$.** Complete os quadrados:

```conta
Achar o fundo da tigela
z = (x^2 - 4x) + (y^2 + 6y) + 15 | agrupe
x^2 - 4x = (x - 2)^2 - 4 | metade de 4 é 2; o 4 que entrou tem de sair
y^2 + 6y = (y + 3)^2 - 9 | metade de 6 é 3; o 9 que entrou tem de sair
z = (x - 2)^2 + (y + 3)^2 - 4 - 9 + 15 | junte
z = (x - 2)^2 + (y + 3)^2 + 2 | quadrados nunca são negativos: o menor $z$ é 2
```

Uma tigela com o fundo em $(2, -3, 2)$. O menor valor de $z$ é 2, sem nenhuma derivada.

## A antena

Girando uma parábola, sai $z = \frac{x^2 + y^2}{4p}$. Ela herda a [propriedade do foco](/conceitos/propriedades-de-reflexao-das-conicas): tudo o que vem de frente se junta em $(0, 0, p)$. É o prato da antena, o espelho do telescópio e o fogão solar.

```conta
De onde vem, e onde fica o receptor
x^2 = 4pz \;\Rightarrow\; z = \frac{x^2}{4p} | a parábola de foco a $p$ do fundo
z = \frac{x^2 + y^2}{4p} | gire em torno de $z$: $x^2$ vira $x^2 + y^2$
0,15 = \frac{0,6^2}{4p} | um prato de raio 0,6 m e profundidade 0,15 m
4p = \frac{0,36}{0,15} = 2,4 | isole
p = 0,6 \text{ m} | o receptor fica a 60 cm do fundo
```

E um líquido que gira em um balde toma exatamente essa forma. Já se fizeram telescópios com um prato de **mercúrio** girando.

## A sela é feita de retas

Parece mágica: uma superfície toda curva, coberta por linhas retas.

```figura
titulo: Só retas, e ficou curvo
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
vista: 12 40
controle: k -1.6 1.6 0.6 0.2
leitura: z = xy/1.5, com x = {k}: uma reta
superficie lilas: x*y/1.5 -1.8 1.8 -1.8 1.8
segmento3 ambar: k -1.8 -1.2*k k 1.8 1.2*k
segmento3 verde: -1.8 k -1.2*k 1.8 k 1.2*k
```

Em $z = xy$, trave $x = 2$: sobra $z = 2y$, uma **reta**. Trave $y$: outra reta. Arquitetos adoram: um telhado curvo e resistente, montado com tábuas retas. ($z = xy$ é a sela comum [girada](/conceitos/rotacao-de-eixos) 45°.)

```conta
Por que $z = xy$ é a sela girada
x = \frac{u + v}{\sqrt{2}} \qquad y = \frac{u - v}{\sqrt{2}} | eixos novos, a 45° dos antigos
xy = \frac{(u + v)(u - v)}{2} | multiplique: $\sqrt{2} \cdot \sqrt{2} = 2$
z = \frac{u^2 - v^2}{2} | diferença de quadrados: **sela**
```

## Por que a sela importa

O centro da sela é plano em todas as direções, a derivada é zero, e mesmo assim **não é** mínimo nem máximo. É o [ponto de sela](/conceitos/pontos-criticos-em-varias-variaveis), que engana quem procura o melhor valor só olhando onde a inclinação some. Treinar uma rede neural é descer um terreno com milhões de direções, cheio de selas.

## Treine

**1.** O que é $z = 3x^2 + 3y^2$?

> [!resposta] Ver a resposta
>
> Duas letras ao quadrado, sinais iguais: tigela.
>
> Os dois coeficientes são 3: os cortes $x^2 + y^2 = \frac{z}{3}$ são círculos.
>
> Uma **tigela de revolução**, bem fechada.

**2.** E $z = y^2 - x^2$?

> [!resposta] Ver a resposta
>
> Duas letras ao quadrado, sinais contrários: **sela**.
>
> Com $x = 0$: $z = y^2$, sobe. Com $y = 0$: $z = -x^2$, desce.

**3.** Fundo de $z = x^2 + 2y^2 + 8y$.

> [!resposta] Ver a resposta
>
> $2y^2 + 8y = 2(y^2 + 4y) = 2\left[(y + 2)^2 - 4\right]$.
>
> $z = x^2 + 2(y + 2)^2 - 8$.
>
> O fundo está em $(0, -2, -8)$.
