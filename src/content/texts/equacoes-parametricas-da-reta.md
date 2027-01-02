> [!definicao]
>
> A reta que passa por $P_0 = (x_0, y_0)$ na direção $\vec{v} = (a, b)$ é o conjunto dos pontos

$$
x = x_0 + a\,t \qquad y = y_0 + b\,t
$$

O $t$ é qualquer número real. $\vec{v}$ se chama **vetor diretor**.

> [!analogia] O formigueiro e o relógio
>
> Uma formiga sai do ponto $(1, 2)$ e, a cada segundo, anda 3 para a direita e 1 para cima. Pergunte pelo **instante** e a posição sai na hora: em $t = 0$ ela está na saída, em $t = 2$ está em $(7, 4)$. As outras equações descrevem o **trilho**. Esta descreve a **viagem**.

```figura
titulo: Onde está a formiga no instante t?
plano: -5.4 10.4 -1 6
altura: igual
controle: t -2 3 1 0.25
leitura: t = {t}   ({1+3*t}; {2+t})
curva neutro: 2+(x-1)/3
seta lilas: 1 2 4 3
ponto neutro: 1 2 | t = 0 @ 1 1.3
ponto ambar: 1+3*t 2+t
```

O $t$ negativo é o passado: onde ela **estaria** se já viesse andando.

## De onde vem

```conta
Partida mais $t$ passos
\overrightarrow{P_0P} = t\,\vec{v} | da saída até qualquer ponto da reta, a seta é um múltiplo da direção
P - P_0 = t\,\vec{v} | seta é chegada menos saída
P = P_0 + t\,\vec{v} | passe $P_0$ para a direita
(x, y) = (x_0, y_0) + t\,(a, b) | escreva com coordenadas
x = x_0 + at \qquad y = y_0 + bt | uma linha para cada coordenada
```

A formiga sai de $(1, 2)$ com a direção $(3, 1)$. Em $t = 2$: $x = 1 + 3 \cdot 2 = 7$ e $y = 2 + 1 \cdot 2 = 4$. Em $t = -1$: $(1 - 3,\; 2 - 1) = (-2, 1)$.

## Montar

**Reta por $A = (2, 5)$ e $B = (6, 3)$.**

### 1. A direção

$B - A = (4, -2)$

### 2. Um ponto

$A = (2, 5)$

### 3. Escreva

$x = 2 + 4t$ e $y = 5 - 2t$

Aqui $t = 0$ dá $A$ e $t = 1$ dá $B$. Entre 0 e 1, você está no **segmento**. É a mesma fórmula de [dividir um segmento](/conceitos/dividir-um-segmento), sem a trava.

> [!sim] Encolha a direção
>
> $(4, -2)$ e $(2, -1)$ apontam para o mesmo lado. Usar $(2, -1)$ dá números menores e a **mesma** reta; muda só o ritmo do relógio.

## Está na reta?

**$(10, 1)$ está em $x = 2 + 4t$, $y = 5 - 2t$?**

Pelo $x$: $10 = 2 + 4t$, então $t = 2$. Pelo $y$: $1 = 5 - 2t$, então $t = 2$. O **mesmo** $t$ nos dois: está. Se dessem diferentes, a formiga teria passado naquele $x$ em um instante e naquele $y$ em outro: nunca esteve ali.

## Voltar para as outras formas

Isole o $t$ em uma e ponha na outra.

```conta
Tirar o $t$ da história
x = 2 + 4t \;\Rightarrow\; t = \frac{x - 2}{4} | tire 2 e divida por 4
y = 5 - 2 \cdot \frac{x - 2}{4} | ponha esse $t$ na equação do $y$
y = 5 - \frac{x - 2}{2} | $\frac{2}{4} = \frac{1}{2}$
y = 5 - \frac{x}{2} + 1 | divida cada termo; menos com menos dá mais
y = -\frac{1}{2}x + 6 | junte 5 e 1
```

A inclinação é $\frac{b}{a} = \frac{-2}{4}$: o quanto sobe pelo quanto anda.

## Duas formigas

**A primeira faz $(1 + 3t,\; 2 + t)$; a segunda, $(9 - t,\; t)$. Elas se encontram?**

Os **trilhos** se cruzam? Use letras diferentes, porque cada uma chega na sua hora:

```conta
Onde os trilhos se cruzam
1 + 3t = 9 - s | os $x$ são iguais no cruzamento
2 + t = s | os $y$ também
1 + 3t = 9 - (2 + t) | troque o $s$ da primeira pelo da segunda
1 + 3t = 7 - t | $9 - 2 = 7$
4t = 6 \;\Rightarrow\; t = 1,5 | some $t$ e tire 1 dos dois lados
s = 2 + 1,5 = 3,5 | ache o $s$
(1 + 4,5;\; 2 + 1,5) = (5,5;\; 3,5) | o ponto do cruzamento
```

Mas a primeira passa ali em $1,5$ e a segunda, em $3,5$. **Não se encontram.**

> [!nao] Cruzar o trilho não é bater
>
> Usar o mesmo $t$ nas duas responde “colidem?”. Usar $t$ e $s$ responde “os caminhos se cruzam?”. São perguntas diferentes, e o enunciado decide qual é.

## Por que ela é a mais importante

No espaço, a reta não cabe em uma equação só, e a inclinação deixa de fazer sentido. A paramétrica continua igual, com uma linha a mais para o $z$. É por isso que gráficos 3D, robôs e jogos usam **só esta**: um raio de luz é um ponto mais uma direção.

## Treine

**1.** Escreva a reta por $(0, 3)$ na direção $(2, 5)$.

> [!resposta] Ver a resposta
>
> Saída mais $t$ vezes a direção:
>
> $x = 0 + 2t$ e $y = 3 + 5t$.
>
> **$x = 2t$, $y = 3 + 5t$**.

**2.** Em $x = 4 - t$, $y = 1 + 2t$, onde se está em $t = 3$?

> [!resposta] Ver a resposta
>
> Ponha $t = 3$:
>
> $x = 4 - 3 = 1$.
>
> $y = 1 + 2 \cdot 3 = 7$.
>
> Em **$(1, 7)$**.

**3.** Qual é a inclinação dessa reta?

> [!resposta] Ver a resposta
>
> A direção é o que multiplica o $t$: $(-1, 2)$.
>
> $$
> m = \frac{\text{subiu}}{\text{andou}} = \frac{2}{-1}
> $$
>
> **$-2$**.
