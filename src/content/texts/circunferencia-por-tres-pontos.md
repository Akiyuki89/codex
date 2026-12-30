> [!definicao]
>
> Por três pontos **não alinhados** passa **uma única** circunferência. O centro dela está à mesma distância dos três.

> [!analogia] O prato quebrado
>
> O arqueólogo acha um caco da borda de um prato antigo. Só um pedaço da curva. Ele marca **três pontos** na borda, traça duas linhas e descobre o centro e o tamanho do prato inteiro. Três pontos bastam: o resto do prato está escondido neles.

```figura
titulo: Do caco ao prato
plano: -1.4 7.4 -2.6 5
altura: igual
passo: Três pontos na borda.
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
passo: A mediatriz de A e B: tanto faz para os dois.
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
segmento neutro: 0 0 6 0
segmento verde: 3 -2.4 3 4.8
passo: A mediatriz de A e C corta a primeira no centro.
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
segmento verde: 3 -2.4 3 4.8
segmento neutro: 0 0 2 4
segmento lilas: -1.2 3.1 7.2 -1.1
ponto erro: 3 1
passo: Mesmo raio para os três: o prato inteiro.
circulo verde: 3 1 raiz(10)
ponto ambar: 0 0 | A @ -0.4 0.4
ponto ambar: 6 0 | B @ 6.4 0.4
ponto ambar: 2 4 | C @ 1.7 4.5
ponto erro: 3 1
```

## Com as mediatrizes

**$A = (0, 0)$, $B = (6, 0)$, $C = (2, 4)$.**

### 1. Mediatriz de AB

$x = 3$

### 2. Mediatriz de AC

$x + 2y = 5$

### 3. Cruze

centro $(3, 1)$

### 4. Raio

$r^2 = 9 + 1 = 10$

$$
(x - 3)^2 + (y - 1)^2 = 10
$$

Teste $C$: $1 + 9 = 10$. Certo.

A [mediatriz](/conceitos/mediatriz-e-bissetriz) reúne quem está à mesma distância de dois pontos. No cruzamento de duas delas, está-se à mesma distância dos **três**. A terceira mediatriz passa ali também, de graça.

## Com a equação geral

Ponha cada ponto em $x^2 + y^2 + Dx + Ey + F = 0$:

- $A$: $F = 0$;
- $B$: $36 + 6D + F = 0$, então $D = -6$;
- $C$: $20 + 2D + 4E + F = 0$, então $E = -2$.

Deu $x^2 + y^2 - 6x - 2y = 0$: a mesma. As contas são de **primeiro grau**, e por isso é o caminho preferido dos programas.

> [!sim] Comece subtraindo
>
> Se nenhum ponto for a origem, subtraia as equações duas a duas. O $F$ some, e sobram só $D$ e $E$.

## E se estiverem alinhados?

As mediatrizes ficam **paralelas** e nunca se cruzam. Não há círculo. Aproximando três pontos de uma linha reta, o centro foge para longe e o raio cresce sem parar: a reta é como um círculo de raio infinito.

> [!nao] Quase alinhados é armadilha
>
> Com três pontos quase em linha, um erro de um milímetro na medida muda o raio em metros. O arqueólogo escolhe três pontos **bem afastados** na borda.

## O triângulo retângulo

Se o triângulo tem ângulo reto, o centro é o **meio da hipotenusa**, e a hipotenusa é o diâmetro. Com $(0, 0)$, $(6, 0)$ e $(0, 8)$: centro $(3, 4)$ e raio 5.

O contrário também vale: de qualquer ponto de uma meia circunferência, vê-se o diâmetro em ângulo **reto**. É o teorema de Tales sobre o semicírculo, conhecido há 2.500 anos.

## Por fora e por dentro

| | Circunscrita | Inscrita |
| --- | --- | --- |
| Toca | os vértices | os lados |
| Centro | mediatrizes | bissetrizes |
| Nome do centro | circuncentro | incentro |
| Raio | $\frac{abc}{4 \cdot \text{Área}}$ | $\frac{2 \cdot \text{Área}}{a + b + c}$ |

$a$, $b$ e $c$ são os lados. No triângulo 6, 8, 10, de área 24: por fora, $\frac{480}{96} = 5$; por dentro, $\frac{48}{24} = 2$.

## Indo mais fundo

Unir uma nuvem de pontos em triângulos, de modo que o círculo de cada triângulo **não tenha** outro ponto dentro, produz os triângulos menos espichados possíveis. Chama-se triangulação de **Delaunay**. Ela monta terrenos de jogos, mapas de altitude e malhas de engenharia. A pergunta que o programa repete milhões de vezes é a deste artigo: este ponto está dentro do círculo daqueles três?

## Treine

**1.** Círculo por $(0, 0)$, $(4, 0)$, $(0, 2)$.

> [!resposta] Ver a resposta
>
> Ângulo reto na origem: centro $(2, 1)$, $r^2 = 5$.

**2.** Existe círculo por $(0, 0)$, $(1, 2)$, $(3, 6)$?

> [!resposta] Ver a resposta
>
> $1 \cdot 6 - 2 \cdot 3 = 0$: alinhados. **Não.**

**3.** Raio do círculo por fora do triângulo 3, 4, 5.

> [!resposta] Ver a resposta
>
> Metade da hipotenusa: $2,5$.
