> [!analogia] A sombra ao meio-dia
>
> Ao meio-dia, a sombra de uma vara fica bem embaixo dela: é a **projeção** no chão. O pedaço que falta, da ponta da vara até a sombra, está em pé, perpendicular ao chão. Toda projeção é essa cena: o que o chão consegue mostrar mais o que ele não consegue.

```figura
titulo: A sombra é o ponto mais perto
plano: -1 6 -0.8 4.4
altura: igual
controle: x 0 5 3 0.5
leitura: distância ao ponto testado: {raiz((3-x)^2+9)}
segmento neutro: -1 0 6 0
seta verde: 0 0 3 3
seta ambar: 0 0 3 0
tracejado lilas: 3 3 x 0
ponto lilas: x 0
```

## Fácil

**1.** Deixe $(2, -2, 1)$ com tamanho 1.

> [!resposta] Ver a resolução
>
> O tamanho é 3: $\left(\frac{2}{3}, -\frac{2}{3}, \frac{1}{3}\right)$.

**2.** Projete $(4, 7)$ no eixo $x$.

> [!resposta] Ver a resolução
>
> $(4, 0)$

**3.** Qual é a distância de $(4, 7)$ ao eixo $x$?

> [!resposta] Ver a resolução
>
> O tamanho do que sobrou, $(0, 7)$: **7**.

**4.** $\begin{pmatrix} 0 & 1 \\ 1 & 0 \end{pmatrix}$ é ortogonal?

> [!resposta] Ver a resolução
>
> Colunas de tamanho 1 e perpendiculares: **sim**.

**5.** $Q$ é ortogonal e $\lVert \vec{v} \rVert = 6$. Quanto mede $Q\vec{v}$? Quem é $Q^{-1}$?

> [!resposta] Ver a resolução
>
> **6**: matriz ortogonal não estica.
>
> $Q^{-1} = Q^T$.

## Médio

**6.** Projete $(6, 3, 0)$ na reta de $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> $\frac{6 + 3 + 0}{3} = 3$: $(3, 3, 3)$.
>
> Projetar nessa reta troca tudo pela **média**.

**7.** Ache as coordenadas de $(7, 1)$ na base $\left(\frac{3}{5}, \frac{4}{5}\right)$, $\left(-\frac{4}{5}, \frac{3}{5}\right)$.

> [!resposta] Ver a resolução
>
> Ortonormal: só produto interno.
>
> $\frac{21 + 4}{5} = 5$ e $\frac{-28 + 3}{5} = -5$.
>
> Confira o tamanho: $25 + 25 = 49 + 1$.

**8.** Ortogonalize $(1, 1, 0)$ e $(1, 0, 1)$.

> [!resposta] Ver a resolução
>
> Fique com o primeiro.
>
> Do segundo, tire a sombra: $(1, 0, 1) - \frac{1}{2}(1, 1, 0) = \left(\frac{1}{2}, -\frac{1}{2}, 1\right)$.
>
> Ou, sem frações, $(1, -1, 2)$.

**9.** Projete $(4, 0, 1)$ no plano gerado por eles. Qual é a distância?

> [!resposta] Ver a resolução
>
> Use a base ortogonal: $\frac{4}{2}(1, 1, 0) + \frac{6}{6}(1, -1, 2) = (3, 1, 2)$.
>
> Sobra $(1, -1, -1)$, de tamanho $\sqrt{3} \approx 1,73$.

**10.** Ache a QR de $\begin{pmatrix} 3 & 1 \\ 4 & 3 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $\vec{q}_1 = \left(\frac{3}{5}, \frac{4}{5}\right)$, com $r_{11} = 5$ e $r_{12} = \frac{3 + 12}{5} = 3$.
>
> $(1, 3) - 3\vec{q}_1 = (-0,8;\ 0,6)$, que já mede 1.
>
> $Q = \begin{pmatrix} 0,6 & -0,8 \\ 0,8 & 0,6 \end{pmatrix}$ e $R = \begin{pmatrix} 5 & 3 \\ 0 & 1 \end{pmatrix}$

## Difícil

**11.** Ache a matriz de Householder que leva $(3, 4)$ em $(5, 0)$.

> [!resposta] Ver a resolução
>
> $\vec{w} = (3, 4) - (5, 0) = (-2, 4)$, com $\vec{w} \cdot \vec{w} = 20$.
>
> $I - \frac{2}{20}\begin{pmatrix} 4 & -8 \\ -8 & 16 \end{pmatrix} = \begin{pmatrix} 0,6 & 0,8 \\ 0,8 & -0,6 \end{pmatrix}$

**12.** Escreva a matriz que projeta no plano $x + y + z = 0$.

> [!resposta] Ver a resolução
>
> É mais fácil tirar a parte na normal: $I - \frac{1}{3}\begin{pmatrix} 1 & 1 & 1 \\ 1 & 1 & 1 \\ 1 & 1 & 1 \end{pmatrix}$.
>
> $\frac{1}{3}\begin{pmatrix} 2 & -1 & -1 \\ -1 & 2 & -1 \\ -1 & -1 & 2 \end{pmatrix}$. Ela tira a média de cada vetor.

**13.** Que constante está mais perto de $x^2$ em $[-1, 1]$, com o produto da integral?

> [!resposta] Ver a resolução
>
> Projete em 1: $\frac{\int x^2\, dx}{\int 1\, dx} = \frac{2/3}{2} = \frac{1}{3}$.
>
> É a média da função no intervalo.

**14.** $Q_1$ e $Q_2$ são ortogonais. E $Q_1Q_2$? E $Q_1 + Q_2$?

> [!resposta] Ver a resolução
>
> $(Q_1Q_2)^T(Q_1Q_2) = Q_2^TQ_1^TQ_1Q_2 = I$. **Sim.**
>
> A soma, não: $I + I = 2I$ dobra os tamanhos.

**15.** $\vec{q}_1, \vec{q}_2$ são ortonormais em $\mathbb{R}^5$. Um vetor de tamanho 5 tem produtos internos 3 e 4 com eles. O que se conclui? E se fossem 3 e 5?

> [!resposta] Ver a resolução
>
> A projeção mede $\sqrt{9 + 16} = 5$: igual ao vetor. Ele **está** no plano deles.
>
> $\sqrt{9 + 25} > 5$: impossível. A sombra nunca é maior que a vara.

## Muito difícil

**16.** Ortogonalize $1, x, x^2$ em $[0, 1]$.

> [!resposta] Ver a resolução
>
> $x - \frac{1}{2}$, com tamanho ao quadrado $\frac{1}{12}$.
>
> $x^2$: a sombra em 1 é $\frac{1}{3}$. Em $x - \frac{1}{2}$: $\int x^2\left(x - \frac{1}{2}\right) dx = \frac{1}{4} - \frac{1}{6} = \frac{1}{12}$, então o coeficiente é 1.
>
> $x^2 - \left(x - \frac{1}{2}\right) - \frac{1}{3} = x^2 - x + \frac{1}{6}$

**17.** $P^2 = P$ basta para ser projeção **ortogonal**? Teste $\begin{pmatrix} 1 & 1 \\ 0 & 0 \end{pmatrix}$.

> [!resposta] Ver a resolução
>
> $P^2 = P$: projeta, sim. Mas $(0, 1) \to (1, 0)$, e o erro $(-1, 1)$ não é perpendicular ao eixo $x$: é uma sombra **inclinada**.
>
> Falta $P^T = P$. Com as duas, $\langle P\vec{x}, \vec{y} - P\vec{y} \rangle = \langle \vec{x}, P\vec{y} - P^2\vec{y} \rangle = 0$: perpendicular.

**18.** Use a QR para mostrar que $\lvert \det A \rvert$ nunca passa do produto dos tamanhos das colunas.

> [!resposta] Ver a resolução
>
> $\lvert \det A \rvert = \lvert \det Q \rvert \cdot \lvert \det R \rvert = r_{11}r_{22}\cdots r_{nn}$.
>
> $r_{jj}$ é só a parte da coluna $j$ que é nova: não passa do tamanho dela.
>
> Empata quando as colunas são perpendiculares: a caixa reta é a de maior volume.

**19.** Mostre que toda matriz ortogonal $3 \times 3$ é o produto de no máximo 3 espelhos.

> [!resposta] Ver a resolução
>
> Um Householder leva $Q\vec{e}_1$ de volta a $\vec{e}_1$. Depois dele, a matriz mexe só no plano dos outros dois.
>
> Outro espelho arruma $\vec{e}_2$, sem tocar em $\vec{e}_1$. Um terceiro, se preciso, arruma $\vec{e}_3$.
>
> Desfaça: $Q$ é o produto deles. Com determinante 1, são 2 (ou nenhum): todo giro são **dois** espelhos.

**20.** De $(1, 0)$, projete na reta $y = x$, depois no eixo $x$, depois na reta, sem parar. Para onde vai, e com que rapidez? E se as retas fizessem $5°$?

> [!resposta] Ver a resolução
>
> $(1, 0) \to \left(\frac{1}{2}, \frac{1}{2}\right) \to \left(\frac{1}{2}, 0\right) \to \cdots$: cada projeção multiplica o tamanho por $\cos 45°$.
>
> Vai para a origem, onde as retas se cruzam. Ida e volta: metade.
>
> Com $5°$, $\cos^2 5° \approx 0,992$: quase não anda. Resolver sistemas assim é ótimo quando as equações são bem diferentes, e péssimo quando são quase iguais.

## Errou algum? Volte aqui

- **1, 7 e 15:** [Bases ortonormais](/conceitos/bases-ortonormais)
- **4, 5 e 14:** [Matrizes ortogonais](/conceitos/matrizes-ortogonais)
- **2, 6, 12, 13, 17 e 20:** [Projeção ortogonal](/conceitos/projecao-ortogonal)
- **3 e 9:** [Distância de um ponto a um subespaço](/conceitos/distancia-a-um-subespaco)
- **8 e 16:** [Processo de Gram-Schmidt](/conceitos/processo-de-gram-schmidt)
- **10 e 18:** [Decomposição QR](/conceitos/decomposicao-qr)
- **11 e 19:** [Reflexões de Householder e giros de Givens](/conceitos/reflexoes-de-householder)
