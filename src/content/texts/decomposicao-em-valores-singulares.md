> [!definicao]
>
> Toda matriz real $A$, de **qualquer** tamanho, se escreve

$$
A = U\Sigma V^T
$$

com $U$ e $V$ [ortogonais](/conceitos/matrizes-ortogonais) e $\Sigma$ diagonal, com os **valores singulares** $\sigma_1 \geq \sigma_2 \geq \dots \geq 0$.

> [!analogia] A massa de pizza
>
> O pizzaiolo pega a massa redonda. **Gira**, para ajeitar. **Estica**, mais de um lado que do outro. **Gira** de novo, ao pôr na forma. Não importa o que ele faça com as mãos: o resultado de uma transformação linear é sempre isso, girar, esticar e girar. Sempre sai uma elipse.

```figura
titulo: Girar, esticar, girar
plano: -3.6 3.6 -3 3
altura: igual
passo: O círculo, com duas setas em ângulo reto: v₁ e v₂.
circulo neutro: 0 0 1
seta verde: 0 0 0.7071 0.7071 | v₁ @ 1.1 1
seta lilas: 0 0 -0.7071 0.7071 | v₂ @ -1.1 1
passo: Vᵀ gira: as setas caem nos eixos.
circulo neutro: 0 0 1
seta verde: 0 0 1 0
seta lilas: 0 0 0 1
passo: Σ estica: 3 em um eixo, 1 no outro.
parametrica neutro: 3*cos(t) sen(t) 0 6.2832
seta verde: 0 0 3 0 | 3 @ 2.4 0.4
seta lilas: 0 0 0 1 | 1 @ -0.35 0.6
passo: U gira para a posição final.
parametrica neutro: 3*cos(t)*0.8944-sen(t)*0.4472 3*cos(t)*0.4472+sen(t)*0.8944 0 6.2832
seta verde: 0 0 2.6833 1.3416 | σ₁u₁ @ 2.2 1.7
seta lilas: 0 0 -0.4472 0.8944 | σ₂u₂ @ -0.9 1.3
```

## Em uma frase por direção

Para cada $i$:

$$
A\vec{v}_i = \sigma_i\vec{u}_i
$$

Existe um esquadro na entrada ($\vec{v}$) que vai parar em um esquadro na saída ($\vec{u}$). A matriz só estica cada braço por $\sigma_i$.

```conta
De uma frase por direção para $A = U\Sigma V^T$
A\vec{v}_1 = \sigma_1\vec{u}_1, \quad A\vec{v}_2 = \sigma_2\vec{u}_2 | uma frase por direção
AV = U\Sigma | as mesmas frases, lado a lado: $\vec{v}_i$ são colunas de $V$, $\vec{u}_i$ de $U$
AVV^T = U\Sigma V^T | multiplique pela direita por $V^T$
A = U\Sigma V^T | $V$ é ortogonal: $VV^T = I$
```

E por que o esquadro da saída também tem ângulo **reto**? Tome como $\vec{v}_1$ e $\vec{v}_2$ autovetores de $A^TA$, que é simétrica:

```conta
Perpendicular entra, perpendicular sai
(A\vec{v}_1) \cdot (A\vec{v}_2) = \vec{v}_1^{\,T}A^TA\,\vec{v}_2 | produto escalar escrito como linha vezes coluna
= \vec{v}_1^{\,T}(\lambda_2\vec{v}_2) | $\vec{v}_2$ é autovetor de $A^TA$
= \lambda_2\,(\vec{v}_1 \cdot \vec{v}_2) = 0 | os autovetores de uma simétrica são perpendiculares
\lVert A\vec{v}_1\rVert^2 = \vec{v}_1^{\,T}A^TA\,\vec{v}_1 = \lambda_1 | a mesma conta, com $\vec{v}_1$ dos dois lados
\sigma_1 = \sqrt{\lambda_1} | o tamanho da seta que sai é a raiz do autovalor
```

## Parece autovalor, mas não é

| | Autovalores | Valores singulares |
| --- | --- | --- |
| Matriz | quadrada | **qualquer** |
| Existe sempre | não | **sim** |
| Valores | até complexos | reais, $\geq 0$ |
| Entrada e saída | mesma direção | duas direções |
| Ângulo reto | só simétricas | **sempre** |

**Exemplo:** $A = \begin{pmatrix} 0 & 5 \\ 0 & 0 \end{pmatrix}$.

```conta
Autovalores e valores singulares da mesma matriz
\det\begin{pmatrix} -\lambda & 5 \\ 0 & -\lambda \end{pmatrix} = \lambda^2 = 0 | autovalores: 0 e 0, que não contam nada
A^TA = \begin{pmatrix} 0 & 0 \\ 5 & 0 \end{pmatrix}\begin{pmatrix} 0 & 5 \\ 0 & 0 \end{pmatrix} = \begin{pmatrix} 0 & 0 \\ 0 & 25 \end{pmatrix} | para os singulares, monte $A^TA$
\lambda(A^TA) = 25 \text{ e } 0 | em uma diagonal, os autovalores estão à vista
\sigma_1 = \sqrt{25} = 5, \quad \sigma_2 = 0 | tire a raiz
```

Ela estica 5 vezes uma direção e apaga a outra: $A(0, 1) = (5, 0)$ e $A(1, 0) = (0, 0)$.

> [!nao] Só coincidem em um caso
>
> Quando a matriz é simétrica com autovalores $\geq 0$. Se for simétrica com um autovalor $-4$, o valor singular é $4$.

## O que ela conta de graça

- **[Posto](/conceitos/posto-de-uma-matriz):** quantos $\sigma_i \neq 0$.
- **Esticão máximo:** $\sigma_1$. É a [norma](/conceitos/normas-de-matrizes) da matriz.
- **Volume:** $|\det A| = \sigma_1\sigma_2\cdots\sigma_n$.
- **[Número de condição](/conceitos/numero-de-condicao):** $\frac{\sigma_1}{\sigma_n}$.
- **Os [quatro subespaços](/conceitos/quatro-subespacos-fundamentais):** as colunas de $U$ e de $V$ dão uma base ortonormal de cada.

```conta
Por que o volume é o produto dos $\sigma$
\lvert\det A\rvert = \lvert\det U\rvert \cdot \det\Sigma \cdot \lvert\det V^T\rvert | o determinante de um produto é o produto
= 1 \cdot \det\Sigma \cdot 1 | giro e espelho não mudam volume: determinante $1$ ou $-1$
= \sigma_1\sigma_2\cdots\sigma_n | diagonal: multiplique os números dela
```

## Os tamanhos

$A$ de $5 \times 3$: $U$ é $5 \times 5$, $\Sigma$ é $5 \times 3$, $V$ é $3 \times 3$. Como sobram linhas de zeros em $\Sigma$, usa-se a versão **econômica**: $U$ de $5 \times 3$ e $\Sigma$ de $3 \times 3$.

## Em camadas

$$
A = \sigma_1\vec{u}_1\vec{v}_1^{\,T} + \sigma_2\vec{u}_2\vec{v}_2^{\,T} + \dots
$$

```conta
As duas camadas de $\begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix}$
\text{camada 1} = \begin{pmatrix} 1,5 & 1,5 \\ 4,5 & 4,5 \end{pmatrix} | a mais forte, com $\sigma_1 = 3\sqrt{5} \approx 6,7$
\text{camada 2} = \begin{pmatrix} 1,5 & -1,5 \\ -0,5 & 0,5 \end{pmatrix} | a mais fraca, com $\sigma_2 = \sqrt{5} \approx 2,2$
\text{soma} = \begin{pmatrix} 3 & 0 \\ 4 & 5 \end{pmatrix} | $1,5 + 1,5 = 3$; $1,5 - 1,5 = 0$; $4,5 - 0,5 = 4$; $4,5 + 0,5 = 5$
```

Repare: em cada camada, uma linha é múltiplo da outra. Os números dela estão calculados em [calcular uma SVD](/conceitos/calcular-uma-svd).

Uma soma de matrizes simples, da mais importante para a menos. É a visão que leva à [compressão](/conceitos/aproximacao-de-posto-baixo), à [PCA](/conceitos/pca) e às recomendações.

> [!sim] Se for lembrar de uma só
>
> Muitos professores dizem que, se só pudessem ensinar uma decomposição, seria a SVD. Ela existe sempre, é estável, e contém quase todas as respostas das outras.

## Treine

**1.** Valores singulares de $\begin{pmatrix} -3 & 0 \\ 0 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $$
> A^TA = \begin{pmatrix} 9 & 0 \\ 0 & 4 \end{pmatrix}
> $$
>
> Autovalores 9 e 4. As raízes são **$3$ e $2$**: o sinal de menos some.

**2.** $\sigma = 7, 4, 0, 0$. Posto?

> [!resposta] Ver a resposta
>
> O posto conta os valores que não são zero. São dois, $7$ e $4$: posto **$2$**.

**3.** Valores singulares de uma matriz ortogonal.

> [!resposta] Ver a resposta
>
> Em uma ortogonal, $A^TA = I$. Os autovalores de $I$ são todos 1, e $\sqrt{1} = 1$.
>
> Todos valem **$1$**: ela não estica.
