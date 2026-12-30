> [!definicao]
>
> Um **mosaico** (ou ladrilhamento) cobre o plano inteiro com peças, **sem buraco e sem sobreposição**.

> [!analogia] O pedreiro
>
> Ele tem um tipo só de azulejo e um chão sem fim. Com quadrados, fácil. Com hexágonos, bonito. Com pentágonos, ele tenta, tenta, e sempre sobra uma fresta. Não é falta de jeito: é a **conta dos ângulos** que não fecha.

```figura
titulo: Três fecham, um não
plano: -3.6 3.6 -3 3
altura: igual
eixos: nenhum
passo: Seis triângulos: 6 × 60° = 360°.
poligono verde: 0 0 2.4 0 1.2 2.078
poligono lilas: 0 0 1.2 2.078 -1.2 2.078
poligono verde: 0 0 -1.2 2.078 -2.4 0
poligono lilas: 0 0 -2.4 0 -1.2 -2.078
poligono verde: 0 0 -1.2 -2.078 1.2 -2.078
poligono lilas: 0 0 1.2 -2.078 2.4 0
passo: Três hexágonos: 3 × 120° = 360°.
poligono verde: 0 0 1.4 0 2.1 1.212 1.4 2.425 0 2.425 -0.7 1.212
poligono lilas: 0 0 -0.7 1.212 -2.1 1.212 -2.8 0 -2.1 -1.212 -0.7 -1.212
poligono ambar: 0 0 -0.7 -1.212 0 -2.425 1.4 -2.425 2.1 -1.212 1.4 0
passo: Três pentágonos: 3 × 108° = 324°. Sobra uma fresta de 36°.
poligono verde: 0 0 1.617 0.525 1.617 2.225 0 2.751 -0.999 1.375
poligono lilas: 0 0 -0.999 1.375 -2.616 0.85 -2.616 -0.85 -0.999 -1.375
poligono ambar: 0 0 -0.999 -1.375 -0 -2.751 1.617 -2.225 1.617 -0.525
```

## Só três regulares

O ângulo interno do polígono regular é $180° - \frac{360°}{n}$. Ele precisa **dividir 360°**.

| Lados | Ângulo | $360° \div$ |
| --- | --- | --- |
| 3 | 60° | **6** |
| 4 | 90° | **4** |
| 5 | 108° | $3,33$ |
| 6 | 120° | **3** |
| 7 ou mais | $> 120°$ | menos de 3 |

Triângulo, quadrado, hexágono, e acabou. Misturando dois ou mais regulares, com todos os encontros iguais, há mais **8**: octógonos com quadradinhos, por exemplo, comum em calçadas.

> [!sim] A abelha acertou
>
> Dos três, o hexágono é o que gasta menos **cera** por área. Que ele ganha de *qualquer* outra divisão, regular ou não, só foi provado em 1999.

## Todo quadrilátero serve

Qualquer triângulo ladrilha: junte dois e faça um [paralelogramo](/conceitos/simetrico-de-um-ponto). Mais surpreendente: qualquer **quadrilátero** também, até os com reentrância. Gire a peça 180° em torno do meio de cada lado. Em cada encontro caem os 4 ângulos diferentes, e eles somam 360°.

Pentágonos: há exatamente **15** tipos que ladrilham. Alguns foram achados nos anos 1970 por Marjorie Rice, dona de casa, que leu sobre o problema em uma revista.

## Fazer um Escher

### 1. Comece com um quadrado

que ladrilha

### 2. Recorte um pedaço de um lado

qualquer forma

### 3. Cole-o no lado oposto

na mesma altura

### 4. Repita com os outros dois lados

e desenhe olhos: virou um peixe

A área não mudou, e o encaixe está garantido, porque o que falta de um lado sobra do outro.

## Os 17 papéis de parede

Um desenho que se repete em duas direções tem algum conjunto de [simetrias](/conceitos/simetrias-de-uma-figura). Fedorov provou em 1891: existem **exatamente 17** tipos. Todo tecido, azulejo e papel de parede do mundo é um deles. Os artistas do palácio de Alhambra, na Espanha, usaram quase todos, 500 anos antes da prova.

**Por que não há desenho repetido com giro de 72°?** Em um padrão que se repete, os únicos giros possíveis são 60°, 90°, 120° e 180°. A matriz do giro, na base da repetição, tem números **inteiros**; então o [traço](/conceitos/traco-de-uma-matriz) $2\cos\theta$ é inteiro. Só servem $-2, -1, 0, 1, 2$.

## Os que nunca se repetem

Em 1974, Roger Penrose fez um mosaico com só duas peças que cobre o plano e **jamais** se repete. Em 1982, Dan Shechtman viu em metais um padrão com simetria de 5, “proibida”: riram dele, e em 2011 levou o Nobel. Em 2023, um aposentado, David Smith, achou uma peça **única** que só ladrilha sem repetir. Chamaram de “chapéu”.

> [!nao] Cobrir um pedaço não prova nada
>
> Há peças que cobrem uma sala enorme e travam depois. Um programa que decida, para qualquer conjunto de peças, se ele ladrilha o plano, **não pode existir**: isso está provado.

## Treine

**1.** Octógono (135°) duas vezes mais que peça fecha 360°?

> [!resposta] Ver a resposta
>
> $360 - 270 = 90°$: o **quadrado**.

**2.** Dodecágono (150°) duas vezes?

> [!resposta] Ver a resposta
>
> Sobra $60°$: **triângulo**.

**3.** Um quadrilátero de ângulos 50°, 80°, 100°, 130° ladrilha?

> [!resposta] Ver a resposta
>
> **Sim**: todos ladrilham.
