> [!definicao]
>
> O **número de condição** de $A$ é

$$
\kappa(A) = \lVert A \rVert\,\lVert A^{-1} \rVert = \frac{\sigma_{\max}}{\sigma_{\min}}
$$

Ele limita quantas vezes o erro **relativo** da entrada pode crescer na resposta de $A\vec{x} = \vec{b}$.

> [!analogia] Equilibrar um lápis
>
> Um lápis **deitado**: encoste nele e quase nada muda. Um lápis **em pé**, na ponta: um sopro e ele vai parar no chão. As leis da física são as mesmas. O problema em pé é **sensível**. O número de condição diz se o seu sistema está deitado ou em pé.

```figura
titulo: Mexa um pouquinho em uma reta
plano: -1 7 -1 6
altura: igual
controle: m 0 1.9 1.7 0.1
controle: e -0.3 0.3 0.2 0.05
leitura: a reta verde andou {e}; o cruzamento andou {abs(e/(2-m))} na horizontal
curva lilas: 2*x-3
curva neutro: m*x+(3-3*m)
curva verde: m*x+(3-3*m)+e
ponto neutro: 3 3
ponto ambar: 3+e/(2-m) 2*(3+e/(2-m))-3
```

Com inclinações bem diferentes, o ponto quase não anda. Com retas **quase paralelas**, um milímetro vira um metro.

## Passo a passo

**$\begin{cases} x + y = 2 \\ x + 1,001y = 2,001 \end{cases}$**

### 1. Resolva

$y = 1$, $x = 1$

### 2. Mude 2,001 para 2,002

$0,001y = 0,002$: $y = 2$, $x = 0$

### 3. Compare

a entrada mudou $0,05\%$; a resposta mudou **100%**

### 4. O κ

cerca de $4.000$

(Na norma infinito: $\lVert A \rVert = 2,001$ e $\lVert A^{-1} \rVert = 2.001$. O produto é cerca de $4.000$.)

## Traduzir em algarismos

$$
\text{algarismos perdidos} \approx \log_{10}\kappa
$$

| $\kappa$ | Com 16 algarismos, sobram |
| --- | --- |
| $1$ a $10$ | todos |
| $10^4$ | 12 |
| $10^8$ | 8 |
| $10^{16}$ | **nenhum** |

E a entrada raramente tem 16. Se você mediu com 3 algarismos e $\kappa = 1.000$, a resposta não tem **nenhum** confiável, por melhor que seja o programa.

> [!nao] Determinante pequeno não é condição ruim
>
> $\begin{pmatrix} 0,001 & 0 \\ 0 & 0,001 \end{pmatrix}$ tem $\det = 10^{-6}$ e $\kappa = 1$: perfeita. O determinante confunde **escala** com sensibilidade.

> [!nao] O resíduo engana
>
> No exemplo, $(0, 2)$ nas equações originais dá $2$ e $2,002$: erro minúsculo. E está totalmente errado como resposta. Em matriz mal condicionada, “quase satisfaz” **não** quer dizer “está perto”.

## A vilã famosa: Hilbert

A matriz com $\frac{1}{i + j - 1}$ na casa $(i, j)$ parece inocente: $1, \frac{1}{2}, \frac{1}{3}, \dots$ Com tamanho 10, $\kappa \approx 10^{13}$. Ela aparece sozinha ao ajustar um polinômio usando $1, x, x^2, \dots$: potências altas são **quase paralelas**. A cura é trocar por polinômios [ortogonais](/conceitos/produto-interno-de-funcoes).

## O que fazer

- **Trocar unidades:** se uma coluna está em milímetros e outra em quilômetros, ponha na mesma escala.
- **Não montar $A^TA$:** $\kappa(A^TA) = \kappa(A)^2$. Use [QR](/conceitos/decomposicao-qr).
- **[Regularizar](/conceitos/regularizacao-de-minimos-quadrados):** soma um piso aos valores singulares pequenos.
- **Medir outra coisa:** às vezes os dados simplesmente não contêm a resposta.

> [!sim] Duas testemunhas iguais
>
> Ouvir a mesma testemunha duas vezes não traz informação. Duas equações quase iguais são isso. $\kappa$ alto quer dizer: você tem **menos** dados do que parece.

## O melhor possível

$\kappa \geq 1$ sempre, e $\kappa = 1$ para as [ortogonais](/conceitos/matrizes-ortogonais). De novo elas.

## Treine

**1.** $\kappa$ de $\begin{pmatrix} 5 & 0 \\ 0 & 0,01 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $500$.

**2.** Dados com 5 algarismos e $\kappa = 100$. Quantos confiáveis na resposta?

> [!resposta] Ver a resposta
>
> Uns $3$.

**3.** $\kappa(7A)$ em função de $\kappa(A)$.

> [!resposta] Ver a resposta
>
> **Igual**: a escala não importa.
