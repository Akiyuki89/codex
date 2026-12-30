> [!definicao]
>
> A distância do ponto $P = (x_0, y_0, z_0)$ ao plano $ax + by + cz = d$ é

$$
\text{dist} = \frac{|a x_0 + b y_0 + c z_0 - d|}{\sqrt{a^2 + b^2 + c^2}}
$$

> [!analogia] A mosca e a mesa
>
> A mosca paira sobre a mesa. A que distância? Ninguém mede em diagonal até a borda. Mede-se **reto para baixo**. Se a mesa estiver inclinada, o “reto” inclina junto: é sempre na direção do pé da mesa, a [normal](/conceitos/equacao-do-plano).

```figura
titulo: Siga a normal até encostar
plano: -4 4.6 -2.6 4.2
altura: igual
eixos: nenhum
controle: a -2 2 0.5 0.5
controle: b -2 2 2 0.5
leitura: caminho torto: {raiz(9+a^2+b^2)}   distância: 3
superficie3 verde: u v 0 -2.4 2.4 -2.4 2.4
segmento3 ambar: 0 0 3 0 0 0
tracejado3 lilas: 0 0 3 a b 0
ponto3 lilas: a b 0
ponto3 neutro: 0 0 3 | P
```

## Passo a passo

**De $(3, 1, -2)$ a $2x - y + 2z = 7$.**

### 1. Substitua

$6 - 1 - 4 = 1$

### 2. Subtraia o d

$1 - 7 = -6$

### 3. Tamanho da normal

$\sqrt{4 + 1 + 4} = 3$

### 4. Divida

$\frac{6}{3} = 2$

> [!nao] O d muda de lado
>
> Com $ax + by + cz = d$, subtraia o $d$. Com $ax + by + cz + d = 0$, some. Para não errar, passe tudo para a esquerda e ponha o ponto **ali**.

## De onde vem

Ligue um ponto $Q$ qualquer do plano até $P$. A distância é a [sombra](/conceitos/projecao-de-um-vetor-em-outro) dessa seta na normal:

$$
\frac{|\overrightarrow{QP} \cdot \vec{n}|}{\lVert \vec{n} \rVert}
$$

Abrindo, aparece $ax_0 + by_0 + cz_0$ menos $ax_Q + by_Q + cz_Q$, que vale $d$. O $Q$ some. É palavra por palavra a história da [reta no plano](/conceitos/distancia-de-ponto-a-reta).

## O sinal é útil

Sem as barras, o resultado tem sinal. Positivo: o ponto está no lado para onde a normal **aponta**. Negativo: do outro lado.

Dois pontos com sinais contrários estão separados pelo plano: o segmento entre eles o fura. Um jogo descobre assim se a bola atravessou a parede entre um quadro e o seguinte.

> [!sim] Origem é de graça
>
> A distância da origem ao plano é $\frac{|d|}{\lVert \vec{n} \rVert}$. Se a normal for **unitária**, o próprio $d$ é a distância. É por isso que programas guardam planos com a normal normalizada.

## A altura de uma pirâmide

**Base no plano $x + 2y + 2z = 6$, topo em $(5, 5, 4)$. Qual é a altura?**

$$
\frac{|5 + 10 + 8 - 6|}{3} = \frac{17}{3} \approx 5,67
$$

Com a área da base, sai o volume: um terço de base vezes altura.

## Entre dois planos paralelos

Pegue um ponto de um e meça até o outro. Ou use o atalho: com a **mesma** normal nas duas equações, $\frac{|d_1 - d_2|}{\lVert \vec{n} \rVert}$.

## Ao contrário

**Que planos paralelos a $x + 2y - 2z = 0$ estão a 5 de distância?** $\frac{|d|}{3} = 5$, então $d = \pm 15$. Um de cada lado.

## Onde aparece

- **Usinagem:** uma face é plana se todos os pontos medidos estão a menos de 0,01 mm do plano ideal.
- **Classificação:** em aprendizado de máquina, um plano separa “spam” de “não spam”. A distância ao plano é a **confiança** da resposta: colado nele é dúvida, longe é certeza.
- **Câmera 3D:** seis planos cercam o que ela enxerga. Um objeto com distância negativa a algum deles nem é desenhado.

## Treine

**1.** De $(1, 2, 3)$ a $2x + 2y + z = 0$.

> [!resposta] Ver a resposta
>
> $\frac{9}{3} = 3$.

**2.** Da origem a $3x + 4z = 10$.

> [!resposta] Ver a resposta
>
> $\frac{10}{5} = 2$.

**3.** De $(4, 7, 9)$ a $z = 5$.

> [!resposta] Ver a resposta
>
> $4$: é só a diferença de altura.
