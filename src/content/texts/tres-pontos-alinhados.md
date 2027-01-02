> [!definicao]
>
> Os pontos $A$, $B$ e $C$ estão **alinhados**, ou são **colineares**, quando ficam na mesma reta. Com $\vec{u} = B - A = (a, b)$ e $\vec{v} = C - A = (c, d)$, isso acontece exatamente quando

$$
ad - bc = 0
$$

> [!analogia] O fotógrafo da fila
>
> Para saber se a fila está reta, o professor olha de uma ponta e confere se um aluno **tampa** o outro. Se alguém aparece para o lado, a fila está torta. A conta faz esse olhar: ela mede quanto o terceiro ponto “sai” da linha dos outros dois. Zero é tampado.

```figura
titulo: O triângulo que murcha
plano: -0.6 7.6 -0.6 6.4
altura: igual
controle: c 1 6 5 0.5
leitura: C = (4, {c})   área = {abs(6*(c-1)-3*3)/2}
tracejado neutro: -0.4 0.3 7.4 4.2
poligono verde: 1 1 7 4 4 c
ponto neutro: 1 1 | A @ 0.7 1.6
ponto neutro: 7 4 | B @ 7.2 4.6
ponto ambar: 4 c | C @ 4 c+0.6
```

Arraste até $C$ encostar na linha tracejada, em $c = 2,5$. O triângulo fica sem recheio: área **zero**.

## Passo a passo

**$A = (1, 2)$, $B = (3, 5)$ e $C = (7, 11)$ estão alinhados?**

### 1. A seta de A a B

$\vec{u} = (2, 3)$

### 2. A seta de A a C

$\vec{v} = (6, 9)$

### 3. Em xis

$2 \cdot 9 - 3 \cdot 6 = 0$

### 4. Leia

Zero: **alinhados**

Dava para ver de outro jeito: $(6, 9)$ é $3 \times (2, 3)$. As duas setas apontam para o **mesmo lado**, e saem do mesmo ponto. Só podem estar na mesma reta.

## De onde vem a conta em xis

Há dois caminhos, e os dois chegam ao mesmo lugar. O primeiro: a [área do triângulo](/conceitos/area-de-triangulo-por-coordenadas) é $\frac{|ad - bc|}{2}$, e três pontos em linha não fecham triângulo nenhum, então a área é zero. O segundo usa as setas:

```conta
Setas na mesma linha são uma vezes um número
\vec{v} = k\,\vec{u} | alinhados: a seta até $C$ é a seta até $B$, esticada $k$ vezes
c = k a \qquad d = k b | isso vale para cada coordenada
ad - bc = a \cdot kb - b \cdot ka | ponha $d = kb$ e $c = ka$ na conta em xis
= kab - kab = 0 | as duas parcelas são a mesma: cancelam
```

Com os números de cima, $k = 3$: $c = 3 \cdot 2 = 6$ e $d = 3 \cdot 3 = 9$. A conta é $2 \cdot 9 - 3 \cdot 6 = 18 - 18 = 0$.

## O outro jeito: comparar a subida

De $A$ a $B$, sobe-se $3$ a cada $2$ de lado. De $B$ a $C$, sobe-se $6$ a cada $4$. É a mesma [inclinação](/conceitos/inclinacao-e-coeficiente-angular):

$$
\frac{5 - 2}{3 - 1} = \frac{11 - 5}{7 - 3} = \frac{3}{2}
$$

| Método | Bom | Cuidado |
| --- | --- | --- |
| xis | nunca divide | confira os sinais |
| inclinação | fácil de enxergar | reta em pé divide por zero |

> [!nao] A reta em pé
>
> Em $(2, 1)$, $(2, 5)$, $(2, 9)$, a inclinação vira divisão por zero, e muita gente responde “não existe, então não estão alinhados”. **Estão**: todos têm $x = 2$. A conta em xis não tem esse buraco.

## Achar o valor que alinha

**Para que $k$ os pontos $(0, 1)$, $(2, 5)$ e $(5, k)$ ficam alinhados?**

```conta
Achar o $k$
\vec{u} = (2 - 0,\; 5 - 1) = (2, 4) | a seta do primeiro ponto ao segundo
\vec{v} = (5 - 0,\; k - 1) = (5, k - 1) | a seta do primeiro ponto ao terceiro
2(k - 1) - 4 \cdot 5 = 0 | a conta em xis tem de dar zero
2k - 2 - 20 = 0 | abra o parêntese
2k = 22 | passe o $-22$ para a direita
k = 11 | divida por 2
```

Confira pela subida: de $(0, 1)$ a $(2, 5)$, são $4$ em $2$, ou $2$ por passo. De $(2, 5)$ a $(5, 11)$, são $6$ em $3$, ou $2$ por passo. Igual.

> [!sim] Se não der zero, há triângulo
>
> “Existe um triângulo com estes vértices?” é a mesma pergunta, ao contrário. Diferente de zero: existe.

## De que lado está?

O valor em xis não serve só para dizer sim ou não. O **sinal** diz de que lado da linha $AB$ o ponto $C$ está:

- **positivo:** à **esquerda** de quem anda de $A$ para $B$;
- **negativo:** à **direita**;
- **zero:** em cima da linha.

```conta
De que lado de $A = (0, 0) \to B = (4, 0)$?
C = (1, 3): \quad 4 \cdot 3 - 0 \cdot 1 = 12 | positivo: $C$ está à **esquerda**, acima da linha
C = (1, -2): \quad 4 \cdot (-2) - 0 \cdot 1 = -8 | negativo: à **direita**, abaixo da linha
C = (7, 0): \quad 4 \cdot 0 - 0 \cdot 7 = 0 | zero: em cima da linha
```

Um jogo usa isso para saber se você passou da linha de chegada. Um mapa usa para saber se deve dizer “vire à esquerda”.

## Quase alinhado

Com medidas reais, o resultado quase nunca é zero exato: sai $0,0003$. Então se combina uma **tolerância**, um limite abaixo do qual se aceita. Em um programa, comparar com zero exato é erro de principiante, porque o computador arredonda as casas decimais.

> [!atencao] Zero depende do tamanho
>
> O valor em xis é uma área, então cresce com o desenho. Para julgar se “0,5 é pouco”, divida pelo comprimento de $AB$: o resultado é a **distância** do ponto até a linha, e essa você sabe avaliar.

```conta
De xis para distância
\text{xis} = \text{base} \times \text{altura} | é a área do paralelogramo das duas setas
\text{altura} = \frac{\text{xis}}{\text{base}} | a base é o comprimento de $AB$; a altura é a distância até a linha
\frac{0,5}{100} = 0,005 | em um segmento de 100 metros, xis 0,5 é meio centímetro
\frac{0,5}{1} = 0,5 | em um de 1 metro, é meio metro: bem torto
```

## Treine

**1.** $(0, 0)$, $(3, 4)$, $(6, 8)$ estão alinhados?

> [!resposta] Ver a resposta
>
> As setas que saem de $(0, 0)$ são $(3, 4)$ e $(6, 8)$.
>
> $$
> 3 \cdot 8 - 4 \cdot 6 = 24 - 24 = 0
> $$
>
> Deu zero: **sim**, estão alinhados.

**2.** $(1, 1)$, $(4, 3)$, $(8, 6)$ estão alinhados?

> [!resposta] Ver a resposta
>
> $\vec{u} = (4 - 1,\; 3 - 1) = (3, 2)$ e $\vec{v} = (8 - 1,\; 6 - 1) = (7, 5)$.
>
> $$
> 3 \cdot 5 - 2 \cdot 7 = 15 - 14 = 1
> $$
>
> Não deu zero: **não** estão alinhados, mas quase.

**3.** Ache $k$ para alinhar $(1, 3)$, $(3, 7)$, $(k, 13)$.

> [!resposta] Ver a resposta
>
> $\vec{u} = (3 - 1,\; 7 - 3) = (2, 4)$ e $\vec{v} = (k - 1,\; 13 - 3) = (k - 1,\; 10)$.
>
> $$
> 2 \cdot 10 - 4(k - 1) = 0
> $$
>
> Abra: $20 - 4k + 4 = 0$, então $4k = 24$.
>
> **$k = 6$**.
