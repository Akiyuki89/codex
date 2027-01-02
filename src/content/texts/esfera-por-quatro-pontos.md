> [!definicao]
>
> Por **quatro pontos** que não estão em um mesmo plano passa **exatamente uma** [esfera](/conceitos/esfera). O centro é o ponto à mesma distância dos quatro.

> [!analogia] A bola no canto
>
> Quatro pregos tortos saindo de uma mesa em alturas diferentes. Existe um tamanho de bola, e um só, que encosta nas quatro pontas ao mesmo tempo. Com três pregos, há infinitas: uma pequena encaixada, ou uma enorme apoiada por cima.

```figura
titulo: O quarto ponto escolhe a esfera
plano: -2.4 2.4 -1.9 2.5
altura: igual
eixos: nenhum
vista: 35 20
controle: h 0.6 2 1.4 0.1
leitura: quarto ponto a {h} de altura: raio {(h*h+1.44)/(2*h)}
curva3 lilas: 1.2*cos(t) 1.2*sen(t) 0 0 6.2832
superficie3 neutro: (h*h+1.44)/(2*h)*cos(u)*sen(v) (h*h+1.44)/(2*h)*sen(u)*sen(v) (h*h-1.44)/(2*h)+(h*h+1.44)/(2*h)*cos(v) 0 6.2832 0 3.1416
ponto3 verde: 1.2 0 0
ponto3 verde: -0.6 1.0392 0
ponto3 verde: -0.6 -1.0392 0
ponto3 ambar: 0 0 h
```

## Passo a passo

**$(0, 0, 0)$, $(4, 0, 0)$, $(0, 6, 0)$, $(0, 0, 2)$.** Equação geral: $x^2 + y^2 + z^2 + Dx + Ey + Gz + H = 0$.

### 1. A origem

$H = 0$

### 2. Os outros três

$16 + 4D = 0$; $36 + 6E = 0$; $4 + 2G = 0$

### 3. Resolva

$D = -4$, $E = -6$, $G = -2$

### 4. Centro e raio

$C = (2, 3, 1)$ e $r = \sqrt{14}$

```conta
As contas do exemplo
(4, 0, 0): \quad 16 + 4D = 0 \;\Rightarrow\; D = -4 | ponha o ponto; $H$ já é zero
(0, 6, 0): \quad 36 + 6E = 0 \;\Rightarrow\; E = -6 | o segundo
(0, 0, 2): \quad 4 + 2G = 0 \;\Rightarrow\; G = -2 | o terceiro
x^2 - 4x + y^2 - 6y + z^2 - 2z = 0 | a equação
(x - 2)^2 + (y - 3)^2 + (z - 1)^2 = 4 + 9 + 1 | complete os três quadrados
C = (2, 3, 1) \qquad r = \sqrt{14} | centro e raio
```

Confira com o último ponto: de $(2, 3, 1)$ a $(0, 0, 2)$, $4 + 9 + 1 = 14$. Certo.

## Quando nenhum é a origem

Escreva $|C - P_i|^2 = r^2$ para cada um e **subtraia** a primeira das outras. Os $|C|^2$ e o $r^2$ somem:

```conta
Por que os quadrados somem
|C|^2 - 2\,C \cdot P_i + |P_i|^2 = r^2 | abra $|C - P_i|^2$ com o escalar
|C|^2 - 2\,C \cdot P_1 + |P_1|^2 = r^2 | o mesmo para o primeiro ponto
-2\,C \cdot P_i + 2\,C \cdot P_1 + |P_i|^2 - |P_1|^2 = 0 | subtraia: $|C|^2$ e $r^2$ somem
2(P_i - P_1) \cdot C = |P_i|^2 - |P_1|^2 | arrume: só restou $C$ sem quadrado
```

**$(1, 1, 0)$, $(5, 1, 0)$, $(1, 3, 0)$, $(1, 1, 4)$.** O primeiro tem $|P_1|^2 = 2$.

```conta
Três subtrações, três respostas
2(4, 0, 0) \cdot C = 26 - 2 | com $(5, 1, 0)$: $25 + 1 = 26$
8x = 24 \;\Rightarrow\; x = 3 | o $x$ do centro
2(0, 2, 0) \cdot C = 10 - 2 \;\Rightarrow\; y = 2 | com $(1, 3, 0)$: $4y = 8$
2(0, 0, 4) \cdot C = 18 - 2 \;\Rightarrow\; z = 2 | com $(1, 1, 4)$: $8z = 16$
C = (3, 2, 2) | o centro
r^2 = 4 + 1 + 4 = 9 \;\Rightarrow\; r = 3 | distância até $(1, 1, 0)$
```

Três equações **lineares**. Cada uma é o plano que corta ao meio, na perpendicular, o segmento $P_1P_i$: o centro é o encontro de [três planos](/conceitos/tres-planos).

> [!nao] No mesmo plano, não dá
>
> Se os quatro pontos são coplanares, o determinante é zero. Ou não há esfera, ou, se eles estão em uma circunferência, há **infinitas**. Quase coplanares, a esfera fica gigantesca e a conta, instável.

## O GPS

Cada satélite diz onde está e a que distância você está dele: você está em uma **esfera** em volta dele. Duas esferas se cortam em um círculo. Três, em **dois** pontos, e um deles está no espaço. Então por que quatro?

Porque o relógio do celular é ruim. Um erro de um **milionésimo** de segundo, na velocidade da luz, vira 300 m. O erro do relógio é a **quarta letra**, igual para todos os satélites, e a quarta equação o elimina.

```conta
Duas esferas se cortam em um plano
x^2 + y^2 + z^2 = 25 | você está a 5 do primeiro satélite, na origem
(x - 6)^2 + y^2 + z^2 = 13 | e a $\sqrt{13}$ do segundo, em $(6, 0, 0)$
-12x + 36 = -12 | segunda menos primeira: os quadrados somem
x = 4 | um plano
y^2 + z^2 = 25 - 16 = 9 | e nele, um círculo de raio 3
```

> [!sim] O mesmo truque de subtrair
>
> Também aqui se subtraem as equações para sumir com os quadrados. Com mais satélites que letras, usam-se os [mínimos quadrados](/conceitos/minimos-quadrados), e a precisão melhora.

## Esfera de uma caixa e de um tetraedro

A que passa pelos cantos de uma caixa $a \times b \times c$ tem centro no meio e raio $\frac{1}{2}\sqrt{a^2 + b^2 + c^2}$. É o exemplo acima: caixa $4 \times 6 \times 2$, $\frac{\sqrt{56}}{2} = \sqrt{14}$ ✓.

```conta
De onde vem o raio da caixa
\text{diagonal}^2 = a^2 + b^2 + c^2 | a distância entre dois cantos opostos
\text{diagonal} = 2r | ela passa pelo centro: é um diâmetro
r = \frac{1}{2}\sqrt{a^2 + b^2 + c^2} | divida por 2
```

## Treine

**1.** Esfera por $(\pm 1, 0, 0)$, $(0, 1, 0)$, $(0, 0, 1)$.

> [!resposta] Ver a resposta
>
> A origem está a 1 de cada um: $\sqrt{1 + 0 + 0} = 1$ nos quatro.
>
> Como a esfera por quatro pontos é única: **centro na origem, raio 1**.

**2.** Raio da esfera pelos cantos de um cubo de lado 2.

> [!resposta] Ver a resposta
>
> $r = \frac{1}{2}\sqrt{4 + 4 + 4} = \frac{\sqrt{12}}{2}$.
>
> $= \frac{2\sqrt{3}}{2} = \sqrt{3}$.

**3.** $(1,0,0)$, $(-1,0,0)$, $(0,1,0)$, $(0,-1,0)$: quantas esferas?

> [!resposta] Ver a resposta
>
> Todos têm $z = 0$: são coplanares, e estão em $x^2 + y^2 = 1$.
>
> Um centro $(0, 0, k)$ fica a $\sqrt{1 + k^2}$ dos quatro, para **todo** $k$.
>
> **Infinitas.**
