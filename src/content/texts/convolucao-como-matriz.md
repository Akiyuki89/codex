> [!definicao]
>
> Na **convolução**, uma lista curta de pesos desliza sobre uma lista longa, e a cada parada se faz uma soma ponderada. É uma [transformação linear](/conceitos/o-que-e-uma-transformacao-linear), logo tem uma **matriz**.

> [!analogia] A lupa sobre o jornal
>
> Você passa uma lupa da esquerda para a direita. A cada posição, só enxerga um pedacinho, e faz com ele **sempre a mesma** coisa: tirar a média, procurar uma mancha. O jornal muda debaixo da lente. A lente, nunca.

```figura
titulo: Alisar com a média de três
plano: 0 11 0 9
altura: 300
eixos: xy
controle: k 2 9 2 1
leitura: na posição {k}, a saída é a média dos três vizinhos
retangulo lilas: k-1.4 0 2.8 9
ponto neutro: 1 2
ponto neutro: 2 5
ponto neutro: 3 2
ponto neutro: 4 5
ponto neutro: 5 8
ponto neutro: 6 5
ponto neutro: 7 8
ponto neutro: 8 5
ponto neutro: 9 2
ponto neutro: 10 5
segmento verde: 2 3 3 4
segmento verde: 3 4 4 5
segmento verde: 4 5 5 6
segmento verde: 5 6 6 7
segmento verde: 6 7 7 6
segmento verde: 7 6 8 5
segmento verde: 8 5 9 4
ponto verde: 2 3
ponto verde: 3 4
ponto verde: 4 5
ponto verde: 5 6
ponto verde: 6 7
ponto verde: 7 6
ponto verde: 8 5
ponto verde: 9 4
```

## A matriz

A média de três, sobre 5 números, é

$$
\frac{1}{3}\begin{pmatrix} 1 & 1 & 1 & 0 & 0 \\ 0 & 1 & 1 & 1 & 0 \\ 0 & 0 & 1 & 1 & 1 \end{pmatrix}
$$

```conta
Aplicar em $(3, 6, 9, 3, 0)$
\tfrac{1}{3}(3 + 6 + 9 + 0 + 0) = 6 | linha 1: só as três primeiras casas contam
\tfrac{1}{3}(0 + 6 + 9 + 3 + 0) = 6 | linha 2: a janela andou uma casa
\tfrac{1}{3}(0 + 0 + 9 + 3 + 0) = 4 | linha 3: andou mais uma
(3, 6, 9, 3, 0) \to (6, 6, 4) | a média de cada trio: a mesma conta da janela deslizando
```

Cada linha é a de cima **empurrada** uma casa. Diagonais constantes: é uma matriz de **Toeplitz**. Em vez de guardar 15 números, guardam-se 3.

## Cada janela, um efeito

| Pesos | Efeito |
| --- | --- |
| $\frac{1}{3}(1, 1, 1)$ | alisa |
| $\frac{1}{4}(1, 2, 1)$ | alisa com cuidado |
| $(-1, 0, 1)$ | mostra onde sobe ou desce |
| $(1, -2, 1)$ | mostra onde dobra |
| $(0, 1, 0)$ | nada |

```conta
Por que $(1, -2, 1)$ mostra onde dobra
b - a | quanto subiu do primeiro para o segundo número
c - b | quanto subiu do segundo para o terceiro
(c - b) - (b - a) | quanto a **subida mudou**: diferença das diferenças
= a - 2b + c | junte os $b$: são os pesos $(1, -2, 1)$
```

Elas são a [primeira e a segunda derivada](/conceitos/o-que-e-a-derivada), versão de lista. Em linha reta, $2, 4, 6$, a segunda dá $2 - 8 + 6 = 0$: não dobra.

### 1. Dados

$3, 3, 3, 8, 8, 8$

### 2. Janela (−1, 1)

$3 - 3 = 0$, $3 - 3 = 0$, $8 - 3 = 5$, $8 - 8 = 0$, $8 - 8 = 0$

### 3. Leia

há uma **borda** entre a terceira e a quarta casa

Em imagens, a janela é um quadradinho, $3 \times 3$, que desliza nas duas direções. Veja [convolução e imagens](/conceitos/convolucao-e-imagens).

> [!nao] Nas pontas falta vizinho
>
> A janela sai do papel. Ou se aceita uma saída mais curta, ou se completa com zeros, ou se repete a borda. Cada escolha muda o resultado perto das pontas.

> [!nao] Virar ou não virar?
>
> Na definição matemática, $(f * g)_n = \sum f_kg_{n-k}$, a janela entra **de trás para a frente**. Em inteligência artificial, quase todos deslizam sem virar, e chamam de convolução assim mesmo. Para janelas simétricas, tanto faz.

## Você já fazia isso: polinômios

$(1 + 2x)(3 + x + 4x^2)$. Os coeficientes do produto são a convolução de $(1, 2)$ com $(3, 1, 4)$:

```conta
Juntar o que tem a mesma potência
x^0:\; 1 \cdot 3 = 3 | só há um jeito de não sobrar $x$
x^1:\; 1 \cdot 1 + 2 \cdot 3 = 7 | o 1 com o $x$, e o $2x$ com o 3
x^2:\; 1 \cdot 4 + 2 \cdot 1 = 6 | o 1 com o $4x^2$, e o $2x$ com o $x$
x^3:\; 2 \cdot 4 = 8 | o $2x$ com o $4x^2$
3 + 7x + 6x^2 + 8x^3 | em cada linha, a soma dos índices é constante: isso é a convolução
```

A multiplicação que você aprendeu na escola também é, antes do “vai um”. Em $12 \times 13$, os algarismos $(1, 2)$ e $(1, 3)$ dão $1$, $3 + 2 = 5$ e $6$: $156$.

E a soma de dois dados: a chance de cada total é a convolução das chances de um dado com as do outro. O total 4 sai de $1 + 3$, $2 + 2$ e $3 + 1$, então a chance é $\frac{1}{6} \cdot \frac{1}{6}$ três vezes: $\frac{3}{36} = \frac{1}{12}$.

## O casamento com Fourier

Se a lista dá a volta (a última casa é vizinha da primeira), a matriz é **circulante**. E acontece algo notável: as ondas de [Fourier](/conceitos/transformada-discreta-de-fourier) são autovetores de **todas** as circulantes. Então

$$
\text{Fourier de } (f * g) = \text{Fourier de } f \;\times\; \text{Fourier de } g
$$

```conta
Por que a onda é autovetor
w_k = \omega^k | uma onda de Fourier: a lista das potências de um número $\omega$ que dá a volta
w_{k+1} = \omega^{k+1} = \omega \cdot w_k | empurrar a onda uma casa é só multiplicá-la por $\omega$
c_0w_k + c_1w_{k+1} + c_2w_{k+2} | uma janela de três pesos, aplicada na onda
= (c_0 + c_1\omega + c_2\omega^2)\,w_k | o $w_k$ sai: o parêntese não depende da posição $k$
\lambda = c_0 + c_1\omega + c_2\omega^2 | a onda saiu inteira, multiplicada por um número
```

**Com a janela $\frac{1}{4}(1, 2, 1)$:** a onda parada $1, 1, 1, 1$ dá $\frac{1}{4}(1 + 2 + 1) = 1$ em todo lugar, e passa intacta. A onda mais rápida, $1, -1, 1, -1$, dá $\frac{1}{4}(1 - 2 + 1) = 0$, e some. É o que “alisar” quer dizer.

Convolver vira multiplicar casa a casa. Com a FFT, uma janela enorme sai quase de graça. É como se aplica o eco de uma catedral em uma gravação.

> [!sim] Por que as redes de imagem a usam
>
> Um gato no canto é tão gato quanto no centro. Uma matriz cheia teria de aprender “gato” em cada lugar. Na convolução, o peso é **o mesmo** em toda parte: aprende-se uma vez.

## Treine

**1.** Aplique $(1, -2, 1)$ em $1, 4, 9, 16$.

> [!resposta] Ver a resposta
>
> $1 - 2 \cdot 4 + 9 = 2$.
>
> $4 - 2 \cdot 9 + 16 = 2$.
>
> Saída: **$2, 2$**. É a segunda diferença dos quadrados, sempre igual.

**2.** Convolução de $(1, 1)$ com $(1, 1)$.

> [!resposta] Ver a resposta
>
> $1 \cdot 1 = 1$; $1 \cdot 1 + 1 \cdot 1 = 2$; $1 \cdot 1 = 1$.
>
> Resultado: **$(1, 2, 1)$**, os coeficientes de $(1 + x)^2 = 1 + 2x + x^2$.

**3.** Matriz de $(1, -1)$ deslizando em 4 números: qual o tamanho?

> [!resposta] Ver a resposta
>
> A janela tem 2 casas e cabe em $4 - 2 + 1 = 3$ posições: 3 linhas.
>
> Cada linha tem 4 números. Tamanho: **$3 \times 4$**.
