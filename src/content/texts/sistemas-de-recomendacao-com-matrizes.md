> [!definicao]
>
> Na **fatoração de matrizes**, a tabela de notas $R$ (pessoas $\times$ itens) é aproximada por

$$
R \approx PF^T
$$

$P$ tem uma linha curta por pessoa (o **gosto**) e $F$ uma por filme (o **jeito**). A nota prevista é $\vec{p}_i \cdot \vec{f}_j$.

> [!analogia] O dono da locadora
>
> Ele não decora nota nenhuma. Olha para você e pensa: gosta muito de ação, um pouco de comédia. Olha a prateleira: este é ação pura, aquele é metade e metade. **Combina** os dois e acerta. Ninguém lhe ensinou os gêneros: ele os percebeu de tanto ver o que saía junto.

```figura
titulo: Pessoas e filmes no mesmo mapa
plano: -0.6 5.4 -0.6 5.4
altura: igual
eixos: xy
controle: g 0 90 25 5
leitura: nota prevista: explosões {4.5*cos((g-10)*pi/180)}, risadas {4.5*cos((g-80)*pi/180)}, dupla {4.5*cos((g-45)*pi/180)}
ponto verde: 4.43 0.78 | explosões @ 4.4 0.25
ponto verde: 0.78 4.43 | risadas @ 0.9 4.95
ponto verde: 3.18 3.18 | dupla @ 3.7 3.6
seta ambar: 0 0 3*cos(g*pi/180) 3*sen(g*pi/180)
```

Na horizontal, “ação”; na vertical, “comédia”. A seta é a pessoa.

## Prever uma nota

**Ana: $(2;\; 0,5)$. Filme X: $(2, 1)$. Filme Y: $(0,4;\; 2)$.**

### 1. Ana com X

$2 \cdot 2 + 0,5 \cdot 1 = 4 + 0,5 = 4,5$

### 2. Ana com Y

$2 \cdot 0,4 + 0,5 \cdot 2 = 0,8 + 1 = 1,8$

### 3. Recomende

**X**

## O detalhe que muda tudo: os buracos

A pessoa viu 200 filmes em 20 mil: 99% da tabela é **desconhecida**. A [SVD](/conceitos/decomposicao-em-valores-singulares) comum exige a tabela inteira. Então minimiza-se só onde há nota:

$$
\min_{P, F} \sum_{\text{notas dadas}} \left(r_{ij} - \vec{p}_i \cdot \vec{f}_j\right)^2 + \lambda\left(\lVert \vec{p}_i \rVert^2 + \lVert \vec{f}_j \rVert^2\right)
$$

A multa $\lambda$ é a [regularização](/conceitos/regularizacao-de-minimos-quadrados). Sem ela, quem deu uma nota só teria um gosto inventado.

> [!nao] Buraco não é zero
>
> Encher com zeros diria que todos detestam o que não viram, e o sistema aprenderia a não recomendar **nada** novo.

## Como resolver: um de cada vez

Com $F$ parado, achar cada $\vec{p}_i$ é um [mínimos quadrados](/conceitos/minimos-quadrados) pequeno. Com $P$ parado, o mesmo para cada $\vec{f}_j$. Alterne:

**O passo 2, com números.** Três filmes com jeitos $(1, 0)$, $(1, 1)$ e $(0, 2)$. Uma pessoa deu notas 4, 5 e 2. Qual é o gosto $(p, q)$ dela?

```conta
Achar o gosto de uma pessoa
F = \begin{pmatrix} 1 & 0 \\ 1 & 1 \\ 0 & 2 \end{pmatrix}, \quad \vec{r} = \begin{pmatrix} 4 \\ 5 \\ 2 \end{pmatrix} | só os filmes que ela viu entram na conta
F^TF = \begin{pmatrix} 2 & 1 \\ 1 & 5 \end{pmatrix}, \quad F^T\vec{r} = \begin{pmatrix} 9 \\ 9 \end{pmatrix} | $4 + 5 = 9$ e $5 + 2 \cdot 2 = 9$
2p + q = 9, \quad p + 5q = 9 | as equações normais dos mínimos quadrados
9q = 9 \Rightarrow q = 1 | duas vezes a segunda, menos a primeira
p = 9 - 5 = 4 | de volta na segunda
(1;\; 0,5):\; 4 \cdot 1 + 1 \cdot 0,5 = 4,5 | a nota prevista para um filme que ela **não** viu
```

Conferindo nos vistos: $4 \cdot 1 = 4$, $4 + 1 = 5$ e $1 \cdot 2 = 2$ ✓. Com mais filmes que incógnitas e gente de verdade, as notas não batem exatas, e a conta acha o gosto que erra menos.

### 1. Chute F

números pequenos ao acaso

### 2. Ache P

uma conta por pessoa, todas em paralelo

### 3. Ache F

uma conta por filme

### 4. Repita

umas dez a vinte voltas

## Tirar antes o que é óbvio

Há quem dê 5 para tudo, e há filme de que todos gostam. Separe:

$$
r_{ij} \approx \mu + b_i + c_j + \vec{p}_i \cdot \vec{f}_j
$$

média geral, generosidade da pessoa, fama do filme, e **só então** a combinação. Essas três primeiras parcelas, sozinhas, já explicam boa parte.

```conta
Uma previsão completa
\mu = 3,5 | a média de todas as notas do site
b_i = +0,5 | esta pessoa costuma dar meio ponto a mais que a média
c_j = -0,3 | este filme costuma receber um pouco menos
\vec{p}_i \cdot \vec{f}_j = 0,6 | o gosto dela combina com o filme
3,5 + 0,5 - 0,3 + 0,6 = 4,3 | a nota prevista
```

## Os gêneros aparecem sozinhos

Ninguém disse à conta o que é comédia. Mas, olhando os filmes nas pontas de cada direção de $F$, reconhecem-se temas. É o mesmo milagre das [palavras](/conceitos/palavras-como-vetores): o significado sai de quem anda com quem.

> [!nao] O problema de quem chega
>
> Pessoa nova, sem nota nenhuma: não há como achar $\vec{p}$. É a **partida a frio**. Por isso o aplicativo pergunta do que você gosta logo ao abrir, ou mostra os populares.

> [!nao] Acertar a nota não é recomendar bem
>
> O sistema que só mostra o que você já gosta fecha você em uma bolha. Bons sistemas misturam um pouco de surpresa de propósito.

> [!sim] O prêmio de um milhão
>
> De 2006 a 2009, a Netflix ofereceu um milhão de dólares a quem melhorasse em 10% a previsão das suas notas. Equipes do mundo todo disputaram, e a fatoração de matrizes saiu de lá como a ferramenta padrão da área.

## Treine

**1.** Pessoa $(1, 3)$, filme $(1,5;\; 1)$. Nota prevista?

> [!resposta] Ver a resposta
>
> $1 \cdot 1,5 + 3 \cdot 1 = 1,5 + 3 =$ **$4,5$**.

**2.** Um milhão de pessoas, 20 mil filmes, vetores de 50. Quantos números guardar?

> [!resposta] Ver a resposta
>
> Linhas: $1.000.000 + 20.000 = 1.020.000$. Com 50 números cada, são **51 milhões**.
>
> A tabela cheia teria $1.000.000 \cdot 20.000 = 20$ bilhões.

**3.** Dois filmes com vetores de cosseno $0,98$. O que fazer com isso?

> [!resposta] Ver a resposta
>
> “Quem viu este também gostou de...”
