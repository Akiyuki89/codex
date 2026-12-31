> [!analogia] A roda-gigante
>
> Imagine uma roda-gigante de raio 1. O **cosseno** diz o quanto você está para a direita do centro, e o **seno**, o quanto está para cima. Deu mais de uma volta? A cabine está no mesmo lugar que estaria sem elas. Quase toda esta lista é achar onde a cabine parou.

```figura
titulo: Ache a cabine
plano: -1.7 1.7 -1.35 1.35
altura: 280
controle: g 0 360 150 15
leitura: {g}°: cosseno {cos(g*pi/180)} e seno {sen(g*pi/180)}
circulo neutro: 0 0 1
seta verde: 0 0 cos(g*pi/180) sen(g*pi/180)
segmento ambar: 0 0 cos(g*pi/180) 0
segmento lilas: cos(g*pi/180) 0 cos(g*pi/180) sen(g*pi/180)
ponto verde: cos(g*pi/180) sen(g*pi/180)
```

## Fácil

**1.** Converta $135°$ para radianos.

> [!resposta] Ver a resolução
>
> $180°$ são $\pi$. Então multiplique por $\frac{\pi}{180}$.
>
> $$
> \frac{135\pi}{180} = \frac{3\pi}{4}
> $$

**2.** Converta $\dfrac{7\pi}{6}$ para graus.

> [!resposta] Ver a resolução
>
> Troque $\pi$ por $180°$.
>
> $\frac{7 \cdot 180}{6} = 210°$

**3.** Em que quadrante está $250°$? Quais são os sinais do seno e do cosseno?

> [!resposta] Ver a resolução
>
> Fica entre $180°$ e $270°$: **3º quadrante**.
>
> Está à esquerda e embaixo: seno e cosseno **negativos**.

**4.** Quanto vale $\cos 180° + \operatorname{sen} 270°$?

> [!resposta] Ver a resolução
>
> $180°$ é o ponto $(-1, 0)$: cosseno $-1$.
>
> $270°$ é o ponto $(0, -1)$: seno $-1$.
>
> Soma: $-2$.

**5.** Quantas voltas completas há em $1100°$? Onde o ângulo para?

> [!resposta] Ver a resolução
>
> $1100 = 3 \cdot 360 + 20$.
>
> São **3 voltas**, e ele para em $20°$.

## Médio

**6.** Calcule $\operatorname{sen} 240°$.

> [!resposta] Ver a resolução
>
> 3º quadrante: seno negativo.
>
> Passou $60°$ de $180°$: o ângulo de referência é $60°$.
>
> $\operatorname{sen} 240° = -\frac{\sqrt{3}}{2}$

**7.** Calcule $\tg \dfrac{11\pi}{6}$.

> [!resposta] Ver a resolução
>
> $\frac{11\pi}{6} = 330°$. Faltam $30°$ para a volta: referência $30°$.
>
> 4º quadrante: seno negativo e cosseno positivo, então a tangente é negativa.
>
> $-\frac{\sqrt{3}}{3}$

**8.** Calcule $\sec 60° + \operatorname{cossec} 30°$.

> [!resposta] Ver a resolução
>
> Secante é 1 dividido pelo cosseno. Cossecante é 1 dividido pelo seno.
>
> $\frac{1}{0,5} + \frac{1}{0,5} = 4$

**9.** Uma pizza de raio 20 cm foi cortada em 8 fatias iguais. Quanto mede a borda de cada fatia?

> [!resposta] Ver a resolução
>
> Cada fatia tem $\frac{2\pi}{8} = \frac{\pi}{4}$ radianos.
>
> Comprimento do arco: ângulo **em radianos** vezes o raio.
>
> $\frac{\pi}{4} \cdot 20 = 5\pi \approx 15,7$ cm

**10.** Calcule $\operatorname{sen}(-750°)$.

> [!resposta] Ver a resolução
>
> Some voltas até ficar positivo: $-750 + 3 \cdot 360 = 330°$.
>
> 4º quadrante, referência $30°$: $-\frac{1}{2}$

## Difícil

**11.** $\operatorname{sen} \theta = 0,6$ e $\theta$ está no 2º quadrante. Calcule $\cos \theta$ e $\tg \theta$.

> [!resposta] Ver a resolução
>
> $\cos^2 \theta = 1 - 0,36 = 0,64$, então o cosseno é $0,8$ ou $-0,8$.
>
> No 2º quadrante, está à esquerda: $\cos \theta = -0,8$.
>
> $\tg \theta = \frac{0,6}{-0,8} = -0,75$

**12.** Calcule $\arccos(\cos 300°)$, em graus.

> [!resposta] Ver a resolução
>
> O arco cosseno só responde ângulos de $0°$ a $180°$. $300°$ não pode sair.
>
> $\cos 300° = \frac{1}{2}$, e o ângulo de $0°$ a $180°$ com esse cosseno é $60°$.
>
> Resposta: $60°$, e não $300°$.

**13.** Que ângulo o ponteiro dos minutos gira em 25 minutos, em radianos? E o das horas?

> [!resposta] Ver a resolução
>
> Minutos: 25 de 60 é $\frac{5}{12}$ de volta. $\frac{5}{12} \cdot 2\pi = \frac{5\pi}{6}$.
>
> Horas: anda 12 vezes mais devagar: $\frac{5\pi}{72}$.

**14.** Coloque em ordem crescente, sem calculadora: $\operatorname{sen} 1$, $\operatorname{sen} 2$, $\operatorname{sen} 3$ (em radianos).

> [!resposta] Ver a resolução
>
> O topo do seno é em $\frac{\pi}{2} \approx 1,57$. Quanto mais perto do topo, maior.
>
> Distâncias: o 1 está a $0,57$, o 2 a $0,43$ e o 3 a $1,43$.
>
> $\operatorname{sen} 3 < \operatorname{sen} 1 < \operatorname{sen} 2$

**15.** Sem calculadora, quanto vale $\cos 10° + \cos 30° + \cos 150° + \cos 170°$?

> [!resposta] Ver a resolução
>
> $170°$ é o espelho de $10°$, do outro lado do eixo: $\cos 170° = -\cos 10°$.
>
> Do mesmo jeito, $\cos 150° = -\cos 30°$.
>
> Tudo se cancela: **0**.

## Muito difícil

**16.** A que horas, entre 3 h e 4 h, os ponteiros ficam exatamente um em cima do outro?

> [!resposta] Ver a resolução
>
> O das horas anda $0,5°$ por minuto, e o dos minutos, $6°$.
>
> $6m = 90 + 0,5m$, então $m = \frac{90}{5,5} \approx 16,36$.
>
> Às **3h16min22s**.

**17.** Calcule $\operatorname{sen} 10° + \operatorname{sen} 20° + \cdots + \operatorname{sen} 360°$, de 10 em 10.

> [!resposta] Ver a resolução
>
> Cada ângulo tem um oposto na volta: $\operatorname{sen}(\theta + 180°) = -\operatorname{sen}\theta$.
>
> Os 36 valores formam 18 pares que se cancelam. Soma **0**.

**18.** Uma bicicleta tem coroa de 40 dentes, catraca de 16 e roda de 35 cm de raio. A 60 pedaladas por minuto, qual é a velocidade?

> [!resposta] Ver a resolução
>
> Cada pedalada gira a roda $\frac{40}{16} = 2,5$ vezes: 150 voltas por minuto.
>
> Cada volta: $2\pi \cdot 0,35 \approx 2,2$ m. São 330 m por minuto.
>
> Cerca de **19,8 km/h**.

**19.** Quanto vale $\cos\left(\arcsen\frac{3}{5} + \pi\right)$?

> [!resposta] Ver a resolução
>
> $\arcsen\frac{3}{5}$ é um ângulo agudo com seno $\frac{3}{5}$ e cosseno $\frac{4}{5}$.
>
> Somar $\pi$ é ir para o ponto oposto do círculo: troca o sinal.
>
> $-\frac{4}{5}$

**20.** Dois satélites dão a volta na Terra em 90 e 120 minutos, no mesmo sentido, e estão alinhados agora. Quando se alinham de novo, no mesmo lado?

> [!resposta] Ver a resolução
>
> Por minuto: $\frac{1}{90}$ e $\frac{1}{120}$ de volta. O rápido ganha $\frac{1}{360}$.
>
> Para ganhar uma volta inteira: **360 minutos**, ou 6 horas.
>
> Nesse tempo, um deu 4 voltas e o outro, 3.

## Errou algum? Volte aqui

- **1, 2, 9, 13, 16, 18 e 20:** [Radianos](/conceitos/radianos)
- **4 e 14:** [Ciclo trigonométrico](/conceitos/ciclo-trigonometrico)
- **5 e 10:** [Voltas completas: arcos côngruos](/conceitos/arcos-congruos)
- **3 e 11:** [Quadrantes e sinais](/conceitos/quadrantes-e-sinais)
- **6, 7, 15 e 17:** [Redução ao primeiro quadrante](/conceitos/reducao-ao-primeiro-quadrante)
- **8:** [Secante, cossecante e cotangente](/conceitos/secante-cossecante-e-cotangente)
- **12 e 19:** [Funções trigonométricas inversas](/conceitos/funcoes-trigonometricas-inversas)
