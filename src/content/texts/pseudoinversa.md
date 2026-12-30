> [!definicao]
>
> Se $A = U\Sigma V^T$, a **pseudoinversa** é

$$
A^+ = V\Sigma^+U^T
$$

em que $\Sigma^+$ inverte os $\sigma_i \neq 0$ e **mantém** os zeros.

> [!analogia] Desfazer até onde dá
>
> Peça para alguém desfazer uma foto em preto e branco. As cores se perderam, não voltam. Mas dá para recuperar o brilho, e não inventar cor nenhuma. A pseudoinversa é honesta assim: desfaz o que tem volta, e no que foi apagado ela põe **zero**, sem chute.

```figura
titulo: Infinitas soluções: ela escolhe a menor
plano: -2.4 5.4 -1.6 4.4
altura: igual
controle: t -2 2 1 0.25
leitura: solução ({1.2+2*t*0.5}, {2.4-t*0.5})   tamanho {raiz((1.2+t)^2+(2.4-0.5*t)^2)}. A menor é 2,68
segmento verde: -2.4 4.2 5.4 0.3
seta lilas: 0 0 1.2+t 2.4-0.5*t
seta ambar: 0 0 1.2 2.4 | a menor @ 0.2 3.3
```

A reta da figura é $x + 2y = 6$: uma equação, duas letras. A menor solução é a **perpendicular** da origem até a reta.

## Os três casos

| Colunas | Situação | $\vec{x} = A^+\vec{b}$ é |
| --- | --- | --- |
| quadrada com inversa | uma solução | a solução |
| alta, independentes | nenhuma | [mínimos quadrados](/conceitos/minimos-quadrados) |
| larga | infinitas | a **menor** |

E se faltar tudo ao mesmo tempo: entre as melhores aproximações, a menor. Sempre há resposta, e é **uma só**.

## Fórmulas curtas

- Colunas independentes: $A^+ = (A^TA)^{-1}A^T$.
- Linhas independentes: $A^+ = A^T(AA^T)^{-1}$.

**A reta da figura, $A = \begin{pmatrix} 1 & 2 \end{pmatrix}$, $b = 6$.**

### 1. AAᵀ

$1 + 4 = 5$

### 2. A⁺

$\begin{pmatrix} 0,2 \\ 0,4 \end{pmatrix}$

### 3. x

$6(0,2;\; 0,4) = (1,2;\; 2,4)$ ✓

## Pela SVD, quando nada é independente

**$A = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$:** $\sigma = 2, 0$, com $\vec{u}_1 = \vec{v}_1 = \frac{1}{\sqrt{2}}(1, 1)$.

$$
A^+ = \tfrac{1}{2}\,\vec{v}_1\vec{u}_1^{\,T} = \begin{pmatrix} 0,25 & 0,25 \\ 0,25 & 0,25 \end{pmatrix}
$$

**Para $\vec{b} = (3, 5)$:** $\vec{x} = (2, 2)$. As equações $x + y = 3$ e $x + y = 5$ brigam; o acordo é $x + y = 4$; e, entre todas as que somam 4, a menor é $(2, 2)$.

## O que vale e o que não vale

$$
AA^+A = A \qquad A^+AA^+ = A^+
$$

$AA^+$ é a [projeção](/conceitos/projecao-ortogonal) no espaço coluna, e $A^+A$ a projeção no espaço linha. Só dão $I$ quando não há nada perdido.

> [!nao] Nem sempre inverte a ordem
>
> $(AB)^+ = B^+A^+$ é **falso** em geral. As regras da inversa comum não passam todas para cá.

> [!nao] Um σ minúsculo é perigoso
>
> $\sigma = 0,0000001$ vira $10.000.000$, e qualquer ruído explode. Os programas tratam como **zero** o que está abaixo de um limite. Decidir esse limite é decidir o que é dado e o que é poeira.

> [!sim] Prima da regularização
>
> A [ridge](/conceitos/regularizacao-de-minimos-quadrados) troca $\frac{1}{\sigma}$ por $\frac{\sigma}{\sigma^2 + \lambda}$: em vez de cortar os pequenos com faca, ela os abaixa com suavidade. Com $\lambda \to 0$, vira a pseudoinversa.

## Treine

**1.** Pseudoinversa de $\begin{pmatrix} 4 & 0 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\begin{pmatrix} 0,25 & 0 \\ 0 & 0 \end{pmatrix}$.

**2.** De $\begin{pmatrix} 3 \\ 4 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $\frac{1}{25}\begin{pmatrix} 3 & 4 \end{pmatrix}$.

**3.** Menor solução de $x + y + z = 9$.

> [!resposta] Ver a resposta
>
> $(3, 3, 3)$.
