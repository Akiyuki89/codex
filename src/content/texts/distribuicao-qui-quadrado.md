> [!definicao]
>
> Se $Z_1, \dots, Z_\nu$ são normais padrão independentes, a soma dos quadrados tem distribuição **qui-quadrado** com $\nu$ **graus de liberdade**:

$$
\chi^2_\nu = Z_1^2 + Z_2^2 + \cdots + Z_\nu^2
$$

$$
E = \nu \qquad \text{Var} = 2\nu
$$

> [!analogia] Erros no alvo
>
> Você joga um dardo no centro. Erra um pouco para o lado ($Z_1$) e um pouco para cima ($Z_2$). A distância ao quadrado até o centro é $Z_1^2 + Z_2^2$: uma qui-quadrado com 2 graus de liberdade. Ela mede **quanto você errou ao todo**, sem ligar para a direção.

```figura
titulo: Mais parcelas, mais para a direita
plano: -0.8 30.8 -0.015 0.36
altura: 260
eixos: x
marcas: 5 0
controle: v 2 20 4 1
controle: c 1 30 9.5 0.5
leitura: {v} graus de liberdade, média {v}
area erro: x^(v/2-1)*exp(-x/2)/(2^(v/2)*gama(v/2)) c 30.8
curva verde: x^(v/2-1)*exp(-x/2)/(2^(v/2)*gama(v/2)) 0.01 30.8
segmento ambar: v 0 v 0.02
```

## O que são graus de liberdade

São os números que **podem variar à vontade**.

**Exemplo:** três desvios em relação à média da própria amostra somam sempre zero. Se os dois primeiros são $+4$ e $-1$, o terceiro é obrigado a ser $-3$. Três números, só **dois** livres.

Cada coisa que você estima com os próprios dados amarra um número e tira **1 grau**.

## A tabela que se usa

O valor que só 5% das qui-quadrado passam, por acaso:

| $\nu$ | 5% | 1% |
| --- | --- | --- |
| 1 | 3,84 | 6,63 |
| 2 | 5,99 | 9,21 |
| 3 | 7,81 | 11,34 |
| 4 | 9,49 | 13,28 |
| 5 | 11,07 | 15,09 |
| 10 | 18,31 | 23,21 |

Repare em $\nu = 1$: $3{,}84 = 1{,}96^2$. É a [normal](/conceitos/regra-68-95-99-7) ao quadrado.

## Onde ela trabalha

**1. Comparar contagens com o esperado.** No [teste qui-quadrado](/conceitos/teste-qui-quadrado), cada parcela $\frac{(O - E)^2}{E}$ é quase um $Z^2$. Some e veja se passou da tabela.

**2. Falar da variância.** Se os dados são normais, com variância $\sigma^2$ e variância amostral $s^2$:

$$
\frac{(n-1)s^2}{\sigma^2} \sim \chi^2_{n-1}
$$

## Passo a passo

**Uma máquina deveria ter desvio de 2 g. Em 11 pacotes, o desvio foi 3 g. Azar ou problema?**

### 1. Graus de liberdade

$11 - 1 = 10$

### 2. Calcule

$\frac{10 \cdot 9}{4} = 22{,}5$

### 3. Compare com a tabela

passa de 18,31 (5%) e não de 23,21 (1%)

### 4. Conclua

só 1,3% das máquinas boas dariam isso: vale investigar

> [!atencao] Só a cauda da direita
>
> Quase sempre, “grande demais” é que preocupa. Mas um valor **perto de zero** também é estranho: dados que combinam bem demais com a teoria podem ter sido inventados. Foi o que Fisher notou nos números das ervilhas de Mendel.

> [!nao] Precisa ser normal
>
> A conta com a variância é sensível: se os dados não são normais, ela erra bastante, mesmo com amostra grande.

## Treine

**1.** Média e desvio da qui-quadrado com 8 graus?

> [!resposta] Ver a resposta
>
> $8$ e $\sqrt{16} = 4$.

**2.** Some uma $\chi^2_3$ e uma $\chi^2_5$ independentes. O que dá?

> [!resposta] Ver a resposta
>
> $\chi^2_8$: as parcelas se juntam.

**3.** Cinco números têm média fixa. Quantos graus de liberdade?

> [!resposta] Ver a resposta
>
> 4.
