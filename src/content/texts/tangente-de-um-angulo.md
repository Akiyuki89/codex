> [!definicao]
>
> A **tangente** de um ângulo é o cateto **oposto** dividido pelo **adjacente**. Em palavras do dia a dia: **quanto se sobe para cada 1 que se anda para a frente**.

$$
\tg \theta = \frac{\verde{\text{oposto}}}{\lilas{\text{adjacente}}}
$$

> [!analogia] A placa da serra
>
> A placa diz “declive de 8%”. Quer dizer: a cada 100 metros **na horizontal**, a estrada desce 8. Essa divisão, $\frac{8}{100} = 0,08$, é a **tangente** do ângulo da ladeira. A tangente não fala do comprimento do asfalto. Ela fala de **quão íngreme** é.

```figura
titulo: Ande 1 para a frente e veja quanto sobe
plano: -0.6 2.6 -0.25 2.2
altura: igual
eixos: nenhum
controle: graus 0 65 30 5
leitura: tg {graus}° = {tan(graus*pi/180)}
segmento neutro: 0 0 2.2 0
segmento ambar: 0 0 1 tan(graus*pi/180)
segmento lilas: 0 0 1 0
segmento verde: 1 0 1 tan(graus*pi/180)
arco ambar: 0 0 0.25 0 graus
ponto verde: 1 tan(graus*pi/180)
```

O passo lilás mede sempre 1. A subida verde **é** a tangente.

## O que muda em relação às outras duas

O seno e o cosseno comparam um cateto com a **hipotenusa**. A tangente compara os **dois catetos** entre si. A hipotenusa não entra.

Por isso ela é a favorita quando não se conhece o lado inclinado: a distância até um prédio e a altura dele, por exemplo.

## Ler um valor de tangente

| Ângulo | Tangente | Em palavras |
| --- | --- | --- |
| $0°$ | $0$ | plano, não sobe |
| $30°$ | cerca de $0,58$ | sobe 58 cm por metro |
| $45°$ | $1$ | sobe tanto quanto anda |
| $60°$ | cerca de $1,73$ | sobe 1,73 m por metro |
| $80°$ | cerca de $5,67$ | quase uma parede |
| $90°$ | não existe | só sobe, não anda |

Três diferenças para guardar:

- Ela **passa de 1** à vontade. Seno e cosseno, não.
- Ela **não tem teto**: em $89°$ já vale mais de 57.
- Em $90°$, a parede não anda nada para a frente. Seria dividir por **zero**. Não existe.

## Seno dividido por cosseno

$$
\tg \theta = \frac{\operatorname{sen} \theta}{\cos \theta}
$$

**Por quê?** O seno é “quanto subiu” e o cosseno é “quanto andou”, os dois em relação à mesma hipotenusa. Dividindo um pelo outro, a hipotenusa se cancela:

$$
\frac{\operatorname{sen} \theta}{\cos \theta} = \frac{\frac{\text{oposto}}{\cancel{\text{hipotenusa}}}}{\frac{\text{adjacente}}{\cancel{\text{hipotenusa}}}} = \frac{\text{oposto}}{\text{adjacente}}
$$

No triângulo 3, 4, 5: seno $0,6$, cosseno $0,8$ e tangente $\frac{0,6}{0,8} = 0,75$. É o mesmo que $\frac{3}{4}$.

```conta
A tangente dos três ângulos mais usados
\tg 30° = \frac{0,5}{0,866} \approx 0,577 | seno dividido por cosseno
\tg 45° = \frac{0,707}{0,707} = 1 | subida e avanço iguais
\tg 60° = \frac{0,866}{0,5} \approx 1,732 | sobe mais do que anda
\tg 90° = \frac{1}{0} | não existe: o cosseno é zero
```

## Usar a tangente

**Achar a altura.** De um ponto a 30 m de uma torre, você vê o topo a $40°$. Com $\tg 40° \approx 0,839$:

```conta
A altura da torre
\tg 40° = \frac{\verde{h}}{\lilas{30}} | oposto sobre adjacente
\verde{h} = 30 \cdot \tg 40° | multiplique os dois lados por 30
\verde{h} \approx 30 \cdot 0,839 \approx 25,2 | em metros
```

**Achar a distância.** De cima de um farol de 50 m, um barco é visto de modo que a linha de visão faz $10°$ com o mar. Com $\tg 10° \approx 0,176$:

```conta
A distância do barco
\tg 10° = \frac{\verde{50}}{\lilas{d}} | o farol é o oposto, o mar é o adjacente
\lilas{d} \cdot \tg 10° = 50 | multiplique por $d$
\lilas{d} = \frac{50}{\tg 10°} \approx \frac{50}{0,176} \approx 284 | divida pela tangente: 284 m
```

## Porcentagem não é grau

Uma rampa com inclinação de **100%** sobe 100 para cada 100: tangente 1, ou seja, **45°**. Não é uma parede.

> [!nao] Rampa de 8% não tem 8 graus
>
> $8\%$ é a tangente, $0,08$. O ângulo é de cerca de $4,6°$. Para passar de um para o outro, usa-se a [função inversa](/conceitos/funcoes-trigonometricas-inversas).

## Indo mais fundo: é o coeficiente angular da reta

Na [função linear](/conceitos/funcao-linear) $y = ax + b$, o $a$ é “quanto sobe quando $x$ anda 1”. É a mesma frase da tangente. Então:

$$
a = \tg \theta
$$

em que $\theta$ é o ângulo da reta com o eixo $x$. A reta $y = x$ tem $a = 1$ e sobe a $45°$. A reta $y = \sqrt{3}\,x$ sobe a $60°$. E uma reta em pé não tem coeficiente angular, pelo mesmo motivo que $\tg 90°$ não existe.

Já o nome vem do latim *tangere*, “tocar”: no círculo, ela é medida em uma reta que **toca** a borda em um ponto só.

## Treine

**1.** Uma escada rolante sobe 6 m e avança 8 m na horizontal. Qual é a tangente da inclinação?

> [!resposta] Ver a resposta
>
> Subiu 6 (oposto) e avançou 8 (adjacente).
>
> $\tg\theta = \frac{6}{8}$ = **0,75**: sobe 75 cm por metro.

**2.** Se $\operatorname{sen} \theta = \frac{5}{13}$ e $\cos \theta = \frac{12}{13}$, quanto é $\tg \theta$?

> [!resposta] Ver a resposta
>
> $\tg\theta = \frac{\operatorname{sen}\theta}{\cos\theta} = \frac{5}{13} \div \frac{12}{13}$.
>
> Dividir é multiplicar pela invertida: $\frac{5}{13} \cdot \frac{13}{12}$. O 13 se cancela.
>
> **$\frac{5}{12}$**.

**3.** A que distância de um muro de 2 m você precisa estar para ver o topo a $45°$, com os olhos no chão?

> [!resposta] Ver a resposta
>
> $\tg 45° = \frac{2}{d} = 1$.
>
> Uma fração vale 1 quando em cima e embaixo são iguais: $d = 2$.
>
> **2 m**.
