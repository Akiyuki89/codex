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

**$\int_0^2 x^2\, dx$, com $n = 4$.**

### 1. Largura

$h = 0,5$

### 2. Alturas

$0$; $0,25$; $1$; $2,25$; $4$

### 3. Pesos

$0 + 0,5 + 2 + 4,5 + 4 = 11$

### 4. Multiplique

$11 \cdot \frac{0,5}{2} = 2,75$

O exato é $2,667$.

## Regra de Simpson

Em vez de retas, **parábolas**, cada uma por três pontos vizinhos. Por isso $n$ precisa ser **par**:

$$
\int_a^b f \approx \frac{h}{3}\big(f_0 + 4f_1 + 2f_2 + 4f_3 + \ldots + 4f_{n-1} + f_n\big)
$$

Na mesma conta: $0 + 1 + 2 + 9 + 4 = 16$, e $16 \cdot \frac{0,5}{3} = 2,667$. **Exato**, como se esperava de parábolas medindo uma parábola.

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

## Quanto erra

| Regra | Erro no máximo | Dobrar $n$ |
| --- | --- | --- |
| trapézios | $\frac{M_2(b - a)^3}{12n^2}$ | divide por **4** |
| Simpson | $\frac{M_4(b - a)^5}{180n^4}$ | divide por **16** |

$M_2$ é o maior valor de $\lvert f'' \rvert$ no intervalo, e $M_4$, o da quarta derivada.

O erro do trapézio depende da **segunda** derivada: se a curva não entorta, não há erro. Em uma tigela, os trapézios passam por cima e dão **mais**. Em um boné, dão menos.

## Com medidas, sem fórmula

Um carro acelera, e alguém anota a velocidade a cada 2 segundos:

| $t$ (s) | $0$ | $2$ | $4$ | $6$ | $8$ |
| --- | --- | --- | --- | --- | --- |
| $v$ (m/s) | $0$ | $7$ | $12$ | $15$ | $16$ |

Distância por Simpson: $\frac{2}{3}(0 + 28 + 24 + 60 + 16) \approx 85,3$ m. Ninguém precisou de fórmula para a velocidade.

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

Em uma tigela, $T$ erra para cima, e $M$, para baixo, com **metade** do erro. A mistura com pesos 2 e 1 faz os dois erros se matarem. Combinar duas respostas ruins, sabendo **como** cada uma erra, dá uma resposta boa. É uma das ideias mais úteis da computação científica.

## Treine

**1.** Trapézios com $n = 2$ para $\int_0^4 x\, dx$.

> [!resposta] Ver a resposta
>
> $h = 2$: $\frac{2}{2}(0 + 4 + 4) = 8$. Exato, porque é uma reta.

**2.** Simpson com $n = 2$ para $\int_0^2 x^3\, dx$.

> [!resposta] Ver a resposta
>
> $\frac{1}{3}(0 + 4 + 8) = 4$. Exato.

**3.** O erro dos trapézios foi 0,08 com 10 fatias. Quanto será com 40, mais ou menos?

> [!resposta] Ver a resposta
>
> Quatro vezes mais fatias: dividido por 16, cerca de **0,005**.
