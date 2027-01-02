> [!analogia] O topo do morro
>
> No escuro, andando em um morro, como saber que chegou ao topo? O chão fica **plano**. A derivada zero avisa isso. Mas o fundo do vale também é plano, então olhe se o chão subia antes e desce depois.

## Um exercício feito do começo ao fim

Todo problema de “qual é o maior” ou “qual é o menor” segue o mesmo roteiro: escrever a conta com **uma letra só**, derivar, igualar a zero e conferir se é topo ou fundo.

Uma caixa de base quadrada, **sem tampa**, precisa ter 32 dm³. Que medidas gastam menos papelão?

```conta
Gastar o mínimo de papelão
x^2h = 32 | volume: base $x$ por $x$, vezes a altura $h$
h = \frac{32}{x^2} | isole a altura, para ficar com uma letra só
A = x^2 + 4xh | papelão: o fundo mais as 4 laterais, sem tampa
A(x) = x^2 + \frac{128}{x} | troque $h$: $4x \cdot \frac{32}{x^2} = \frac{128}{x}$
A'(x) = 2x - \frac{128}{x^2} | derive: $\frac{128}{x} = 128x^{-1}$ vira $-128x^{-2}$
2x = \frac{128}{x^2} | iguale a zero e passe o negativo para o outro lado
x^3 = 64 | multiplique por $x^2$ e divida por 2
x = 4 \qquad h = \frac{32}{16} = 2 | raiz cúbica de 64, e depois a altura
```

A caixa tem **4 por 4 de base e 2 de altura**, com $16 + 32 = 48$ dm² de papelão. Confira com os vizinhos: $x = 3$ gasta $9 + 42,7 = 51,7$ e $x = 5$ gasta $25 + 25,6 = 50,6$. Os dois gastam mais, então 4 é mesmo o fundo.

## Fácil

**1.** Onde $f(x) = x^2 - 8x + 5$ cresce?

> [!resposta] Ver a resolução
>
> A função cresce onde a derivada é positiva. Derive:
>
> $$
> f'(x) = 2x - 8
> $$
>
> Peça que seja maior que zero:
>
> $$
> 2x - 8 > 0 \quad \Rightarrow \quad 2x > 8 \quad \Rightarrow \quad x > 4
> $$
>
> Ela cresce para **$x > 4$**. Antes disso, desce.
>
> Confira com números: $f(4) = -11$, $f(5) = -10$ e $f(6) = -7$. Está subindo.

**2.** $f'(2) = 0$ e $f''(2) = 6$. O que há em $x = 2$?

> [!resposta] Ver a resolução
>
> $f'(2) = 0$: a curva está plana em $x = 2$. Falta saber se é topo ou fundo.
>
> $f''$ diz como a inclinação está mudando. $f''(2) = 6$ é positiva, então a inclinação está **aumentando**.
>
> Em $x = 2$ ela é zero. Um pouco antes era negativa, e um pouco depois é positiva. A curva desce, fica plana e sobe: é o formato de uma tigela.
>
> Resposta: um **mínimo local**.
>
> Exemplo com esses números: $f(x) = 3(x - 2)^2$ tem $f'(x) = 6(x - 2)$ e $f'' = 6$. O fundo é em 2.

**3.** Um carro tem posição $s(t) = t^3 - 6t^2 + 9t$ metros. Quando ele para?

> [!resposta] Ver a resolução
>
> Parado quer dizer velocidade zero. A velocidade é a derivada da posição:
>
> $$
> v(t) = 3t^2 - 12t + 9
> $$
>
> Iguale a zero e divida tudo por 3:
>
> $$
> t^2 - 4t + 3 = 0
> $$
>
> Soma 4 e produto 3: são 1 e 3.
>
> $$
> (t - 1)(t - 3) = 0
> $$
>
> Ele para em **$t = 1$ s e em $t = 3$ s**.
>
> Confira: $v(1) = 3 - 12 + 9 = 0$ e $v(3) = 27 - 36 + 9 = 0$. Entre os dois, $v(2) = 12 - 24 + 9 = -3$: ele anda para trás.

**4.** Estime $\sqrt{26}$ com a reta tangente.

> [!resposta] Ver a resolução
>
> Perto de 26 há um número com raiz exata: 25, com raiz 5. De perto, a curva quase não se separa da tangente. Então ande pela tangente, que é uma reta.
>
> A derivada da raiz:
>
> $$
> f'(x) = \frac{1}{2\sqrt{x}} \quad \Rightarrow \quad f'(25) = \frac{1}{10} = 0,1
> $$
>
> De 25 a 26 andamos 1. A reta sobe $0,1$ para cada 1:
>
> $$
> \sqrt{26} \approx 5 + 0,1 \cdot 1 = 5,1
> $$
>
> Confira: $5,1^2 = 26,01$, quase 26. O valor da calculadora é $5,099$.

**5.** O preço sobe, mas cada mês sobe menos que no anterior. Quais são os sinais de $P'$ e $P''$?

> [!resposta] Ver a resolução
>
> $P'$ diz se o preço sobe ou desce. Ele **sobe**, então $P' > 0$.
>
> $P''$ diz o que acontece com a velocidade da subida. Cada mês sobe menos que no anterior, então essa velocidade está **diminuindo**: $P'' < 0$.
>
> Com números: o preço foi $100, 110, 117, 121$. As subidas foram $10, 7, 4$: todas positivas ($P' > 0$), cada uma menor que a anterior ($P'' < 0$).
>
> Cuidado: $P''$ negativo não quer dizer que o preço caiu.

## Médio

**6.** Ache o máximo e o mínimo de $f(x) = x^3 - 12x$ em $[-3, 5]$.

> [!resposta] Ver a resolução
>
> Em intervalo fechado, o maior e o menor valor estão em um ponto crítico ou em uma **ponta**. Derive:
>
> $$
> f'(x) = 3x^2 - 12 = 0 \quad \Rightarrow \quad x^2 = 4
> $$
>
> $x = 2$ ou $x = -2$. Os dois estão no intervalo. Calcule a altura neles e nas pontas:
>
> $f(-3) = -27 + 36 = 9$
>
> $f(-2) = -8 + 24 = 16$
>
> $f(2) = 8 - 24 = -16$
>
> $f(5) = 125 - 60 = 65$
>
> O maior é **65**, na ponta $x = 5$. O menor é **$-16$**, em $x = 2$.
>
> Quem esquece as pontas responderia que o máximo é 16, e estaria errado.

**7.** Com 60 m de cerca, qual é o maior terreno retangular?

> [!resposta] Ver a resolução
>
> Chame um lado de $x$. A cerca dá a volta: dois lados de um tipo e dois do outro somam 60, então um de cada soma 30. O outro lado é $30 - x$.
>
> Área:
>
> $$
> A(x) = x(30 - x) = 30x - x^2
> $$
>
> Derive e iguale a zero:
>
> $$
> A'(x) = 30 - 2x = 0 \quad \Rightarrow \quad x = 15
> $$
>
> O outro lado: $30 - 15 = 15$. É um **quadrado** de 15 m por 15 m, com área $15 \cdot 15 = 225$ m².
>
> É topo? $A'' = -2$, negativa: a curva abre para baixo, então sim.
>
> Confira com um vizinho: $14 \cdot 16 = 224$. Um pouco menos.

**8.** Ache as inflexões de $f(x) = x^4 - 6x^2$.

> [!resposta] Ver a resolução
>
> Inflexão é onde a curva muda o jeito de entortar: $f''$ troca de sinal. Derive duas vezes:
>
> $$
> f'(x) = 4x^3 - 12x
> $$
>
> $$
> f''(x) = 12x^2 - 12
> $$
>
> Iguale a zero:
>
> $$
> 12x^2 = 12 \quad \Rightarrow \quad x^2 = 1 \quad \Rightarrow \quad x = \pm 1
> $$
>
> Falta conferir se o sinal troca mesmo. $f''(0) = -12$, negativa no meio. $f''(2) = 36$ e $f''(-2) = 36$, positivas por fora. Troca nos dois.
>
> As alturas: $f(1) = 1 - 6 = -5$, e $f(-1)$ é igual, porque os expoentes são pares.
>
> As inflexões são **$(-1, -5)$ e $(1, -5)$**.

**9.** Uma pedra na água faz um círculo cujo raio cresce 0,5 m/s. Com que rapidez cresce a área quando o raio é 4 m?

> [!resposta] Ver a resolução
>
> Comece pela fórmula que liga as duas coisas, a área e o raio:
>
> $$
> A = \pi r^2
> $$
>
> Os dois mudam com o tempo. Derive em relação ao tempo. O $r$ depende do tempo, então entra a cadeia:
>
> $$
> A' = \pi \cdot 2r \cdot r'
> $$
>
> **Só agora** troque os números. $r = 4$ m e $r' = 0,5$ m/s:
>
> $$
> A' = 2\pi \cdot 4 \cdot 0,5 = 4\pi \approx 12,6 \text{ m}^2\text{/s}
> $$
>
> Confira com um passo pequeno. Em $0,1$ s o raio vai de 4 a $4,05$. A área vai de $16\pi$ a $16,4025\pi$: mudou $0,4025\pi$ em $0,1$ s, que é $4,025\pi$ por segundo. Perto de $4\pi$.

**10.** Faça um passo do método de Newton para $x^3 - 10 = 0$, começando em 2.

> [!resposta] Ver a resolução
>
> O método de Newton segue a tangente até o eixo horizontal. A fórmula do próximo palpite:
>
> $$
> x - \frac{f(x)}{f'(x)}
> $$
>
> Aqui $f(x) = x^3 - 10$ e $f'(x) = 3x^2$. Calcule os dois em $x = 2$:
>
> $$
> f(2) = 8 - 10 = -2
> $$
>
> $$
> f'(2) = 3 \cdot 4 = 12
> $$
>
> Troque na fórmula. Menos com menos dá mais:
>
> $$
> 2 - \frac{-2}{12} = 2 + 0,1667 \approx 2,167
> $$
>
> Confira: $2^3 = 8$ e $2,167^3 \approx 10,17$. Já está bem mais perto de 10. O valor certo de $\sqrt[3]{10}$ é $2,154$.

## Difícil

**11.** De uma folha de 24 cm por 24 cm, corta-se um quadrado de lado $x$ em cada canto e dobra-se uma caixa sem tampa. Qual $x$ dá o maior volume?

> [!resposta] Ver a resolução
>
> Ao cortar $x$ de cada canto, cada lado da base perde $x$ duas vezes: fica $24 - 2x$. A altura da caixa é a aba dobrada, $x$.
>
> $$
> V(x) = x(24 - 2x)^2, \quad 0 < x < 12
> $$
>
> Derive com a regra do produto. O quadrado pede cadeia, com miolo $-2$:
>
> $$
> V' = (24 - 2x)^2 + x \cdot 2(24 - 2x) \cdot (-2)
> $$
>
> $$
> = (24 - 2x)^2 - 4x(24 - 2x)
> $$
>
> Ponha $(24 - 2x)$ em evidência:
>
> $$
> = (24 - 2x)(24 - 2x - 4x) = (24 - 2x)(24 - 6x)
> $$
>
> Zera em $x = 12$, que deixaria a base com tamanho zero, e em $24 - 6x = 0$, ou seja, **$x = 4$ cm**.
>
> Volume: $4 \cdot (24 - 8)^2 = 4 \cdot 256 = 1024$ cm³.
>
> Confira com os vizinhos: $x = 3$ dá $3 \cdot 18^2 = 972$, e $x = 5$ dá $5 \cdot 14^2 = 980$. Os dois são menores.

**12.** Uma lata cilíndrica fechada precisa ter 1 litro (1000 cm³). Que raio gasta menos metal?

> [!resposta] Ver a resolução
>
> O volume amarra o raio e a altura. Isole a altura:
>
> $$
> \pi r^2h = 1000 \quad \Rightarrow \quad h = \frac{1000}{\pi r^2}
> $$
>
> O metal: duas tampas, $2\pi r^2$, e a lateral, que aberta é um retângulo de largura $2\pi r$ e altura $h$.
>
> $$
> A = 2\pi r^2 + 2\pi r \cdot \frac{1000}{\pi r^2} = 2\pi r^2 + \frac{2000}{r}
> $$
>
> Derive e iguale a zero:
>
> $$
> A' = 4\pi r - \frac{2000}{r^2} = 0
> $$
>
> Multiplique por $r^2$ e divida por $4\pi$:
>
> $$
> r^3 = \frac{2000}{4\pi} = \frac{500}{\pi} \approx 159,15
> $$
>
> $$
> r \approx 5,42 \text{ cm}
> $$
>
> A altura: $h = \frac{1000}{\pi \cdot 29,37} \approx 10,84$ cm. É o **dobro** do raio: a lata mais econômica é tão alta quanto larga.
>
> Confira: $A(5,42) \approx 553,6$, $A(5) \approx 557,1$ e $A(6) \approx 559,5$.

**13.** Uma escada de 5 m escorrega. O pé se afasta da parede a 1 m/s. Com que rapidez o topo desce quando o pé está a 3 m?

> [!resposta] Ver a resolução
>
> Chame de $x$ a distância do pé à parede e de $y$ a altura do topo. A parede, o chão e a escada formam um ângulo reto:
>
> $$
> x^2 + y^2 = 5^2 = 25
> $$
>
> Os dois mudam com o tempo. Derive em relação ao tempo:
>
> $$
> 2x \cdot x' + 2y \cdot y' = 0
> $$
>
> Agora os números do instante. $x = 3$ e $x' = 1$. Falta $y$:
>
> $$
> 9 + y^2 = 25 \quad \Rightarrow \quad y = 4
> $$
>
> Troque:
>
> $$
> 2 \cdot 3 \cdot 1 + 2 \cdot 4 \cdot y' = 0
> $$
>
> $$
> 8y' = -6 \quad \Rightarrow \quad y' = -0,75
> $$
>
> O sinal de menos diz que a altura diminui. O topo **desce a 0,75 m/s**.
>
> Confira com um passo pequeno: em $0,01$ s, $x = 3,01$ e $y = \sqrt{25 - 9,0601} \approx 3,9925$. Desceu $0,0075$ em $0,01$ s.

**14.** Esboce $f(x) = \dfrac{x^2}{x^2 - 4}$: assíntotas, críticos e onde cresce.

> [!resposta] Ver a resolução
>
> **Assíntotas verticais:** o de baixo zera. $x^2 - 4 = 0$ dá $x = 2$ e $x = -2$.
>
> **Horizontal:** divida por $x^2$ em cima e embaixo, $\frac{1}{1 - \frac{4}{x^2}} \to 1$. É $y = 1$.
>
> **Derivada**, pelo quociente:
>
> $$
> f'(x) = \frac{2x(x^2 - 4) - x^2 \cdot 2x}{(x^2 - 4)^2}
> $$
>
> Abra em cima: $2x^3 - 8x - 2x^3 = -8x$.
>
> $$
> f'(x) = \frac{-8x}{(x^2 - 4)^2}
> $$
>
> **Crítico:** $-8x = 0$ dá $x = 0$, com $f(0) = 0$.
>
> **Onde cresce:** o de baixo é um quadrado, sempre positivo. Quem decide é $-8x$. Para $x < 0$ ele é positivo: **cresce**. Para $x > 0$: **decresce**. Em $x = \pm 2$ não há função.
>
> **O desenho:** entre as paredes, um morro com topo na origem, que despenca para $-\infty$ nos dois lados. Fora delas, a curva vem do alto e desce até encostar em $y = 1$, por cima.
>
> Confira dois pontos: $f(1) = -\frac{1}{3}$ e $f(3) = \frac{9}{5} = 1,8$.

**15.** Você está em um barco a 3 km da praia reta. Quer chegar a um ponto 8 km adiante na praia. Rema a 4 km/h e anda a 5 km/h. Onde desembarcar?

> [!resposta] Ver a resolução
>
> Chame de $x$ a distância, na praia, entre o ponto mais próximo do barco e o lugar do desembarque.
>
> Remando, o caminho é a hipotenusa de catetos 3 e $x$: $\sqrt{9 + x^2}$. Depois, a pé, faltam $8 - x$. Tempo é distância dividida por velocidade:
>
> $$
> T(x) = \frac{\sqrt{9 + x^2}}{4} + \frac{8 - x}{5}
> $$
>
> Derive. A raiz pede cadeia, $\frac{2x}{2\sqrt{9 + x^2}}$:
>
> $$
> T'(x) = \frac{x}{4\sqrt{9 + x^2}} - \frac{1}{5} = 0
> $$
>
> Passe o $\frac{1}{5}$ e multiplique em cruz:
>
> $$
> 5x = 4\sqrt{9 + x^2}
> $$
>
> Eleve ao quadrado, para tirar a raiz:
>
> $$
> 25x^2 = 16(9 + x^2) = 144 + 16x^2
> $$
>
> $$
> 9x^2 = 144 \quad \Rightarrow \quad x^2 = 16 \quad \Rightarrow \quad x = 4
> $$
>
> Desembarque a **4 km** do ponto mais próximo. Tempo: $\frac{5}{4} + \frac{4}{5} = 1,25 + 0,8 = 2,05$ h.
>
> Confira com as pontas: direto para a praia ($x = 0$), $0,75 + 1,6 = 2,35$ h. Remando tudo ($x = 8$), $\frac{\sqrt{73}}{4} \approx 2,14$ h. Os dois demoram mais.

## Muito difícil

**16.** Um corredor de 3 m de largura vira em ângulo reto para outro de 1,5 m. Qual é o maior cano que passa deitado?

> [!resposta] Ver a resolução
>
> Imagine um segmento que encosta na quina de dentro e vai de parede a parede. Com ângulo $\theta$, a parte no corredor de 3 m mede $\frac{3}{\sen\theta}$, e a outra, $\frac{1,5}{\cos\theta}$:
>
> $$
> L(\theta) = \frac{3}{\sen\theta} + \frac{1,5}{\cos\theta}
> $$
>
> Ao virar, o cano passa por todos os ângulos. Ele precisa caber no **mais apertado**, então procure o **menor** valor de $L$. Derive:
>
> $$
> L' = -\frac{3\cos\theta}{\sen^2\theta} + \frac{1,5\sen\theta}{\cos^2\theta} = 0
> $$
>
> Passe o primeiro para o outro lado e multiplique em cruz:
>
> $$
> 1,5\sen^3\theta = 3\cos^3\theta
> $$
>
> Divida por $1,5\cos^3\theta$. Seno sobre cosseno é tangente:
>
> $$
> \tg^3\theta = 2 \quad \Rightarrow \quad \tg\theta = \sqrt[3]{2} \approx 1,26
> $$
>
> Então $\theta \approx 51,6°$. Com $\sen\theta \approx 0,783$ e $\cos\theta \approx 0,622$:
>
> $$
> L \approx \frac{3}{0,783} + \frac{1,5}{0,622} \approx 3,83 + 2,41 = 6,24 \text{ m}
> $$
>
> O maior cano que passa tem **cerca de 6,24 m**.
>
> Confira com outro ângulo: a $45°$, $L = \frac{4,5}{0,707} \approx 6,36$, maior. O aperto é mesmo perto de $51,6°$.

**17.** Um cone de papel é feito cortando uma fatia de um disco de raio $R$. Que altura dá o maior volume?

> [!resposta] Ver a resolução
>
> Ao fechar o papel, o raio $R$ do disco vira a parte inclinada do cone, a **geratriz**. Ela, a altura $h$ e o raio $r$ da base formam um ângulo reto:
>
> $$
> r^2 + h^2 = R^2 \quad \Rightarrow \quad r^2 = R^2 - h^2
> $$
>
> Volume do cone, com uma letra só ($R$ é fixo):
>
> $$
> V = \frac{\pi}{3}r^2h = \frac{\pi}{3}(R^2h - h^3)
> $$
>
> Derive em $h$ e iguale a zero:
>
> $$
> V' = \frac{\pi}{3}(R^2 - 3h^2) = 0
> $$
>
> $$
> 3h^2 = R^2 \quad \Rightarrow \quad h = \frac{R}{\sqrt{3}} \approx 0,577R
> $$
>
> É topo? O volume é zero com $h = 0$ (cone achatado) e com $h = R$ (base sem raio). Entre os dois ele é positivo, e só há um crítico: é o máximo.
>
> Confira com $R = 1$, sem o $\frac{\pi}{3}$: em $0,577$ dá $0,385$. Em $0,5$ dá $0,375$, e em $0,7$ dá $0,357$.

**18.** Água entra a 2 m³/min em um tanque em forma de cone com a ponta para baixo, de 4 m de altura e 2 m de raio em cima. Com que rapidez o nível sobe quando tem 1 m? E com 3 m?

> [!resposta] Ver a resolução
>
> A água forma um cone menor, semelhante ao tanque. No tanque, o raio é metade da altura (2 para 4). Na água também:
>
> $$
> r = \frac{h}{2}
> $$
>
> Volume da água só com $h$:
>
> $$
> V = \frac{\pi}{3}r^2h = \frac{\pi}{3} \cdot \frac{h^2}{4} \cdot h = \frac{\pi h^3}{12}
> $$
>
> Derive em relação ao tempo. O 3 desce, e entra $h'$ pela cadeia:
>
> $$
> V' = \frac{3\pi h^2}{12} \cdot h' = \frac{\pi h^2}{4} \cdot h'
> $$
>
> Sabemos que $V' = 2$. Isole $h'$:
>
> $$
> h' = \frac{8}{\pi h^2}
> $$
>
> Com $h = 1$: $\frac{8}{\pi} \approx 2,55$ m/min.
>
> Com $h = 3$: $\frac{8}{9\pi} \approx 0,28$ m/min.
>
> Com 3 vezes a altura, sobe **9 vezes mais devagar**. Faz sentido: lá em cima o tanque é mais largo, e a mesma água se espalha mais.

**19.** A luz anda a $v_1$ no ar e $v_2$ na água. Mostre que o caminho mais rápido cumpre $\frac{\operatorname{sen}\theta_1}{v_1} = \frac{\operatorname{sen}\theta_2}{v_2}$.

> [!resposta] Ver a resolução
>
> O ponto de partida está a uma altura $a$ acima da água, e o de chegada, a uma profundidade $b$. Na horizontal, a distância entre eles é $d$. A luz entra na água em $x$, contado da partida.
>
> Cada trecho é uma hipotenusa. Tempo é distância dividida por velocidade:
>
> $$
> T = \frac{\sqrt{a^2 + x^2}}{v_1} + \frac{\sqrt{b^2 + (d - x)^2}}{v_2}
> $$
>
> Derive cada raiz. Na primeira, a cadeia dá $2x$ em cima e 2 embaixo, que cortam:
>
> $$
> \frac{x}{v_1\sqrt{a^2 + x^2}}
> $$
>
> Na segunda, o miolo $(d - x)^2$ dá $-2(d - x)$:
>
> $$
> -\frac{d - x}{v_2\sqrt{b^2 + (d - x)^2}}
> $$
>
> O caminho mais rápido tem $T' = 0$: as duas são iguais em tamanho.
>
> $$
> \frac{x}{v_1\sqrt{a^2 + x^2}} = \frac{d - x}{v_2\sqrt{b^2 + (d - x)^2}}
> $$
>
> Olhe o desenho. Os ângulos são medidos a partir da vertical. $x$ é o cateto oposto a $\theta_1$, e $\sqrt{a^2 + x^2}$ é a hipotenusa: a divisão é $\sen\theta_1$. Do outro lado, é $\sen\theta_2$:
>
> $$
> \frac{\sen\theta_1}{v_1} = \frac{\sen\theta_2}{v_2}
> $$
>
> É a lei de Snell. Como a luz é mais lenta na água, $\theta_2$ é menor: por isso o canudo parece quebrado no copo.

**20.** O método de Newton em $f(x) = \sqrt[3]{x}$, começando em $x = 1$, vai para onde?

> [!resposta] Ver a resolução
>
> O próximo palpite é $x - \frac{f(x)}{f'(x)}$. Aqui:
>
> $$
> f(x) = x^{1/3} \qquad f'(x) = \frac{1}{3}x^{-2/3}
> $$
>
> Faça a divisão. Dividir por $\frac{1}{3}$ é multiplicar por 3, e os expoentes se subtraem:
>
> $$
> \frac{x^{1/3}}{\frac{1}{3}x^{-2/3}} = 3x^{\frac{1}{3} + \frac{2}{3}} = 3x
> $$
>
> O próximo palpite é:
>
> $$
> x - 3x = -2x
> $$
>
> Comece em 1 e repita:
>
> $$
> 1 \to -2 \to 4 \to -8 \to 16 \to \cdots
> $$
>
> A raiz é 0, e cada passo fica **duas vezes mais longe** dela. O método foge.
>
> O motivo: em 0 a tangente fica em pé, e a curva é quase deitada longe dali. A tangente cruza o eixo do outro lado, mais longe do que estava.
>
> Confira o primeiro passo: em $x = 1$, $f = 1$ e $f' = \frac{1}{3}$. $1 - \frac{1}{1/3} = 1 - 3 = -2$.

## Errou algum? Volte aqui

- **1:** [Crescimento, decrescimento e o sinal da derivada](/conceitos/crescimento-e-decrescimento)
- **2 e 6:** [Máximos e mínimos](/conceitos/maximos-e-minimos)
- **5 e 8:** [Concavidade e ponto de inflexão](/conceitos/concavidade-e-ponto-de-inflexao)
- **3:** [Posição, velocidade e aceleração](/conceitos/velocidade-e-aceleracao)
- **4:** [Aproximação linear e diferencial](/conceitos/aproximacao-linear)
- **7, 11, 12, 15, 16, 17 e 19:** [Problemas de otimização](/conceitos/problemas-de-otimizacao)
- **9, 13 e 18:** [Taxas relacionadas](/conceitos/taxas-relacionadas)
- **10 e 20:** [Método de Newton para achar raízes](/conceitos/metodo-de-newton)
- **14:** [Esboçar gráficos com derivadas](/conceitos/esbocar-graficos-com-derivadas)
