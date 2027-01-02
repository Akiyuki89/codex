> [!definicao]
>
> A **integração numérica** calcula a área por **aproximação**, usando só alguns valores da função. Serve quando não há antiderivada com fórmula ou quando só existem **medições**.

> [!analogia] O terreno na beira do rio
>
> De um lado, a estrada, reta. Do outro, o rio, torto. O topógrafo mede a largura a cada 10 metros. Entre duas medidas, o que houve? Ele não sabe, mas pode supor que a margem foi **reta**: um trapézio. Ou que fez uma **curva suave** por três medidas: uma parábola. A segunda aposta costuma chegar bem mais perto.

```figura
titulo: Troque o topo de cada fatia por uma reta
plano: -0.3 6.4 -0.4 4.4
altura: 270
controle: n 1 12 2 1
leitura: {n} trapézios: {soma((2.2+1.4*sen(6*(k-1)/n)+2.2+1.4*sen(6*k/n))*3/n,1,n)}   exata: {13.2+1.4*(1-cos(6))}
trapezios lilas: 2.2+1.4*sen(x) 0 6 n
curva verde: 2.2+1.4*sen(x) 0 6
```

## Regra dos trapézios

Largura de cada fatia: $h = \frac{b - a}{n}$. A área de um trapézio é a média das alturas vezes a largura. Somando todos:

$$
\int_a^b f \approx \frac{h}{2}\big(\verde{f_0} + 2f_1 + 2f_2 + \ldots + 2f_{n-1} + \verde{f_n}\big)
$$

As pontas contam uma vez. As do meio, **duas**, porque cada uma pertence a dois trapézios.

```conta
De onde vêm os pesos, com 3 fatias
\frac{f_0 + f_1}{2} \cdot h | um trapézio: a média das duas alturas vezes a largura
\frac{h}{2}\big((f_0 + \ambar{f_1}) + (\ambar{f_1} + \lilas{f_2}) + (\lilas{f_2} + f_3)\big) | some os três; $\frac{h}{2}$ está em todos
\frac{h}{2}\big(f_0 + \ambar{2f_1} + \lilas{2f_2} + f_3\big) | cada altura do meio é parede de dois trapézios
```

**$\int_0^2 x^2\, dx$, com $n = 4$.**

```conta
A conta inteira
h = \frac{2 - 0}{4} = 0,5 | a largura de cada fatia
f:\; 0;\ 0,25;\ 1;\ 2,25;\ 4 | os quadrados de 0; 0,5; 1; 1,5 e 2
0 + 2 \cdot 0,25 + 2 \cdot 1 + 2 \cdot 2,25 + 4 | pontas com peso 1, meio com peso 2
= 0 + 0,5 + 2 + 4,5 + 4 = 11 | some
\frac{0,5}{2} \cdot 11 = 0,25 \cdot 11 = 2,75 | multiplique por $\frac{h}{2}$
```

O exato é $\frac{8}{3} \approx 2,667$. Passou $0,083$.

## Regra de Simpson

Em vez de retas, **parábolas**, cada uma por três pontos vizinhos. Por isso $n$ precisa ser **par**:

$$
\int_a^b f \approx \frac{h}{3}\big(f_0 + 4f_1 + 2f_2 + 4f_3 + \ldots + 4f_{n-1} + f_n\big)
$$

```conta
De onde vêm os pesos 1, 4, 1
y = Ax^2 + Bx + C | a parábola que passa por três pontos, em $-h$, $0$ e $h$
\int_{-h}^{h} y\, dx = \frac{2Ah^3}{3} + 2Ch | o termo $Bx$ é ímpar e some
= \frac{h}{3}\left(2Ah^2 + 6C\right) | ponha $\frac{h}{3}$ em evidência
f_0 + f_2 = 2Ah^2 + 2C \qquad f_1 = C | as alturas em $-h$ e $h$ somadas, e a do meio
f_0 + 4f_1 + f_2 = 2Ah^2 + 6C | é exatamente o parêntese
\text{área} = \frac{h}{3}\left(f_0 + 4f_1 + f_2\right) | e emendar vários pares faz as pontas internas virarem 2
```

Na mesma conta de antes, $\int_0^2 x^2\, dx$ com $n = 4$:

```conta
Simpson com números
0 + 4 \cdot 0,25 + 2 \cdot 1 + 4 \cdot 2,25 + 4 | pesos 1, 4, 2, 4, 1
= 0 + 1 + 2 + 9 + 4 = 16 | some
\frac{0,5}{3} \cdot 16 = \frac{8}{3} \approx 2,667 | multiplique por $\frac{h}{3}$: deu o valor **exato**
```

Era de esperar: uma parábola medindo uma parábola.

> [!sim] Os pesos cantados
>
> “Um, quatro, dois, quatro, dois, quatro, um.” Começa e termina com 1, e o vizinho da ponta é sempre 4.

## Uma integral sem fórmula

**$\int_0^1 e^{-x^2}\, dx$, exato $0,746824$.**

| $n$ | Trapézios | Simpson |
| --- | --- | --- |
| 2 | $0,731370$ | $0,747180$ |
| 4 | $0,742984$ | $0,746855$ |
| 8 | $0,745866$ | $0,746826$ |

Simpson com **2** fatias já ganha dos trapézios com 8.

```conta
A primeira linha da tabela, $n = 2$
f_0 = e^0 = 1 \quad f_1 = e^{-0,25} = 0,7788 \quad f_2 = e^{-1} = 0,3679 | $h = 0,5$: meça em 0, em 0,5 e em 1
\frac{0,5}{2}(1 + 1,5576 + 0,3679) = 0,7314 | trapézios: pesos 1, 2, 1
\frac{0,5}{3}(1 + 3,1152 + 0,3679) = 0,7472 | Simpson: pesos 1, 4, 1
```

## Quanto erra

| Regra | Erro no máximo | Dobrar $n$ |
| --- | --- | --- |
| trapézios | $\frac{M_2(b - a)^3}{12n^2}$ | divide por **4** |
| Simpson | $\frac{M_4(b - a)^5}{180n^4}$ | divide por **16** |

$M_2$ é o maior valor de $\lvert f'' \rvert$ no intervalo, e $M_4$, o da quarta derivada.

O erro do trapézio depende da **segunda** derivada: se a curva não entorta, não há erro. Em uma tigela, os trapézios passam por cima e dão **mais**. Em um boné, dão menos.

```conta
Prever o erro em $\int_0^2 x^2\, dx$, com $n = 4$
f''(x) = 2 \Rightarrow M_2 = 2 | a segunda derivada de $x^2$ é sempre 2
\frac{2 \cdot (2 - 0)^3}{12 \cdot 4^2} = \frac{16}{192} = 0,083 | ponha na fórmula da tabela
2,75 - 2,667 = 0,083 | o erro que cometemos de verdade: o limite foi atingido
\frac{16}{12 \cdot 8^2} = 0,021 | com $n = 8$: quatro vezes menor
```

## Com medidas, sem fórmula

Um carro acelera, e alguém anota a velocidade a cada 2 segundos:

| $t$ (s) | $0$ | $2$ | $4$ | $6$ | $8$ |
| --- | --- | --- | --- | --- | --- |
| $v$ (m/s) | $0$ | $7$ | $12$ | $15$ | $16$ |

```conta
A distância, por Simpson
h = 2 \qquad n = 4 | de 2 em 2 segundos, quatro fatias: par, pode
0 + 4 \cdot 7 + 2 \cdot 12 + 4 \cdot 15 + 16 | pesos 1, 4, 2, 4, 1
= 0 + 28 + 24 + 60 + 16 = 128 | some
\frac{2}{3} \cdot 128 \approx 85,3\ \text{m} | multiplique por $\frac{h}{3}$
```

Por trapézios, daria $\frac{2}{2}(0 + 14 + 24 + 30 + 16) = 84$ m. Ninguém precisou de fórmula para a velocidade.

> [!nao] Simpson com n ímpar
>
> Com 5 fatias, sobra uma sem par para a parábola. Use trapézio nela, ou mude $n$.

> [!nao] Confiar em função que explode
>
> Nenhuma regra funciona se há uma parede no intervalo. Ela pode nem notar, e devolver um número absurdo com cara de certo.

## Indo mais fundo: por que Simpson ganha até de si mesmo

Simpson usa parábolas, de grau 2. Devia ser exato só até grau 2. Mas é exato também para **cúbicas**. O motivo é a [simetria](/conceitos/propriedades-das-integrais): em cada par de fatias, a parte cúbica do erro é uma função **ímpar** em volta do meio, e se cancela. Um grau de precisão de presente.

E a ideia vai mais longe. Simpson é uma mistura do trapézio, $T$, com o ponto médio, $M$:

$$
S = \frac{2M + T}{3}
$$

```conta
Conferir com $\int_0^2 x^2\, dx$ e duas fatias
T = \frac{1}{2}(0 + 2 \cdot 1 + 4) = 3 | trapézios: passa $0,333$ do exato
M = 1 \cdot (0,5^2 + 1,5^2) = 2,5 | ponto médio: faltam $0,167$, a metade do erro
\frac{2 \cdot 2,5 + 3}{3} = \frac{8}{3} | dois erros pequenos cancelam um grande: exato
```

Em uma tigela, $T$ erra para cima, e $M$, para baixo, com **metade** do erro. A mistura com pesos 2 e 1 faz os dois erros se matarem. Combinar duas respostas ruins, sabendo **como** cada uma erra, dá uma resposta boa. É uma das ideias mais úteis da computação científica.

## Treine

**1.** Trapézios com $n = 2$ para $\int_0^4 x\, dx$.

> [!resposta] Ver a resposta
>
> $h = \frac{4 - 0}{2} = 2$. Alturas em 0, 2 e 4: $0$, $2$ e $4$.
>
> $$
> \frac{2}{2}(0 + 2 \cdot 2 + 4) = 8
> $$
>
> É exato: o topo é uma reta, e o trapézio também. Confere com o triângulo $\frac{4 \cdot 4}{2} = 8$.

**2.** Simpson com $n = 2$ para $\int_0^2 x^3\, dx$.

> [!resposta] Ver a resposta
>
> $h = \frac{2 - 0}{2} = 1$. Alturas em 0, 1 e 2: $0$, $1$ e $8$.
>
> $$
> \frac{1}{3}(0 + 4 \cdot 1 + 8) = \frac{12}{3} = 4
> $$
>
> O exato é $\left[\frac{x^4}{4}\right]_0^2 = \frac{16}{4} = 4$: acertou em cheio, mesmo sendo uma cúbica.

**3.** O erro dos trapézios foi 0,08 com 10 fatias. Quanto será com 40, mais ou menos?

> [!resposta] Ver a resposta
>
> De 10 para 40, o número de fatias foi multiplicado por 4, ou seja, dobrou duas vezes.
>
> Cada dobra divide o erro por 4: $4 \cdot 4 = 16$.
>
> $$
> \frac{0,08}{16} = 0,005
> $$
