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

> [!nao] Pizza de 40 não é o dobro da de 20
>
> O diâmetro dobra, a área fica **4 vezes** maior. E uma maquete na escala 1:10 pesa **mil** vezes menos que o prédio, com o mesmo material. É por isso que formiga cai do telhado sem se machucar e elefante não pula: o peso cresce com $k^3$ e a resistência do osso, com $k^2$.

## Direções não mudam

Um segmento e a imagem são **paralelos**. Daí o [teorema da base média](/conceitos/provar-teoremas-com-coordenadas): a homotetia de centro $A$ e razão $\frac{1}{2}$ leva $BC$ ao segmento dos meios, paralelo e com metade do tamanho.

## Achar o centro

Duas figuras de mesma forma e mesma posição, de tamanhos diferentes: ligue os pontos correspondentes. As linhas se encontram no centro.

**$A(1, 1) \to A'(1, 3)$ e $B(3, 1) \to B'(7, 3)$.** $k = \frac{6}{2} = 3$. De $C + 3(A - C) = A'$: $C = \frac{3A - A'}{2} = (1, 0)$.

Duas circunferências de raios diferentes têm **dois** centros de homotetia, um de cada sinal: é onde as tangentes comuns se cruzam.

> [!sim] Zoom no mouse
>
> No mapa, ao rolar a rodinha, o lugar sob o cursor não sai do lugar: ele é o centro. O programa calcula exatamente $C + k(P - C)$. E o olho, a câmera e o projetor são homotetias com centro na lente.

> [!atencao] Duas seguidas
>
> Mesmo centro: as razões multiplicam. Centros diferentes: outra homotetia, de razão $k_1k_2$, com os três centros **alinhados**. Se $k_1k_2 = 1$, sobra uma translação.

## Treine

**1.** $(6, -2)$ com centro na origem e $k = \frac{1}{2}$.

> [!resposta] Ver a resposta
>
> $(3, -1)$.

**2.** Área 5, ampliada com $k = 4$.

> [!resposta] Ver a resposta
>
> $80$.

**3.** $k = -2$, centro $(0, 0)$, ponto $(1, 3)$.

> [!resposta] Ver a resposta
>
> $(-2, -6)$.
