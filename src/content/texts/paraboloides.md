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

## Um exemplo

**$z = 4x^2 + y^2$, na altura $z = 4$.** O corte é $4x^2 + y^2 = 4$, uma elipse de semieixos 1 e 2. A tigela é mais **estreita** na direção $x$, porque ali sobe mais rápido.

> [!nao] Coeficiente maior, tigela mais apertada
>
> $4x^2$ sobe 4 vezes mais depressa que $x^2$. Muita gente espera o contrário e desenha a elipse deitada no eixo errado.

## Onde está o vértice

**$z = x^2 + y^2 - 4x + 6y + 15$.** Complete os quadrados:

$$
z = (x - 2)^2 + (y + 3)^2 + 2
$$

Uma tigela com o fundo em $(2, -3, 2)$. O menor valor de $z$ é 2, sem nenhuma derivada.

## A antena

Girando uma parábola, sai $z = \frac{x^2 + y^2}{4p}$. Ela herda a [propriedade do foco](/conceitos/propriedades-de-reflexao-das-conicas): tudo o que vem de frente se junta em $(0, 0, p)$. É o prato da antena, o espelho do telescópio e o fogão solar.

E um líquido que gira em um balde toma exatamente essa forma. Já se fizeram telescópios com um prato de **mercúrio** girando.

## A sela é feita de retas

Parece mágica: uma superfície toda curva, coberta por linhas retas.

```figura
titulo: Só retas, e ficou curvo
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
vista: 65 30
controle: k -1.6 1.6 0.6 0.2
leitura: z = xy/1.5, com x = {k}: uma reta
superficie lilas: x*y/1.5 -1.8 1.8 -1.8 1.8
segmento3 ambar: k -1.8 -1.2*k k 1.8 1.2*k
segmento3 verde: -1.8 k -1.2*k 1.8 k 1.2*k
```

Em $z = xy$, trave $x = 2$: sobra $z = 2y$, uma **reta**. Trave $y$: outra reta. Arquitetos adoram: um telhado curvo e resistente, montado com tábuas retas. ($z = xy$ é a sela comum [girada](/conceitos/rotacao-de-eixos) 45°.)

## Por que a sela importa

O centro da sela é plano em todas as direções, a derivada é zero, e mesmo assim **não é** mínimo nem máximo. É o [ponto de sela](/conceitos/pontos-criticos-em-varias-variaveis), que engana quem procura o melhor valor só olhando onde a inclinação some. Treinar uma rede neural é descer um terreno com milhões de direções, cheio de selas.

## Treine

**1.** O que é $z = 3x^2 + 3y^2$?

> [!resposta] Ver a resposta
>
> Uma tigela de revolução, bem fechada.

**2.** E $z = y^2 - x^2$?

> [!resposta] Ver a resposta
>
> Uma **sela**: sobe na direção $y$ e desce na $x$.

**3.** Fundo de $z = x^2 + 2y^2 + 8y$.

> [!resposta] Ver a resposta
>
> $x^2 + 2(y + 2)^2 - 8$: em $(0, -2, -8)$.
