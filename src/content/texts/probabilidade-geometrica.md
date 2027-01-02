> [!definicao]
>
> Se um ponto cai **ao acaso** em uma região, com a mesma chance em todo lugar, então

$$
P = \frac{\text{medida favorável}}{\text{medida total}}
$$

A medida é comprimento, área ou volume.

> [!analogia] O dardo no quadro
>
> Você atira um dardo de olhos fechados em um quadro de cortiça. Qual a chance de acertar a foto pregada nele? Não dá para contar os pontos do quadro: são infinitos. Mas a foto ocupa um quinto da **área**, então a chance é um quinto.

```figura
titulo: O encontro na praça
plano: -0.12 1.15 -0.12 1.15
altura: igual
marcas: 0.5 0.5
controle: t 0 1 0.25 0.05
leitura: esperando até {60*t} minutos, a chance de encontro é {100*(1-(1-t)^2)}%
retangulo neutro: 0 0 1 1
poligono verde: 0 0 t 0 1 1-t 1 1 1-t 1 0 t
segmento ambar: 0 0 1 1
```

## Em uma linha

**O ônibus passa a cada 20 minutos. Você chega sem saber a hora. Qual a chance de esperar menos de 5?**

```conta
A espera do ônibus
\text{total} = 20 | você pode cair em qualquer ponto do intervalo de 20 minutos
\text{favorável} = 5 | espera menos de 5 quem chega nos 5 minutos finais, de 15 a 20
P = \frac{5}{20} = 0,25 | comprimento bom sobre comprimento total: 25%
```

## Em uma área: o alvo

**Um alvo de raio 30 cm tem um centro de raio 10 cm. Acertando o alvo ao acaso, qual a chance de ser no centro?**

```conta
Centro sobre alvo
\pi \cdot 10^2 = 100\pi | a área do centro: pi vezes raio ao quadrado
\pi \cdot 30^2 = 900\pi | a área do alvo inteiro
P = \frac{100\pi}{900\pi} | área favorável sobre área total
= \frac{1}{9} \approx 11,1\% | o pi cancela, e 100 cabe 9 vezes em 900
```

Um terço do raio, mas **um nono** da área. A chance segue a área.

## O problema do encontro

**Duas pessoas combinam ir à praça entre 12h e 13h, cada uma em um horário ao acaso. Quem chega espera 15 minutos e vai embora. Qual a chance de se encontrarem?**

### 1. Dois horários, um ponto

$x$ e $y$ entre 0 e 1 hora: o quadrado inteiro

### 2. Encontro

$|x - y| \le \frac{1}{4}$: a faixa em volta da diagonal

### 3. O que sobra

dois triângulos que, juntos, formam um quadrado de lado $\frac{3}{4}$

### 4. Tire

$1 - \frac{9}{16} = \frac{7}{16} \approx 43{,}8\%$

```conta
De onde vem o lado $\frac{3}{4}$
15 \text{ min} = \frac{1}{4} \text{ hora} | ponha tudo na mesma unidade
y > x + \frac{1}{4} | o canto de cima: o segundo chega tarde demais
1 - \frac{1}{4} = \frac{3}{4} | o triângulo desse canto tem base e altura $\frac{3}{4}$
2 \cdot \frac{1}{2} \cdot \frac{3}{4} \cdot \frac{3}{4} = \frac{9}{16} | dois triângulos iguais: o outro canto é o espelho
P = 1 - \frac{9}{16} = \frac{7}{16} | o quadrado vale 1; tire os dois desencontros
```

Com 30 minutos, o lado do canto vira $\frac{1}{2}$, e a chance, $1 - \frac{1}{4} = \frac{3}{4}$.

Mexa no controle da figura: com 30 minutos de paciência, a chance passa para 75%.

## Estimar pi com dardos

Em um quadrado de lado 2, desenhe o círculo de raio 1. Atire milhares de dardos, veja a fração que caiu dentro e multiplique por 4.

```conta
Por que multiplicar por 4
\pi \cdot 1^2 = \pi | a área do círculo de raio 1
2 \cdot 2 = 4 | a área do quadrado
P = \frac{\pi}{4} \approx 0,785 | a chance de cair no círculo
\pi = 4P | multiplique os dois lados por 4
4 \cdot \frac{7\,860}{10\,000} = 3,144 | se 7 860 de 10 000 dardos caíram dentro, a estimativa é esta
```

 É a [simulação de Monte Carlo](/conceitos/simulacao-de-monte-carlo).

> [!atencao] Chance zero não é impossível
>
> Escolha um número ao acaso entre 0 e 1. A chance de sair **exatamente** $0{,}5$ é zero, porque um ponto não tem comprimento. Mesmo assim, algum número sai. Com medidas, só faz sentido perguntar por **intervalos**.

> [!nao] “Ao acaso” precisa ser explicado
>
> Escolher uma corda de um círculo “ao acaso” pode ser: dois pontos na borda, uma distância ao centro, um ponto do meio. Cada jeito dá uma resposta diferente ($\frac{1}{3}$, $\frac{1}{2}$, $\frac{1}{4}$) para a mesma pergunta. É o paradoxo de Bertrand.

## Treine

**1.** Um semáforo fica 40 s verde e 60 s fechado. Chance de pegar verde?

> [!resposta] Ver a resposta
>
> O ciclo inteiro dura $40 + 60 = 100$ segundos, e 40 deles são verdes.
>
> $$
> \frac{40}{100} = 40\%
> $$

**2.** Um ponto ao acaso em um quadrado de lado 4. Chance de estar a menos de 1 do centro?

> [!resposta] Ver a resposta
>
> Favorável: o círculo de raio 1 em volta do centro, de área $\pi \cdot 1^2 = \pi$.
>
> Total: $4 \cdot 4 = 16$.
>
> $$
> \frac{\pi}{16} \approx \frac{3,1416}{16} \approx 0,196
> $$
>
> Chance de **19,6%**.

**3.** $x$ e $y$ ao acaso entre 0 e 1. Chance de $x + y < 1$?

> [!resposta] Ver a resposta
>
> A reta $x + y = 1$ liga os cantos $(0, 1)$ e $(1, 0)$: é uma diagonal do quadrado.
>
> Embaixo dela fica um triângulo de base 1 e altura 1:
>
> $$
> \frac{1 \cdot 1}{2} = 0,5
> $$
>
> O quadrado tem área 1, então a chance é **50%**.
