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

O passo 2, aberto:

```conta
Juntar os termos
(1 + 2t) + 2(3 - t) + 4t = 15 | $x$, $y$ e $z$ trocados pelos da reta
1 + 2t + 6 - 2t + 4t = 15 | abra o parêntese do meio
7 + 4t = 15 | os números: $1 + 6$; os $t$: $2 - 2 + 4$
4t = 8 \;\Rightarrow\; t = 2 | passe o 7, divida por 4
(1 + 4,\; 3 - 2,\; 8) = (5, 1, 8) | volte na reta com $t = 2$
```

> [!nao] O t não é a resposta
>
> $t = 2$ é o **instante** do furo. O lugar é $(5, 1, 8)$. Não pare no passo 3.

## Quando o t desaparece

**Reta $(1 + t,\; t,\; 2 - t)$ e plano $x + y + 2z = 9$.**

```conta
Substituir
(1 + t) + t + 2(2 - t) = 9 | a reta dentro do plano
1 + t + t + 4 - 2t = 9 | abra o parêntese
5 = 9 | $t + t - 2t = 0$: o $t$ sumiu, e sobrou uma **mentira**
```

O $t$ sumiu e sobrou uma **mentira**: nunca encosta. É **paralela**. Se o plano fosse $x + y + 2z = 5$, sobraria $5 = 5$, uma **verdade** para todo $t$: a reta está **contida**.

## Prever sem substituir

A reta não fura quando anda **deitada** em relação ao plano, isto é, quando a direção é perpendicular à [normal](/conceitos/equacao-do-plano):

$$
\vec{v} \cdot \vec{n} = 0
$$

No exemplo: $(1, 1, -1) \cdot (1, 1, 2) = 0$. Certo. Esse produto é justamente o número que multiplica o $t$. Se é zero, o $t$ some. Veja com letras:

```conta
De onde vem o teste
a(x_0 + v_1t) + b(y_0 + v_2t) + c(z_0 + v_3t) = d | uma reta qualquer em um plano qualquer
(ax_0 + by_0 + cz_0) + (av_1 + bv_2 + cv_3)t = d | separe o que tem $t$
\vec{n} \cdot P_0 + (\vec{n} \cdot \vec{v})\,t = d | cada parêntese é um produto escalar
t = \frac{d - \vec{n} \cdot P_0}{\vec{n} \cdot \vec{v}} | só dá para dividir se $\vec{n} \cdot \vec{v} \neq 0$
```

No primeiro exemplo: $\vec{n} \cdot P_0 = 1 + 6 + 0 = 7$ e $\vec{n} \cdot \vec{v} = 2 - 2 + 4 = 4$, então $t = \frac{15 - 7}{4} = 2$.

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

Saia da origem na direção da **normal**.

```conta
Seguir a normal até furar
(2t,\; t,\; -2t) | reta pela origem com direção $(2, 1, -2)$
2(2t) + t - 2(-2t) = 9 | substitua no plano
4t + t + 4t = 9 \;\Rightarrow\; t = 1 | junte: $9t = 9$
(2, 1, -2) | o ponto mais próximo
\sqrt{4 + 1 + 4} = 3 | a distância dele até a origem
```

A sombra de qualquer ponto em um plano se acha assim: siga a normal até furar. E andando **mais uma vez o mesmo tanto**, chega-se ao reflexo no espelho.

> [!sim] É a conta mais repetida do 3D
>
> Um raio sai do olho, passa por um ponto da tela e fura o plano de cada triângulo da cena. O menor $t$ positivo é o que você **vê**. O resto está atrás. Veja em [raio com objetos](/conceitos/intersecao-de-raio-com-objetos).

## Treine

**1.** Onde $(t, 2t, 3t)$ fura $x + y + z = 12$?

> [!resposta] Ver a resposta
>
> Substitua: $t + 2t + 3t = 12$.
>
> $6t = 12$, então $t = 2$.
>
> Fura em $(2, 4, 6)$. Confira: $2 + 4 + 6 = 12$.

**2.** $(1 + 3t, 2, 4 - t)$ e $x + 5y + 3z = 1$.

> [!resposta] Ver a resposta
>
> $(1 + 3t) + 5 \cdot 2 + 3(4 - t) = 1 + 3t + 10 + 12 - 3t = 23$.
>
> O $t$ sumiu e sobrou $23 = 1$, uma mentira.
>
> **Paralela.**

**3.** Reflexo da origem no plano $2x + y - 2z = 9$.

> [!resposta] Ver a resposta
>
> O pé da perpendicular é $(2, 1, -2)$, com $t = 1$.
>
> O reflexo anda o dobro: $t = 2$.
>
> $(4, 2, -4)$.
