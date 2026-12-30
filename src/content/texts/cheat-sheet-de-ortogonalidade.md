> [!definicao]
>
> Uma página de **consulta** para tudo o que envolve ângulo reto.

> [!analogia] O esquadro do pedreiro
>
> Uma ferramenta simples, um triângulo de 90°, e com ela se ergue um prédio. Este submódulo inteiro é um esquadro: medir, endireitar, achar o ponto mais perto.

```figura
titulo: A figura que resolve quase tudo
plano: -0.8 6.4 -1 4
altura: igual
segmento neutro: -0.8 0 6.4 0 | subespaço @ 5.2 -0.5
seta lilas: 0 0 4 3 | b @ 1.8 1.9
seta verde: 0 0 4 0 | projeção @ 2 -0.5
seta ambar: 4 0 4 3 | erro @ 4.7 1.5
```

## Medir

| Quero | Fórmula |
| --- | --- |
| [produto interno](/conceitos/produto-interno) | $\vec{u}^{\,T}\vec{v}$ |
| tamanho | $\sqrt{\langle \vec{v}, \vec{v} \rangle}$ |
| [cosseno](/conceitos/similaridade-do-cosseno) | $\frac{\langle \vec{u}, \vec{v} \rangle}{\lVert \vec{u} \rVert\lVert \vec{v} \rVert}$ |
| [de funções](/conceitos/produto-interno-de-funcoes) | $\int fg\,dx$ |

[Normas](/conceitos/normas-de-vetores): 1 soma módulos; 2 é a régua; $\infty$ é o maior. [Regras](/conceitos/propriedades-do-produto-interno): simétrico, linear, positivo.

## Projetar

| Em | Fórmula |
| --- | --- |
| [um vetor](/conceitos/projecao-de-um-vetor-em-outro) | $\frac{\langle \vec{b}, \vec{u} \rangle}{\langle \vec{u}, \vec{u} \rangle}\vec{u}$ |
| base ortogonal | some as sombras |
| colunas de $Q$ | $QQ^T\vec{b}$ |
| colunas de $A$ | $A(A^TA)^{-1}A^T\vec{b}$ |

- [Projeção](/conceitos/projecao-ortogonal): $P^2 = P$ e $P^T = P$. O resto é $I - P$.
- [Distância](/conceitos/distancia-a-um-subespaco): $\sqrt{\lVert \vec{b} \rVert^2 - \lVert \vec{p} \rVert^2}$.
- [Complemento](/conceitos/complemento-ortogonal): $\dim U + \dim U^\perp = n$.

## Endireitar

- [Gram-Schmidt](/conceitos/processo-de-gram-schmidt): de cada vetor, tire as sombras nos já prontos. No fim, normalize.
- [Matriz ortogonal](/conceitos/matrizes-ortogonais): $Q^{-1} = Q^T$, $\det = \pm 1$, preserva tudo.
- [QR](/conceitos/decomposicao-qr): $A = QR$, com $R = Q^TA$ triangular.
- [Householder](/conceitos/reflexoes-de-householder): $I - 2\frac{\vec{w}\vec{w}^T}{\vec{w}^T\vec{w}}$, com $\vec{w} = \vec{v} - \lVert \vec{v} \rVert\vec{e}_1$.

## Ajustar dados

$$
A^TA\,\hat{x} = A^T\vec{b} \qquad\text{ou}\qquad R\hat{x} = Q^T\vec{b}
$$

| Modelo | Colunas de $A$ |
| --- | --- |
| [reta](/conceitos/ajustar-uma-reta-aos-dados) | $1, x$ |
| [parábola](/conceitos/ajustar-outras-curvas) | $1, x, x^2$ |
| exponencial | $1, x$, com $\ln y$ |

[Ridge](/conceitos/regularizacao-de-minimos-quadrados): $(A^TA + \lambda I)\hat{x} = A^T\vec{b}$.

## Os erros mais caros

> [!nao] Os cinco de sempre
>
> Todos vêm de confiar em um ângulo reto que não existe.

- Somar sombras em base que não é ortogonal.
- Chamar de ortogonal a matriz com colunas que não medem 1.
- Projetar nos vetores originais, no meio do Gram-Schmidt.
- Tentar inverter $A$ quando ela é alta.
- Esquecer de subtrair o ponto quando o plano não passa pela origem.

## Treine

**1.** Projete $(2, 3)$ em $(1, 1)$.

> [!resposta] Ver a resposta
>
> $\frac{5}{2}(1, 1)$.

**2.** $Q$ ortogonal, $\vec{x} \cdot \vec{y} = 4$. Quanto é $Q\vec{x} \cdot Q\vec{y}$?

> [!resposta] Ver a resposta
>
> $4$.

**3.** Mínimos quadrados de $2x = 3$ e $x = 4$.

> [!resposta] Ver a resposta
>
> $\frac{6 + 4}{4 + 1} = 2$.
