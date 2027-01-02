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

## De onde vêm a média e a variância

```conta
Uma parcela de cada vez
E(Z^2) = \text{Var}(Z) + E(Z)^2 = 1 + 0 = 1 | a variância da normal padrão é 1, e a média, 0
E(\chi^2_\nu) = \underbrace{1 + 1 + \cdots + 1}_{\nu} = \nu | a média da soma é a soma das médias
E(Z^4) = \int z^3 \cdot z\varphi(z)\,dz = 3\,E(Z^2) = 3 | por partes: derive $z^3$; a antiderivada de $z\varphi$ é $-\varphi$
\text{Var}(Z^2) = E(Z^4) - E(Z^2)^2 = 3 - 1 = 2 | média dos quadrados menos quadrado da média
\text{Var}(\chi^2_\nu) = 2 + 2 + \cdots + 2 = 2\nu | parcelas independentes: variâncias se somam
```

## O que são graus de liberdade

São os números que **podem variar à vontade**.

**Exemplo:** três desvios em relação à média da própria amostra somam sempre zero. Se os dois primeiros são $+4$ e $-1$, o terceiro é obrigado a ser $-3$. Três números, só **dois** livres.

Cada coisa que você estima com os próprios dados amarra um número e tira **1 grau**.

```conta
Por que os desvios somam zero
(x_1 - \bar{x}) + (x_2 - \bar{x}) + (x_3 - \bar{x}) | três desvios
= (x_1 + x_2 + x_3) - 3\bar{x} | junte os dados e as médias
= 3\bar{x} - 3\bar{x} = 0 | a soma dos dados é 3 vezes a média
4 + (-1) + d = 0 \Rightarrow d = -3 | sabendo dois, o terceiro é obrigado
```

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

```conta
Por que $n - 1$, e não $n$
\sum(x_i - \mu)^2 = \sum(x_i - \bar{x})^2 + n(\bar{x} - \mu)^2 | separe a distância até $\mu$ em duas partes
\frac{\sum(x_i - \mu)^2}{\sigma^2} = \frac{(n-1)s^2}{\sigma^2} + \left(\frac{\bar{x} - \mu}{\sigma/\sqrt{n}}\right)^2 | divida tudo por $\sigma^2$; lembre que $(n-1)s^2 = \sum(x_i - \bar{x})^2$
\chi^2_n = \frac{(n-1)s^2}{\sigma^2} + \chi^2_1 | à esquerda, $n$ escores z ao quadrado; à direita, um no fim
\frac{(n-1)s^2}{\sigma^2} \sim \chi^2_{n-1} | sobram $n - 1$ parcelas livres
```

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

```conta
A conta, com os números no lugar
s^2 = 3^2 = 9 \qquad \sigma^2 = 2^2 = 4 | desvios ao quadrado viram variâncias
\frac{(n-1)s^2}{\sigma^2} = \frac{10 \cdot 9}{4} | $n - 1 = 10$
= \frac{90}{4} = 22,5 | o esperado seria 10, a média da $\chi^2_{10}$
\frac{22,5 - 10}{\sqrt{20}} \approx 2,8 | quase 3 desvios acima do esperado
```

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
> Média: $\nu = 8$. Variância: $2\nu = 16$.
>
> $$
> \sigma = \sqrt{16} = 4
> $$

**2.** Some uma $\chi^2_3$ e uma $\chi^2_5$ independentes. O que dá?

> [!resposta] Ver a resposta
>
> São 3 quadrados mais 5 quadrados, todos independentes: $3 + 5 = 8$ parcelas.
>
> **$\chi^2_8$**.

**3.** Cinco números têm média fixa. Quantos graus de liberdade?

> [!resposta] Ver a resposta
>
> Quatro podem ser quaisquer. O quinto é obrigado a fechar a média.
>
> $$
> 5 - 1 = 4
> $$
