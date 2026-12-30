> [!definicao]
>
> A **correlação de Spearman** é a [de Pearson](/conceitos/correlacao-de-pearson) aplicada aos **postos** (1º, 2º, 3º...). Sem empates, com $d_i$ a diferença entre os dois postos:

$$
\rho = 1 - \frac{6\sum d_i^2}{n(n^2 - 1)}
$$

> [!analogia] Dois jurados
>
> Um dá notas de 9,0 a 9,8. O outro, de 2 a 10. As notas são bem diferentes, mas os dois puseram os cantores na **mesma ordem**. Eles concordam! Spearman compara as filas, e não as notas.

```figura
titulo: Uma curva vira reta quando se usa a posição
plano: -0.4 6.6 -0.4 6.6
altura: igual
eixos: nenhum
passo: Os valores: sempre sobe, mas em curva. Pearson dá 0,91.
segmento neutro: 0 0 6.4 0
segmento neutro: 0 0 0 6.4
ponto lilas: 1 0.19
ponto lilas: 2 0.38
ponto lilas: 3 0.75
ponto lilas: 4 1.5
ponto lilas: 5 3
ponto lilas: 6 6
passo: As posições: 1º com 1º, 2º com 2º. Spearman dá 1.
segmento neutro: 0 0 6.4 0
segmento neutro: 0 0 0 6.4
tracejado neutro: 0 0 6.3 6.3
ponto verde: 1 1
ponto verde: 2 2
ponto verde: 3 3
ponto verde: 4 4
ponto verde: 5 5
ponto verde: 6 6
```

## Passo a passo

**Horas 1, 2, 3, 4, 5 e notas 3, 5, 4, 8, 10.**

### 1. Postos das horas

$1, 2, 3, 4, 5$

### 2. Postos das notas

$1, 3, 2, 4, 5$

### 3. Diferenças

$0, -1, 1, 0, 0$

### 4. Quadrados

somam $2$

### 5. Aplique

$1 - \frac{6 \cdot 2}{5 \cdot 24} = 1 - 0{,}1 = 0{,}9$

**Empates?** Quem empatou divide os lugares: dois no 3º e 4º recebem $3{,}5$ cada. Aí use a fórmula de Pearson nos postos.

## Pearson ou Spearman?

| Situação | Use |
| --- | --- |
| nuvem em forma de reta | Pearson |
| sempre sobe, em curva | Spearman |
| valores extremos | Spearman |
| “ruim, bom, ótimo” | Spearman |
| rankings | Spearman |

Calcular **as duas** ajuda: se Spearman é bem maior, a relação é curva ou há um extremo atrapalhando.

## O extremo perde a força

Dados $x = 1, 2, 3, 4, 5$ e $y = 5, 4, 3, 2, 100$. Pearson: $0{,}69$, “forte e positiva”. Spearman: $0$. Quatro dos cinco pontos **descem**. O 100, para Spearman, é só “o 5º lugar”.

> [!atencao] Também não vê U
>
> Se a relação sobe e depois desce, Spearman também pode dar zero. Ele mede relações **monótonas**, que vão sempre na mesma direção.

> [!sim] A prima de Kendall
>
> O **tau** de Kendall conta pares: em quantos os dois jurados concordam sobre quem é melhor, menos em quantos discordam, sobre o total de pares. No exemplo dos 5 alunos, são 9 concordâncias e 1 discordância em 10 pares: $\tau = 0{,}8$.

## Treine

**1.** Dois jurados: A pôs 1, 2, 3, 4, e B pôs 4, 3, 2, 1. $\rho$?

> [!resposta] Ver a resposta
>
> $\sum d^2 = 9 + 1 + 1 + 9 = 20$: $1 - \frac{120}{60} = -1$.

**2.** Postos de 10, 20, 20, 50?

> [!resposta] Ver a resposta
>
> $1$; $2{,}5$; $2{,}5$; $4$.

**3.** Se eu trocar $y$ por $\ln y$, o que muda em Spearman?

> [!resposta] Ver a resposta
>
> Nada: a ordem é a mesma.
