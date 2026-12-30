> [!definicao]
>
> Um **fractal** é uma figura que continua cheia de detalhe por mais que se amplie. Nos mais simples, cada parte é uma **cópia menor** do todo.

> [!analogia] O brócolis
>
> Quebre um galhinho do brócolis: parece um brócolis inteiro, menor. Quebre um galhinho dele: outro. Uma bola não faz isso: de perto, ela é lisa. Litoral, nuvem, relâmpago, pulmão e raiz são da família do brócolis.

```figura
titulo: A curva de Koch, passo a passo
plano: -0.4 9.4 -1 4
altura: igual
eixos: nenhum
passo: Um segmento de tamanho 9.
segmento verde: 0 0 9 0
passo: Troque o terço do meio por dois lados de triângulo: 4 pedaços de 3.
segmento verde: 0 0 3 0
segmento verde: 3 0 4.5 2.598
segmento verde: 4.5 2.598 6 0
segmento verde: 6 0 9 0
passo: Faça o mesmo em cada pedaço: 16 de tamanho 1.
segmento verde: 0 0 1 0
segmento verde: 1 0 1.5 0.866
segmento verde: 1.5 0.866 2 0
segmento verde: 2 0 3 0
segmento verde: 3 0 3.5 0.866
segmento verde: 3.5 0.866 3 1.732
segmento verde: 3 1.732 4 1.732
segmento verde: 4 1.732 4.5 2.598
segmento verde: 4.5 2.598 5 1.732
segmento verde: 5 1.732 6 1.732
segmento verde: 6 1.732 5.5 0.866
segmento verde: 5.5 0.866 6 0
segmento verde: 6 0 7 0
segmento verde: 7 0 7.5 0.866
segmento verde: 7.5 0.866 8 0
segmento verde: 8 0 9 0
passo: E de novo, para sempre: 64 pedaços.
segmento verde: 0 0 0.333 0
segmento verde: 0.333 0 0.5 0.289
segmento verde: 0.5 0.289 0.667 0
segmento verde: 0.667 0 1 0
segmento verde: 1 0 1.167 0.289
segmento verde: 1.167 0.289 1 0.577
segmento verde: 1 0.577 1.333 0.577
segmento verde: 1.333 0.577 1.5 0.866
segmento verde: 1.5 0.866 1.667 0.577
segmento verde: 1.667 0.577 2 0.577
segmento verde: 2 0.577 1.833 0.289
segmento verde: 1.833 0.289 2 0
segmento verde: 2 0 2.333 0
segmento verde: 2.333 0 2.5 0.289
segmento verde: 2.5 0.289 2.667 0
segmento verde: 2.667 0 3 0
segmento verde: 3 0 3.167 0.289
segmento verde: 3.167 0.289 3 0.577
segmento verde: 3 0.577 3.333 0.577
segmento verde: 3.333 0.577 3.5 0.866
segmento verde: 3.5 0.866 3.333 1.155
segmento verde: 3.333 1.155 3 1.155
segmento verde: 3 1.155 3.167 1.443
segmento verde: 3.167 1.443 3 1.732
segmento verde: 3 1.732 3.333 1.732
segmento verde: 3.333 1.732 3.5 2.021
segmento verde: 3.5 2.021 3.667 1.732
segmento verde: 3.667 1.732 4 1.732
segmento verde: 4 1.732 4.167 2.021
segmento verde: 4.167 2.021 4 2.309
segmento verde: 4 2.309 4.333 2.309
segmento verde: 4.333 2.309 4.5 2.598
segmento verde: 4.5 2.598 4.667 2.309
segmento verde: 4.667 2.309 5 2.309
segmento verde: 5 2.309 4.833 2.021
segmento verde: 4.833 2.021 5 1.732
segmento verde: 5 1.732 5.333 1.732
segmento verde: 5.333 1.732 5.5 2.021
segmento verde: 5.5 2.021 5.667 1.732
segmento verde: 5.667 1.732 6 1.732
segmento verde: 6 1.732 5.833 1.443
segmento verde: 5.833 1.443 6 1.155
segmento verde: 6 1.155 5.667 1.155
segmento verde: 5.667 1.155 5.5 0.866
segmento verde: 5.5 0.866 5.667 0.577
segmento verde: 5.667 0.577 6 0.577
segmento verde: 6 0.577 5.833 0.289
segmento verde: 5.833 0.289 6 0
segmento verde: 6 0 6.333 0
segmento verde: 6.333 0 6.5 0.289
segmento verde: 6.5 0.289 6.667 0
segmento verde: 6.667 0 7 0
segmento verde: 7 0 7.167 0.289
segmento verde: 7.167 0.289 7 0.577
segmento verde: 7 0.577 7.333 0.577
segmento verde: 7.333 0.577 7.5 0.866
segmento verde: 7.5 0.866 7.667 0.577
segmento verde: 7.667 0.577 8 0.577
segmento verde: 8 0.577 7.833 0.289
segmento verde: 7.833 0.289 8 0
segmento verde: 8 0 8.333 0
segmento verde: 8.333 0 8.5 0.289
segmento verde: 8.5 0.289 8.667 0
segmento verde: 8.667 0 9 0
```

## Comprimento infinito

A cada passo, 4 pedaços de um terço: o comprimento multiplica por $\frac{4}{3}$.

### 1. Começo

$9$

### 2. Depois de 3 passos

$9 \cdot \left(\frac{4}{3}\right)^3 \approx 21,3$

### 3. Depois de 100

uns 28 trilhões

### 4. Sem parar

infinito

E tudo isso cabe na mesma figura de 9 por 2,6. Juntando três delas em volta de um triângulo, sai o **floco de neve**, com contorno infinito e área finita: $\frac{8}{5}$ da do triângulo. A área é uma [série geométrica](/conceitos/serie-geometrica) que converge.

## Uma dimensão quebrada

Reduza por 3 e conte quantas cópias formam o todo.

| Figura | Cópias | Dimensão |
| --- | --- | --- |
| segmento | $3$ | 1 |
| quadrado | $3^2 = 9$ | 2 |
| cubo | $3^3 = 27$ | 3 |
| Koch | $4$ | **1,26** |

A dimensão é o expoente:

$$
d = \frac{\ln(\text{cópias})}{\ln(\text{redução})}
$$

Koch: $\frac{\ln 4}{\ln 3} \approx 1,26$. Mais que uma linha, menos que uma superfície.

O **triângulo de Sierpinski**, em que se tira o do meio para sempre, tem 3 cópias com redução 2: dimensão $1,58$ e área **zero**.

```figura
titulo: Sierpinski
plano: -0.6 8.6 -0.6 7.4
altura: igual
eixos: nenhum
passo: Tire o triângulo do meio.
poligono verde: 0 0 4 0 2 3.464
poligono verde: 4 0 8 0 6 3.464
poligono verde: 2 3.464 6 3.464 4 6.928
passo: De cada um dos três, tire o do meio.
poligono verde: 0 0 2 0 1 1.732
poligono verde: 2 0 4 0 3 1.732
poligono verde: 1 1.732 3 1.732 2 3.464
poligono verde: 4 0 6 0 5 1.732
poligono verde: 6 0 8 0 7 1.732
poligono verde: 5 1.732 7 1.732 6 3.464
poligono verde: 2 3.464 4 3.464 3 5.196
poligono verde: 4 3.464 6 3.464 5 5.196
poligono verde: 3 5.196 5 5.196 4 6.928
passo: E assim por diante.
poligono verde: 0 0 1 0 0.5 0.866
poligono verde: 1 0 2 0 1.5 0.866
poligono verde: 0.5 0.866 1.5 0.866 1 1.732
poligono verde: 2 0 3 0 2.5 0.866
poligono verde: 3 0 4 0 3.5 0.866
poligono verde: 2.5 0.866 3.5 0.866 3 1.732
poligono verde: 1 1.732 2 1.732 1.5 2.598
poligono verde: 2 1.732 3 1.732 2.5 2.598
poligono verde: 1.5 2.598 2.5 2.598 2 3.464
poligono verde: 4 0 5 0 4.5 0.866
poligono verde: 5 0 6 0 5.5 0.866
poligono verde: 4.5 0.866 5.5 0.866 5 1.732
poligono verde: 6 0 7 0 6.5 0.866
poligono verde: 7 0 8 0 7.5 0.866
poligono verde: 6.5 0.866 7.5 0.866 7 1.732
poligono verde: 5 1.732 6 1.732 5.5 2.598
poligono verde: 6 1.732 7 1.732 6.5 2.598
poligono verde: 5.5 2.598 6.5 2.598 6 3.464
poligono verde: 2 3.464 3 3.464 2.5 4.33
poligono verde: 3 3.464 4 3.464 3.5 4.33
poligono verde: 2.5 4.33 3.5 4.33 3 5.196
poligono verde: 4 3.464 5 3.464 4.5 4.33
poligono verde: 5 3.464 6 3.464 5.5 4.33
poligono verde: 4.5 4.33 5.5 4.33 5 5.196
poligono verde: 3 5.196 4 5.196 3.5 6.062
poligono verde: 4 5.196 5 5.196 4.5 6.062
poligono verde: 3.5 6.062 4.5 6.062 4 6.928
```

## Quanto mede o litoral?

Com uma régua de 100 km, um número. Com uma de 1 km, bem mais, porque você entra nas baías. Com uma de 1 cm, muito mais. **Não existe** “o” comprimento: ele depende da régua. Foi a pergunta de Mandelbrot em 1967. O que se pode dar é a dimensão: a costa da Grã-Bretanha tem uns 1,25; a da África do Sul, lisa, 1,02.

> [!nao] Fractal não é só coisa infinita
>
> Na natureza, a cópia para em algum tamanho: o brócolis tem três ou quatro níveis. O fractal exato é uma ideia, como a reta sem espessura.

## Mandelbrot

Escolha um [número complexo](/conceitos/numeros-complexos) $c$. Comece em $z = 0$ e repita

$$
z \to z^2 + c
$$

Se $z$ nunca foge para longe, pinte $c$ de preto.

- $c = -1$: $0, -1, 0, -1, \dots$ Fica. **Dentro**.
- $c = 1$: $0, 1, 2, 5, 26, \dots$ Foge. **Fora**.

Essa regra de meia linha desenha uma [cardioide](/conceitos/cardioide-e-limacons) cercada de bolas, filamentos e cópias de si mesma, sem fim. A **borda** é tão enrugada que tem dimensão 2, a máxima possível no plano.

> [!sim] Para que serve
>
> Antenas de celular em forma de fractal captam várias frequências em pouco espaço. Montanhas, nuvens e árvores de filmes são geradas com poucas regras repetidas. O pulmão usa a ideia para pôr perto de cem metros quadrados dentro do peito.

## Treine

**1.** Comprimento da curva de Koch no passo 2, começando em 9.

> [!resposta] Ver a resposta
>
> $16$.

**2.** 8 cópias com redução 3 (o tapete de Sierpinski). Dimensão?

> [!resposta] Ver a resposta
>
> $\frac{\ln 8}{\ln 3} \approx 1,89$.

**3.** $c = -2$ está no conjunto de Mandelbrot?

> [!resposta] Ver a resposta
>
> $0, -2, 2, 2, 2, \dots$: **sim**, na pontinha.
