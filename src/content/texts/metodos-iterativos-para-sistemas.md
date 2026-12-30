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

O erro obedece $\vec{e}_{k+1} = M\vec{e}_k$, com $M$ uma matriz fixa. É um [sistema dinâmico](/conceitos/sistemas-dinamicos-discretos): converge se todos os autovalores de $M$ são menores que 1 em módulo. O maior deles é a **velocidade**: $0,9$ é lento, $0,1$ é um foguete.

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
> $(2, 2)$.

**2.** A primeira volta de Gauss-Seidel no mesmo.

> [!resposta] Ver a resposta
>
> $x = 2$, $y = \frac{8 - 2}{4} = 1,5$.

**3.** $\begin{pmatrix} 1 & 5 \\ 4 & 1 \end{pmatrix}$: como garantir a convergência?

> [!resposta] Ver a resposta
>
> **Troque** as linhas: $4 > 1$ e $5 > 1$.
