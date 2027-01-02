> [!definicao]
>
> As cônicas têm uma **propriedade refletora**: um raio que passa por um foco e bate na curva sai em uma direção **ligada ao outro foco**. Na parábola, o outro foco está no infinito, e os raios saem paralelos.

> [!analogia] A sala dos sussurros
>
> Há salas com teto em forma de elipse. Uma pessoa fica em um foco e cochicha para a parede. Do outro lado, a 30 metros, quem está no outro foco ouve como se fosse ao pé do ouvido. Quem está no **meio** da sala não escuta nada. O som saiu para todos os lados, e a parede juntou tudo de volta em **um** ponto.

```figura
titulo: De um foco, sempre para o outro
plano: -6 6 -4 4
altura: igual
controle: g 10 170 70 5
leitura: o caminho mede sempre 10
parametrica neutro: 5*cos(t) 3*sen(t) 0 2*pi
tracejado neutro: 5*cos(g*pi/180)-5*sen(g*pi/180)*0.5 3*sen(g*pi/180)+3*cos(g*pi/180)*0.5 5*cos(g*pi/180)+5*sen(g*pi/180)*0.5 3*sen(g*pi/180)-3*cos(g*pi/180)*0.5
seta verde: -4 0 5*cos(g*pi/180) 3*sen(g*pi/180)
seta lilas: 5*cos(g*pi/180) 3*sen(g*pi/180) 4 0
ponto ambar: -4 0
ponto ambar: 4 0
```

E há um bônus: todos os caminhos têm o **mesmo comprimento**, o do [barbante](/conceitos/elipse). O som chega **junto**, sem eco embaralhado.

## A lei do espelho

Em qualquer espelho, o raio sai com o **mesmo ângulo** com que chegou. Em uma superfície curva, o ângulo se mede na [tangente](/conceitos/reta-tangente-a-uma-conica) do ponto. As cônicas são as curvas em que essa lei simples tem um resultado espetacular.

## A parábola

```figura
titulo: Tudo o que chega de frente vai para o foco
plano: -5 5 -1 7
altura: igual
passo: Raios paralelos chegando ao prato.
curva neutro: x^2/6
seta verde: -4 6.8 -4 2.67
seta verde: -2 6.8 -2 0.67
seta verde: 2 6.8 2 0.67
seta verde: 4 6.8 4 2.67
passo: Todos são desviados para o mesmo ponto: o foco.
curva neutro: x^2/6
segmento verde: -4 6.8 -4 2.67
segmento verde: -2 6.8 -2 0.67
segmento verde: 2 6.8 2 0.67
segmento verde: 4 6.8 4 2.67
seta lilas: -4 2.67 0 1.5
seta lilas: -2 0.67 0 1.5
seta lilas: 2 0.67 0 1.5
seta lilas: 4 2.67 0 1.5
ponto ambar: 0 1.5
passo: Ao contrário: uma lâmpada no foco faz um feixe reto.
curva neutro: x^2/6
segmento lilas: -4 2.67 0 1.5
segmento lilas: -2 0.67 0 1.5
segmento lilas: 2 0.67 0 1.5
segmento lilas: 4 2.67 0 1.5
seta verde: -4 2.67 -4 6.8
seta verde: -2 0.67 -2 6.8
seta verde: 2 0.67 2 6.8
seta verde: 4 2.67 4 6.8
ponto ambar: 0 1.5
```

- **Recebendo:** antena, telescópio e forno solar juntam um sinal fraco em um ponto forte.
- **Emitindo:** farol de carro e holofote põem a lâmpada no foco, e a luz sai reta.

A conta que garante isso usa um triângulo com dois lados iguais. Tome a parábola $x^2 = 4py$, um ponto $P = (x_0, y_0)$ dela e a tangente em $P$:

```conta
Por que o raio vertical vai para o foco
x_0x = 2p(y + y_0) | a tangente em $P$, desdobrando $x^2 = 4py$
x = 0 \;\Rightarrow\; y = -y_0 | ela corta o eixo no ponto $T = (0, -y_0)$
FT = p + y_0 | do foco $(0, p)$ até $T$, na vertical
FP = y_0 + p | do foco até $P$: é igual à distância de $P$ à diretriz $y = -p$
FT = FP | o triângulo $TFP$ tem dois lados iguais, e então dois ângulos iguais
```

Um desses ângulos é o da tangente com o eixo, e o raio vertical é paralelo ao eixo: faz o **mesmo** ângulo com a tangente. O outro é o de $FP$ com a tangente. Entrada e saída iguais: é a lei do espelho.

```conta
Com $x^2 = 4y$ e $P = (4, 4)$
p = 1 \qquad F = (0, 1) | $4p = 4$
4x = 2(y + 4) \;\Rightarrow\; y = 2x - 4 | a tangente; corta o eixo em $T = (0, -4)$
FT = 1 - (-4) = 5 | na vertical
FP = \sqrt{4^2 + 3^2} = 5 | de $(0, 1)$ a $(4, 4)$: igual
```

## A hipérbole

Um raio que **mira** um foco, vindo de fora, bate na curva e é desviado para o **outro** foco. Telescópios grandes combinam as duas: o espelho principal é uma parábola, que manda a luz para o foco; antes de chegar lá, um espelhinho hiperbólico a desvia para trás, onde cabe a câmera. É o desenho **Cassegrain**.

| Curva | O raio sai do foco e… |
| --- | --- |
| circunferência | volta ao centro |
| elipse | vai ao outro foco |
| parábola | sai paralelo ao eixo |
| hipérbole | parece vir do outro foco |

## Por que na elipse dá certo

Fora da elipse, a soma das distâncias aos focos é **maior** que $2a$. A tangente está toda para fora, exceto o ponto de contato. Então o ponto de contato é o lugar da tangente com o **menor caminho** de um foco ao outro, passando por ela.

E o caminho mais curto que encosta em uma reta é o do espelho: ângulos iguais. Dobre a figura na reta, e o caminho vira um segmento. Juntando as duas frases, o ângulo é igual no contato. Não precisou de conta nenhuma.

Confira com a elipse $\frac{x^2}{25} + \frac{y^2}{9} = 1$, no ponto $(4;\; 1,8)$, com focos $(\pm 4, 0)$. A tangente é $4x + 5y = 25$, e o normal dela é $(4, 5)$.

```conta
Ângulo de cada raio com o normal
\vec{u} = (-8;\; -1,8) \qquad |\vec{u}| = 8,2 | do ponto ao foco da esquerda; $64 + 3,24 = 67,24$
\vec{v} = (0;\; -1,8) \qquad |\vec{v}| = 1,8 | do ponto ao foco da direita
\frac{\vec{u} \cdot (4, 5)}{8,2} = \frac{-32 - 9}{8,2} = -5 | o produto escalar com o normal, dividido pelo tamanho
\frac{\vec{v} \cdot (4, 5)}{1,8} = \frac{0 - 9}{1,8} = -5 | deu o mesmo: os ângulos com o normal são **iguais**
```

## Um exemplo com números

**Parábola $x^2 = 4y$, raio vertical em $x = 2$.** Bate em $(2, 1)$. O foco é $(0, 1)$. O raio refletido sai **deitado**, de $(2, 1)$ para $(0, 1)$. A tangente ali tem $m = \frac{2x}{4} = 1$: 45°. Entrou em pé, saiu deitado, e a reta de 45° está no meio. Certo.

> [!nao] Só do foco
>
> Fora dele, a mágica some. Por isso a haste da antena é rígida: um centímetro para o lado e o sinal borra. E a antena precisa apontar para o satélite, porque raios tortos não se juntam no foco.

## Na medicina

A **litotripsia** quebra pedras nos rins sem corte. Um aparelho em forma de meia elipse gera ondas em um foco, e o paciente é posicionado com a **pedra no outro**. As ondas passam fracas pelo corpo e só ficam fortes onde se juntam.

## Treine

**1.** Onde vai a lâmpada em um refletor $y^2 = 24x$?

> [!resposta] Ver a resposta
>
> $4p = 24$, então $p = 6$.
>
> Abre para a direita: a lâmpada vai no foco, **$(6, 0)$**.

**2.** Mesa de sinuca elíptica, bola em um foco. Para onde ela vai após bater?

> [!resposta] Ver a resposta
>
> Elipse: o que sai de um foco volta pelo outro.
>
> Passa pelo **outro foco**, seja qual for a direção do tiro.

**3.** Sala elíptica de 20 m por 16 m. A que distância do centro ficam as duas pessoas?

> [!resposta] Ver a resposta
>
> $a = 20 \div 2 = 10$ e $b = 16 \div 2 = 8$.
>
> $c^2 = 100 - 64 = 36$, então $c = 6$.
>
> A **6 metros** do centro, uma de cada lado.
