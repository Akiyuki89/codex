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

$$
P = \frac{5}{20} = 25\%
$$

## Em uma área: o alvo

**Um alvo de raio 30 cm tem um centro de raio 10 cm. Acertando o alvo ao acaso, qual a chance de ser no centro?**

$$
P = \frac{\pi \cdot 10^2}{\pi \cdot 30^2} = \frac{1}{9}
$$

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

Mexa no controle da figura: com 30 minutos de paciência, a chance passa para 75%.

## Estimar pi com dardos

Em um quadrado de lado 2, desenhe o círculo de raio 1. A chance de um dardo cair no círculo é $\frac{\pi}{4} \approx 78{,}5\%$. Atire milhares, veja a fração que caiu dentro e multiplique por 4. É a [simulação de Monte Carlo](/conceitos/simulacao-de-monte-carlo).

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
> $\frac{40}{100} = 40\%$.

**2.** Um ponto ao acaso em um quadrado de lado 4. Chance de estar a menos de 1 do centro?

> [!resposta] Ver a resposta
>
> $\frac{\pi}{16} \approx 19{,}6\%$.

**3.** $x$ e $y$ ao acaso entre 0 e 1. Chance de $x + y < 1$?

> [!resposta] Ver a resposta
>
> Metade do quadrado: 50%.
