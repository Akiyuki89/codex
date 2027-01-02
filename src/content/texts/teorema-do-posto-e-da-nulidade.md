> [!definicao]
>
> Para uma matriz com $n$ **colunas**:

$$
\text{posto} + \text{nulidade} = n
$$

O **posto** é a dimensão do que a matriz produz. A **nulidade** é a dimensão do que ela [transforma em zero](/conceitos/nucleo-de-uma-matriz).

> [!analogia] O salário no fim do mês
>
> O que você recebeu é igual ao que gastou mais o que guardou. Sempre. Sabendo dois, o terceiro sai. A matriz recebe $n$ dimensões. Umas **passam** e aparecem na saída. As outras são **esmagadas**. A soma tem de fechar.

```figura
titulo: O que entra se divide em dois
plano: -0.4 10.4 -0.4 4.4
altura: igual
eixos: nenhum
controle: r 0 6 4 1
leitura: posto {r} + nulidade {6-r} = 6 colunas
retangulo neutro: 1 2.6 8.4 1
retangulo verde: 1 1 1.4*r 1
retangulo erro: 1+1.4*r 1 1.4*(6-r) 1
segmento neutro: 2.4 2.6 2.4 3.6
segmento neutro: 3.8 2.6 3.8 3.6
segmento neutro: 5.2 2.6 5.2 3.6
segmento neutro: 6.6 2.6 6.6 3.6
segmento neutro: 8 2.6 8 3.6
texto neutro: 5.2 4 | o que entra
texto verde: 2.4 0.5 | passa
texto erro: 8 0.5 | some
```

## Por que é verdade

Olhe a escada. Cada coluna **tem** pivô ou **não tem**.

- Com pivô: conta para o posto.
- Sem pivô: é uma letra livre, e conta para a nulidade.

Toda coluna está em uma das duas listas. Fim da prova.

```conta
Contar em uma matriz
\begin{pmatrix} 1 & 2 & 1 & 4 \\ 2 & 4 & 3 & 9 \\ 3 & 6 & 4 & 13 \end{pmatrix} | 4 colunas: $n = 4$
\begin{pmatrix} 1 & 2 & 0 & 3 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 0 \end{pmatrix} | a forma reduzida dela
\text{com pivô: colunas 1 e 3} | posto 2
\text{sem pivô: colunas 2 e 4} | nulidade 2
2 + 2 = 4 | todas as colunas foram contadas, e nenhuma duas vezes
```

## Usar

**$A$ é $5 \times 8$ e o núcleo tem dimensão 3. Ela alcança todo $\mathbb{R}^5$?**

### 1. Posto

$8 - 3 = 5$

### 2. Compare

A saída vive em $\mathbb{R}^5$

### 3. Resposta

**Sim**: posto 5, alcança tudo

Nenhum número da matriz foi visto.

> [!nao] É o número de colunas
>
> Quem entra são os $\vec{x}$, e eles têm $n$ coordenadas, uma por coluna. Usar as linhas é o erro comum. No exemplo, o 5 não entra na soma.

## O que ele proíbe

**Mais colunas que linhas:** de 8 dimensões para 5, o posto é no máximo 5, então a nulidade é **pelo menos 3**. Não se comprime 8 em 5 sem perder.

**Mais linhas que colunas:** de 3 para 10, o posto é no máximo 3. A saída nunca enche $\mathbb{R}^{10}$. Não se cria informação.

```conta
As duas contas
\text{posto} \leq 5 | uma $5 \times 8$: cabem no máximo 5 pivôs, um por linha
\text{nulidade} = 8 - \text{posto} \geq 8 - 5 = 3 | tirar o maior posto possível deixa a menor nulidade
\text{posto} = 3 - \text{nulidade} \leq 3 | uma $10 \times 3$: só há 3 colunas
3 < 10 | a saída ocupa no máximo 3 das 10 dimensões
```

> [!sim] Um limite para compactadores
>
> Nenhuma matriz comprime **todo** arquivo sem perda. Os programas de compressão funcionam porque os arquivos reais têm repetição, e não porque venceram o teorema.

## As quatro peças

Junte as linhas, com $A^T$. Com $A$ de tamanho $m \times n$ e posto $r$:

| Subespaço | Mora em | Dimensão |
| --- | --- | --- |
| [linha](/conceitos/espaco-coluna-e-espaco-linha) | $\mathbb{R}^n$ | $r$ |
| núcleo | $\mathbb{R}^n$ | $n - r$ |
| coluna | $\mathbb{R}^m$ | $r$ |
| núcleo de $A^T$ | $\mathbb{R}^m$ | $m - r$ |

Os dois da entrada se completam em ângulo reto, e os dois da saída também. É o retrato completo de uma matriz, e na [SVD](/conceitos/decomposicao-em-valores-singulares) aparece uma base para cada um.

## Conferir em um exemplo

$\begin{pmatrix} 1 & 2 & 0 & 3 \\ 0 & 0 & 1 & 1 \\ 0 & 0 & 0 & 0 \end{pmatrix}$: 2 pivôs, 2 livres, 4 colunas. $2 + 2 = 4$ ✓. E as linhas: $m - r = 3 - 2 = 1$, a linha que zerou.

## Treine

**1.** $A$ é $4 \times 6$ de posto 4. Nulidade?

> [!resposta] Ver a resposta
>
> São 6 colunas: nulidade $= 6 - 4 =$ **2**. O 4 das linhas não entra na conta.

**2.** Uma $7 \times 3$ pode ter núcleo só com o zero?

> [!resposta] Ver a resposta
>
> Núcleo só com o zero é nulidade 0.
>
> Com 3 colunas, o posto teria de ser $3 - 0 = 3$, e em 7 linhas cabem 3 pivôs.
>
> **Sim**, se o posto for 3.

**3.** Uma $3 \times 7$ pode?

> [!resposta] Ver a resposta
>
> Em 3 linhas cabem no máximo 3 pivôs: posto até 3.
>
> A nulidade é pelo menos $7 - 3 = 4$.
>
> **Não** pode.
