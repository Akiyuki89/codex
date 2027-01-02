> [!definicao]
>
> A **diferencial total** soma o efeito de pequenas mudanças em **todas** as variáveis:

$$
dz = \frac{\partial f}{\partial x}\, dx + \frac{\partial f}{\partial y}\, dy
$$

> [!analogia] A conta do supermercado
>
> O preço do arroz subiu 2 reais, e você leva 3 pacotes. O do café caiu 1 real, e você leva 2. Quanto muda a conta? $3 \cdot 2 + 2 \cdot (-1) = 4$ reais. Cada mudança entra com um **peso**, e no fim se soma. As parciais são os pesos.

```figura
titulo: Área de um retângulo: duas tiras e um cantinho
plano: -0.7 7.4 -1 5
altura: igual
eixos: nenhum
retangulo neutro: 0 0 5 3 | x · y
passo: Aumente x um pouquinho: uma tira de y·dx.
retangulo verde: 5 0 0.8 3
texto verde: 6.7 1.5 | y·dx
passo: Aumente y: outra tira, de x·dy.
retangulo verde: 5 0 0.8 3
texto verde: 6.7 1.5 | y·dx
retangulo lilas: 0 3 5 0.6
texto lilas: 2.5 4.1 | x·dy
passo: O cantinho dx·dy é pequeno demais, e a diferencial o ignora.
retangulo verde: 5 0 0.8 3
texto verde: 6.7 1.5 | y·dx
retangulo lilas: 0 3 5 0.6
texto lilas: 2.5 4.1 | x·dy
retangulo erro: 5 3 0.8 0.6
```

## De onde vem, e com números

```conta
A área de um retângulo que cresce nos dois lados
A = xy | largura vezes altura
A_{\text{nova}} = (x + dx)(y + dy) | aumente um pouquinho cada lado
= xy + \verde{y\,dx} + \lilas{x\,dy} + dx\,dy | multiplique cada termo por cada termo
A_{\text{nova}} - A = \verde{y\,dx} + \lilas{x\,dy} + dx\,dy | tire a área antiga: sobram duas tiras e um cantinho
dA = \verde{y\,dx} + \lilas{x\,dy} | o cantinho é pequeno vezes pequeno: jogue fora
\frac{\partial A}{\partial x} = y \qquad \frac{\partial A}{\partial y} = x | e os pesos das tiras são as parciais
```

```conta
O mesmo com $x = 5$, $y = 3$, $dx = 0,2$ e $dy = 0,1$
dA = 3 \cdot 0,2 + 5 \cdot 0,1 | uma tira de cada lado
= 0,6 + 0,5 = 1,1 | a mudança pela diferencial
5,2 \cdot 3,1 - 5 \cdot 3 = 16,12 - 15 = 1,12 | a mudança exata
1,12 - 1,1 = 0,02 = 0,2 \cdot 0,1 | a diferença é o cantinho que foi ignorado
```

Para outra função, vale a mesma ideia: é o [plano tangente](/conceitos/plano-tangente) medido a partir do ponto.

## Usar

**Um cilindro tem raio 5 cm e altura 10 cm, com erros de até 0,1 cm em cada medida. Qual o erro no volume?**

### 1. Fórmula

$V = \pi r^2 h$

### 2. Parciais

$V_r = 2\pi rh = 100\pi$ e $V_h = \pi r^2 = 25\pi$

### 3. Monte

$dV = 100\pi \cdot 0,1 + 25\pi \cdot 0,1$

### 4. Resultado

$12,5\pi \approx 39$ cm³, em 785

```conta
As contas do cilindro
V_r = \pi \cdot 2r \cdot h = 2\pi \cdot 5 \cdot 10 = 100\pi | em $r$: a altura é número, e $r^2$ vira $2r$
V_h = \pi r^2 \cdot 1 = \pi \cdot 25 = 25\pi | em $h$: o $\pi r^2$ é número, e $h$ vira 1
dV = 100\pi \cdot 0,1 + 25\pi \cdot 0,1 | cada peso vezes o erro da sua medida
= 10\pi + 2,5\pi = 12,5\pi \approx 39,3 | quase todo o erro veio do raio
V = \pi \cdot 5^2 \cdot 10 = 250\pi \approx 785 | o volume em si, para comparar
```

Conferindo com as medidas no pior caso: $\pi \cdot 5,1^2 \cdot 10,1 = 262,7\pi \approx 825,3$. São 39,9 a mais que 785,4. A diferencial disse 39,3.

O raio pesa **quatro vezes** mais que a altura. Se puder caprichar em uma medida só, capriche nele. Essa informação vale mais que o erro em si.

## Erro máximo

Os erros podem ter sinais opostos e se compensar, mas não conte com a sorte. Para o **pior caso**, some os módulos:

$$
\lvert dz \rvert \le \lvert f_x \rvert\,\lvert dx \rvert + \lvert f_y \rvert\,\lvert dy \rvert
$$

## Em porcentagem, tudo fica fácil

```conta
O erro relativo do cilindro
dV = 2\pi r h\, dr + \pi r^2\, dh | a diferencial de $V = \pi r^2 h$
\frac{dV}{V} = \frac{2\pi r h\, dr}{\pi r^2 h} + \frac{\pi r^2\, dh}{\pi r^2 h} | divida cada parcela pelo volume
\frac{2\pi r h\, dr}{\pi r^2 h} = 2\frac{dr}{r} | cancelam $\pi$, $h$ e um $r$
\frac{\pi r^2\, dh}{\pi r^2 h} = \frac{dh}{h} | cancelam $\pi$ e $r^2$
\frac{dV}{V} = 2\frac{dr}{r} + \frac{dh}{h} | o expoente 2 do raio virou multiplicador
```

| Fórmula | Erro percentual máximo |
| --- | --- |
| $xy$ ou $\frac{x}{y}$ | $\%x + \%y$ |
| $x^n$ | $n \cdot \%x$ |
| $\sqrt{x}$ | $\frac{1}{2}\%x$ |
| $\pi r^2 h$ | $2\,\%r + \%h$ |

No cilindro: $\frac{0,1}{5} = 2\%$ no raio e $\frac{0,1}{10} = 1\%$ na altura dão $2 \cdot 2 + 1 = 5\%$. Confere: $\frac{39,3}{785} = 5\%$.

> [!sim] Expoente vira multiplicador
>
> É a [derivada logarítmica](/conceitos/derivacao-logaritmica) em ação: ela transforma produto em soma e expoente em fator.

## Um caso perigoso: subtrair

$x = 100,0 \pm 0,1$ e $y = 99,0 \pm 0,1$.

```conta
O erro de uma subtração
z = x - y \Rightarrow dz = dx - dy | as parciais são 1 e $-1$
\lvert dz \rvert \le 0,1 + 0,1 = 0,2 | no pior caso, um erra para cima e o outro para baixo
z = 100 - 99 = 1 | o resultado ficou pequeno
\frac{0,2}{1} = 0,2 = 20\% | e o erro, que era 0,1% de cada medida, ficou enorme perto dele
```

Subtrair números parecidos destrói a precisão. Computadores sofrem do mesmo mal, e ele tem nome: **cancelamento catastrófico**.

> [!nao] Diferencial não é a mudança exata
>
> $dz$ é a mudança **no plano tangente**. A exata, $\Delta z$, é um pouco diferente. Para mudanças pequenas, dá quase no mesmo.

## Indo mais fundo: o pêndulo que mediu a Terra

O período de um pêndulo, $T = 2\pi\sqrt{\frac{\ell}{g}}$, permite medir a gravidade: $g = \frac{4\pi^2 \ell}{T^2}$. Quanto erro há em $g$?

```conta
O erro relativo da gravidade
g = 4\pi^2 \ell\, T^{-2} | escreva a divisão por $T^2$ como expoente negativo
dg = 4\pi^2 T^{-2}\, d\ell - 2 \cdot 4\pi^2 \ell\, T^{-3}\, dT | uma parcial para cada letra, vezes o seu erro
\frac{dg}{g} = \frac{d\ell}{\ell} - 2\frac{dT}{T} | divida por $g$: só sobram as frações de cada medida
\left\lvert \frac{dg}{g} \right\rvert \le 0 + 2 \cdot \frac{0,2}{2} = 20\% | uma oscilação de 2 s, com erro de 0,2 s e comprimento exato
\left\lvert \frac{dg}{g} \right\rvert \le 0 + 2 \cdot \frac{0,2}{200} = 0,2\% | cem oscilações, com o mesmo erro de 0,2 s
```

O tempo pesa o **dobro** do comprimento. A mão no cronômetro erra uns 0,2 s. Em uma oscilação de 2 s, são 10%, que viram **20%** em $g$. Um desastre. Mas cronometre **100** oscilações: o mesmo 0,2 s se espalha por 200 s e vira 0,1%, ou 0,2% em $g$.

O instrumento é o mesmo, a mão é a mesma. Quem apontou onde gastar o esforço foi uma derivada parcial. Com pêndulos assim, no século XVII, viu-se que o relógio atrasava perto do Equador. A gravidade ali é menor, em parte porque a Terra é achatada.

## Treine

**1.** $dz$ para $z = x^2 y$.

> [!resposta] Ver a resposta
>
> Em $x$, com $y$ parado: $2xy$. Em $y$, com $x$ parado: $x^2$.
>
> Cada uma com o seu passo: **$dz = 2xy\, dx + x^2\, dy$**.

**2.** Um terreno mede 20 m por 30 m, com erro de até 0,1 m em cada lado. Qual o erro máximo na área?

> [!resposta] Ver a resposta
>
> $A = xy$, então $dA = y\, dx + x\, dy$.
>
> $30 \cdot 0,1 + 20 \cdot 0,1 = 3 + 2$ = **5 m²**.
>
> A área é 600 m²: o erro é de $\frac{5}{600}$, menos de 1%.

**3.** $E = \frac{1}{2}mv^2$, com 1% de erro em $m$ e 2% em $v$. Qual o erro em $E$?

> [!resposta] Ver a resposta
>
> O expoente multiplica: $m$ tem expoente 1, e $v$ tem expoente 2. O $\frac{1}{2}$ é exato e não erra.
>
> $1 \cdot 1\% + 2 \cdot 2\%$ = **5%**.
