> [!definicao]
>
> A **hipérbole** reúne os pontos cuja **diferença** das distâncias a dois focos é constante. Centrada na origem:

$$
\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1
$$

> [!analogia] Quem ouviu o trovão primeiro?
>
> Duas pessoas, em cidades diferentes, ouvem o mesmo trovão. Uma ouve 6 segundos antes. Ninguém sabe a que distância o raio caiu. Mas sabe-se que ele caiu **2 quilômetros mais perto** de uma do que da outra. Todos os lugares que combinam com essa pista formam uma curva: um ramo de hipérbole.

```figura
titulo: A diferença é sempre 6
plano: -11 11 -8 8
altura: igual
controle: y -7 7 4 0.5
leitura: {raiz((3*raiz(1+y^2/16)+5)^2+y^2)} − {raiz((3*raiz(1+y^2/16)-5)^2+y^2)} = 6
parametrica neutro: 3*raiz(1+t^2/16) t -9 9
parametrica neutro: -3*raiz(1+t^2/16) t -9 9
segmento verde: -5 0 3*raiz(1+y^2/16) y
segmento lilas: 5 0 3*raiz(1+y^2/16) y
ponto neutro: -5 0
ponto neutro: 5 0
ponto ambar: 3*raiz(1+y^2/16) y
```

## Da regra à equação

Focos em $(\pm c, 0)$ e diferença $2a$. Para um ponto do ramo direito, a distância maior é até o foco da esquerda. Chame de $R$ a distância ao foco da direita: $R = \sqrt{(x - c)^2 + y^2}$.

```conta
Primeiro quadrado
\sqrt{(x + c)^2 + y^2} - R = 2a | a diferença é fixa
\sqrt{(x + c)^2 + y^2} = 2a + R | passe o $R$ para a direita
(x + c)^2 + y^2 = 4a^2 + 4aR + (x - c)^2 + y^2 | eleve ao quadrado; $R^2$ é o que estava dentro da raiz
4cx = 4a^2 + 4aR | abra: $x^2$, $c^2$ e $y^2$ cancelam, e sobra $2cx + 2cx$
cx - a^2 = aR | divida por 4 e deixe a raiz sozinha
```

```conta
Segundo quadrado
c^2x^2 - 2a^2cx + a^4 = a^2(x^2 - 2cx + c^2 + y^2) | eleve ao quadrado e abra
c^2x^2 + a^4 = a^2x^2 + a^2c^2 + a^2y^2 | $-2a^2cx$ está dos dois lados: cancela
(c^2 - a^2)x^2 - a^2y^2 = a^2(c^2 - a^2) | junte as letras à esquerda
b^2x^2 - a^2y^2 = a^2b^2 | aqui $c$ é maior que $a$: chame $c^2 - a^2$ de $b^2$
\frac{x^2}{a^2} - \frac{y^2}{b^2} = 1 | divida tudo por $a^2b^2$
```

Foi daí que saiu o $c^2 = a^2 + b^2$.

```conta
Medir a diferença em $\left(5,\; \frac{16}{3}\right)$, com focos $(\pm 5, 0)$
\sqrt{(5 - 5)^2 + \left(\frac{16}{3}\right)^2} = \frac{16}{3} | o foco da direita está bem embaixo do ponto
\sqrt{10^2 + \frac{256}{9}} = \sqrt{\frac{1156}{9}} = \frac{34}{3} | até o da esquerda; $100 = \frac{900}{9}$ e $34^2 = 1156$
\frac{34}{3} - \frac{16}{3} = \frac{18}{3} = 6 | a diferença é $2a$, com $a = 3$
```

## Ler a equação

**$\frac{x^2}{9} - \frac{y^2}{16} = 1$.**

### 1. Quem é positivo?

O $x$: abre para os **lados**

### 2. Vértices

$a = 3$: $(\pm 3, 0)$

### 3. Some para o foco

$c^2 = 9 + 16 = 25$

### 4. Focos

$(\pm 5, 0)$

> [!nao] Na hipérbole se soma
>
> $c^2 = a^2 + b^2$. Os focos ficam **depois** dos vértices, no meio da boca de cada ramo, então $c$ é o maior dos três. Na [elipse](/conceitos/focos-e-eixos-da-elipse) era o contrário.

## a não é “o maior” aqui

Na hipérbole, $a^2$ é o número embaixo do termo **positivo**, seja grande ou pequeno.

| Equação | Vértices |
| --- | --- |
| $\frac{x^2}{9} - \frac{y^2}{16} = 1$ | $(\pm 3, 0)$: abre para os lados |
| $\frac{y^2}{16} - \frac{x^2}{9} = 1$ | $(0, \pm 4)$: abre para cima e para baixo |

> [!sim] O teste do zero
>
> Ponha $y = 0$ na primeira: $x = \pm 3$. Existe. Ponha $x = 0$: $-\frac{y^2}{16} = 1$, impossível. Ela corta o eixo $x$ e **não** corta o $y$. Está dito para que lado abre.

## O vão no meio

Entre $x = -3$ e $x = 3$ não há curva. Para $x = 1$, seria $\frac{y^2}{16} = \frac{1}{9} - 1$, negativo. Por isso ela tem dois pedaços, os **ramos**, que nunca se encontram.

```conta
Procurar a curva em $x = 1$
\frac{1}{9} - \frac{y^2}{16} = 1 | troque o $x$ por 1
-\frac{y^2}{16} = 1 - \frac{1}{9} = \frac{8}{9} | passe a fração
y^2 = -\frac{128}{9} | multiplique por $-16$: quadrado **negativo**, não há ponto
```

O segmento entre os vértices mede $2a$: é também a **diferença** fixa das distâncias.

## Elipse ou hipérbole?

| | Elipse | Hipérbole |
| --- | --- | --- |
| Distâncias | somam $2a$ | subtraem $2a$ |
| Sinal | $+$ | $-$ |
| $c^2$ | $a^2 - b^2$ | $a^2 + b^2$ |
| Focos | por dentro | além dos vértices |
| Fecha? | sim | não |

## Uma hipérbole que você já conhece

O gráfico de $y = \frac{1}{x}$ é uma hipérbole. Só está **girado** 45°: os eixos dela são as retas $y = x$ e $y = -x$. É a curva do “dobrou a velocidade, caiu pela metade o tempo”. O giro que revela isso está em [rotação de eixos](/conceitos/rotacao-de-eixos).

Confira pela definição. Os focos de $xy = 1$ são $(\sqrt{2}, \sqrt{2})$ e $(-\sqrt{2}, -\sqrt{2})$. No ponto $(1, 1)$, as distâncias são $2 - \sqrt{2}$ e $2 + \sqrt{2}$: diferença $2\sqrt{2} \approx 2,83$. No ponto $(2;\; 0,5)$, $1,09$ e $3,91$: a mesma diferença.

## Localizar pelo som

Voltando ao trovão: o som anda cerca de 1 km a cada 3 segundos. Diferença de 6 segundos, diferença de 2 km: uma hipérbole. Uma **terceira** pessoa dá outra hipérbole, e as duas se cruzam no lugar do raio. Navios se localizavam assim, comparando a chegada de sinais de rádio, muito antes do GPS. Biólogos ainda acham baleias desse jeito, com microfones no mar.

## Montar

```conta
Focos $(\pm 13, 0)$ e vértices $(\pm 5, 0)$
a = 5 \qquad c = 13 | vértice e foco, contados do centro
b^2 = c^2 - a^2 | de $c^2 = a^2 + b^2$, isole o $b^2$
b^2 = 169 - 25 = 144 | faça a conta
\frac{x^2}{25} - \frac{y^2}{144} = 1 | os focos estão no eixo $x$: o termo positivo é o do $x$
```

## Treine

**1.** Vértices e focos de $\frac{x^2}{16} - \frac{y^2}{9} = 1$.

> [!resposta] Ver a resposta
>
> $a^2 = 16$ está embaixo do termo positivo, o $x$: vértices em $(\pm 4, 0)$.
>
> $c^2 = 16 + 9 = 25$, então $c = 5$: focos em $(\pm 5, 0)$.

**2.** Para onde abre $y^2 - 4x^2 = 4$?

> [!resposta] Ver a resposta
>
> Divida por 4: $\frac{y^2}{4} - x^2 = 1$.
>
> O positivo é o $y$: abre **para cima e para baixo**.
>
> Com $x = 0$, $y^2 = 4$: vértices $(0, \pm 2)$.

**3.** $(5, \frac{16}{3})$ está em $\frac{x^2}{9} - \frac{y^2}{16} = 1$?

> [!resposta] Ver a resposta
>
> Ponha o ponto: $\frac{25}{9} - \frac{1}{16} \cdot \frac{256}{9}$.
>
> $256 \div 16 = 16$, então fica $\frac{25}{9} - \frac{16}{9} = \frac{9}{9} = 1$.
>
> **Sim.**
