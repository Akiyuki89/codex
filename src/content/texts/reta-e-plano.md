> [!definicao]
>
> Uma reta pode **furar** um plano em um ponto, ser **paralela** a ele, ou estar **contida** nele. Para saber, substitua a reta na equação do plano e resolva para $t$.

> [!analogia] A agulha e o pano
>
> Aponte a agulha para o pano: ela **atravessa** em um furo. Deixe-a pairando, deitada, acima do pano: nunca encosta. Ou deite-a **em cima** do pano: ela toca em todos os pontos. Não há uma quarta posição.

```figura
titulo: Atravessar, pairar ou deitar
plano: -4.4 4.6 -3 4
altura: igual
eixos: nenhum
superficie3 verde: u v 0 -2.6 2.6 -2.6 2.6
passo: Fura: um ponto só.
segmento3 lilas: 1.2 -1.5 -2.2 -1.2 1.5 2.8
ponto3 ambar: 0.144 -0.18 0
passo: Paralela: nenhum ponto.
segmento3 lilas: 1.6 -2.4 1.6 -1.6 2.4 1.6
tracejado3 neutro: 1.6 -2.4 0 -1.6 2.4 0
passo: Contida: todos os pontos.
segmento3 ambar: 1.6 -2.4 0 -1.6 2.4 0
```

## Achar o furo

**Reta $(1 + 2t,\; 3 - t,\; 4t)$ e plano $x + 2y + z = 15$.**

### 1. Substitua

$(1 + 2t) + 2(3 - t) + 4t = 15$

### 2. Junte

$7 + 4t = 15$

### 3. Resolva

$t = 2$

### 4. Volte na reta

$(5, 1, 8)$

Teste no plano: $5 + 2 + 8 = 15$. Certo.

> [!nao] O t não é a resposta
>
> $t = 2$ é o **instante** do furo. O lugar é $(5, 1, 8)$. Não pare no passo 3.

## Quando o t desaparece

**Reta $(1 + t,\; t,\; 2 - t)$ e plano $x + y + 2z = 9$.**

$$
1 + t + t + 4 - 2t = 9 \quad\Rightarrow\quad 5 = 9
$$

O $t$ sumiu e sobrou uma **mentira**: nunca encosta. É **paralela**. Se o plano fosse $x + y + 2z = 5$, sobraria $5 = 5$, uma **verdade** para todo $t$: a reta está **contida**.

## Prever sem substituir

A reta não fura quando anda **deitada** em relação ao plano, isto é, quando a direção é perpendicular à [normal](/conceitos/equacao-do-plano):

$$
\vec{v} \cdot \vec{n} = 0
$$

No exemplo: $(1, 1, -1) \cdot (1, 1, 2) = 0$. Certo. Esse produto é justamente o número que multiplica o $t$. Se é zero, o $t$ some.

| $\vec{v} \cdot \vec{n}$ | Um ponto da reta está no plano? | A reta |
| --- | --- | --- |
| não é zero | tanto faz | fura |
| zero | não | paralela |
| zero | sim | contida |

> [!nao] Não troque os papéis
>
> Produto **zero** com a normal é **paralela** ao plano, e não perpendicular. A normal já aponta para fora; quem é perpendicular a ela está deitado. A reta é perpendicular ao plano quando é **paralela** à normal.

## O pé da perpendicular

**Qual ponto do plano $2x + y - 2z = 9$ é o mais próximo da origem?**

Saia da origem na direção da **normal**: $(2t, t, -2t)$. Substitua: $4t + t + 4t = 9$, então $t = 1$. O ponto é $(2, 1, -2)$, a $\sqrt{9} = 3$ de distância.

A sombra de qualquer ponto em um plano se acha assim: siga a normal até furar. E andando **mais uma vez o mesmo tanto**, chega-se ao reflexo no espelho.

> [!sim] É a conta mais repetida do 3D
>
> Um raio sai do olho, passa por um ponto da tela e fura o plano de cada triângulo da cena. O menor $t$ positivo é o que você **vê**. O resto está atrás. Veja em [raio com objetos](/conceitos/intersecao-de-raio-com-objetos).

## Treine

**1.** Onde $(t, 2t, 3t)$ fura $x + y + z = 12$?

> [!resposta] Ver a resposta
>
> $6t = 12$, $t = 2$: $(2, 4, 6)$.

**2.** $(1 + 3t, 2, 4 - t)$ e $x + 5y + 3z = 1$.

> [!resposta] Ver a resposta
>
> $1 + 3t + 10 + 12 - 3t = 23 \neq 1$: **paralela**.

**3.** Reflexo da origem no plano $2x + y - 2z = 9$.

> [!resposta] Ver a resposta
>
> O dobro do pé: $(4, 2, -4)$.
