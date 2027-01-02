> [!definicao]
>
> O **diagrama de Hasse** desenha uma ordem parcial com o **menor embaixo** e uma linha só entre quem está **logo acima** de quem. O que sai da transitiva ou da reflexiva **não** se desenha.

> [!analogia] O mapa do prédio
>
> Na planta das escadas, você vê a que liga o 1º ao 2º andar e a que liga o 2º ao 3º. Ninguém desenha uma “escada do 1º ao 3º”: é só subir duas. O diagrama de Hasse é a planta das escadas de uma ordem.

```figura
titulo: Os divisores de 12
plano: 0 10 0 7.2
altura: 300
eixos: nenhum
passo: Só os degraus.
segmento neutro: 4.59 1.17 3.41 2.23
segmento neutro: 5.41 1.17 6.59 2.23
segmento neutro: 3 3.15 3 4.05
segmento neutro: 3.49 2.85 6.51 4.35
segmento neutro: 7 3.15 7 4.05
segmento neutro: 3.41 4.97 4.59 6.03
segmento neutro: 6.59 4.97 5.41 6.03
disco verde: 5 0.8 0.55 | 1
disco neutro: 3 2.6 0.55 | 2
disco neutro: 7 2.6 0.55 | 3
disco neutro: 3 4.6 0.55 | 4
disco neutro: 7 4.6 0.55 | 6
disco ambar: 5 6.4 0.55 | 12
passo: 2 divide 12? Dá para subir: sim.
segmento neutro: 4.59 1.17 3.41 2.23
segmento neutro: 5.41 1.17 6.59 2.23
segmento neutro: 3 3.15 3 4.05
segmento verde: 3.49 2.85 6.51 4.35
segmento neutro: 7 3.15 7 4.05
segmento neutro: 3.41 4.97 4.59 6.03
segmento verde: 6.59 4.97 5.41 6.03
disco neutro: 5 0.8 0.55 | 1
disco verde: 3 2.6 0.55 | 2
disco neutro: 7 2.6 0.55 | 3
disco neutro: 3 4.6 0.55 | 4
disco verde: 7 4.6 0.55 | 6
disco verde: 5 6.4 0.55 | 12
passo: 4 e 6: nenhum caminho só para cima. Não se comparam.
segmento neutro: 4.59 1.17 3.41 2.23
segmento neutro: 5.41 1.17 6.59 2.23
segmento neutro: 3 3.15 3 4.05
segmento neutro: 3.49 2.85 6.51 4.35
segmento neutro: 7 3.15 7 4.05
segmento neutro: 3.41 4.97 4.59 6.03
segmento neutro: 6.59 4.97 5.41 6.03
disco neutro: 5 0.8 0.55 | 1
disco neutro: 3 2.6 0.55 | 2
disco neutro: 7 2.6 0.55 | 3
disco erro: 3 4.6 0.55 | 4
disco erro: 7 4.6 0.55 | 6
disco neutro: 5 6.4 0.55 | 12
```

## Como montar

Comece com todos os pares da relação e vá limpando:

### 1. Tire os laços

todo número divide a si mesmo: não precisa dizer

### 2. Tire os atalhos

$2 \mid 12$ sai de $2 \mid 4$ e $4 \mid 12$: apague

### 3. Ponha os maiores em cima

e troque as setas por traços

```conta
De 18 pares a 7 traços
1 + 2 + 2 + 3 + 4 + 6 = 18 | quantos divisores têm 1, 2, 3, 4, 6 e 12: são os pares da relação
18 - 6 = 12 | tire os 6 laços: $1 \mid 1$, $2 \mid 2$…
1 \mid 4,\; 1 \mid 6,\; 1 \mid 12,\; 2 \mid 12,\; 3 \mid 12 | os 5 atalhos: dá para chegar subindo por outro
12 - 5 = 7 | sobram os degraus: **7** traços
```

## O que se lê nele

- **Mínimo:** o ponto de onde se sobe para todos (o 1).
- **Máximo:** o ponto a que todos chegam (o 12).
- **MDC de 4 e 6:** desça dos dois até se encontrarem, o mais alto possível: **2**.
- **MMC de 2 e 3:** suba dos dois até se encontrarem, o mais baixo possível: **6**.

Confira o MDC de 4 e 6: descendo do 4, chega-se a $\{2, 1\}$. Descendo do 6, a $\{2, 3, 1\}$. Em comum: $\{1, 2\}$, e o mais alto é o **2**.

Quando quaisquer dois têm sempre esse encontro de cima e de baixo, a ordem se chama **reticulado**.

## Formas que se repetem

- Uma **fila** vertical: ordem total.
- As partes de $\{a, b, c\}$ com $\subseteq$: um **cubo**. Veja em [conjunto das partes](/conceitos/conjunto-das-partes).
- Os divisores de $30 = 2 \cdot 3 \cdot 5$: o **mesmo** cubo! Escolher um divisor é escolher quais primos levar.

> [!atencao] Altura não é relação
>
> Um ponto mais alto **sem caminho** até outro não é maior que ele. O 4 pode ser desenhado acima do 3, e nem por isso 3 divide 4.

## Treine

**1.** Quantos traços tem o diagrama dos divisores de 8?

> [!resposta] Ver a resposta
>
> Os divisores são 1, 2, 4 e 8, e cada um divide o seguinte: uma fila.
>
> 4 pontos em fila têm $4 - 1 =$ **$3$** traços.

**2.** Nos divisores de 12, qual é o encontro de baixo de 4 e 3?

> [!resposta] Ver a resposta
>
> Abaixo do 4: $\{4, 2, 1\}$. Abaixo do 3: $\{3, 1\}$.
>
> Em comum, só o **1**, que é o MDC.

**3.** Por que não se desenha a linha do 1 ao 4?

> [!resposta] Ver a resposta
>
> Porque se chega ao 4 passando pelo 2.
