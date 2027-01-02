> [!analogia] O pão de forma
>
> Para saber o volume de um pão torto, corte em fatias finas, ache o volume de **uma** e some todas. Toda aplicação da integral é isso. Só muda o que é a fatia: um retângulo, um disco, uma casca, um pedacinho de caminho.

```figura
titulo: A de cima menos a de baixo
plano: -0.4 2.6 -0.5 4.6
altura: 240
controle: c 0.2 1.8 1 0.1
leitura: em x = {c}, a fatia tem altura {2*c-c^2}
entre lilas: 2*x x^2 0 2
curva verde: 2*x
curva ambar: x^2
segmento neutro: c c^2 c 2*c
```

## Um exercício feito do começo ao fim

O roteiro nunca muda: desenhar **uma fatia**, escrever o tamanho dela e somar todas com a integral. Aqui a fatia é um disco.

Gire a região embaixo de $y = x^2$, de $x = 0$ a $x = 2$, em torno do eixo $x$. Qual é o volume?

```conta
Somar discos finos
\text{raio} = x^2 | ao girar, a altura da curva vira o raio do disco
\text{área} = \pi(x^2)^2 = \pi x^4 | área do círculo: $\pi$ vezes o raio ao quadrado
dV = \pi x^4\, dx | o volume de **uma** fatia: área vezes a grossura $dx$
V = \int_0^2 \pi x^4\, dx | some as fatias, de 0 até 2
= \pi\left[\frac{x^5}{5}\right]_0^2 | o expoente sobe 1 e divide; o $\pi$ é número e fica fora
= \pi \cdot \frac{32}{5} = \frac{32\pi}{5} \approx 20,1 | $2^5 = 32$, e em 0 dá zero
```

Confira se o número faz sentido. A figura cabe em um cilindro de raio 4 e comprimento 2, com volume $\pi \cdot 16 \cdot 2 \approx 100,5$. Ela ocupa um quinto disso. É pouco, e tem de ser: a curva fica baixa quase o tempo todo e só abre no fim, como a boca de uma corneta.

## Fácil

**1.** Uma bomba enche a $4t$ litros por minuto. Quanto entra nos 5 primeiros minutos?

> [!resposta] Ver a resolução
>
> A vazão é quanto entra por minuto **naquele** instante. Ela muda com o tempo, então não dá para multiplicar direto. Em um tempinho $dt$ entra $4t\, dt$. Some de 0 a 5:
>
> $$
> \int_0^5 4t\, dt
> $$
>
> Antiderivada: o expoente de $t$ sobe para 2 e divide, $\frac{4t^2}{2} = 2t^2$.
>
> $$
> \big[2t^2\big]_0^5 = 2 \cdot 25 - 0 = 50
> $$
>
> Entram **50 litros**.
>
> Confira: a vazão vai de 0 a 20, em linha reta. A média é 10 por minuto, e $10 \cdot 5 = 50$.

**2.** Área entre $y = 2x$ e $y = x^2$.

> [!resposta] Ver a resolução
>
> **Onde se cruzam?** Iguale as duas:
>
> $$
> 2x = x^2 \quad \Rightarrow \quad x^2 - 2x = 0 \quad \Rightarrow \quad x(x - 2) = 0
> $$
>
> Em $x = 0$ e $x = 2$.
>
> **Quem está em cima?** Teste $x = 1$ no meio: a reta dá 2, e a parábola, 1. A reta.
>
> **A fatia** tem altura “a de cima menos a de baixo”:
>
> $$
> \int_0^2 (2x - x^2)\, dx = \left[x^2 - \frac{x^3}{3}\right]_0^2
> $$
>
> $$
> = 4 - \frac{8}{3} = \frac{12 - 8}{3} = \frac{4}{3}
> $$
>
> Confira o tamanho: a maior altura da fatia é 1, e a largura é 2. A área tem de ser menor que 2, e $\frac{4}{3} \approx 1,33$ é.

**3.** Gire $y = \sqrt{x}$, de 0 a 4, em torno do eixo $x$. Qual é o volume?

> [!resposta] Ver a resolução
>
> Corte em fatias em pé, com grossura $dx$. Ao girar, cada uma vira um **disco**. O raio é a altura da curva, $\sqrt{x}$.
>
> Área do disco:
>
> $$
> \pi(\sqrt{x})^2 = \pi x
> $$
>
> Some os discos de 0 a 4:
>
> $$
> \int_0^4 \pi x\, dx = \pi\left[\frac{x^2}{2}\right]_0^4
> $$
>
> $$
> = \pi \cdot \frac{16}{2} = 8\pi \approx 25,1
> $$
>
> Confira: o cilindro que contém a figura tem raio 2 e comprimento 4, com volume $16\pi$. A figura ocupa a metade dele.

**4.** Uma mola tem $k = 200$ N/m. Quanto trabalho estica de 0 a 0,1 m?

> [!resposta] Ver a resolução
>
> A força da mola cresce conforme ela estica: $F = kx = 200x$. Por isso não dá para multiplicar força por distância de uma vez. Em um pedacinho $dx$, o trabalho é $200x\, dx$. Some:
>
> $$
> \int_0^{0,1} 200x\, dx = \big[100x^2\big]_0^{0,1}
> $$
>
> $$
> = 100 \cdot 0,1^2 = 100 \cdot 0,01 = 1
> $$
>
> São **1 joule**.
>
> Confira: a força vai de 0 a $200 \cdot 0,1 = 20$ N. A média é 10 N, e $10 \cdot 0,1 = 1$.

**5.** Pesos de 2 kg em $x = 0$ e 6 kg em $x = 4$. Onde fica o centro de massa?

> [!resposta] Ver a resolução
>
> O centro de massa é uma média das posições em que cada uma pesa conforme a sua massa. Multiplique cada posição pelo seu peso:
>
> $$
> 2 \cdot 0 + 6 \cdot 4 = 0 + 24 = 24
> $$
>
> Divida pelo peso total:
>
> $$
> \frac{24}{2 + 6} = \frac{24}{8} = 3
> $$
>
> Fica em **$x = 3$**, mais perto do mais pesado.
>
> Confira o equilíbrio em 3: de um lado, 2 kg a 3 de distância, $2 \cdot 3 = 6$. Do outro, 6 kg a 1 de distância, $6 \cdot 1 = 6$. A gangorra para.

## Médio

**6.** Área entre $y = 4 - x^2$ e $y = x + 2$.

> [!resposta] Ver a resolução
>
> **Onde se cruzam?**
>
> $$
> 4 - x^2 = x + 2
> $$
>
> Passe tudo para a direita:
>
> $$
> 0 = x^2 + x - 2 = (x + 2)(x - 1)
> $$
>
> Em $x = -2$ e $x = 1$.
>
> **Quem está em cima?** Em $x = 0$: a parábola dá 4, e a reta, 2. A parábola.
>
> **A diferença:**
>
> $$
> (4 - x^2) - (x + 2) = 2 - x - x^2
> $$
>
> $$
> \int_{-2}^{1} (2 - x - x^2)\, dx = \left[2x - \frac{x^2}{2} - \frac{x^3}{3}\right]_{-2}^{1}
> $$
>
> Em 1: $2 - \frac{1}{2} - \frac{1}{3} = \frac{7}{6}$.
>
> Em $-2$: $-4 - 2 + \frac{8}{3} = -\frac{10}{3}$.
>
> $$
> \frac{7}{6} - \left(-\frac{10}{3}\right) = \frac{7}{6} + \frac{20}{6} = \frac{27}{6} = \frac{9}{2}
> $$
>
> A área é **$4,5$**.

**7.** Gire a região entre $y = x$ e $y = x^2$ em torno do eixo $x$.

> [!resposta] Ver a resolução
>
> **Os cruzamentos:** $x = x^2$ em $x = 0$ e $x = 1$. Entre eles, a reta fica em cima: em $0,5$, ela vale $0,5$, e a parábola, $0,25$.
>
> Ao girar, a fatia vira um **anel**: um disco grande, de raio $x$, com um furo de raio $x^2$. Tire a área do furo:
>
> $$
> \pi x^2 - \pi(x^2)^2 = \pi(x^2 - x^4)
> $$
>
> Some de 0 a 1:
>
> $$
> \pi\int_0^1 (x^2 - x^4)\, dx = \pi\left[\frac{x^3}{3} - \frac{x^5}{5}\right]_0^1
> $$
>
> $$
> = \pi\left(\frac{1}{3} - \frac{1}{5}\right) = \pi \cdot \frac{5 - 3}{15} = \frac{2\pi}{15}
> $$
>
> Cuidado: é “quadrado menos quadrado”. Fazer $(x - x^2)^2$ está errado, e daria $\frac{\pi}{30}$.
>
> Confira pelas peças: o cone cheio tem volume $\frac{\pi}{3}$, e o que foi tirado, $\frac{\pi}{5}$.

**8.** Gire a região embaixo de $y = x^2$, de 0 a 2, em torno do eixo $y$, com cascas.

> [!resposta] Ver a resolução
>
> Gire agora em torno do eixo **vertical**. Uma fatia em pé, na posição $x$, vira uma **casca**, como um cano fino.
>
> Abra a casca: ela é uma folha retangular. O comprimento é a volta inteira, $2\pi x$. A altura é a da curva, $x^2$. A grossura é $dx$.
>
> $$
> 2\pi x \cdot x^2\, dx = 2\pi x^3\, dx
> $$
>
> Some de 0 a 2:
>
> $$
> 2\pi\int_0^2 x^3\, dx = 2\pi\left[\frac{x^4}{4}\right]_0^2
> $$
>
> $$
> = 2\pi \cdot \frac{16}{4} = 8\pi \approx 25,1
> $$
>
> Confira por outro caminho, com anéis deitados. Na altura $y$, o raio de fora é 2 e o de dentro é $\sqrt{y}$: $\pi\int_0^4 (4 - y)\, dy = \pi(16 - 8) = 8\pi$.

**9.** Uma partícula tem $v(t) = t^2 - 4$ m/s, de 0 a 3 s. Deslocamento e distância?

> [!resposta] Ver a resolução
>
> **Deslocamento** é onde terminou menos onde começou: a integral da velocidade, com sinal.
>
> $$
> \int_0^3 (t^2 - 4)\, dt = \left[\frac{t^3}{3} - 4t\right]_0^3 = 9 - 12 = -3
> $$
>
> Terminou **3 m atrás** do começo.
>
> **Distância** é tudo o que andou, para a frente e para trás. Veja onde ela inverte:
>
> $$
> t^2 - 4 = 0 \quad \Rightarrow \quad t = 2
> $$
>
> De 0 a 2 a velocidade é negativa: $\frac{8}{3} - 8 = -\frac{16}{3}$.
>
> De 2 a 3 é positiva. É o total menos o primeiro trecho: $-3 + \frac{16}{3} = \frac{7}{3}$.
>
> Some os tamanhos, sem sinal:
>
> $$
> \frac{16}{3} + \frac{7}{3} = \frac{23}{3} \approx 7,67 \text{ m}
> $$
>
> Confira: a distância nunca é menor que o tamanho do deslocamento, e $7,67 > 3$.

**10.** Comprimento de $y = \frac{2}{3}x^{\frac{3}{2}}$, de 0 a 3.

> [!resposta] Ver a resolução
>
> Um pedacinho de curva é a hipotenusa de um triângulo com base $dx$ e altura $y'\, dx$. Por Pitágoras, ele mede:
>
> $$
> \sqrt{1 + (y')^2}\, dx
> $$
>
> Derive. O $\frac{3}{2}$ desce e corta com o $\frac{2}{3}$:
>
> $$
> y' = \frac{2}{3} \cdot \frac{3}{2}x^{1/2} = \sqrt{x}
> $$
>
> Então $(y')^2 = x$, e o comprimento é:
>
> $$
> \int_0^3 \sqrt{1 + x}\, dx = \left[\frac{2}{3}(1 + x)^{3/2}\right]_0^3
> $$
>
> Em 3: $4^{3/2} = (\sqrt{4})^3 = 8$. Em 0: $1^{3/2} = 1$.
>
> $$
> \frac{2}{3}(8 - 1) = \frac{14}{3} \approx 4,67
> $$
>
> Confira: em linha reta, de $(0, 0)$ a $(3;\ 3,46)$, a distância é $\sqrt{9 + 12} \approx 4,58$. A curva tem de ser um pouco maior, e é.

## Difícil

**11.** Mostre que o volume de uma esfera de raio $R$ é $\frac{4}{3}\pi R^3$.

> [!resposta] Ver a resolução
>
> O círculo $x^2 + y^2 = R^2$ tem a metade de cima em $y = \sqrt{R^2 - x^2}$. Gire-a em torno do eixo $x$, e sai uma esfera.
>
> Cada fatia é um disco de raio $y$. A raiz some ao elevar ao quadrado:
>
> $$
> \pi y^2 = \pi(R^2 - x^2)
> $$
>
> Some de ponta a ponta, de $-R$ a $R$. $R$ é um número fixo:
>
> $$
> \pi\int_{-R}^{R} (R^2 - x^2)\, dx = \pi\left[R^2x - \frac{x^3}{3}\right]_{-R}^{R}
> $$
>
> Em $R$: $R^3 - \frac{R^3}{3} = \frac{2R^3}{3}$. Em $-R$: o mesmo com sinal trocado, $-\frac{2R^3}{3}$.
>
> $$
> \pi\left(\frac{2R^3}{3} + \frac{2R^3}{3}\right) = \frac{4}{3}\pi R^3
> $$
>
> Confira: a esfera de raio 1 tem $\frac{4}{3}\pi \approx 4,19$, e o cubo que a contém, de lado 2, tem 8. A esfera ocupa pouco mais da metade.

**12.** Um tanque em forma de caixa tem 2 m por 3 m de base e 4 m de água. Quanto trabalho tira toda a água por cima? Use 10.000 N por m³.

> [!resposta] Ver a resolução
>
> A água de cima sobe pouco, e a do fundo sobe muito. Por isso, fatie na **horizontal**. Conte $y$ de cima para baixo.
>
> **O peso da fatia.** A base tem $2 \cdot 3 = 6$ m², e a grossura é $dy$. Volume $6\, dy$, com 10.000 N por m³:
>
> $$
> 10000 \cdot 6\, dy = 60000\, dy
> $$
>
> **O quanto sobe.** A fatia na profundidade $y$ sobe $y$ metros. Trabalho é força vezes distância:
>
> $$
> 60000y\, dy
> $$
>
> Some de 0 a 4:
>
> $$
> \int_0^4 60000y\, dy = \big[30000y^2\big]_0^4
> $$
>
> $$
> = 30000 \cdot 16 = 480.000
> $$
>
> São **480.000 joules**.
>
> Confira com a média: a água toda pesa $24 \cdot 10000 = 240.000$ N e sobe em média 2 m. $240.000 \cdot 2 = 480.000$.

**13.** Gire $y = \frac{1}{x}$, de 1 até o infinito, em torno do eixo $x$. O volume é infinito?

> [!resposta] Ver a resolução
>
> Cada fatia é um disco de raio $\frac{1}{x}$, com área $\frac{\pi}{x^2}$. Vá até $b$ e depois deixe crescer:
>
> $$
> \pi\int_1^b \frac{1}{x^2}\, dx = \pi\left[-\frac{1}{x}\right]_1^b = \pi\left(1 - \frac{1}{b}\right)
> $$
>
> Com $b$ enorme, $\frac{1}{b}$ vai a zero. O volume é **$\pi$**. É **finito**, mesmo com a figura sem fim.
>
> Agora a superfície. Ela é maior que:
>
> $$
> \int_1^b \frac{2\pi}{x}\, dx = 2\pi\ln b
> $$
>
> E o logaritmo cresce sem parar: a superfície é **infinita**.
>
> Cabe pouco mais de 3 de tinta dentro, e nenhuma lata pintaria a parede com uma camada de grossura fixa. É a trombeta de Gabriel.
>
> Confira o volume: até $b = 100$, já dá $0,99\pi$.

**14.** Ache a altura do centro de massa de meio disco de raio $R$.

> [!resposta] Ver a resolução
>
> Há um teorema, de Pappus, que liga giro e centro de massa: o volume é a **área** da região vezes o **caminho** que o centro dela percorre.
>
> Gire o meio disco em torno do seu lado reto. Sai uma esfera, com volume $\frac{4}{3}\pi R^3$.
>
> A área do meio disco é $\frac{\pi R^2}{2}$. O centro, à altura $\bar{y}$, dá uma volta de comprimento $2\pi\bar{y}$:
>
> $$
> \frac{4}{3}\pi R^3 = \frac{\pi R^2}{2} \cdot 2\pi\bar{y}
> $$
>
> À direita, o 2 corta:
>
> $$
> \frac{4}{3}\pi R^3 = \pi^2R^2\bar{y}
> $$
>
> Divida os dois lados por $\pi^2R^2$:
>
> $$
> \bar{y} = \frac{4R}{3\pi} \approx 0,42R
> $$
>
> Confira pelo bom senso: o meio disco é mais largo embaixo, então o centro tem de ficar abaixo da metade, $0,5R$. Fica.

**15.** Que reta horizontal $y = c$ divide ao meio a área entre $y = x^2$ e $y = 4$?

> [!resposta] Ver a resolução
>
> Corte na **horizontal**. Na altura $y$, a parábola está em $x = \pm\sqrt{y}$, então a fatia tem largura $2\sqrt{y}$. A área de 0 até a altura $c$:
>
> $$
> 2\int_0^c y^{1/2}\, dy = 2 \cdot \frac{2}{3}c^{3/2} = \frac{4}{3}c^{3/2}
> $$
>
> **A área inteira** é com $c = 4$. Como $4^{3/2} = 8$:
>
> $$
> \frac{4}{3} \cdot 8 = \frac{32}{3}
> $$
>
> **A metade** é $\frac{16}{3}$. Ache o $c$ que dá isso:
>
> $$
> \frac{4}{3}c^{3/2} = \frac{16}{3} \quad \Rightarrow \quad c^{3/2} = 4
> $$
>
> Para desfazer o expoente $\frac{3}{2}$, eleve a $\frac{2}{3}$:
>
> $$
> c = 4^{2/3} = \sqrt[3]{16} \approx 2,52
> $$
>
> Fica acima do meio, que é 2, porque a tigela é mais larga em cima.
>
> Confira: $2,52^{1,5} \approx 4$.

## Muito difícil

**16.** Um furo cilíndrico atravessa uma esfera bem pelo centro, e o anel que sobra tem 6 cm de altura. Qual é o volume do anel?

> [!resposta] Ver a resolução
>
> Chame de $R$ o raio da esfera e de $a$ o raio do furo. O anel vai de $z = -3$ a $z = 3$. Na borda do furo, em $z = 3$, o ponto está na esfera:
>
> $$
> a^2 + 3^2 = R^2 \quad \Rightarrow \quad R^2 - a^2 = 9
> $$
>
> **A fatia na altura $z$** é um disco da esfera, de raio ao quadrado $R^2 - z^2$, sem o disco do furo:
>
> $$
> \pi(R^2 - z^2) - \pi a^2 = \pi(R^2 - a^2 - z^2)
> $$
>
> Troque $R^2 - a^2$ por 9:
>
> $$
> = \pi(9 - z^2)
> $$
>
> O $R$ sumiu! Some as fatias:
>
> $$
> \pi\int_{-3}^{3} (9 - z^2)\, dz = \pi\left[9z - \frac{z^3}{3}\right]_{-3}^{3}
> $$
>
> Em 3: $27 - 9 = 18$. Em $-3$: $-18$.
>
> $$
> \pi(18 + 18) = 36\pi \approx 113 \text{ cm}^3
> $$
>
> O tamanho da esfera **não importa**: uma laranja e um planeta dariam o mesmo volume.
>
> Confira com o furo de raio zero: sobra a esfera inteira, de raio 3, com $\frac{4}{3}\pi \cdot 27 = 36\pi$.

**17.** Dois canos de raio 1 se cruzam em ângulo reto. Qual é o volume da parte comum?

> [!resposta] Ver a resolução
>
> Deite os dois canos, um na direção $x$ e outro na direção $y$. Corte tudo com um plano horizontal, na altura $z$.
>
> Um cano deitado de raio 1, cortado a essa altura, mostra uma **faixa**. A metade da largura dela sai de Pitágoras: $\sqrt{1 - z^2}$. A largura toda é $2\sqrt{1 - z^2}$.
>
> O outro cano mostra uma faixa igual, atravessada. Onde duas faixas iguais se cruzam em ângulo reto, há um **quadrado**. A área:
>
> $$
> \left(2\sqrt{1 - z^2}\right)^2 = 4(1 - z^2)
> $$
>
> Some os quadrados, de $-1$ a $1$:
>
> $$
> \int_{-1}^{1} 4(1 - z^2)\, dz = 4\left[z - \frac{z^3}{3}\right]_{-1}^{1}
> $$
>
> Em 1: $\frac{2}{3}$. Em $-1$: $-\frac{2}{3}$. A diferença é $\frac{4}{3}$:
>
> $$
> 4 \cdot \frac{4}{3} = \frac{16}{3} \approx 5,33
> $$
>
> Não aparece $\pi$, mesmo com canos redondos: todas as fatias são quadradas.
>
> Confira: a esfera de raio 1 cabe dentro da parte comum, e mede $4,19$. O cubo de lado 2, que a contém, mede 8. E $5,33$ fica entre os dois.

**18.** Uma corrente de 8 m e 16 kg está pendurada para fora de um prédio. Quanto trabalho a puxa toda, com $g = 10$? E só a metade dela?

> [!resposta] Ver a resolução
>
> A corrente tem $\frac{16}{8} = 2$ kg por metro. Com $g = 10$, são 20 N por metro. Conte $y$ de cima para baixo.
>
> **Puxar tudo.** O pedacinho na posição $y$ pesa $20\, dy$ e sobe $y$:
>
> $$
> \int_0^8 20y\, dy = \big[10y^2\big]_0^8 = 10 \cdot 64 = 640 \text{ J}
> $$
>
> **Puxar só 4 m.** Há dois grupos. Os 4 m de cima chegam ao topo, cada pedaço subindo a sua distância:
>
> $$
> \int_0^4 20y\, dy = 10 \cdot 16 = 160 \text{ J}
> $$
>
> Os 4 m de baixo continuam pendurados, mas todos subiram 4 m. Pesam $4 \cdot 20 = 80$ N:
>
> $$
> 80 \cdot 4 = 320 \text{ J}
> $$
>
> Total: $160 + 320 = 480$ J.
>
> É **três quartos** do trabalho todo, na primeira metade. No começo, há mais corrente pendurada.
>
> Confira com o que falta: depois sobram 4 m pendurados, e puxá-los custa $10 \cdot 16 = 160$. E $480 + 160 = 640$.

**19.** Ache a área total entre $y = \operatorname{sen} x$ e $y = \operatorname{sen} 2x$, de $0$ a $\pi$.

> [!resposta] Ver a resolução
>
> **Onde se cruzam?** Abra o seno do dobro:
>
> $$
> \sen x = 2\sen x\cos x
> $$
>
> $$
> \sen x(2\cos x - 1) = 0
> $$
>
> $\sen x = 0$ em $0$ e em $\pi$. $\cos x = \frac{1}{2}$ em $x = \frac{\pi}{3}$.
>
> **De $0$ a $\frac{\pi}{3}$**, teste $x = \frac{\pi}{6}$: $\sen 2x \approx 0,87$ e $\sen x = 0,5$. A do dobro fica em cima. A antiderivada de $\sen 2x - \sen x$ é $-\frac{\cos 2x}{2} + \cos x$.
>
> Em $\frac{\pi}{3}$: $\frac{1}{4} + \frac{1}{2} = \frac{3}{4}$. Em 0: $-\frac{1}{2} + 1 = \frac{1}{2}$.
>
> $$
> \frac{3}{4} - \frac{1}{2} = \frac{1}{4}
> $$
>
> **De $\frac{\pi}{3}$ a $\pi$**, o sinal inverte. A antiderivada é $\frac{\cos 2x}{2} - \cos x$.
>
> Em $\pi$: $\frac{1}{2} + 1 = \frac{3}{2}$. Em $\frac{\pi}{3}$: $-\frac{3}{4}$.
>
> $$
> \frac{3}{2} + \frac{3}{4} = \frac{9}{4}
> $$
>
> Some:
>
> $$
> \frac{1}{4} + \frac{9}{4} = \frac{10}{4} = \frac{5}{2}
> $$
>
> A área total é **$2,5$**.

**20.** Uma tigela é a parábola $y = x^2$ girada em torno do eixo $y$. Despejando água a uma taxa fixa $q$, como o nível $h$ cresce com o tempo?

> [!resposta] Ver a resolução
>
> **O volume até a altura $h$.** Corte na horizontal. Na altura $y$, o raio ao quadrado é $x^2 = y$, então o disco tem área $\pi y$:
>
> $$
> V = \int_0^h \pi y\, dy = \frac{\pi h^2}{2}
> $$
>
> **A água que entrou.** A taxa é fixa, $q$. Depois de um tempo $t$, entrou $qt$. Iguale:
>
> $$
> \frac{\pi h^2}{2} = qt
> $$
>
> Isole o $h$. Multiplique por 2, divida por $\pi$ e tire a raiz:
>
> $$
> h = \sqrt{\frac{2qt}{\pi}}
> $$
>
> O nível cresce com a **raiz** do tempo.
>
> Confira com números: se em 1 minuto o nível é 1 cm, em 4 minutos é $\sqrt{4} = 2$ cm, e em 9, $\sqrt{9} = 3$ cm. Para dobrar o nível, 4 vezes mais água. Faz sentido: a tigela vai ficando mais larga.

## Errou algum? Volte aqui

- **1 e 9:** [Integral de uma taxa: deslocamento e acúmulo](/conceitos/integral-de-uma-taxa)
- **2, 6, 15 e 19:** [Área entre curvas](/conceitos/area-entre-curvas)
- **3, 7, 11, 13, 16, 17 e 20:** [Volume de sólidos: discos e arruelas](/conceitos/volume-por-discos)
- **8:** [Volume de sólidos: cascas cilíndricas](/conceitos/volume-por-cascas)
- **10:** [Comprimento de arco](/conceitos/comprimento-de-arco)
- **4, 12 e 18:** [Trabalho de uma força variável](/conceitos/trabalho-de-uma-forca-variavel)
- **5 e 14:** [Centro de massa](/conceitos/centro-de-massa)
