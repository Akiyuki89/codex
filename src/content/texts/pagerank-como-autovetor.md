> [!definicao]
>
> No **PageRank**, a nota de uma página é a soma do que recebe das que apontam para ela, e cada uma **reparte** a nota por igual entre os seus links:

$$
\vec{x} = M\vec{x}
$$

$\vec{x}$ é o [autovetor](/conceitos/autovalores-e-autovetores) do autovalor 1 da matriz de links.

> [!analogia] O turista sem mapa
>
> Ele está em uma praça, escolhe uma rua ao acaso, chega a outra praça, escolhe de novo. Depois de um ano, conte quantas vezes esteve em cada praça. As mais visitadas são as **centrais**, mesmo que ninguém tenha dito quais eram. A nota da página é a fração do tempo que o turista passa nela.

```figura
titulo: Quatro páginas e os seus links
plano: -0.6 6.6 -0.8 4.6
altura: igual
eixos: nenhum
seta neutro: 1.5 3.6 4.4 3.6
seta neutro: 1.2 3.1 4.6 0.8
seta neutro: 5 3.1 5 1
seta neutro: 4.4 0.3 1.6 0.3
seta neutro: 4.5 0.9 1.4 3.3
seta neutro: 1.2 1 4.6 3.2
disco verde: 1 3.6 0.45
disco lilas: 5 3.6 0.5
disco ambar: 5 0.4 0.55
disco neutro: 1 0.4 0.35
texto neutro: 0.2 3.6 | A
texto neutro: 6 3.6 | B
texto neutro: 6 0.4 | C
texto neutro: 0.2 0.4 | D
```

A aponta para B e C. B aponta para C. C aponta para A e D. D aponta para B.

## Montar e resolver

### 1. Cada coluna reparte

$$
M = \begin{pmatrix} 0 & 0 & \frac{1}{2} & 0 \\ \frac{1}{2} & 0 & 0 & 1 \\ \frac{1}{2} & 1 & 0 & 0 \\ 0 & 0 & \frac{1}{2} & 0 \end{pmatrix}
$$

### 2. As equações

$a = \frac{c}{2}$, $d = \frac{c}{2}$, $b = \frac{a}{2} + d$, $c = \frac{a}{2} + b$

### 3. Ponha c = 4

$a = 2$, $d = 2$, $b = 3$, e $c = 1 + 3 = 4$ ✓

### 4. Divida pelo total, 11

$A\ 18\%$, $B\ 27\%$, $C\ 36\%$, $D\ 18\%$

---

```conta
As equações, resolvidas
b = \frac{a}{2} + d = \frac{c}{4} + \frac{c}{2} = \frac{3c}{4} | troque $a$ e $d$ por $\frac{c}{2}$
c = 4: \; a = 2, \; d = 2, \; b = 3 | um $c$ que evita frações
\frac{a}{2} + b = 1 + 3 = 4 = c | a equação que sobrou confere
2 + 3 + 4 + 2 = 11 | o total
\frac{2}{11} \approx 18\% \quad \frac{3}{11} \approx 27\% \quad \frac{4}{11} \approx 36\% | as notas
```

```conta
O turista, a partir de 25% em cada praça
(0,25; \; 0,25; \; 0,25; \; 0,25) | começo: tudo igual
a = \frac{0,25}{2} = 0,125 \quad d = 0,125 | passo 1: metade de C para cada um
b = \frac{0,25}{2} + 0,25 = 0,375 \quad c = 0,375 | metade de A mais D; metade de A mais B
a = d = 0,1875 \quad b = 0,1875 \quad c = 0,4375 | passo 2: a mesma regra
(0,182; \; 0,273; \; 0,364; \; 0,182) | depois de muitos passos: as notas de cima
```

C ganha. E repare: A e D têm um link de entrada cada, e a mesma nota, porque os dois vêm de C, que é **importante**.

> [!nao] Contar links não basta
>
> Antes, os buscadores contavam quantos apontavam para você. Bastava criar mil páginas falsas. No PageRank, voto de página sem importância não vale quase nada.

## Dois buracos, e o remendo

- **Beco sem saída:** uma página sem links. O turista fica preso, e a nota **vaza** do sistema.
- **Clube fechado:** páginas que só apontam entre si sugam toda a nota.

O remendo: com 85% de chance, siga um link. Com 15%, pule para uma página **sorteada**.

$$
G = 0,85\,M + 0,15 \cdot \frac{1}{n}\begin{pmatrix} 1 & \cdots & 1 \\ \vdots & & \vdots \\ 1 & \cdots & 1 \end{pmatrix}
$$

(coluna sem links vira toda $\frac{1}{n}$). Agora $G$ é toda **positiva**, e [Perron-Frobenius](/conceitos/teorema-de-perron-frobenius) garante: existe uma resposta, só uma, e toda positiva.

```conta
A coluna de A, com o remendo
\left(0, \frac{1}{2}, \frac{1}{2}, 0\right) | a coluna de A em $M$: metade para B, metade para C
0,15 \cdot \frac{1}{4} = 0,0375 | o sorteio dá isto para cada uma das 4 páginas
0,85 \cdot \frac{1}{2} + 0,0375 = 0,4625 | as casas de B e de C
0,85 \cdot 0 + 0,0375 = 0,0375 | as de A e de D: agora **positivas**
0,0375 + 0,4625 + 0,4625 + 0,0375 = 1 | a coluna continua somando 1
```

## Calcular com bilhões de páginas

[Método da potência](/conceitos/metodo-da-potencia): comece com todos iguais e multiplique. O segundo autovalor de $G$ é no máximo $0,85$. Então 50 voltas reduzem o erro a $0,85^{50} \approx 0,0003$. Não importa se são mil páginas ou um trilhão: **o número de voltas é o mesmo**.

```conta
Por que 0,85
\vec{x} = \vec{x}^* + \vec{e} | a nota de agora é a certa mais um erro
\text{soma de } \vec{e} = 1 - 1 = 0 | as duas somam 1: o erro soma zero
G\vec{e} = 0,85\,M\vec{e} + \frac{0,15}{n} \cdot 0 | a parte do sorteio multiplica a soma do erro, que é zero
= 0,85\,M\vec{e} | e $M$ não aumenta o total do erro: ele cai pelo menos 15% por volta
```

E $G$ nunca é montada. Ela é cheia, mas é $M$ (quase só zeros) mais uma constante, e as duas partes são aplicadas em separado.

> [!sim] Serve para qualquer rede
>
> Troque páginas por artigos e links por citações. Por proteínas que interagem. Por jogadores que passam a bola. “Quem é central?” tem sempre a mesma conta.

## Treine

**1.** Três páginas em círculo: A para B, B para C, C para A. Notas?

> [!resposta] Ver a resposta
>
> $b = a$, $c = b$ e $a = c$: as três são iguais.
>
> Somam 1: $\frac{1}{3}$ cada.

**2.** Uma página tem nota $0,2$ e 4 links. Quanto manda a cada um?

> [!resposta] Ver a resposta
>
> Reparte por igual: $\frac{0,2}{4} = 0,05$.

**3.** Por que não usar 0% de sorteio?

> [!resposta] Ver a resposta
>
> Sem sorteio, becos e clubes fechados **estragam** a resposta.
>
> Exemplo: A aponta para B, e B não aponta para ninguém. A nota vai $(0,5;\; 0,5) \to (0;\; 0,5) \to (0; 0)$: vazou tudo.
