> [!definicao]
>
> Uma roda de raio $r$ rola, sem escorregar, em volta de outra fixa de raio $R$. O caminho de um ponto da borda é uma **epicicloide** (por fora) ou uma **hipocicloide** (por dentro).

> [!analogia] O espirógrafo
>
> Aquele brinquedo de engrenagens de plástico com furinhos: você enfia a caneta, gira, e sai uma flor. Trocar a engrenagem muda o número de pétalas. As contas desta página dizem **quantas**, antes de girar.

```figura
titulo: Role por fora
plano: -7 7 -6 6
altura: igual
eixos: nenhum
controle: g 0 360 130 5
leitura: R = 3, r = 1: três bicos. Giro de {g}°
circulo neutro: 0 0 3
parametrica verde: 4*cos(t)-cos(4*t) 4*sen(t)-sen(4*t) 0 g*pi/180
circulo lilas: 4*cos(g*pi/180) 4*sen(g*pi/180) 1
segmento lilas: 4*cos(g*pi/180) 4*sen(g*pi/180) 4*cos(g*pi/180)-cos(4*g*pi/180) 4*sen(g*pi/180)-sen(4*g*pi/180)
ponto ambar: 4*cos(g*pi/180)-cos(4*g*pi/180) 4*sen(g*pi/180)-sen(4*g*pi/180)
```

## As equações

Por fora:

$$
x = (R + r)\cos t - r\cos\left(\tfrac{R + r}{r}t\right)
$$

$$
y = (R + r)\operatorname{sen}t - r\operatorname{sen}\left(\tfrac{R + r}{r}t\right)
$$

Por dentro, troque $R + r$ por $R - r$, e o sinal do segundo termo do $x$ vira $+$.

### 1. O centro da roda pequena

gira em um círculo de raio $R + r$

### 2. A roda gira em torno de si

rolou $Rt$ de arco: girou $\frac{R}{r}t$, mais o $t$ da própria volta

### 3. Some os dois giros

e saem as fórmulas

```conta
As contas, na roda por fora
C = \left((R + r)\cos t,\; (R + r)\operatorname{sen}t\right) | o centro da roda pequena
R\,t = r\,\beta | sem escorregar: o arco na fixa é igual ao arco na pequena
\beta = \frac{R}{r}t | o giro por ter rolado
\beta + t = \frac{R + r}{r}t | some o $t$ da volta em torno da fixa
\left(-r\cos\tfrac{R + r}{r}t,\; -r\operatorname{sen}\tfrac{R + r}{r}t\right) | do centro ao ponto: no começo aponta para a roda fixa
x = (R + r)\cos t - r\cos\tfrac{R + r}{r}t | centro mais giro; com o $y$ é igual
```

Com $R = 3$ e $r = 1$, em $t = 0$: $x = 4 - 1 = 3$ e $y = 0$, na borda da roda fixa. Em $t = 60°$: $4t = 240°$, $x = 2 + 0,5 = 2,5$ e $y \approx 3,46 + 0,87 = 4,33$. A distância ao centro é 5, o máximo: a ponta da pétala.

> [!nao] O giro a mais
>
> Role uma moeda em volta de outra **igual**. Ela dá quantas voltas em si mesma? O chute é uma. São **duas**: $\frac{R + r}{r} = 2$. Pegue duas moedas e veja. Uma prova americana de 1982 errou essa, e nenhuma das alternativas estava certa.

## Quantos bicos

Se $\frac{R}{r} = n$ inteiro, são **$n$ bicos** e a curva fecha em uma volta.

```conta
Por que são $n$ bicos
2\pi r | um bico para cada vez que o ponto volta a tocar a fixa: uma volta de borda pequena
2\pi R | a borda da fixa, em uma volta completa
\frac{2\pi R}{2\pi r} = \frac{R}{r} = n | quantas vezes uma cabe na outra
```

| $\frac{R}{r}$ | Por fora | Por dentro |
| --- | --- | --- |
| 1 | [cardioide](/conceitos/cardioide-e-limacons) | ponto |
| 2 | nefroide | **segmento** |
| 3 | três bicos | deltoide |
| 4 | quatro bicos | [astroide](/conceitos/astroide) |

Se $\frac{R}{r} = \frac{p}{q}$ em forma simplificada, são $p$ bicos e $q$ voltas. Se for irracional, a caneta **nunca** volta ao começo.

```conta
Com $R = 5$ e $r = 2$
\frac{R}{r} = \frac{5}{2} = 2,5 | em uma volta, dois bicos e meio: não fecha
2 \cdot 2,5 = 5 | em duas voltas, cinco bicos: fecha
p = 5 \text{ bicos},\quad q = 2 \text{ voltas} | o que a regra diz
```

## Por dentro, com razão 2, sai uma reta

```conta
Por dentro, com $R = 2r$
R - r = r \qquad \frac{R - r}{r} = 1 | os números que entram na fórmula
x = r\cos t + r\cos t = 2r\cos t | os dois giros se somam
y = r\operatorname{sen}t - r\operatorname{sen}t = 0 | e aqui se cancelam
-2r \leq x \leq 2r | o ponto só anda no diâmetro da roda grande
```

O ponto vai e volta em **linha reta**. É o par de Tusi, do século 13: transforma giro em vaivém sem biela. Há máquinas de impressão que usam.

## As duas famosas, por dentro

```figura
titulo: Três e quatro bicos
plano: -9.4 9.4 -4.6 4.6
altura: igual
eixos: nenhum
circulo neutro: -4.8 0 4.2
circulo neutro: 4.8 0 4.2
parametrica verde: -4.8+2.8*cos(t)+1.4*cos(2*t) 2.8*sen(t)-1.4*sen(2*t) 0 6.2832
parametrica ambar: 4.8+3.15*cos(t)+1.05*cos(3*t) 3.15*sen(t)-1.05*sen(3*t) 0 6.2832
```

A **nefroide** ($R = 2r$, por fora) é o brilho em forma de rim no fundo de uma xícara de café, com o sol de lado.

## A caneta no furo

No espirógrafo, o furo não está na borda: fica a uma distância $d$ do centro da roda. Troque o segundo $r$ por $d$. Com $d < r$, os bicos se arredondam. Com $d > r$, viram laços.

> [!sim] Os planetas de Ptolomeu
>
> Visto da Terra, Marte às vezes anda para trás. Ptolomeu explicou com círculos que rolam sobre círculos: exatamente estas curvas. Funcionou por 1.400 anos. E não era sorte: somando círculos suficientes chega-se a **qualquer** curva, e isso é a [série de Fourier](/conceitos/series-de-fourier).

## Treine

**1.** $R = 10$ e $r = 2$, por fora. Bicos?

> [!resposta] Ver a resposta
>
> $\frac{R}{r} = \frac{10}{2} = 5$, inteiro.
>
> $5$ bicos, em uma volta.

**2.** $R = 5$ e $r = 3$?

> [!resposta] Ver a resposta
>
> $\frac{R}{r} = \frac{5}{3}$, já simplificada.
>
> $p = 5$ bicos e $q = 3$ voltas.

**3.** Moeda de raio 1 em volta de uma de raio 3. Quantos giros em si mesma?

> [!resposta] Ver a resposta
>
> $\frac{R + r}{r} = \frac{3 + 1}{1} = 4$.
>
> Três por ter rolado, e mais um pela volta: **4** giros.
