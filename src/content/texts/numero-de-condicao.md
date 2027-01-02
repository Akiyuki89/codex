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

```conta
De onde vem o limite
A(\vec{x} + \Delta\vec{x}) = \vec{b} + \Delta\vec{b} | o lado direito mudou um pouco, e a resposta também
A\,\Delta\vec{x} = \Delta\vec{b} | tire $A\vec{x} = \vec{b}$ dos dois lados
\lVert\Delta\vec{x}\rVert \leq \lVert A^{-1}\rVert\,\lVert\Delta\vec{b}\rVert | passe a inversa e use a norma
\lVert\vec{b}\rVert \leq \lVert A\rVert\,\lVert\vec{x}\rVert | a mesma regra em $\vec{b} = A\vec{x}$
\frac{\lVert\Delta\vec{x}\rVert}{\lVert\vec{x}\rVert} \leq \lVert A\rVert\,\lVert A^{-1}\rVert\,\frac{\lVert\Delta\vec{b}\rVert}{\lVert\vec{b}\rVert} | multiplique as duas: erros **relativos** dos dois lados
\kappa = \lVert A\rVert\,\lVert A^{-1}\rVert | é o fator que aumenta o erro
```

```conta
E por que é $\sigma_{\max}$ sobre $\sigma_{\min}$
\lVert A\rVert = \sigma_{\max} | a norma 2 é o maior esticão
A^{-1} = V\Sigma^{-1}U^T | inverter troca a ordem, e cada $\sigma$ vira $\frac{1}{\sigma}$
\lVert A^{-1}\rVert = \frac{1}{\sigma_{\min}} | o maior dos $\frac{1}{\sigma}$ vem do menor $\sigma$
\kappa = \frac{\sigma_{\max}}{\sigma_{\min}} | multiplique os dois
```

## Passo a passo

**$\begin{cases} x + y = 2 \\ x + 1,001y = 2,001 \end{cases}$**

### 1. Resolva

$0,001y = 0,001$ (segunda menos primeira): $y = 1$, $x = 2 - 1 = 1$

### 2. Mude 2,001 para 2,002

$0,001y = 0,002$: $y = 2$, $x = 2 - 2 = 0$

### 3. Compare

a entrada mudou $0,05\%$; a resposta mudou **100%**

### 4. O κ

cerca de $4.000$

```conta
O $\kappa$, na norma infinito
\det A = 1 \cdot 1,001 - 1 \cdot 1 = 0,001 | quase zero
A^{-1} = \frac{1}{0,001}\begin{pmatrix} 1,001 & -1 \\ -1 & 1 \end{pmatrix} | a fórmula da inversa $2 \times 2$
\lVert A\rVert_\infty = 1 + 1,001 = 2,001 | a maior soma de linha de $A$
\lVert A^{-1}\rVert_\infty = \frac{1,001 + 1}{0,001} = 2001 | a maior soma de linha da inversa: dois mil e um
\kappa = 2,001 \cdot 2001 \approx 4.004 | multiplique as duas normas
```

O limite se confirma: o erro cresceu $\frac{100\%}{0,05\%} = 2.000$ vezes, e isso é menos que $4.004$.

## Traduzir em algarismos

$$
\text{algarismos perdidos} \approx \log_{10}\kappa
$$

Um erro na 16ª casa é da ordem de $10^{-16}$. Multiplicado por $\kappa = 10^4$, vira $10^{-16} \cdot 10^4 = 10^{-12}$: agora ele está na 12ª casa. Foram embora 4 algarismos, o expoente de $\kappa$.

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

```conta
A de tamanho 2 já incomoda
H = \begin{pmatrix} 1 & \frac{1}{2} \\ \frac{1}{2} & \frac{1}{3} \end{pmatrix} | as casas $\frac{1}{i + j - 1}$
\det H = \frac{1}{3} - \frac{1}{4} = \frac{1}{12} | produto da diagonal menos o da outra
H^{-1} = 12\begin{pmatrix} \frac{1}{3} & -\frac{1}{2} \\ -\frac{1}{2} & 1 \end{pmatrix} = \begin{pmatrix} 4 & -6 \\ -6 & 12 \end{pmatrix} | dividir por $\frac{1}{12}$ é multiplicar por 12
\kappa = 1,5 \cdot 18 = 27 | maior soma de linha de cada uma: $1 + \frac{1}{2}$ e $6 + 12$
```

## O que fazer

- **Trocar unidades:** se uma coluna está em milímetros e outra em quilômetros, ponha na mesma escala.
- **Não montar $A^TA$:** $\kappa(A^TA) = \kappa(A)^2$. Use [QR](/conceitos/decomposicao-qr).
  Os valores singulares de $A^TA$ são os **quadrados** dos de $A$. Então $\frac{\sigma_{\max}^2}{\sigma_{\min}^2} = \kappa^2$: se $\kappa = 1.000$, o de $A^TA$ já é um milhão.

- **[Regularizar](/conceitos/regularizacao-de-minimos-quadrados):** soma um piso aos valores singulares pequenos.
- **Medir outra coisa:** às vezes os dados simplesmente não contêm a resposta.

> [!sim] Duas testemunhas iguais
>
> Ouvir a mesma testemunha duas vezes não traz informação. Duas equações quase iguais são isso. $\kappa$ alto quer dizer: você tem **menos** dados do que parece.

## O melhor possível

```conta
Por que $\kappa$ nunca é menor que 1
1 = \lVert I\rVert | a identidade não estica ninguém
= \lVert A\,A^{-1}\rVert | uma matriz vezes a sua inversa dá $I$
\leq \lVert A\rVert\,\lVert A^{-1}\rVert = \kappa | a norma do produto não passa do produto das normas
```

E $\kappa = 1$ para as [ortogonais](/conceitos/matrizes-ortogonais), em que todos os $\sigma$ valem 1. De novo elas.

## Treine

**1.** $\kappa$ de $\begin{pmatrix} 5 & 0 \\ 0 & 0,01 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> É diagonal: os valores singulares são $5$ e $0,01$.
>
> $\kappa = \frac{5}{0,01} =$ **$500$**.

**2.** Dados com 5 algarismos e $\kappa = 100$. Quantos confiáveis na resposta?

> [!resposta] Ver a resposta
>
> $\log_{10} 100 = 2$: perdem-se 2 algarismos.
>
> $5 - 2 =$ **$3$**.

**3.** $\kappa(7A)$ em função de $\kappa(A)$.

> [!resposta] Ver a resposta
>
> Os valores singulares são todos multiplicados por 7.
>
> $$
> \frac{7\sigma_{\max}}{7\sigma_{\min}} = \frac{\sigma_{\max}}{\sigma_{\min}}
> $$
>
> **Igual**: a escala não importa.
