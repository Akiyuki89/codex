> [!definicao]
>
> O **nabla** é um “vetor” feito de derivadas. Ele está esperando algo para derivar:

$$
\nabla = \left(\frac{\partial}{\partial x},\; \frac{\partial}{\partial y},\; \frac{\partial}{\partial z}\right)
$$

> [!analogia] O cabo com três encaixes
>
> Um cabo de ferramenta aceita três pontas. Com a chave, aperta. Com a broca, fura. Com a lixa, alisa. O nabla é o cabo. Encoste em uma função, e é o **gradiente**. Use com o ponto, e é o **divergente**. Com o xis, o **rotacional**.

```figura
titulo: O mesmo nabla, três ferramentas
plano: -3.4 3.4 -1.9 1.9
altura: igual
eixos: nenhum
passo: Gradiente: entra número, sai seta.
texto neutro: -2.2 0 | f
seta verde: -1.8 0 1.4 0 | ∇f @ -0.2 0.5
seta ambar: 1.8 -0.4 2.7 0.5
passo: Divergente: entra seta, sai número.
seta ambar: -2.8 -0.4 -1.9 0.5
seta verde: -1.6 0 1.4 0 | ∇ · F @ -0.1 0.5
texto neutro: 2.2 0 | 3
passo: Rotacional: entra seta, sai seta.
seta ambar: -2.8 -0.4 -1.9 0.5
seta verde: -1.6 0 1.4 0 | ∇ × F @ -0.1 0.5
seta lilas: 2.2 -0.6 2.2 0.7
```

| Operação | Entra | Sai |
| --- | --- | --- |
| [$\nabla f$](/conceitos/gradiente-de-uma-funcao) | número | vetor |
| [$\nabla \cdot \vec{F}$](/conceitos/divergente) | vetor | número |
| [$\nabla \times \vec{F}$](/conceitos/rotacional) | vetor | vetor |

> [!sim] Confira pelo tipo
>
> “Gradiente do divergente” faz sentido: número entra, vetor sai. “Divergente do divergente” não: o divergente quer um **vetor**. Esse teste pega metade dos erros.

## As duas identidades que são zero

$$
\nabla \times (\nabla f) = \vec{0} \qquad\qquad \nabla \cdot (\nabla \times \vec{F}) = 0
$$

- **Um morro não tem redemoinho.** Seguir a maior subida nunca leva em círculos.
- **Um giro puro não tem fonte.** O que gira entra e sai na mesma medida.

As duas saem da [ordem das derivadas não importar](/conceitos/derivadas-parciais-de-segunda-ordem).

```conta
O rotacional de um gradiente
\nabla f = (f_x,\; f_y,\; f_z) | agora $P = f_x$, $Q = f_y$ e $R = f_z$
R_y - Q_z = f_{zy} - f_{yz} = 0 | a mesma derivada mista, em duas ordens
P_z - R_x = f_{xz} - f_{zx} = 0 | o mesmo na segunda casa
Q_x - P_y = f_{yx} - f_{xy} = 0 | e na terceira: o vetor é todo zero
```

```conta
O divergente de um rotacional
(R_y - Q_z)_x + (P_z - R_x)_y + (Q_x - P_y)_z | derive cada casa na sua letra e some
= \verde{R_{yx}} - \lilas{Q_{zx}} + \ambar{P_{zy}} - \verde{R_{xy}} + \lilas{Q_{xz}} - \ambar{P_{yz}} | abra os parênteses
= 0 | cada cor aparece duas vezes, com sinais trocados
```

Com números: o rotacional de $(yz, x^2, xy)$ é $(x, 0, 2x - z)$, como no tópico do [rotacional](/conceitos/rotacional). O divergente dele é $1 + 0 - 1 = 0$.

## O laplaciano

É o divergente do gradiente:

$$
\nabla^2 f = \nabla \cdot \nabla f = f_{xx} + f_{yy} + f_{zz}
$$

**Quanto o ponto difere da média dos vizinhos.** É a tradução que vale guardar.

```figura
titulo: Compare o centro com os quatro vizinhos
plano: -2.2 2.2 -1.8 1.8
altura: igual
eixos: nenhum
passo: Vizinhos somam 28; o centro, quatro vezes, 20. Laplaciano: +8.
retangulo verde: -0.5 -0.5 1 1 | 5
retangulo neutro: -0.5 0.5 1 1 | 7
retangulo neutro: -0.5 -1.5 1 1 | 8
retangulo neutro: 0.5 -0.5 1 1 | 6
retangulo neutro: -1.5 -0.5 1 1 | 7
passo: Vizinhos somam 20, e quatro vezes o centro também. Laplaciano: 0.
retangulo lilas: -0.5 -0.5 1 1 | 5
retangulo neutro: -0.5 0.5 1 1 | 4
retangulo neutro: -0.5 -1.5 1 1 | 6
retangulo neutro: 0.5 -0.5 1 1 | 3
retangulo neutro: -1.5 -0.5 1 1 | 7
passo: O centro está acima dos vizinhos. Laplaciano: −12.
retangulo ambar: -0.5 -0.5 1 1 | 9
retangulo neutro: -0.5 0.5 1 1 | 6
retangulo neutro: -0.5 -1.5 1 1 | 6
retangulo neutro: 0.5 -0.5 1 1 | 7
retangulo neutro: -1.5 -0.5 1 1 | 5
```

| $\nabla^2 f$ | O ponto está | O calor ali |
| --- | --- | --- |
| $> 0$ | mais frio que em volta | vai subir |
| $< 0$ | mais quente que em volta | vai cair |
| $= 0$ | na média | fica |

Por isso ele aparece nas [equações do calor e da onda](/conceitos/equacoes-diferenciais-parciais).

```conta
O laplaciano de $f = x^2 + 3y^2$
f_x = 2x \Rightarrow f_{xx} = 2 | derive duas vezes em $x$
f_y = 6y \Rightarrow f_{yy} = 6 | derive duas vezes em $y$
\nabla^2 f = 2 + 6 = 8 | some: em todo ponto, o centro está abaixo dos vizinhos
```

**$f = x^2 - y^2$:** $f_{xx} = 2$ e $f_{yy} = -2$, e a soma é $0$. Uma função com laplaciano zero se chama **harmônica**.

## Por que ele compara com os vizinhos

```conta
Quatro vizinhos, a uma distância $h$
f(x + h) \approx f + f_x h + \frac{f_{xx}}{2}h^2 | Taylor até o grau 2, andando para a direita
f(x - h) \approx f - f_x h + \frac{f_{xx}}{2}h^2 | para a esquerda: só o termo do meio muda de sinal
f(x + h) + f(x - h) \approx 2f + f_{xx} h^2 | some: o termo em $f_x$ cancela
\text{soma dos 4} \approx 4f + (f_{xx} + f_{yy})\, h^2 | o mesmo para cima e para baixo
\nabla^2 f \approx \frac{\text{soma dos 4} - 4f}{h^2} | isole: vizinhos menos quatro vezes o centro
```

Teste em $f = x^2 + 3y^2$, no ponto $(1, 1)$, com $h = 0,1$. O centro vale $4$.

```conta
Os cinco números
f(1,1;\ 1) = 1,21 + 3 = 4,21 | direita
f(0,9;\ 1) = 0,81 + 3 = 3,81 | esquerda
f(1;\ 1,1) = 1 + 3,63 = 4,63 | acima
f(1;\ 0,9) = 1 + 2,43 = 3,43 | abaixo
4,21 + 3,81 + 4,63 + 3,43 - 4 \cdot 4 = 0,08 | vizinhos menos quatro vezes o centro
\frac{0,08}{0,01} = 8 | divida por $h^2$: o laplaciano
```

## Regras do produto

| De | Fórmula |
| --- | --- |
| $\nabla(fg)$ | $f\nabla g + g\nabla f$ |
| $\nabla \cdot (f\vec{F})$ | $f\,\nabla \cdot \vec{F} + \nabla f \cdot \vec{F}$ |
| $\nabla \times (f\vec{F})$ | $f\,\nabla \times \vec{F} + \nabla f \times \vec{F}$ |

É a [regra do produto](/conceitos/regra-do-produto) de sempre: derive um, mantenha o outro, some.

```conta
Testar a segunda com $f = x$ e $\vec{F} = (x,\; y)$
f\vec{F} = (x^2,\; xy) | multiplique cada casa por $x$
\nabla \cdot (f\vec{F}) = 2x + x = 3x | o lado esquerdo, direto
f\,\nabla \cdot \vec{F} = x \cdot (1 + 1) = 2x | o lado direito, primeira parcela
\nabla f \cdot \vec{F} = (1, 0) \cdot (x, y) = x | segunda parcela
2x + x = 3x | os dois lados bateram
```

## Linearidade

Soma sai, constante sai, nos três: $\nabla \cdot (a\vec{F} + b\vec{G}) = a\nabla \cdot \vec{F} + b\nabla \cdot \vec{G}$.

> [!nao] Trocar a ordem
>
> $\nabla \cdot \vec{F}$ é um número. $\vec{F} \cdot \nabla$ é outra coisa: um operador ainda **com fome**, esperando uma função.

> [!nao] Constante com função
>
> $\nabla \cdot (f\vec{F}) = f\,\nabla \cdot \vec{F}$ só vale se $f$ é constante. Senão, falta o segundo termo.

## Indo mais fundo: como o computador acha contornos

Uma foto em tons de cinza é uma função: em cada ponto, um brilho. Em uma parede lisa, cada ponto é igual à média dos vizinhos, e o laplaciano é **zero**. Na borda de um objeto, o brilho salta, e ele dispara. Então calcule, em cada pixel, “soma dos quatro vizinhos menos quatro vezes o centro” e desenhe o resultado: aparecem os **contornos** da foto, como em um desenho a lápis.

O mesmo cálculo diz se uma foto está **tremida**. Sem bordas nítidas, o laplaciano varia pouco em toda parte. E, subtraindo um pouco do laplaciano da própria foto, as bordas ficam mais fortes: é um jeito de fazer o botão de “nitidez” do editor de fotos. A conta com cinco números da figura acima é feita milhões de vezes, em um piscar de olhos.

## Treine

**1.** Laplaciano de $x^3 y$.

> [!resposta] Ver a resposta
>
> Em $x$: $3x^2y$, depois $6xy$.
>
> Em $y$: $x^3$, depois 0.
>
> $6xy + 0$ = **$6xy$**.

**2.** Faz sentido $\nabla \times (\nabla \cdot \vec{F})$?

> [!resposta] Ver a resposta
>
> **Não.** $\nabla \cdot \vec{F}$ devolve um número por ponto. O rotacional precisa receber um vetor.
>
> Já $\nabla(\nabla \cdot \vec{F})$ faz sentido: o gradiente recebe número.

**3.** $\ln(x^2 + y^2)$ é harmônica, fora da origem?

> [!resposta] Ver a resposta
>
> **Sim.** Cadeia: $f_x = \frac{2x}{x^2 + y^2}$.
>
> Quociente:
>
> $$
> f_{xx} = \frac{2(x^2 + y^2) - 2x \cdot 2x}{(x^2 + y^2)^2} = \frac{2y^2 - 2x^2}{(x^2 + y^2)^2}
> $$
>
> Em $y$, a conta é a mesma com as letras trocadas: $f_{yy} = \frac{2x^2 - 2y^2}{(x^2 + y^2)^2}$.
>
> São opostos: a soma é zero.
