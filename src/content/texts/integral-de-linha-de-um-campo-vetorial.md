> [!definicao]
>
> A **integral de linha de um campo** soma, ao longo do caminho, quanto do campo aponta **na direção do movimento**. Se o campo é uma força, isso é o **trabalho**:

$$
\int_C \vec{F} \cdot d\vec{r} = \int_a^b \vec{F}\big(\vec{r}(t)\big) \cdot \vec{r}\,'(t)\, dt
$$

> [!analogia] Pedalar com vento
>
> Vento a favor: ele trabalha **por** você. Vento contra: trabalha **contra**. Vento de lado: nem ajuda nem atrapalha o avanço. Em um passeio com curvas, a cada trecho a situação muda. A integral de linha é o saldo do passeio inteiro.

```figura
titulo: O saldo da força ao longo da curva
plano: -0.3 1.7 -0.25 1.75
altura: igual
marcas: 0.5 0.5
controle: p 0 1 0.6 0.05
leitura: trabalho até aqui: {5*p^3/3}
campo neutro: y 2*x 0.33
curva lilas: x^2 0 1
seta verde: p p^2 p+0.25*p^2 p^2+0.5*p
seta ambar: p p^2 p+0.25 p^2+0.5*p
ponto lilas: p p^2
```

Verde: a força. Âmbar: o movimento. Quanto mais alinhadas, mais trabalho.

## Por que o produto escalar

O **produto escalar** multiplica as partes de mesma direção e soma: $(a, b) \cdot (c, d) = ac + bd$. Ele mede alinhamento:

| Ângulo entre as setas | Produto |
| --- | --- |
| mesma direção | o maior possível |
| 90° | zero |
| direções opostas | negativo |

Empurrar uma mala: só conta a parte da força que vai **para a frente**. A parte para baixo só cansa.

## O roteiro

**$\vec{F} = (y, 2x)$, pela parábola $y = x^2$, de $(0, 0)$ a $(1, 1)$.**

### 1. Percorra

$\vec{r}(t) = (t, t^2)$, $0 \le t \le 1$

### 2. Derive

$\vec{r}\,' = (1, 2t)$

### 3. O campo na curva

$\vec{F} = (t^2, 2t)$

### 4. Produto escalar

$t^2 \cdot 1 + 2t \cdot 2t = 5t^2$

### 5. Integre

$\int_0^1 5t^2\, dt = \frac{5}{3}$

```conta
Os mesmos passos, com o motivo de cada um
x = t \qquad y = t^2 | na parábola, $x$ serve de relógio
\vec{F} = (y,\; 2x) = (t^2,\; 2t) | o campo **nos pontos da curva**: troque $x$ e $y$
\vec{r}\,'(t) = (1,\; 2t) | a direção do movimento
\vec{F} \cdot \vec{r}\,' = t^2 \cdot 1 + 2t \cdot 2t | primeira com primeira, segunda com segunda
= t^2 + 4t^2 = 5t^2 | junte
\int_0^1 5t^2\, dt = \left[\frac{5t^3}{3}\right]_0^1 = \frac{5}{3} | some os empurrões ao longo do caminho
```

## Outro caminho, outro trabalho

As mesmas pontas, o mesmo campo:

| Caminho | Trabalho |
| --- | --- |
| parábola | $\frac{5}{3} \approx 1,67$ |
| reta $y = x$ | $\int_0^1 3t\, dt = 1,5$ |
| direita, depois para cima | $0 + 2 = 2$ |

```conta
Pela reta $y = x$
\vec{r}(t) = (t, t) \Rightarrow \vec{r}\,' = (1, 1) | as duas coordenadas andam juntas
\vec{F} = (t,\; 2t) | $y = t$ na primeira casa e $2x = 2t$ na segunda
\vec{F} \cdot \vec{r}\,' = t + 2t = 3t | produto escalar
\int_0^1 3t\, dt = \left[\frac{3t^2}{2}\right]_0^1 = 1,5 | o trabalho pela reta
```

```conta
Pela esquina: direita e depois para cima
\text{trecho 1: } (t, 0),\; \vec{r}\,' = (1, 0) | no chão, $y = 0$
\vec{F} = (0,\; 2t) \Rightarrow \vec{F} \cdot \vec{r}\,' = 0 | a força é vertical e o movimento é horizontal: nada
\text{trecho 2: } (1, t),\; \vec{r}\,' = (0, 1) | subindo na linha $x = 1$
\vec{F} = (t,\; 2) \Rightarrow \vec{F} \cdot \vec{r}\,' = 2 | só conta a segunda casa
0 + \int_0^1 2\, dt = 2 | some os dois trechos
```

```figura
titulo: Três caminhos, três respostas
plano: -0.3 1.7 -0.25 1.45
altura: igual
marcas: 0.5 0.5
campo neutro: y 2*x 0.33
passo: Pela parábola: 1,67.
curva lilas: x^2 0 1
ponto lilas: 1 1
passo: Pela reta: 1,5.
segmento verde: 0 0 1 1
ponto verde: 1 1
passo: Pela esquina: 2.
segmento ambar: 0 0 1 0
segmento ambar: 1 0 1 1
ponto ambar: 1 1
```

Nos campos [conservativos](/conceitos/campos-conservativos), isso não acontece: todos os caminhos empatam.

## A outra escrita

Com $\vec{F} = (P, Q)$ e $d\vec{r} = (dx, dy)$:

$$
\int_C P\, dx + Q\, dy
$$

É a **mesma** integral. Troque $dx$ por $x'(t)\, dt$ e $dy$ por $y'(t)\, dt$.

```conta
$\int_C y\, dx + 2x\, dy$ na mesma parábola
x = t \Rightarrow dx = dt | derive o $x$
y = t^2 \Rightarrow dy = 2t\, dt | derive o $y$
y\, dx + 2x\, dy = t^2\, dt + 2t \cdot 2t\, dt | troque as quatro letras
= 5t^2\, dt | a mesma função de antes
\int_0^1 5t^2\, dt = \frac{5}{3} | e o mesmo resultado
```

## Propriedades

| Regra | Fórmula |
| --- | --- |
| inverter o sentido | $\int_{-C} = -\int_C$ |
| emendar | $\int_{C_1 + C_2} = \int_{C_1} + \int_{C_2}$ |
| mudar a velocidade | não altera |

```conta
Inverter o sentido, na reta $y = x$
\vec{r}(t) = (1 - t,\; 1 - t) | agora se sai de $(1, 1)$ e se chega a $(0, 0)$
\vec{r}\,' = (-1,\; -1) | o movimento virou ao contrário
\vec{F} = (1 - t,\; 2 - 2t) | o campo é o mesmo em cada lugar
\vec{F} \cdot \vec{r}\,' = -(1 - t) - (2 - 2t) = -3 + 3t | produto escalar
\int_0^1 (-3 + 3t)\, dt = -3 + 1,5 = -1,5 | o oposto de 1,5: o que ajudava passou a atrapalhar
```

**Circulação:** quando a curva é fechada, escreve-se $\oint_C$. Mede quanto o campo **gira junto** com você.

> [!nao] Esquecer o sentido
>
> De $A$ a $B$ e de $B$ a $A$ têm sinais opostos. Na integral [de uma função](/conceitos/integral-de-linha-de-um-campo-escalar), não. Leia no enunciado de onde a curva parte.

> [!nao] Tirar o módulo do r'
>
> Aqui não há módulo. O vetor $\vec{r}\,'$ entra inteiro, com direção.

## Indo mais fundo: por que o avião volta mais rápido

De São Paulo a Lisboa, o voo costuma levar menos tempo do que na volta. Em grande altitude, fora dos trópicos, sopram ventos fortes de **oeste para leste**, as correntes de jato. A favor, o vento soma. Contra, subtrai. As companhias não voam pelo caminho mais **curto** no mapa. Procuram o que tem o melhor saldo de vento, somado ao longo de toda a curva. Às vezes vale voar centenas de quilômetros a mais para pegar uma carona.

É uma pergunta de um tipo novo: não “quanto vale a integral?”, mas “qual **caminho** torna a integral a menor possível?”. Essa pergunta deu origem a uma área inteira, o **cálculo das variações**. Toda a física, da queda da maçã à órbita dos planetas, pode ser escrita nessa forma: a natureza escolhe um caminho especial.

## Treine

**1.** $\vec{F} = (2, 3)$, constante, de $(0, 0)$ a $(4, 1)$ em linha reta.

> [!resposta] Ver a resposta
>
> Percurso $(4t, t)$, com $\vec{r}\,' = (4, 1)$.
>
> $(2, 3) \cdot (4, 1) = 2 \cdot 4 + 3 \cdot 1 = 8 + 3 = 11$, constante.
>
> $\int_0^1 11\, dt$ = **11**.

**2.** $\oint \vec{F} \cdot d\vec{r}$, com $\vec{F} = (-y, x)$, no círculo de raio 1, anti-horário.

> [!resposta] Ver a resposta
>
> Percurso $(\cos t, \operatorname{sen} t)$, com $\vec{r}\,' = (-\operatorname{sen} t, \cos t)$.
>
> Na curva, $\vec{F} = (-y, x) = (-\operatorname{sen} t, \cos t)$: igual ao movimento.
>
> $$
> \vec{F} \cdot \vec{r}\,' = \operatorname{sen}^2 t + \cos^2 t = 1
> $$
>
> $\int_0^{2\pi} 1\, dt$ = **$2\pi$**.

**3.** E no sentido horário?

> [!resposta] Ver a resposta
>
> Inverter o sentido troca o sinal de $\vec{r}\,'$, e portanto do produto: $-1$ em vez de 1.
>
> $\int_0^{2\pi} -1\, dt$ = **$-2\pi$**.
