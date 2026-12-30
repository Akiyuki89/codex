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

## Parece autovalor, mas não é

| | Autovalores | Valores singulares |
| --- | --- | --- |
| Matriz | quadrada | **qualquer** |
| Existe sempre | não | **sim** |
| Valores | até complexos | reais, $\geq 0$ |
| Entrada e saída | mesma direção | duas direções |
| Ângulo reto | só simétricas | **sempre** |

**Exemplo:** $\begin{pmatrix} 0 & 5 \\ 0 & 0 \end{pmatrix}$ tem autovalores $0$ e $0$, que não contam nada. Os valores singulares são $5$ e $0$: ela estica 5 vezes uma direção e apaga a outra.

> [!nao] Só coincidem em um caso
>
> Quando a matriz é simétrica com autovalores $\geq 0$. Se for simétrica com um autovalor $-4$, o valor singular é $4$.

## O que ela conta de graça

- **[Posto](/conceitos/posto-de-uma-matriz):** quantos $\sigma_i \neq 0$.
- **Esticão máximo:** $\sigma_1$. É a [norma](/conceitos/normas-de-matrizes) da matriz.
- **Volume:** $|\det A| = \sigma_1\sigma_2\cdots\sigma_n$.
- **[Número de condição](/conceitos/numero-de-condicao):** $\frac{\sigma_1}{\sigma_n}$.
- **Os [quatro subespaços](/conceitos/quatro-subespacos-fundamentais):** as colunas de $U$ e de $V$ dão uma base ortonormal de cada.

## Os tamanhos

$A$ de $5 \times 3$: $U$ é $5 \times 5$, $\Sigma$ é $5 \times 3$, $V$ é $3 \times 3$. Como sobram linhas de zeros em $\Sigma$, usa-se a versão **econômica**: $U$ de $5 \times 3$ e $\Sigma$ de $3 \times 3$.

## Em camadas

$$
A = \sigma_1\vec{u}_1\vec{v}_1^{\,T} + \sigma_2\vec{u}_2\vec{v}_2^{\,T} + \dots
$$

Uma soma de matrizes simples, da mais importante para a menos. É a visão que leva à [compressão](/conceitos/aproximacao-de-posto-baixo), à [PCA](/conceitos/pca) e às recomendações.

> [!sim] Se for lembrar de uma só
>
> Muitos professores dizem que, se só pudessem ensinar uma decomposição, seria a SVD. Ela existe sempre, é estável, e contém quase todas as respostas das outras.

## Treine

**1.** Valores singulares de $\begin{pmatrix} -3 & 0 \\ 0 & 2 \end{pmatrix}$.

> [!resposta] Ver a resposta
>
> $3$ e $2$.

**2.** $\sigma = 7, 4, 0, 0$. Posto?

> [!resposta] Ver a resposta
>
> $2$.

**3.** Valores singulares de uma matriz ortogonal.

> [!resposta] Ver a resposta
>
> Todos $1$: ela não estica.
