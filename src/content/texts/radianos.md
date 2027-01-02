> [!definicao]
>
> O **radiano** é outra régua para medir ângulos. Em vez de contar fatias de 360, ele pergunta: **quantos raios cabem no arco?** Um arco do tamanho de um raio é **1 radiano**.

> [!analogia] A pizza e o barbante
>
> Corte um barbante do tamanho do **raio** da pizza, do centro até a borda. Agora deite o barbante **sobre a borda**, acompanhando a curva. O pedaço de pizza que ele cobre tem um ângulo de **1 radiano**. Faça com uma pizza broto e com uma gigante: o ângulo é o **mesmo**.

```figura
titulo: O raio deitado sobre a borda
plano: -2.4 2.4 -1.4 1.4
altura: igual
eixos: nenhum
circulo neutro: 0 0 1.1
passo: Este é o raio.
segmento verde: 0 0 1.1 0 | raio @ 0.55 -0.17
ponto neutro: 0 0
passo: Deite o mesmo comprimento sobre a borda. O giro é de 1 radiano, cerca de 57°.
segmento verde: 0 0 1.1 0 | raio @ 0.55 -0.17
segmento neutro: 0 0 1.1*cos(1) 1.1*sen(1)
arco verde: 0 0 1.1 0 57.3 | raio @ 1.35 0.6
arco ambar: 0 0 0.35 0 57.3 | 1 rad @ 0.62 0.2
ponto neutro: 0 0
passo: Em meia volta cabem π raios: 3 inteiros e mais 0,14.
segmento neutro: -1.1 0 1.1 0
arco verde: 0 0 1.1 0 57.3 | 1 @ 1.1 0.65
arco lilas: 0 0 1.1 57.3 114.6 | 2 @ 0.09 1.27
arco verde: 0 0 1.1 114.6 171.9 | 3 @ -1.1 0.65
arco ambar: 0 0 1.1 171.9 180 | + 0,14 @ -1.55 0.08
ponto neutro: 0 0
```

## Por que inventar outra régua

O 360 foi uma **escolha** humana. Nada no círculo pede esse número. O radiano sai do **próprio círculo**: compara o arco com o raio, e mais nada.

$$
\theta = \frac{\text{comprimento do arco}}{\text{raio}}
$$

O prêmio são fórmulas mais curtas. Do círculo em diante, a trigonometria usa radianos quase sempre.

## Quantos radianos tem uma volta

A borda inteira de um círculo mede $2\pi r$. Dividindo pelo raio:

$$
\frac{2\pi \cancel{r}}{\cancel{r}} = 2\pi \approx 6,28
$$

Uma volta tem $2\pi$ radianos. Meia volta tem **$\pi$ radianos**. Essa é a única igualdade para guardar:

$$
180° = \pi \text{ rad}
$$

> [!nao] π não é 180
>
> $\pi$ é um número: $3,14159\ldots$ Quem é igual a $180°$ é “$\pi$ **radianos**”, assim como 100 não é 1 metro, mas 100 **centímetros** são.

## Converter

É uma [regra de três](/conceitos/regra-de-tres) com $180°$ de um lado e $\pi$ do outro.

**De graus para radianos:** multiplique por $\frac{\pi}{180}$.

```conta
De onde vem o $\frac{\pi}{180}$: converter $150°$
\frac{x}{150} = \frac{\pi}{180} | $x$ está para 150 como $\pi$ está para 180
x = 150 \cdot \frac{\pi}{180} | multiplique os dois lados por 150
x = \frac{150\pi}{180} = \frac{5\pi}{6} | simplifique por 30
```

**De radianos para graus:** se há $\pi$, troque-o por $180°$.

```conta
Converter $\frac{3\pi}{4}$
\frac{3\pi}{4} = \frac{3 \cdot 180°}{4} | $\pi$ radianos são $180°$
= \frac{540°}{4} = 135° | multiplique e divida
```

| Graus | $30°$ | $45°$ | $60°$ | $90°$ | $180°$ |
| --- | --- | --- | --- | --- | --- |
| Radianos | $\frac{\pi}{6}$ | $\frac{\pi}{4}$ | $\frac{\pi}{3}$ | $\frac{\pi}{2}$ | $\pi$ |

> [!sim] Pense em fatias de meia volta
>
> $\frac{\pi}{6}$ é meia volta dividida em 6: $180° \div 6 = 30°$. Não precisa de fórmula.

E um radiano pode ser um número sem $\pi$. O ângulo de **2 radianos** existe: são dois raios de arco, $2 \cdot \frac{180°}{\pi} \approx 2 \cdot 57,3° = 114,6°$.

## Comprimento de arco e área da fatia

Se o ângulo é “quantos raios cabem no arco”, o arco é o raio vezes o ângulo:

$$
\text{arco} = r \cdot \theta \qquad\qquad \text{área da fatia} = \frac{r^2 \cdot \theta}{2}
$$

```conta
De onde saem as duas
\theta = \frac{\text{arco}}{r} \Rightarrow \text{arco} = r\theta | multiplique a definição por $r$
\frac{\text{fatia}}{\pi r^2} = \frac{\theta}{2\pi} | a fatia é a mesma parte da pizza que $\theta$ é da volta
\text{fatia} = \frac{\pi r^2 \cdot \theta}{2\pi} = \frac{r^2\theta}{2} | isole e corte o $\pi$
```

**Uma pizza de 20 cm de raio foi cortada em 8 fatias.** Cada uma tem $\frac{2\pi}{8} = \frac{\pi}{4}$:

- borda: $20 \cdot \frac{\pi}{4} = 5\pi \approx 15,7$ cm;
- área: $\frac{20^2}{2} \cdot \frac{\pi}{4} = 200 \cdot \frac{\pi}{4} = 50\pi \approx 157$ cm².

Confira pela pizza inteira: $\pi \cdot 20^2 = 400\pi$, e $400\pi \div 8 = 50\pi$.

> [!atencao] Só em radianos
>
> Com graus, a primeira conta daria $20 \cdot 45 = 900$ cm de borda. Converta antes.

## Grau ou radiano

| Use graus | Use radianos |
| --- | --- |
| desenho, construção, mapas | fórmulas de arco e de fatia |
| triângulos do dia a dia | gráficos de seno e cosseno |
| conversar com pessoas | movimento, som, giro |

Na calculadora, os modos se chamam **DEG** e **RAD**.

## Indo mais fundo: o tamanho do nosso passo na roda

Uma roda-gigante de 15 m de raio dá uma volta em 4 minutos. Quantos metros por minuto você anda?

Em um minuto ela gira um quarto de volta: $\frac{\pi}{2}$ radianos. O arco é raio vezes ângulo:

$$
15 \cdot \frac{\pi}{2} \approx 23,6 \text{ metros por minuto}
$$

Quem está na metade do raio gira o **mesmo ângulo** e anda a **metade** da distância. Por isso, no carrossel, o cavalo de fora parece mais rápido.

## Treine

**1.** Converta $210°$ para radianos e $\frac{5\pi}{3}$ para graus.

> [!resposta] Ver a resposta
>
> $210 \cdot \frac{\pi}{180} = \frac{210\pi}{180}$. Divida por 30: **$\frac{7\pi}{6}$**.
>
> Na volta, troque $\pi$ por $180°$: $\frac{5 \cdot 180°}{3} = \frac{900°}{3}$ = **$300°$**.

**2.** Um pêndulo de 1,2 m balança em um ângulo de $\frac{\pi}{6}$. Que distância a ponta percorre?

> [!resposta] Ver a resposta
>
> O pêndulo é o raio, e a ponta percorre um arco: $r\theta$.
>
> $1,2 \cdot \frac{\pi}{6} = 0,2\pi$.
>
> $0,2 \cdot 3,14 \approx$ **0,63 m**.

**3.** O que é maior: 3 radianos ou meia volta?

> [!resposta] Ver a resposta
>
> Meia volta tem $\pi \approx 3,14$ radianos.
>
> $3 < 3,14$, então **meia volta** é maior. Em graus: $3 \cdot 57,3° \approx 172°$, contra $180°$.
