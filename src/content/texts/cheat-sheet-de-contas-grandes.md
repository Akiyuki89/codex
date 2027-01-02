> [!definicao]
>
> Uma página de **consulta** para quando a matriz é grande demais para o papel.

> [!analogia] Cozinhar para dez mil
>
> A receita é a mesma do jantar de quatro. O que muda é tudo em volta: a ordem, o desperdício, o que se faz ao mesmo tempo, e o cuidado para um erro pequeno não se repetir dez mil vezes.

```figura
titulo: Dois jeitos de chegar
plano: 0 10 0 6
altura: 260
eixos: nenhum
seta neutro: 0.6 0.6 9.6 0.6 | tempo @ 9 1.1
seta neutro: 0.6 0.6 0.6 5.6 | erro @ 1.3 5.4
segmento lilas: 0.6 4.6 7 4.6
segmento lilas: 7 4.6 7 0.8
curva ambar: 0.8+3.8*exp(-0.55*(x-0.6))
texto lilas: 6.2 5.1 | direto
texto ambar: 3.6 2.3 | iterativo
```

O **direto** só dá resposta no fim, e exata. O **iterativo** melhora aos poucos, e você para quando quiser.

## Erros

- 16 algarismos por número. [Subtrair quase iguais](/conceitos/erros-de-arredondamento) apaga os bons.
- Escalone sempre com **pivoteamento**.
- [Condição](/conceitos/numero-de-condicao): $\kappa = \frac{\sigma_{\max}}{\sigma_{\min}}$. Perdem-se $\log_{10}\kappa$ algarismos.
- $\kappa(A^TA) = \kappa(A)^2$.

## Normas

| Norma | Conta |
| --- | --- |
| [1](/conceitos/normas-de-matrizes) | maior soma de coluna |
| $\infty$ | maior soma de linha |
| 2 | maior $\sigma$ |
| Frobenius | $\sqrt{\sum a_{ij}^2}$ |

## Que método?

| Matriz | Método |
| --- | --- |
| cheia, comum | [LU](/conceitos/decomposicao-lu) |
| cheia, positiva | [Cholesky](/conceitos/decomposicao-de-cholesky) |
| [esparsa](/conceitos/matrizes-esparsas), positiva | [gradiente conjugado](/conceitos/gradiente-conjugado) |
| diagonal dominante | [Gauss-Seidel](/conceitos/metodos-iterativos-para-sistemas) |
| só o maior autovalor | [potência](/conceitos/metodo-da-potencia) |

## Custos

| Conta | Cheia | Esparsa |
| --- | --- | --- |
| $A\vec{x}$ | $n^2$ | casas cheias |
| $AB$ | $n^3$ | depende |
| decompor | $\sim n^3$ | pode encher |

[Ordem dos parênteses](/conceitos/multiplicar-matrizes-mais-rapido): $(p \times q)(q \times r)$ custa $pqr$. Comece pelo vetor.

## Os erros mais caros

> [!nao] Os cinco de sempre
>
> Todos dão a resposta errada sem avisar.

- Comparar dois números com “igual a”.
- Inverter a matriz para resolver um sistema.
- Usar o determinante para saber se é quase singular.
- Confiar no resíduo pequeno quando $\kappa$ é alto.
- Misturar unidades muito diferentes nas colunas.

## Treine

**1.** $\kappa = 10^{10}$, com 16 algarismos. Quantos sobram?

> [!resposta] Ver a resposta
>
> $\log_{10} 10^{10} = 10$ algarismos perdidos.
>
> $16 - 10 =$ **$6$**, mais ou menos.

**2.** Um milhão de equações com 5 números cada, simétrica positiva. Método?

> [!resposta] Ver a resposta
>
> **Gradiente conjugado**.

**3.** Norma infinito de $\begin{pmatrix} 0,2 & 0,5 \\ 0,1 & 0,6 \end{pmatrix}$. As potências somem?

> [!resposta] Ver a resposta
>
> Somas das linhas: $0,2 + 0,5 = 0,7$ e $0,1 + 0,6 = 0,7$.
>
> A norma é $0,7 < 1$: **sim**, as potências somem.
