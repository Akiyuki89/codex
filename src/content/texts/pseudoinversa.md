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

```conta
De onde vem a primeira: mais equações que letras
A^TA\vec{x} = A^T\vec{b} | as equações normais dos mínimos quadrados
\vec{x} = (A^TA)^{-1}A^T\vec{b} | $A^TA$ tem inversa, porque as colunas são independentes
A^+ = (A^TA)^{-1}A^T | é a matriz que multiplica $\vec{b}$
```

```conta
De onde vem a segunda: a menor solução
\vec{x} = A^T\vec{w} | procure uma solução feita só com as linhas de $A$
AA^T\vec{w} = \vec{b} \Rightarrow \vec{w} = (AA^T)^{-1}\vec{b} | ela precisa resolver $A\vec{x} = \vec{b}$
\vec{x} = A^T(AA^T)^{-1}\vec{b} | volte para $\vec{x}$
\text{outra solução: } \vec{x} + \vec{n},\; A\vec{n} = \vec{0} | qualquer outra difere por algo que $A$ apaga
\vec{x} \cdot \vec{n} = \vec{w}^{\,T}A\vec{n} = 0 | $\vec{x}$ e $\vec{n}$ são **perpendiculares**
\lVert\vec{x} + \vec{n}\rVert^2 = \lVert\vec{x}\rVert^2 + \lVert\vec{n}\rVert^2 | Pitágoras: todas as outras são **maiores**
```

Agora com números, um caso de cada.

**Um sistema impossível: $x = 1$ e $2x = 3$.** A coluna é $A = \begin{pmatrix} 1 \\ 2 \end{pmatrix}$ e $\vec{b} = (1, 3)$.

```conta
Mínimos quadrados com $A^+$
A^TA = 1 \cdot 1 + 2 \cdot 2 = 5 | uma letra só: a matriz tem uma casa
A^+ = \frac{1}{5}\begin{pmatrix} 1 & 2 \end{pmatrix} = \begin{pmatrix} 0,2 & 0,4 \end{pmatrix} | $(A^TA)^{-1}$ vezes $A^T$
x = 0,2 \cdot 1 + 0,4 \cdot 3 = 1,4 | multiplique por $\vec{b}$
\text{erros: } 1 - 1,4 = -0,4 \;\text{ e }\; 3 - 2,8 = 0,2 | nenhuma equação fica certa, mas as duas ficam perto
-0,4 \cdot 1 + 0,2 \cdot 2 = 0 | o erro é perpendicular à coluna: é o menor possível
```

**A reta da figura, $A = \begin{pmatrix} 1 & 2 \end{pmatrix}$, $b = 6$.**

### 1. AAᵀ

$1 + 4 = 5$

### 2. A⁺

$\begin{pmatrix} 1 \\ 2 \end{pmatrix} \cdot \frac{1}{5} = \begin{pmatrix} 0,2 \\ 0,4 \end{pmatrix}$

### 3. x

$6(0,2;\; 0,4) = (1,2;\; 2,4)$ ✓

Compare com outras soluções de $x + 2y = 6$: $(6, 0)$ tem tamanho 6, e $(2, 2)$ tem $\sqrt{8} \approx 2,83$. A da pseudoinversa tem $\sqrt{1,44 + 5,76} = \sqrt{7,2} \approx 2,68$.

## Pela SVD, quando nada é independente

**$A = \begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix}$:** $\sigma = 2, 0$, com $\vec{u}_1 = \vec{v}_1 = \frac{1}{\sqrt{2}}(1, 1)$.

```conta
Montar $A^+$ pela SVD
\Sigma = \begin{pmatrix} 2 & 0 \\ 0 & 0 \end{pmatrix} \Rightarrow \Sigma^+ = \begin{pmatrix} \frac{1}{2} & 0 \\ 0 & 0 \end{pmatrix} | inverta o 2; o zero continua zero
A^+ = \tfrac{1}{2}\,\vec{v}_1\vec{u}_1^{\,T} | só a camada que não é zero sobrevive
= \tfrac{1}{2} \cdot \tfrac{1}{\sqrt{2}} \cdot \tfrac{1}{\sqrt{2}}\begin{pmatrix} 1 \\ 1 \end{pmatrix}\begin{pmatrix} 1 & 1 \end{pmatrix} | troque $\vec{v}_1$ e $\vec{u}_1$ pelos números
= \tfrac{1}{4}\begin{pmatrix} 1 & 1 \\ 1 & 1 \end{pmatrix} | $\frac{1}{\sqrt{2}} \cdot \frac{1}{\sqrt{2}} = \frac{1}{2}$, e metade de meio é um quarto
= \begin{pmatrix} 0,25 & 0,25 \\ 0,25 & 0,25 \end{pmatrix} | em decimais
```

**Para $\vec{b} = (3, 5)$:** cada linha dá $0,25 \cdot 3 + 0,25 \cdot 5 = 0,75 + 1,25 = 2$, então $\vec{x} = (2, 2)$. As equações $x + y = 3$ e $x + y = 5$ brigam; o acordo é a média, $x + y = 4$; e, entre todas as que somam 4, a menor é $(2, 2)$.

## O que vale e o que não vale

$$
AA^+A = A \qquad A^+AA^+ = A^+
$$

```conta
Por que $AA^+A = A$
AA^+A = (U\Sigma V^T)(V\Sigma^+U^T)(U\Sigma V^T) | troque cada uma pela SVD
= U\,\Sigma\Sigma^+\Sigma\,V^T | $V^TV = I$ e $U^TU = I$: somem do meio
\sigma \cdot \frac{1}{\sigma} \cdot \sigma = \sigma \quad\text{e}\quad 0 \cdot 0 \cdot 0 = 0 | na diagonal, número por número
= U\Sigma V^T = A | $\Sigma\Sigma^+\Sigma$ é o próprio $\Sigma$
```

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
> Já é diagonal: inverta o $4$ e mantenha o zero.
>
> $$
> \begin{pmatrix} 0,25 & 0 \\ 0 & 0 \end{pmatrix}
> $$

**2.** De $\begin{pmatrix} 3 \\ 4 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $A^TA = 9 + 16 = 25$, e a inversa é $\frac{1}{25}$.
>
> $$
> A^+ = \frac{1}{25}\begin{pmatrix} 3 & 4 \end{pmatrix}
> $$
>
> Confira: $A^+A = \frac{9 + 16}{25} = 1$.

**3.** Menor solução de $x + y + z = 9$.

> [!resposta] Ver a resposta
>
> $A = \begin{pmatrix} 1 & 1 & 1 \end{pmatrix}$ e $AA^T = 3$.
>
> $A^+ = \frac{1}{3}(1, 1, 1)$, e $\vec{x} = 9 \cdot \frac{1}{3}(1, 1, 1) =$ **$(3, 3, 3)$**.
