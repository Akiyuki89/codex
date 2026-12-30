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

## Quando nenhum é a origem

Escreva $|C - P_i|^2 = r^2$ para cada um e **subtraia** a primeira das outras. Os $|C|^2$ e o $r^2$ somem:

$$
2(P_i - P_1) \cdot C = |P_i|^2 - |P_1|^2
$$

Três equações **lineares**. Cada uma é o plano que corta ao meio, na perpendicular, o segmento $P_1P_i$: o centro é o encontro de [três planos](/conceitos/tres-planos).

> [!nao] No mesmo plano, não dá
>
> Se os quatro pontos são coplanares, o determinante é zero. Ou não há esfera, ou, se eles estão em uma circunferência, há **infinitas**. Quase coplanares, a esfera fica gigantesca e a conta, instável.

## O GPS

Cada satélite diz onde está e a que distância você está dele: você está em uma **esfera** em volta dele. Duas esferas se cortam em um círculo. Três, em **dois** pontos, e um deles está no espaço. Então por que quatro?

Porque o relógio do celular é ruim. Um erro de um **milionésimo** de segundo, na velocidade da luz, vira 300 m. O erro do relógio é a **quarta letra**, igual para todos os satélites, e a quarta equação o elimina.

> [!sim] O mesmo truque de subtrair
>
> Também aqui se subtraem as equações para sumir com os quadrados. Com mais satélites que letras, usam-se os [mínimos quadrados](/conceitos/minimos-quadrados), e a precisão melhora.

## Esfera de uma caixa e de um tetraedro

A que passa pelos cantos de uma caixa $a \times b \times c$ tem centro no meio e raio $\frac{1}{2}\sqrt{a^2 + b^2 + c^2}$. É o exemplo acima: caixa $4 \times 6 \times 2$, $\frac{\sqrt{56}}{2} = \sqrt{14}$ ✓.

## Treine

**1.** Esfera por $(\pm 1, 0, 0)$, $(0, 1, 0)$, $(0, 0, 1)$.

> [!resposta] Ver a resposta
>
> Centro na origem, raio 1.

**2.** Raio da esfera pelos cantos de um cubo de lado 2.

> [!resposta] Ver a resposta
>
> $\sqrt{3}$.

**3.** $(1,0,0)$, $(-1,0,0)$, $(0,1,0)$, $(0,-1,0)$: quantas esferas?

> [!resposta] Ver a resposta
>
> **Infinitas**: estão em uma mesma circunferência.
