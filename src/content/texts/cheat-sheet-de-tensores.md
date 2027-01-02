> [!definicao]
>
> Uma página de **consulta** para quando as tabelas têm mais de dois índices, ou quando é preciso derivar por elas.

> [!analogia] O painel do avião
>
> Assusta porque tem muitos mostradores. Cada um, sozinho, é simples. Aqui também: saiba **quantos índices** há e **quais se repetem**, e o resto é aritmética.

```figura
titulo: Os três produtos, pelo tamanho
plano: -0.3 11.4 -1 4.4
altura: igual
eixos: nenhum
retangulo verde: 0 0 1.6 1.6 | ⊙ @ 0.8 2.1
retangulo lilas: 3 0 3.2 3.2 | ⊗ @ 4.6 3.7
retangulo ambar: 7.8 0 1.6 1.6 | AB @ 8.6 2.1
texto neutro: 0.8 -0.6 | 2×2
texto neutro: 4.6 -0.6 | 4×4
texto neutro: 8.6 -0.6 | 2×2
```

## Produtos

| Nome | Formato | Casa |
| --- | --- | --- |
| comum | $(m \times n)(n \times p)$ | $\sum_k a_{ik}b_{kj}$ |
| [Hadamard](/conceitos/produto-de-hadamard) | iguais | $a_{ij}b_{ij}$ |
| [Kronecker](/conceitos/produto-de-kronecker) | qualquer | blocos $a_{ij}B$ |
| [tensorial](/conceitos/produto-tensorial) | vetores | $u_iv_j$ |

[Convolução](/conceitos/convolucao-como-matriz): matriz em que cada linha é a anterior deslocada.

## Índices

- Repetido: **some**. Livre: **fica**.
- $A_{ij}B_{jk}$ é $AB$. $A_{ii}$ é o traço. $x_iA_{ij}x_j$ é a forma quadrática.
- [Ordem](/conceitos/o-que-e-um-tensor): quantos índices. Foto colorida: 3.

## Derivadas

| Função | Derivada |
| --- | --- |
| $\vec{a} \cdot \vec{x}$ | $\vec{a}$ |
| $\vec{x}^{\,T}A\vec{x}$ | $(A + A^T)\vec{x}$ |
| $\lVert A\vec{x} - \vec{b} \rVert^2$ | $2A^T(A\vec{x} - \vec{b})$ |
| $\vec{a}^{\,T}X\vec{b}$, em $X$ | $\vec{a}\,\vec{b}^{\,T}$ |
| $\operatorname{tr}(AX)$, em $X$ | $A^T$ |
| $\ln\det X$ | $(X^{-1})^T$ |

Mais em [derivadas matriciais](/conceitos/derivadas-com-vetores-e-matrizes).

## A volta de uma camada

Para $\vec{y} = A\vec{x}$, sabendo $\vec{g} = \frac{\partial E}{\partial \vec{y}}$:

$$
\frac{\partial E}{\partial \vec{x}} = A^T\vec{g} \qquad \frac{\partial E}{\partial A} = \vec{g}\,\vec{x}^{\,T}
$$

Para função casa a casa: $\sigma'(\vec{x}) \odot \vec{g}$. É a [retropropagação](/conceitos/regra-da-cadeia-com-matrizes).

## Kronecker, de bolso

$(A \otimes B)(C \otimes D) = AC \otimes BD$. Autovalores: todos os produtos. $\operatorname{vec}(AXB) = (B^T \otimes A)\operatorname{vec}(X)$.

## Os erros mais caros

> [!nao] Os cinco de sempre
>
> Quase todos se pegam conferindo formatos.

- Usar Hadamard onde era produto comum.
- Confundir ordem com dimensão.
- Repetir um índice três vezes.
- Esquecer a transposta na volta.
- Trocar a ordem das jacobianas.

## Treine

**1.** $(1, 2, 3) \otimes (1, 1)$: tamanho e posto.

> [!resposta] Ver a resposta
>
> Três números na lateral e dois no topo: **$3 \times 2$**.
>
> As linhas são $(1, 1)$, $(2, 2)$ e $(3, 3)$, todas múltiplas: **posto 1**.

**2.** Derivada de $\lVert \vec{x} \rVert^2 + \vec{a} \cdot \vec{x}$.

> [!resposta] Ver a resposta
>
> Derive cada parcela: $\lVert\vec{x}\rVert^2 \to 2\vec{x}$ e $\vec{a} \cdot \vec{x} \to \vec{a}$.
>
> Soma: **$2\vec{x} + \vec{a}$**.

**3.** $A_{ij}x_jy_i$ em notação de matrizes.

> [!resposta] Ver a resposta
>
> $A_{ij}x_j$ é a casa $i$ de $A\vec{x}$. Com $y_i$ repetindo o $i$, é o produto escalar com $\vec{y}$.
>
> Resultado: **$\vec{y}^{\,T}A\vec{x}$**.
