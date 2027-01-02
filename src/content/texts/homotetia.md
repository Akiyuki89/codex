> [!definicao]
>
> A **homotetia** de centro $C$ e razão $k$ leva $P$ a

$$
P' = C + k(P - C)
$$

> [!analogia] A lanterna e o boneco
>
> A lanterna é o centro. Um boneco de papel faz sombra na parede. Se a parede está 3 vezes mais longe que o boneco, a sombra é 3 vezes maior, e **igual** em forma. Cada ponta do boneco está em linha reta com a lanterna e com a própria sombra.

```figura
titulo: Mude a razão
plano: -6 11 -5 8
altura: igual
controle: k -1.5 3 2 0.25
leitura: razão {k}: lados × {abs(k)}, área × {k*k}
poligono neutro: 2 1 3.5 1.2 2.6 2.5
tracejado neutro: 0 0 2*k k
tracejado neutro: 0 0 3.5*k 1.2*k
tracejado neutro: 0 0 2.6*k 2.5*k
poligono verde: 2*k k 3.5*k 1.2*k 2.6*k 2.5*k
ponto ambar: 0 0 | C @ -0.6 -0.6
```

## O que o k faz

| $k$ | Efeito |
| --- | --- |
| $k > 1$ | amplia |
| $0 < k < 1$ | reduz |
| $k = 1$ | nada |
| $k = -1$ | meia-volta |
| $k < 0$ | muda o tamanho e passa para o outro lado |

## Passo a passo

**Amplie $P(4, 3)$ por 3, com centro $C(2, 2)$.**

### 1. Do centro ao ponto

$(2, 1)$

### 2. Multiplique

$(6, 3)$

### 3. Some o centro

$P' = (8, 5)$

> [!nao] Multiplicar as coordenadas direto
>
> $(12, 9)$ é a homotetia com centro na **origem**. O centro muda onde a figura vai parar, embora o tamanho dela seja o mesmo.

## Medidas

Comprimento $\times |k|$. Área $\times k^2$. Volume, no espaço, $\times |k|^3$.

```conta
De onde vem
P' - Q' = C + k(P - C) - C - k(Q - C) | subtraia as duas imagens
P' - Q' = k(P - Q) | o $C$ cancela
P'Q' = |k| \cdot PQ | o tamanho de $k$ vezes um vetor
\text{área} = (|k| \cdot \text{base})(|k| \cdot \text{altura}) | em um retângulo, os dois lados crescem
\text{área} = k^2 \cdot \text{área antiga} | no espaço entra mais um $|k|$
```

> [!nao] Pizza de 40 não é o dobro da de 20
>
> O diâmetro dobra, a área fica **4 vezes** maior. E uma maquete na escala 1:10 pesa **mil** vezes menos que o prédio, com o mesmo material. É por isso que formiga cai do telhado sem se machucar e elefante não pula: o peso cresce com $k^3$ e a resistência do osso, com $k^2$.

```conta
As pizzas
\pi \cdot 10^2 = 100\pi \approx 314 \text{ cm}^2 | diâmetro 20, raio 10
\pi \cdot 20^2 = 400\pi \approx 1257 \text{ cm}^2 | diâmetro 40, raio 20
\frac{400\pi}{100\pi} = 4 = 2^2 | o dobro do tamanho, quatro vezes a comida
```

## Direções não mudam

Um segmento e a imagem são **paralelos**. Daí o [teorema da base média](/conceitos/provar-teoremas-com-coordenadas): a homotetia de centro $A$ e razão $\frac{1}{2}$ leva $BC$ ao segmento dos meios, paralelo e com metade do tamanho.

```conta
A base média sai de graça
M = A + \tfrac{1}{2}(B - A) \qquad N = A + \tfrac{1}{2}(C - A) | os meios são as imagens de $B$ e $C$ com $k = \frac{1}{2}$
N - M = \tfrac{1}{2}(C - A) - \tfrac{1}{2}(B - A) | subtraia
N - M = \tfrac{1}{2}(C - B) | paralelo a $BC$, com **metade** do tamanho
```

## Achar o centro

Duas figuras de mesma forma e mesma posição, de tamanhos diferentes: ligue os pontos correspondentes. As linhas se encontram no centro.

**$A(1, 1) \to A'(1, 3)$ e $B(3, 1) \to B'(7, 3)$.**

```conta
A razão e o centro
AB = 3 - 1 = 2 \qquad A'B' = 7 - 1 = 6 | os dois segmentos são deitados
k = \frac{6}{2} = 3 | quanto cresceu
C + 3(A - C) = A' | a fórmula, com o centro desconhecido
3A - 2C = A' | junte os dois $C$
C = \frac{3A - A'}{2} | isole
C = \frac{(3, 3) - (1, 3)}{2} = (1, 0) | com os números
```

Duas circunferências de raios diferentes têm **dois** centros de homotetia, um de cada sinal: é onde as tangentes comuns se cruzam.

> [!sim] Zoom no mouse
>
> No mapa, ao rolar a rodinha, o lugar sob o cursor não sai do lugar: ele é o centro. O programa calcula exatamente $C + k(P - C)$. E o olho, a câmera e o projetor são homotetias com centro na lente.

> [!atencao] Duas seguidas
>
> Mesmo centro: as razões multiplicam. Centros diferentes: outra homotetia, de razão $k_1k_2$, com os três centros **alinhados**. Se $k_1k_2 = 1$, sobra uma translação.

```conta
Dobrar na origem, depois triplicar com centro em $(4, 0)$
P \to 2P | a primeira
2P \to (4, 0) + 3(2P - (4, 0)) | a segunda, no resultado
= 6P - (8, 0) | razão $2 \cdot 3 = 6$
P = 6P - (8, 0) \;\Rightarrow\; P = (1,6;\; 0) | o centro novo: **alinhado** com $(0, 0)$ e $(4, 0)$
```

## Treine

**1.** $(6, -2)$ com centro na origem e $k = \frac{1}{2}$.

> [!resposta] Ver a resposta
>
> Centro na origem: multiplique direto.
>
> $\frac{1}{2}(6, -2) = (3, -1)$.

**2.** Área 5, ampliada com $k = 4$.

> [!resposta] Ver a resposta
>
> A área multiplica por $k^2 = 16$.
>
> $5 \cdot 16 = 80$.

**3.** $k = -2$, centro $(0, 0)$, ponto $(1, 3)$.

> [!resposta] Ver a resposta
>
> $-2 \cdot (1, 3) = (-2, -6)$.
>
> Do outro lado da origem, com o dobro da distância.
