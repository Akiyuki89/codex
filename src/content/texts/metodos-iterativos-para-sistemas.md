> [!definicao]
>
> Um **método iterativo** parte de um chute e o melhora repetidas vezes. Em **Jacobi**, de cada equação se isola uma letra:

$$
x_i^{\text{novo}} = \frac{1}{a_{ii}}\left(b_i - \sum_{j \neq i} a_{ij}x_j\right)
$$

> [!analogia] A mesa que balança
>
> Você calça um pé, e outro fica no ar. Calça esse, e o primeiro cede um pouco. Volta, ajusta menos. Em poucas voltas a mesa está firme. Ninguém calculou a altura exata dos quatro calços de uma vez.

```figura
titulo: Uma escada até o cruzamento
plano: -0.6 4.4 -0.6 4.4
altura: igual
passo: Duas equações: 3x + y = 9 e x + 2y = 8. Começamos em (0, 0).
segmento verde: 1.5333 4.4 3.2 -0.6
segmento lilas: -0.6 4.3 4.4 1.8
ponto ambar: 0 0
passo: Ande na horizontal até a primeira reta e na vertical até a segunda.
segmento verde: 1.5333 4.4 3.2 -0.6
segmento lilas: -0.6 4.3 4.4 1.8
segmento ambar: 0 0 3 0
segmento ambar: 3 0 3 2.5
ponto ambar: 3 2.5
passo: De novo, e de novo. Cada degrau é menor que o anterior.
segmento verde: 1.5333 4.4 3.2 -0.6
segmento lilas: -0.6 4.3 4.4 1.8
segmento ambar: 0 0 3 0
segmento ambar: 3 0 3 2.5
segmento ambar: 3 2.5 2.1667 2.5
segmento ambar: 2.1667 2.5 2.1667 2.9167
segmento ambar: 2.1667 2.9167 2.0278 2.9167
ponto ambar: 2 3 | (2, 3) @ 1.5 2.5
```

## Os dois métodos, lado a lado

**$3x + y = 9$, $x + 2y = 8$.** Isole: $x = \frac{9 - y}{3}$, $y = \frac{8 - x}{2}$. Comece em $(0, 0)$.

```conta
Três voltas de Jacobi
x = \frac{9 - 0}{3} = 3, \quad y = \frac{8 - 0}{2} = 4 | volta 1: ponha $(0, 0)$ nas duas fórmulas
x = \frac{9 - 4}{3} \approx 1,67, \quad y = \frac{8 - 3}{2} = 2,5 | volta 2: use os **dois** valores da volta anterior
x = \frac{9 - 2,5}{3} \approx 2,17, \quad y = \frac{8 - 1,67}{2} \approx 3,17 | volta 3: de novo, com $(1,67;\; 2,5)$
```

```conta
Três voltas de Gauss-Seidel
x = \frac{9 - 0}{3} = 3, \quad y = \frac{8 - 3}{2} = 2,5 | volta 1: o $y$ já usa o $x = 3$ que acabou de sair
x = \frac{9 - 2,5}{3} \approx 2,17, \quad y = \frac{8 - 2,17}{2} \approx 2,92 | volta 2: $x$ com o $y$ velho, $y$ com o $x$ novo
x = \frac{9 - 2,92}{3} \approx 2,03, \quad y = \frac{8 - 2,03}{2} \approx 2,99 | volta 3: já está perto de $(2, 3)$
```

| Volta | Jacobi | Gauss-Seidel |
| --- | --- | --- |
| 1 | $(3;\; 4)$ | $(3;\; 2,5)$ |
| 2 | $(1,67;\; 2,5)$ | $(2,17;\; 2,92)$ |
| 3 | $(2,17;\; 3,17)$ | $(2,03;\; 2,99)$ |
| 4 | $(1,94;\; 2,92)$ | $(2,005;\; 2,998)$ |

A resposta é $(2, 3)$. **Gauss-Seidel** usa o $x$ que acabou de sair do forno para calcular o $y$, e costuma ir umas duas vezes mais rápido.

## Quando converge

**Garantido** se a matriz é de [diagonal dominante](/conceitos/circulos-de-gershgorin): em cada linha, o número da diagonal é maior que a soma dos outros. Aqui, $3 > 1$ e $2 > 1$ ✓. Gauss-Seidel também converge sempre em [positivas definidas](/conceitos/matrizes-positivas-definidas).

> [!nao] A ordem das equações importa
>
> Escreva as mesmas duas ao contrário: $x + 2y = 8$ primeiro, isolando $x = 8 - 2y$, e $y = 9 - 3x$. De $(0, 0)$: $(8, 9)$, $(-10, -15)$, $(38, 39)$... **Explode**. Ponha os números grandes na diagonal antes de começar.

## Por que, em uma linha

O erro obedece $\vec{e}_{k+1} = M\vec{e}_k$, com $M$ uma matriz fixa. No exemplo dá para ver:

```conta
O erro de Jacobi, volta a volta
x_{\text{novo}} = \frac{9 - y}{3} \quad\text{e}\quad 2 = \frac{9 - 3}{3} | a conta do método e a mesma conta com a resposta certa
x_{\text{novo}} - 2 = -\frac{y - 3}{3} | subtraia: o 9 cancela
e_x^{\text{novo}} = -\frac{1}{3}e_y, \quad e_y^{\text{novo}} = -\frac{1}{2}e_x | chame de $e$ a distância até a resposta; faça igual para o $y$
e_x^{\text{duas voltas}} = -\tfrac{1}{3} \cdot \left(-\tfrac{1}{2}\right)e_x = \frac{1}{6}e_x | em **duas** voltas, o erro cai para um sexto
```

Em Gauss-Seidel, as duas etapas acontecem na mesma volta: o erro cai para um sexto em **uma**. É por isso que ele foi duas vezes mais rápido. Na ordem trocada do aviso, a conta é $(-2) \cdot (-3) = 6$: o erro cresce 6 vezes a cada duas voltas.

```conta
Por que a diagonal dominante garante
e_i^{\text{novo}} = -\frac{1}{a_{ii}}\sum_{j \neq i} a_{ij}e_j | o mesmo desconto, em uma linha qualquer
\lvert e_i^{\text{novo}}\rvert \leq \frac{\sum_{j \neq i}\lvert a_{ij}\rvert}{\lvert a_{ii}\rvert}\,\max\lvert e_j\rvert | troque cada erro pelo maior deles
\frac{\sum_{j \neq i}\lvert a_{ij}\rvert}{\lvert a_{ii}\rvert} < 1 | é o que a diagonal dominante diz
\text{maior erro novo} < \text{maior erro velho} | encolhe a cada volta, sempre pelo menos no mesmo fator
```

É um [sistema dinâmico](/conceitos/sistemas-dinamicos-discretos): converge se todos os autovalores de $M$ são menores que 1 em módulo. O maior deles é a **velocidade**: $0,9$ é lento, $0,1$ é um foguete.

## Quando parar

Quando $\lVert \vec{b} - A\vec{x} \rVert$ fica pequeno em relação a $\lVert \vec{b} \rVert$. Se os seus dados têm 3 algarismos, não faz sentido buscar 12.

> [!sim] Um bom chute vale muito
>
> Você resolveu ontem um sistema quase igual? Comece da resposta de ontem. A previsão do tempo faz isso a cada hora.

## Onde aparecem

Divida uma chapa de metal em mil quadradinhos. A temperatura de cada um é a **média** dos quatro vizinhos. São mil equações, com cinco números cada. Jacobi, aqui, é: troque cada valor pela média dos vizinhos, e repita. O calor se espalha na tela, e no fim está a resposta. E Jacobi, por só usar valores velhos, pode ser feito por mil processadores **ao mesmo tempo**.

## Treine

**1.** Uma volta de Jacobi, de $(0, 0)$, em $5x + y = 10$, $x + 4y = 8$.

> [!resposta] Ver a resposta
>
> Isole: $x = \frac{10 - y}{5}$ e $y = \frac{8 - x}{4}$.
>
> Com $(0, 0)$: $x = \frac{10}{5} = 2$ e $y = \frac{8}{4} = 2$.
>
> Resultado: **$(2, 2)$**.

**2.** A primeira volta de Gauss-Seidel no mesmo.

> [!resposta] Ver a resposta
>
> $x = \frac{10 - 0}{5} = 2$.
>
> O $y$ já usa esse $x$: $y = \frac{8 - 2}{4} = 1,5$.
>
> Resultado: **$(2;\; 1,5)$**.

**3.** $\begin{pmatrix} 1 & 5 \\ 4 & 1 \end{pmatrix}$: como garantir a convergência?

> [!resposta] Ver a resposta
>
> Como está, $1 < 5$ e $1 < 4$: a diagonal perde nas duas linhas.
>
> **Troque** as linhas: $\begin{pmatrix} 4 & 1 \\ 1 & 5 \end{pmatrix}$, com $4 > 1$ e $5 > 1$.
