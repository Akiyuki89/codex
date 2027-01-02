> [!definicao]
>
> Com o olho na origem, olhando no sentido de $z$, e a tela a uma distância $f$, o ponto $(x, y, z)$ aparece em

$$
x' = \frac{f\,x}{z} \qquad y' = \frac{f\,y}{z}
$$

> [!analogia] O vidro da janela
>
> Olhe pela janela, sem mexer a cabeça, e contorne com uma caneta, **no vidro**, a árvore lá fora. O desenho é pequeno, e a árvore é grande. Cada ponto dela mandou uma linha reta até o seu olho, e a caneta marcou onde a linha **furou o vidro**. O vidro é a tela. $f$ é a sua distância até ele.

```figura
titulo: A mesma altura, mais longe, menor na tela
plano: -0.6 10.6 -0.9 4
altura: igual
eixos: nenhum
controle: z 3 10 5 0.5
leitura: distância {z}   altura na tela = {2*3/z}
segmento neutro: 0 0 10.4 0
segmento verde: z 0 z 3 | objeto @ z-0.2 3.5
tracejado lilas: 0 0 z 3
segmento neutro: 2 -0.6 2 3.4 | tela @ 2 3.7
segmento ambar: 2 0 2 6/z
ponto neutro: 0 0 | olho @ 0 -0.6
```

## De onde vem a divisão

Dois triângulos saem do olho: um até a tela, outro até o objeto. Eles são [semelhantes](/conceitos/triangulos-e-semelhanca). Altura na tela está para $f$ assim como altura real está para $z$:

```conta
Da semelhança à fórmula
\frac{y'}{f} = \frac{y}{z} | os dois triângulos têm os mesmos ângulos: lados na mesma razão
y' = \frac{f\,y}{z} | multiplique os dois lados por $f$
x' = \frac{f\,x}{z} | de lado, o desenho é o mesmo, visto de cima
```

É regra de três. Toda a perspectiva dos filmes 3D é uma **regra de três** repetida.

## Passo a passo

**Poste de 6 m. Tela a $f = 2$. Quanto mede na tela a 10 m e a 30 m?**

### 1. A 10 metros

$\frac{2 \cdot 6}{10} = 1,2$

### 2. A 30 metros

$\frac{2 \cdot 6}{30} = 0,4$

### 3. Compare

3 vezes mais longe, 3 vezes menor

```conta
Por que o tamanho cai na mesma proporção
y'_1 = \frac{f\,y}{z} | o poste à distância $z$
y'_2 = \frac{f\,y}{3z} | o mesmo poste, 3 vezes mais longe
\frac{y'_1}{y'_2} = \frac{3z}{z} = 3 | o $f$ e o $y$ cancelam
\frac{1,2}{0,4} = 3 | confere com os números acima
```

## O ponto de fuga

Os trilhos do trem estão sempre a 1,5 m um do outro. Na tela, a distância entre eles é $\frac{1,5f}{z}$. Quando $z$ cresce, isso vai para **zero**: eles se encontram no horizonte.

Com $f = 2$:

```conta
A distância entre os trilhos na tela
z = 3: \quad \frac{1,5 \cdot 2}{3} = 1 | perto
z = 30: \quad \frac{3}{30} = 0,1 | dez vezes mais longe, dez vezes menor
z = 3000: \quad \frac{3}{3000} = 0,001 | quase nada
z \to \infty: \quad \to 0 | os dois trilhos no mesmo ponto: o **ponto de fuga**
```

Em geral, uma reta $(x_0 + at,\; y_0 + bt,\; z_0 + ct)$ some na tela em um ponto que só depende da direção:

```conta
Onde fica o ponto de fuga
x' = \frac{f(x_0 + at)}{z_0 + ct} | projete um ponto da reta
x' = \frac{f(x_0/t + a)}{z_0/t + c} | divida em cima e embaixo por $t$
x' \to \frac{f\,a}{c} | com $t$ enorme, $\frac{x_0}{t}$ e $\frac{z_0}{t}$ viram zero
y' \to \frac{f\,b}{c} | o ponto de partida sumiu: paralelas têm a **mesma** fuga
```

```figura
titulo: Trilhos paralelos que se encontram
plano: -5 5 -3 3
altura: igual
eixos: nenhum
segmento neutro: -5 1.2 5 1.2 | horizonte @ 3.6 1.6
segmento verde: -4 -2.8 0 1.2
segmento verde: 4 -2.8 0 1.2
segmento lilas: -3.6 -2.4 3.6 -2.4
segmento lilas: -1.8 -0.6 1.8 -0.6
segmento lilas: -1.2 0 1.2 0
segmento lilas: -0.9 0.3 0.9 0.3
segmento lilas: -0.72 0.48 0.72 0.48
ponto ambar: 0 1.2
```

Os dormentes estão igualmente espaçados no chão. Na tela eles se **apertam** perto do horizonte. Cada direção do mundo tem o seu ponto de fuga. Os pintores do Renascimento descobriram isso e os quadros ganharam profundidade.

## Sem dividir: a ortográfica

Se você apenas **apagar** o $z$, tudo mantém o tamanho, perto ou longe:

| | Perspectiva | Ortográfica |
| --- | --- | --- |
| Conta | $\frac{x}{z}$ | apaga $z$ |
| Longe | encolhe | igual |
| Paralelas | se juntam | ficam paralelas |
| Uso | jogos, filmes | plantas, peças |

O engenheiro precisa medir o desenho com régua, e por isso usa a ortográfica. Os desenhos 3D desta trilha também.

> [!nao] Dividir por zero, ou por negativo
>
> Um ponto em $z = 0$ está **no olho** e explode. Um ponto atrás, com $z$ negativo, apareceria de cabeça para baixo na frente. Todo programa **corta** o que está perto demais ou atrás antes de dividir.

## Como a matriz divide?

Matriz só multiplica e soma. O truque são as [coordenadas homogêneas](/conceitos/coordenadas-homogeneas): a matriz copia o $z$ para o último número, e a divisão final, que ia acontecer de qualquer jeito, faz a perspectiva. Uma divisão por ponto, no fim, e serve para tudo.

## Lentes

$f$ grande estreita a visão: é o **zoom**, que achata as distâncias. $f$ pequeno é a grande-angular, que exagera o que está perto: a selfie com nariz enorme. O nariz não mudou. Está 3 cm mais perto que a orelha, em uma distância total de 30. A 2 metros, os mesmos 3 cm não fazem diferença.

```conta
Quanto o nariz cresce em relação à orelha
\frac{30}{27} \approx 1,11 | selfie: orelha a 30 cm, nariz a 27 cm; 11% maior
\frac{200}{197} \approx 1,015 | a 2 metros: só 1,5% maior
```

> [!sim] Medir pela foto
>
> Conhece o $f$ e o tamanho real? Então $z = \frac{f\,y}{y'}$: a distância sai da foto. Com **duas** câmeras lado a lado, nem o tamanho é preciso: é assim que os seus dois olhos percebem profundidade.

## Treine

**1.** $f = 1$, ponto $(4, 2, 8)$. Onde aparece?

> [!resposta] Ver a resposta
>
> $x' = \frac{1 \cdot 4}{8} = 0,5$.
>
> $y' = \frac{1 \cdot 2}{8} = 0,25$.
>
> Em $(0,5;\; 0,25)$.

**2.** Um carro de 2 m aparece com 0,1 em $f = 1$. A que distância está?

> [!resposta] Ver a resposta
>
> $z = \frac{f\,y}{y'} = \frac{1 \cdot 2}{0,1}$.
>
> $= 20$ **metros**.

**3.** A Lua tem 3.474 km e está a 384.400 km. A que distância de você uma moeda de 2,5 cm a cobre?

> [!resposta] Ver a resposta
>
> Mesma razão entre tamanho e distância: $\frac{2,5}{d} = \frac{3474}{384400}$.
>
> $d = \frac{2,5 \cdot 384400}{3474} \approx 277$ cm.
>
> Quase **2,8 metros**.
