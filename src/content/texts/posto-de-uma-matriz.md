> [!definicao]
>
> O **posto** de $A$ é o número de **pivôs** da escada. É também a dimensão do [espaço coluna](/conceitos/espaco-coluna-e-espaco-linha) **e** a do espaço linha.

> [!analogia] Quantas opiniões há na mesa?
>
> Dez pessoas na reunião. Sete repetem o chefe. Duas repetem a gerente. Uma diz a média dos dois. São dez vozes e **duas** opiniões. O posto não conta as vozes: conta as opiniões.

```figura
titulo: O mesmo tamanho, postos diferentes
plano: -3.4 4 -2.6 3.4
altura: igual
eixos: nenhum
passo: Posto 3: as colunas alcançam o espaço todo.
eixos3 neutro: 3 3 2.6
seta3 verde: 0 0 0 1.8 0.3 0.2
seta3 lilas: 0 0 0 0.3 2 0.3
seta3 ambar: 0 0 0 0.2 0.4 2
passo: Posto 2: as três caem em um plano.
eixos3 neutro: 3 3 2.6
superficie3 neutro: u v 0.1*u+0.15*v -2.2 2.2 -2.2 2.2
seta3 verde: 0 0 0 1.8 0.2 0.21
seta3 lilas: 0 0 0 0.3 2 0.33
seta3 ambar: 0 0 0 1.4 -1.6 -0.1
passo: Posto 1: as três na mesma reta.
eixos3 neutro: 3 3 2.6
segmento3 neutro: 1.5 -2.5 -1 -1.5 2.5 1
seta3 verde: 0 0 0 -1.2 2 0.8
seta3 lilas: 0 0 0 -0.6 1 0.4
seta3 ambar: 0 0 0 0.9 -1.5 -0.6
```

## Calcular

**$\begin{pmatrix} 1 & 2 & 3 \\ 2 & 5 & 8 \\ 1 & 3 & 5 \end{pmatrix}$.**

### 1. Limpe a coluna 1

$0\;1\;2$ e $0\;1\;2$

### 2. Limpe a coluna 2

$0\;0\;0$

### 3. Conte

Dois pivôs: posto **2**

A linha 3 era a 2 menos a 1. Três equações, duas informações.

## Limites

- O posto nunca passa do **menor** lado: em uma $3 \times 100$, no máximo 3.
- Quando chega ao máximo, a matriz tem **posto completo**.
- $\text{posto}(A^T) = \text{posto}(A)$.
- $\text{posto}(AB)$ não passa do posto de nenhuma das duas: uma máquina não recupera o que a anterior perdeu.

> [!nao] Linhas não nulas da original não servem
>
> A matriz do exemplo não tem linha zero, e o posto não é 3. É preciso **escalonar** antes de contar.

## O que ele diz sobre o sistema

$A$ é $m \times n$, com $n$ letras. Chame de $r$ o posto:

| Situação | $A\vec{x} = \vec{b}$ |
| --- | --- |
| $r = n$ | no máximo uma solução |
| $r = m$ | sempre há solução |
| $r = m = n$ | exatamente uma |
| $r < n$ | nenhuma ou infinitas |

E o teorema de [Rouché-Capelli](/conceitos/quantas-solucoes-tem-um-sistema): há solução quando juntar $\vec{b}$ à matriz **não aumenta** o posto.

## Posto 1: linha vezes coluna

Toda matriz de posto 1 é uma coluna vezes uma linha:

$$
\begin{pmatrix} 2 \\ 1 \\ 3 \end{pmatrix}\begin{pmatrix} 1 & 4 & 5 \end{pmatrix} = \begin{pmatrix} 2 & 8 & 10 \\ 1 & 4 & 5 \\ 3 & 12 & 15 \end{pmatrix}
$$

Nove números feitos de seis. A tabuada é assim: posto 1.

Em uma matriz $1000 \times 1000$ de posto 1, um **milhão** de números cabe em **dois mil**. E uma de posto 20 cabe em 40 mil. É a ideia por trás de [comprimir imagens](/conceitos/comprimir-imagem-com-svd) e de ajustar grandes modelos de linguagem mudando poucos números.

## Na vida real, quase

> [!atencao] Posto e ruído
>
> Meça de novo a matriz do exemplo, com pequenos erros: $5,001$ no lugar de $5$. O posto exato vira 3. A **informação** continua sendo 2. Na prática se conta quantas direções são grandes e quantas são só ruído, com os [valores singulares](/conceitos/decomposicao-em-valores-singulares).

## Treine

**1.** Posto de $\begin{pmatrix} 1 & 2 & 3 \\ 2 & 4 & 6 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $1$: a segunda linha é o dobro.

**2.** Maior posto possível de uma $4 \times 7$.

> [!resposta] Ver a resposta
>
> $4$.

**3.** Posto da identidade de tamanho 5.

> [!resposta] Ver a resposta
>
> $5$: completo.
