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

## Um exercício feito do começo ao fim

Este é o roteiro de quase toda a lista: tirar as voltas, ver o quadrante, achar o ângulo de referência e pôr o sinal.

Calcule $\sen \dfrac{19\pi}{4}$.

```conta
Calcular $\sen \frac{19\pi}{4}$
\frac{19 \cdot 180°}{4} = 855° | troque $\pi$ por $180°$: em graus é melhor para enxergar
855° - 2 \cdot 360° = 135° | tire as voltas inteiras: a cabine para no mesmo lugar
90° < 135° < 180° | está no 2º quadrante: à esquerda e em cima
180° - 135° = 45° | o ângulo de referência: quanto falta até o eixo horizontal
\sen 135° = +\sen 45° | em cima do eixo o seno é positivo
\sen \frac{19\pi}{4} = \frac{\sqrt{2}}{2} | valor conhecido do seno de $45°$
```

Confira no desenho: a $135°$, a cabine está bem alta e à esquerda. O seno tem de ser positivo e perto de $0,71$. E $\frac{\sqrt{2}}{2} \approx 0,707$.

## Fácil

**1.** Converta $135°$ para radianos.

> [!resposta] Ver a resolução
>
> Meia volta é $180°$, e também é $\pi$ radianos. Então cada grau vale $\frac{\pi}{180}$ radianos. Multiplique:
>
> $$
> 135 \cdot \frac{\pi}{180} = \frac{135\pi}{180}
> $$
>
> Simplifique a fração. O 45 cabe nos dois: $135 = 3 \cdot 45$ e $180 = 4 \cdot 45$.
>
> $$
> \frac{135\pi}{180} = \frac{3\pi}{4}
> $$
>
> Confira: $\frac{3}{4}$ de meia volta é $\frac{3}{4} \cdot 180° = 135°$.

**2.** Converta $\dfrac{7\pi}{6}$ para graus.

> [!resposta] Ver a resolução
>
> $\pi$ radianos são $180°$. Troque um pelo outro:
>
> $$
> \frac{7 \cdot 180°}{6}
> $$
>
> Divida antes de multiplicar, para os números ficarem menores: $\frac{180°}{6} = 30°$.
>
> $$
> 7 \cdot 30° = 210°
> $$
>
> Confira: $\frac{7}{6}$ é um pouco mais que 1, então o ângulo tem de passar um pouco de $180°$. Passa.

**3.** Em que quadrante está $250°$? Quais são os sinais do seno e do cosseno?

> [!resposta] Ver a resolução
>
> Os quadrantes mudam a cada $90°$: o 1º vai até $90°$, o 2º até $180°$, o 3º até $270°$ e o 4º até $360°$.
>
> $$
> 180° < 250° < 270°
> $$
>
> Está no **3º quadrante**.
>
> Ali o ponto fica à **esquerda** do centro, então o cosseno é negativo. E fica **abaixo** do centro, então o seno também é negativo.
>
> Confira com a calculadora: $\cos 250° \approx -0,34$ e $\sen 250° \approx -0,94$.

**4.** Quanto vale $\cos 180° + \operatorname{sen} 270°$?

> [!resposta] Ver a resolução
>
> O cosseno é a posição para o lado, e o seno, a altura, em um círculo de raio 1.
>
> Em $180°$ a cabine deu meia volta e está no ponto mais à esquerda, $(-1, 0)$. O cosseno é o primeiro número: $\cos 180° = -1$.
>
> Em $270°$ ela está no ponto mais baixo, $(0, -1)$. O seno é o segundo número: $\sen 270° = -1$.
>
> $$
> -1 + (-1) = -2
> $$

**5.** Quantas voltas completas há em $1100°$? Onde o ângulo para?

> [!resposta] Ver a resolução
>
> Uma volta são $360°$. Veja quantos 360 cabem em 1100:
>
> $$
> 3 \cdot 360 = 1080 \qquad 4 \cdot 360 = 1440
> $$
>
> Quatro já passa. São **3 voltas completas**. O que sobra:
>
> $$
> 1100° - 1080° = 20°
> $$
>
> O ângulo para em **$20°$**, no mesmo lugar de quem só andou $20°$.

## Médio

**6.** Calcule $\operatorname{sen} 240°$.

> [!resposta] Ver a resolução
>
> **Quadrante:** $240°$ está entre $180°$ e $270°$, no 3º. Ali o ponto fica abaixo do eixo, então o seno é **negativo**.
>
> **Ângulo de referência:** quanto ele passou do eixo horizontal.
>
> $$
> 240° - 180° = 60°
> $$
>
> O tamanho do seno é o mesmo de $60°$, que é $\frac{\sqrt{3}}{2}$. Junte com o sinal:
>
> $$
> \sen 240° = -\frac{\sqrt{3}}{2} \approx -0,87
> $$

**7.** Calcule $\tg \dfrac{11\pi}{6}$.

> [!resposta] Ver a resolução
>
> Passe para graus: $\frac{180°}{6} = 30°$, e $11 \cdot 30° = 330°$.
>
> **Referência:** quanto falta para fechar a volta.
>
> $$
> 360° - 330° = 30°
> $$
>
> **Sinal:** está no 4º quadrante, à direita e embaixo. O cosseno é positivo e o seno é negativo. Tangente é seno dividido por cosseno, e negativo por positivo dá **negativo**.
>
> O tamanho é o de $\tg 30° = \frac{\sqrt{3}}{3}$:
>
> $$
> \tg \frac{11\pi}{6} = -\frac{\sqrt{3}}{3} \approx -0,58
> $$
>
> Confira dividindo: $\sen 330° = -\frac{1}{2}$ e $\cos 330° = \frac{\sqrt{3}}{2}$. A divisão dá $-\frac{1}{\sqrt{3}}$, que é o mesmo número.

**8.** Calcule $\sec 60° + \operatorname{cossec} 30°$.

> [!resposta] Ver a resolução
>
> A secante é 1 dividido pelo **cosseno**. Como $\cos 60° = \frac{1}{2}$:
>
> $$
> \sec 60° = \frac{1}{\frac{1}{2}} = 2
> $$
>
> Dividir por meio é contar quantas metades cabem em 1: cabem duas.
>
> A cossecante é 1 dividido pelo **seno**. Como $\sen 30° = \frac{1}{2}$:
>
> $$
> \operatorname{cossec} 30° = \frac{1}{\frac{1}{2}} = 2
> $$
>
> Some: $2 + 2 = 4$.
>
> Não troque os pares: secante **não** vai com seno.

**9.** Uma pizza de raio 20 cm foi cortada em 8 fatias iguais. Quanto mede a borda de cada fatia?

> [!resposta] Ver a resolução
>
> A volta inteira são $2\pi$ radianos. Com 8 fatias iguais, cada uma tem:
>
> $$
> \frac{2\pi}{8} = \frac{\pi}{4} \text{ radianos}
> $$
>
> O comprimento do arco é o ângulo **em radianos** vezes o raio:
>
> $$
> \frac{\pi}{4} \cdot 20 = 5\pi \approx 15,7 \text{ cm}
> $$
>
> Confira pela borda inteira: $2\pi \cdot 20 = 40\pi \approx 125,7$ cm. Dividida por 8, dá $5\pi$. Bateu.

**10.** Calcule $\operatorname{sen}(-750°)$.

> [!resposta] Ver a resolução
>
> Ângulo negativo gira no sentido contrário. Some voltas inteiras até ele ficar entre $0°$ e $360°$:
>
> $$
> -750° + 2 \cdot 360° = -30°
> $$
>
> Ainda é negativo. Mais uma volta:
>
> $$
> -30° + 360° = 330°
> $$
>
> $330°$ está no 4º quadrante, abaixo do eixo: seno **negativo**. Faltam $30°$ para fechar a volta, então a referência é $30°$.
>
> $$
> \sen(-750°) = -\sen 30° = -\frac{1}{2}
> $$
>
> Confira já no $-30°$: girar $30°$ para baixo deixa o ponto à altura $-\frac{1}{2}$.

## Difícil

**11.** $\operatorname{sen} \theta = 0,6$ e $\theta$ está no 2º quadrante. Calcule $\cos \theta$ e $\tg \theta$.

> [!resposta] Ver a resolução
>
> Seno e cosseno são os catetos de um triângulo com hipotenusa 1. Por isso vale sempre $\sen^2 \theta + \cos^2 \theta = 1$.
>
> $$
> 0,6^2 + \cos^2 \theta = 1
> $$
>
> $$
> \cos^2 \theta = 1 - 0,36 = 0,64
> $$
>
> Dois números têm quadrado $0,64$: $0,8$ e $-0,8$. Quem decide é o quadrante. No 2º, o ponto está à esquerda, então:
>
> $$
> \cos \theta = -0,8
> $$
>
> A tangente é o seno dividido pelo cosseno:
>
> $$
> \tg \theta = \frac{0,6}{-0,8} = -0,75
> $$
>
> Confira: $0,36 + 0,64 = 1$.

**12.** Calcule $\arccos(\cos 300°)$, em graus.

> [!resposta] Ver a resolução
>
> Comece por dentro. $300°$ está no 4º quadrante e falta $60°$ para fechar a volta. Ali o cosseno é positivo:
>
> $$
> \cos 300° = \cos 60° = \frac{1}{2}
> $$
>
> Agora a pergunta é: que ângulo tem cosseno $\frac{1}{2}$? Há vários, como $60°$ e $300°$. Para dar uma resposta só, o arco cosseno escolhe sempre entre $0°$ e $180°$.
>
> $$
> \arccos \frac{1}{2} = 60°
> $$
>
> Resposta: **$60°$**, e não $300°$. O arco cosseno só desfaz o cosseno quando o ângulo já estava entre $0°$ e $180°$.

**13.** Que ângulo o ponteiro dos minutos gira em 25 minutos, em radianos? E o das horas?

> [!resposta] Ver a resolução
>
> **Minutos.** O ponteiro dá uma volta em 60 minutos. Em 25:
>
> $$
> \frac{25}{60} = \frac{5}{12} \text{ de volta}
> $$
>
> Uma volta são $2\pi$ radianos:
>
> $$
> \frac{5}{12} \cdot 2\pi = \frac{10\pi}{12} = \frac{5\pi}{6}
> $$
>
> **Horas.** Este ponteiro leva 12 horas para dar uma volta, e o outro leva 1. Ele anda 12 vezes mais devagar:
>
> $$
> \frac{5\pi}{6} \div 12 = \frac{5\pi}{72}
> $$
>
> Confira em graus. O dos minutos anda $6°$ por minuto: $25 \cdot 6° = 150°$, que é $\frac{5\pi}{6}$. O das horas anda $0,5°$ por minuto: $12,5°$, que é $\frac{5\pi}{72}$.

**14.** Coloque em ordem crescente, sem calculadora: $\operatorname{sen} 1$, $\operatorname{sen} 2$, $\operatorname{sen} 3$ (em radianos).

> [!resposta] Ver a resolução
>
> O seno sobe até o topo, em $\frac{\pi}{2} \approx 1,57$, e depois desce do mesmo jeito que subiu. Os dois lados são espelhos. Então quem está **mais perto** de $1,57$ tem o seno maior.
>
> Meça a distância de cada um até o topo:
>
> $1$: $1,57 - 1 = 0,57$
>
> $2$: $2 - 1,57 = 0,43$
>
> $3$: $3 - 1,57 = 1,43$
>
> O 2 é o mais perto, depois o 1, depois o 3. Do menor para o maior:
>
> $$
> \sen 3 < \sen 1 < \sen 2
> $$
>
> Confira com a calculadora em radianos: $0,14 < 0,84 < 0,91$.

**15.** Sem calculadora, quanto vale $\cos 10° + \cos 30° + \cos 150° + \cos 170°$?

> [!resposta] Ver a resolução
>
> Não é preciso saber o cosseno de $10°$. Procure pares que se cancelam.
>
> $170°$ é $180° - 10°$. No círculo, é o espelho de $10°$ do outro lado do eixo vertical: a mesma altura, com a posição lateral trocada de sinal.
>
> $$
> \cos 170° = -\cos 10°
> $$
>
> O mesmo vale para $150° = 180° - 30°$:
>
> $$
> \cos 150° = -\cos 30°
> $$
>
> Troque na soma:
>
> $$
> \cos 10° + \cos 30° - \cos 30° - \cos 10° = 0
> $$
>
> Resposta: **0**. Confira com decimais: $0,985 + 0,866 - 0,866 - 0,985 = 0$.

## Muito difícil

**16.** A que horas, entre 3 h e 4 h, os ponteiros ficam exatamente um em cima do outro?

> [!resposta] Ver a resolução
>
> Veja quanto cada ponteiro anda por minuto. O dos minutos faz $360°$ em 60 minutos: $6°$ por minuto. O das horas faz $360°$ em 12 horas, que são 720 minutos: $0,5°$ por minuto.
>
> Às 3 h em ponto, o dos minutos está no 12, em $0°$. O das horas está no 3, um quarto de volta à frente: $90°$.
>
> Depois de $m$ minutos, as posições são $6m$ e $90 + 0,5m$. Um em cima do outro quer dizer posições iguais:
>
> $$
> 6m = 90 + 0,5m
> $$
>
> Tire $0,5m$ dos dois lados e divida:
>
> $$
> 5,5m = 90 \quad \Rightarrow \quad m = \frac{90}{5,5} \approx 16,36
> $$
>
> São 16 minutos e $0,36$ de minuto. Em segundos: $0,36 \cdot 60 \approx 22$.
>
> Resposta: **3h16min22s**.
>
> Confira as posições: $6 \cdot 16,36 \approx 98,2°$ e $90 + 0,5 \cdot 16,36 \approx 98,2°$.

**17.** Calcule $\operatorname{sen} 10° + \operatorname{sen} 20° + \cdots + \operatorname{sen} 360°$, de 10 em 10.

> [!resposta] Ver a resolução
>
> Andar $180°$ no círculo leva ao ponto do lado oposto. A altura troca de sinal:
>
> $$
> \sen(\theta + 180°) = -\sen \theta
> $$
>
> Então cada ângulo da lista tem um parceiro que o cancela. Por exemplo, $10°$ com $190°$:
>
> $$
> \sen 10° + \sen 190° = \sen 10° - \sen 10° = 0
> $$
>
> Conte os ângulos: de 10 em 10 até 360 são 36. Os 18 primeiros ($10°$ a $180°$) fazem par com os 18 últimos ($190°$ a $360°$), sem sobrar nenhum.
>
> São 18 pares, cada um somando zero. O total é **0**.
>
> Confira a ideia com menos pontos, de 90 em 90: $1 + 0 - 1 + 0 = 0$.

**18.** Uma bicicleta tem coroa de 40 dentes, catraca de 16 e roda de 35 cm de raio. A 60 pedaladas por minuto, qual é a velocidade?

> [!resposta] Ver a resolução
>
> **A roda por pedalada.** A corrente passa 40 dentes a cada pedalada. A catraca de trás tem 16, então gira:
>
> $$
> \frac{40}{16} = 2,5 \text{ vezes}
> $$
>
> A roda vai junto com a catraca: 2,5 voltas por pedalada.
>
> **A roda por minuto.** São 60 pedaladas:
>
> $$
> 60 \cdot 2,5 = 150 \text{ voltas}
> $$
>
> **O chão por volta.** Uma volta anda a borda inteira, $2\pi r$, com $r = 0,35$ m:
>
> $$
> 2\pi \cdot 0,35 \approx 2,199 \text{ m}
> $$
>
> **O chão por minuto.** $150 \cdot 2,199 \approx 329,9$ m.
>
> Em uma hora há 60 minutos. Divida por 1000 para virar quilômetro:
>
> $$
> \frac{329,9 \cdot 60}{1000} \approx 19,8 \text{ km/h}
> $$
>
> Cerca de **19,8 km/h**, um ritmo comum de bicicleta.

**19.** Quanto vale $\cos\left(\arcsen\frac{3}{5} + \pi\right)$?

> [!resposta] Ver a resolução
>
> Dê um nome ao ângulo de dentro: $\theta = \arcsen\frac{3}{5}$. Isso quer dizer que $\sen \theta = \frac{3}{5}$, com $\theta$ agudo.
>
> Falta o cosseno dele:
>
> $$
> \cos^2 \theta = 1 - \frac{9}{25} = \frac{16}{25} \quad \Rightarrow \quad \cos \theta = \frac{4}{5}
> $$
>
> É positivo porque o ângulo agudo fica à direita.
>
> A conta pedida é $\cos(\theta + \pi)$. Somar $\pi$ é andar meia volta e parar no ponto oposto do círculo. A posição lateral troca de sinal:
>
> $$
> \cos(\theta + \pi) = -\cos \theta = -\frac{4}{5}
> $$
>
> Confira com decimais: $\theta \approx 36,9°$, e $\cos 216,9° \approx -0,8$.

**20.** Dois satélites dão a volta na Terra em 90 e 120 minutos, no mesmo sentido, e estão alinhados agora. Quando se alinham de novo, no mesmo lado?

> [!resposta] Ver a resolução
>
> Veja que pedaço de volta cada um faz por minuto: o rápido, $\frac{1}{90}$, e o lento, $\frac{1}{120}$.
>
> Eles se alinham de novo quando o rápido ganha **uma volta inteira** do lento. Por minuto, ele ganha a diferença. O 360 serve para os dois:
>
> $$
> \frac{1}{90} - \frac{1}{120} = \frac{4}{360} - \frac{3}{360} = \frac{1}{360}
> $$
>
> Ganha $\frac{1}{360}$ de volta por minuto. Para ganhar 1 volta:
>
> $$
> 1 \div \frac{1}{360} = 360 \text{ minutos}
> $$
>
> São **6 horas**.
>
> Confira: em 360 minutos, o rápido deu $\frac{360}{90} = 4$ voltas e o lento, $\frac{360}{120} = 3$. Os dois estão no ponto de partida, e a diferença é de 1 volta.

## Errou algum? Volte aqui

- **1, 2, 9, 13, 16, 18 e 20:** [Radianos](/conceitos/radianos)
- **4 e 14:** [Ciclo trigonométrico](/conceitos/ciclo-trigonometrico)
- **5 e 10:** [Voltas completas: arcos côngruos](/conceitos/arcos-congruos)
- **3 e 11:** [Quadrantes e sinais](/conceitos/quadrantes-e-sinais)
- **6, 7, 15 e 17:** [Redução ao primeiro quadrante](/conceitos/reducao-ao-primeiro-quadrante)
- **8:** [Secante, cossecante e cotangente](/conceitos/secante-cossecante-e-cotangente)
- **12 e 19:** [Funções trigonométricas inversas](/conceitos/funcoes-trigonometricas-inversas)
