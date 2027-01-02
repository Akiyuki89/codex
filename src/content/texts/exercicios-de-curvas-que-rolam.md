> [!analogia] O chiclete no pneu
>
> Cole um chiclete no pneu da bicicleta e ande. O caminho dele não é um círculo, é uma sequência de arcos: ele anda **e** gira. Troque o chão por outra roda, e nascem estrelas e corações. Todas saem de duas contas somadas: onde está o centro, e o giro.

```figura
titulo: O caminho do chiclete
plano: -0.6 13.2 -1.4 4.6
altura: igual
marcas: 2 1
controle: g 0.25 12.5 4 0.25
leitura: chiclete em ({g-sen(g)}, {1-cos(g)})
circulo neutro: g 1 1
parametrica verde: t-sen(t) 1-cos(t) 0 g
segmento ambar: g 1 g-sen(g) 1-cos(g)
ponto lilas: g-sen(g) 1-cos(g)
```

## Um exercício feito do começo ao fim

A posição de um ponto da roda é a soma de duas coisas: onde está o **centro**, e para onde o ponto girou em volta dele. Derivando a posição, sai a velocidade.

Um chiclete está colado em uma roda de raio 2, que rola para a direita. Ache onde ele está, e com que velocidade, depois de um quarto de volta.

```conta
A curva do chiclete
\text{centro: } (2t, 2) | rolar sem escorregar: o centro anda raio vezes ângulo, na altura do raio
\text{giro: } (-2\sen t, -2\cos t) | em $t = 0$ o chiclete está embaixo do centro, e gira no sentido do relógio
x = 2t - 2\sen t, \quad y = 2 - 2\cos t | some as duas partes: é a cicloide
t = \frac{\pi}{2}: \; x = \pi - 2 \approx 1,14 | um quarto de volta: $\sen\frac{\pi}{2} = 1$
y = 2 - 0 = 2 | está na altura do centro, e atrás dele
```

```conta
A velocidade
x' = 2 - 2\cos t, \quad y' = 2\sen t | derive cada parte
t = \frac{\pi}{2}: \; (2, 2) | $\cos\frac{\pi}{2} = 0$ e $\sen\frac{\pi}{2} = 1$: vai para a frente e para cima
\sqrt{2^2 + 2^2} = 2\sqrt{2} \approx 2,83 | a rapidez, por Pitágoras
```

O centro anda com rapidez 2. O chiclete, nesse instante, anda $\sqrt{2}$ vezes mais. Confira a direção: ela aponta para o alto da roda, em $(3,14;\ 4)$, que está 2 à frente e 2 acima dele.

## Fácil

**1.** Uma roda de raio 1 dá uma volta. Quanto o centro anda?

> [!resposta] Ver a resolução
>
> Rolando sem escorregar, cada pedaço do pneu encosta em um pedaço do chão. Em uma volta, o pneu inteiro é “impresso” no chão. O centro anda o comprimento da roda:
>
> $$
> 2\pi r = 2\pi \cdot 1 \approx 6,28
> $$
>
> Ele anda **$2\pi$**, um pouco mais de 3 vezes o diâmetro.

**2.** Qual é a altura máxima da cicloide de uma roda de raio 35 cm?

> [!resposta] Ver a resolução
>
> O ponto está na borda da roda. O mais alto que ele chega é o **topo** dela, que fica a um diâmetro do chão:
>
> $$
> 2 \cdot 35 = 70 \text{ cm}
> $$
>
> Confira pela fórmula: $y = 35(1 - \cos t)$. O menor cosseno é $-1$, e $35 \cdot 2 = 70$.

**3.** Um círculo de raio 1 rola **por dentro** de um de raio 5. Quantos bicos?

> [!resposta] Ver a resolução
>
> Um bico nasce cada vez que o ponto encosta no círculo grande. Isso acontece a cada volta inteira do pequeno.
>
> O contorno grande mede $2\pi \cdot 5$, e o pequeno, $2\pi \cdot 1$:
>
> $$
> \frac{5}{1} = 5
> $$
>
> São **5 bicos**.
>
> Como a divisão é exata, a curva fecha depois de uma volta só.

**4.** A astroide $x = 2\cos^3 t$, $y = 2\operatorname{sen}^3 t$ toca os eixos onde?

> [!resposta] Ver a resolução
>
> Os bicos estão onde o cosseno ou o seno é zero.
>
> $t = 0$: $(2 \cdot 1, 0) = (2, 0)$.
>
> $t = 90°$: $(0, 2)$.
>
> $t = 180°$: $(-2, 0)$.
>
> $t = 270°$: $(0, -2)$.
>
> Toca em **$(\pm 2, 0)$** e **$(0, \pm 2)$**: são os 4 bicos.
>
> Entre eles ela se curva para dentro. Em $t = 45°$, está em $(0,71;\ 0,71)$, bem perto do centro.

**5.** Você desenrola o fio de um carretel mantendo-o esticado. Como se chama a curva da ponta?

> [!resposta] Ver a resolução
>
> É a **evolvente** do círculo.
>
> O fio esticado é sempre **tangente** ao carretel, no ponto em que se solta. E o pedaço solto mede exatamente o arco que foi desenrolado.
>
> Por isso ela se abre em espiral. Os dentes das engrenagens têm essa forma: assim uma empurra a outra sem trancos.

## Médio

**6.** Em $x = t - \operatorname{sen} t$, $y = 1 - \cos t$, qual é a velocidade em $t = 0$ e em $t = \pi$?

> [!resposta] Ver a resolução
>
> Derive a posição para ter a velocidade:
>
> $$
> x' = 1 - \cos t \qquad y' = \sen t
> $$
>
> **Em $t = 0$:** $(1 - 1,\ 0) = (0, 0)$. O ponto está no chão, e **parado**.
>
> **Em $t = \pi$:** $(1 + 1,\ 0) = (2, 0)$. Está no topo, com rapidez 2.
>
> O centro anda com rapidez 1. Então no topo o ponto vai ao **dobro** dele.
>
> Em uma bicicleta a 20 km/h, o alto do pneu vai a 40, e o ponto que toca o chão está a 0. Por isso as fotos de roda saem nítidas embaixo e borradas em cima.

**7.** Quanto mede um arco da cicloide de raio 1?

> [!resposta] Ver a resolução
>
> **A velocidade:** $(1 - \cos t,\ \sen t)$.
>
> **A rapidez**, por Pitágoras. Abra o quadrado:
>
> $$
> \sqrt{1 - 2\cos t + \cos^2 t + \sen^2 t} = \sqrt{2 - 2\cos t}
> $$
>
> Use $1 - \cos t = 2\sen^2\frac{t}{2}$:
>
> $$
> \sqrt{4\sen^2\frac{t}{2}} = 2\sen\frac{t}{2}
> $$
>
> De 0 a $2\pi$ esse seno não é negativo.
>
> **Some em uma volta:**
>
> $$
> \int_0^{2\pi} 2\sen\frac{t}{2}\, dt = \left[-4\cos\frac{t}{2}\right]_0^{2\pi} = 4 + 4 = 8
> $$
>
> Mede **8**: quatro diâmetros. Um número redondo, sem $\pi$.
>
> Confira o tamanho: o centro anda $2\pi \approx 6,28$, e o ponto, que sobe e desce, anda mais.

**8.** Um círculo de raio 1 rola por fora de outro de raio 1. Quantos bicos tem a curva? Que nome tem?

> [!resposta] Ver a resolução
>
> O número de bicos é o raio parado dividido pelo que rola:
>
> $$
> \frac{1}{1} = 1
> $$
>
> Há **1 bico**. A curva é a **cardioide**, que parece um coração.
>
> Ela é conhecida das manhãs: é o desenho de luz no fundo de uma xícara de café.

**9.** Escreva a astroide de tamanho 1 sem o $t$.

> [!resposta] Ver a resolução
>
> Elimine o $t$. Os cubos atrapalham. Eleve cada lado a $\frac{2}{3}$, que troca cubo por quadrado:
>
> $$
> x = \cos^3 t \;\Rightarrow\; x^{2/3} = \cos^2 t
> $$
>
> $$
> y = \sen^3 t \;\Rightarrow\; y^{2/3} = \sen^2 t
> $$
>
> Some, e o $t$ desaparece:
>
> $$
> x^{2/3} + y^{2/3} = 1
> $$
>
> Parece um círculo, com $\frac{2}{3}$ no lugar do 2.
>
> Confira no bico $(1, 0)$: $1 + 0 = 1$.

**10.** Uma roda de raio 2 rola por dentro de uma de raio 4. Que curva desenha?

> [!resposta] Ver a resolução
>
> O número de bicos é $\frac{4}{2} = 2$. Uma curva com dois bicos é um vaivém. Veja com a fórmula da hipocicloide, com $R = 4$ e $r = 2$:
>
> $$
> x = (4 - 2)\cos t + 2\cos\left(\frac{4 - 2}{2}t\right) = 4\cos t
> $$
>
> $$
> y = 2\sen t - 2\sen t = 0
> $$
>
> O $y$ é sempre zero: é uma **linha reta**, o diâmetro da roda grande, de $-4$ a 4.
>
> Serve para transformar giro em vaivém. É o **par de Tusi**, do século XIII.

## Difícil

**11.** Qual é a área embaixo de um arco da cicloide de raio 1?

> [!resposta] Ver a resolução
>
> A área embaixo de uma curva paramétrica é $\int y\, dx$, com $dx = (1 - \cos t)\, dt$:
>
> $$
> \int_0^{2\pi} (1 - \cos t)(1 - \cos t)\, dt
> $$
>
> Abra o quadrado:
>
> $$
> \int_0^{2\pi} (1 - 2\cos t + \cos^2 t)\, dt
> $$
>
> Cada pedaço, em uma volta:
>
> O 1 dá $2\pi$. O cosseno dá 0. E $\cos^2 t = \frac{1 + \cos 2t}{2}$ dá $\pi$.
>
> $$
> 2\pi + 0 + \pi = 3\pi
> $$
>
> A área é **$3\pi$**: três vezes a da roda.
>
> Confira com a caixa em volta, de $2\pi$ por 2: área $4\pi$. A curva ocupa três quartos.

**12.** Um círculo de raio 2 rola por fora de um de raio 6. Quantas voltas dá sobre si até voltar ao começo?

> [!resposta] Ver a resolução
>
> Conte pelo **centro** da que rola. Ele está sempre a $6 + 2 = 8$ do centro da outra:
>
> $$
> 2\pi \cdot 8 = 16\pi
> $$
>
> Rolando sem escorregar, ela gira uma vez a cada contorno seu que o centro anda. O contorno mede $2\pi \cdot 2 = 4\pi$:
>
> $$
> \frac{16\pi}{4\pi} = 4
> $$
>
> São **4 voltas**.
>
> Os bicos são $\frac{6}{2} = 3$. A volta a mais vem de contornar a roda grande: mesmo sem rolar, ela já teria girado uma vez.

**13.** Mostre que todo pedaço da tangente à astroide de tamanho 1, entre os eixos, mede 1.

> [!resposta] Ver a resolução
>
> **A inclinação.** Derive as duas e divida:
>
> $$
> \frac{y'}{x'} = \frac{3\sen^2 t\cos t}{-3\cos^2 t\sen t} = -\frac{\sen t}{\cos t} = -\tg t
> $$
>
> **A tangente** no ponto $(\cos^3 t,\ \sen^3 t)$:
>
> $$
> y - \sen^3 t = -\frac{\sen t}{\cos t}(x - \cos^3 t)
> $$
>
> **No eixo $x$**, $y = 0$. Isole o $x$:
>
> $$
> x = \cos^3 t + \sen^2 t\cos t
> $$
>
> $$
> = \cos t(\cos^2 t + \sen^2 t) = \cos t
> $$
>
> **No eixo $y$**, do mesmo jeito, $y = \sen t$.
>
> **A distância** entre $(\cos t, 0)$ e $(0, \sen t)$:
>
> $$
> \sqrt{\cos^2 t + \sen^2 t} = 1
> $$
>
> É sempre **1**. Está mostrado.
>
> É uma escada de 1 m escorregando: em cada instante ela encosta na astroide.

**14.** Uma cabra está presa por uma corda de comprimento $\pi$ na parede de um silo redondo de raio 1. Que curva ela percorre com a corda esticada, enrolando no silo? Até que distância do centro chega?

> [!resposta] Ver a resolução
>
> **Que curva.** Com a corda esticada, a cabra anda e a corda vai encostando no silo. O pedaço solto diminui, e ele é sempre tangente à parede. É um fio sendo enrolado: uma **evolvente** do círculo.
>
> **O mais longe do centro.** Com a corda toda solta, ela sai tangente ao silo, em ângulo reto com o raio até o ponto de amarra. É um triângulo retângulo, com catetos 1, o raio, e $\pi$, a corda:
>
> $$
> \sqrt{1^2 + \pi^2} = \sqrt{1 + 9,87} \approx 3,30
> $$
>
> Chega a cerca de **3,30** do centro.
>
> Confira a outra ponta: como o comprimento da corda é $\pi$, e meia volta do silo também mede $\pi$, ela termina enrolada exatamente no lado oposto, encostada na parede.

**15.** Solte duas bolinhas em uma rampa em forma de cicloide virada, uma do alto e outra quase no fundo. Quem chega antes ao fundo?

> [!resposta] Ver a resolução
>
> **Empate.** As duas chegam juntas ao fundo.
>
> **Por que não é absurdo.** A de cima tem mais caminho, mas começa em um trecho mais inclinado e ganha mais velocidade.
>
> **Por que é exato.** Chame de $s$ a distância até o fundo, medida ao longo da rampa. Na cicloide, a força que puxa para o fundo é proporcional a $s$:
>
> $$
> s'' = -\omega^2 s
> $$
>
> É a equação de uma **mola**. E o tempo de uma mola não depende de onde ela foi solta.
>
> É a curva **tautócrona**. Ela também é a descida mais rápida entre dois pontos, a braquistócrona.

## Muito difícil

**16.** Em uma roda de trem, a borda fica **abaixo** do trilho. Mostre que há um ponto da roda que anda para trás.

> [!resposta] Ver a resolução
>
> A roda tem raio 1 e rola no trilho. A borda passa do trilho: tem raio $R > 1$. Um ponto da borda segue o centro e gira com ele:
>
> $$
> x = t - R\sen t \qquad y = 1 - R\cos t
> $$
>
> **A velocidade para a frente:**
>
> $$
> x' = 1 - R\cos t
> $$
>
> **Embaixo**, $t = 0$ e $\cos 0 = 1$:
>
> $$
> x' = 1 - R
> $$
>
> Como $R > 1$, isso é **negativo**: o ponto vai para **trás**. Está mostrado.
>
> Não importa a velocidade do trem. O centro anda para a frente, e o ponto de baixo gira para trás. No trilho, os dois empatam e dão zero. Mais embaixo, o giro ganha.
>
> Confira com $R = 1,1$: embaixo, $-0,1$. Em cima, $1 + 1,1 = 2,1$.

**17.** Mostre que a tangente à cicloide passa sempre pelo ponto mais **alto** da roda.

> [!resposta] Ver a resolução
>
> **O ponto e a velocidade dele:**
>
> $$
> (t - \sen t,\ 1 - \cos t) \qquad \vec{v} = (1 - \cos t,\ \sen t)
> $$
>
> A tangente tem a direção de $\vec{v}$.
>
> **O alto da roda.** O centro está em $(t, 1)$, e o topo, em $(t, 2)$.
>
> **Do ponto até o topo**, chegada menos saída:
>
> $$
> (\sen t,\ 1 + \cos t)
> $$
>
> **São paralelos?** Multiplique em cruz e subtraia. Zero quer dizer que sim:
>
> $$
> (1 - \cos t)(1 + \cos t) - \sen t \cdot \sen t
> $$
>
> $$
> = 1 - \cos^2 t - \sen^2 t = 0
> $$
>
> São. Então a tangente passa pelo topo, em todo instante. Está mostrado.
>
> No desenho: o ponto gira em torno do lugar em que a roda toca o chão, e o topo é o lado oposto do diâmetro. O ângulo é reto.

**18.** Ache o comprimento total da astroide $x = \cos^3 t$, $y = \operatorname{sen}^3 t$.

> [!resposta] Ver a resolução
>
> **A velocidade**, pela cadeia:
>
> $$
> x' = -3\cos^2 t\sen t \qquad y' = 3\sen^2 t\cos t
> $$
>
> **A rapidez.** Eleve ao quadrado, some e ponha em evidência:
>
> $$
> 9\cos^2 t\sen^2 t\,(\cos^2 t + \sen^2 t) = 9\cos^2 t\sen^2 t
> $$
>
> A raiz é $3\lvert \sen t\cos t \rvert$.
>
> **Um quarto da curva**, de 0 a $\frac{\pi}{2}$, em que os dois são positivos:
>
> $$
> \int_0^{\pi/2} 3\sen t\cos t\, dt = \left[\frac{3\sen^2 t}{2}\right]_0^{\pi/2} = \frac{3}{2}
> $$
>
> São quatro quartos iguais:
>
> $$
> 4 \cdot \frac{3}{2} = 6
> $$
>
> O comprimento é **6**.
>
> Confira: o círculo em volta mede $6,28$, e o quadrado que liga os bicos, $4\sqrt{2} \approx 5,66$. Ela fica entre os dois.

**19.** Ache a área da astroide do exercício 18.

> [!resposta] Ver a resolução
>
> Green dá a área pela borda:
>
> $$
> \frac{1}{2}\int_0^{2\pi} (xy' - yx')\, dt
> $$
>
> **O de dentro.** Com $x = \cos^3 t$ e $y' = 3\sen^2 t\cos t$, e o outro par:
>
> $$
> 3\sen^2 t\cos^4 t + 3\sen^4 t\cos^2 t = 3\sen^2 t\cos^2 t
> $$
>
> porque $\cos^2 t + \sen^2 t = 1$.
>
> **Simplifique.** Como $\sen t\cos t = \frac{\sen 2t}{2}$:
>
> $$
> \sen^2 t\cos^2 t = \frac{\sen^2 2t}{4}
> $$
>
> A média de um seno ao quadrado é $\frac{1}{2}$. Em uma volta, a integral é $\frac{1}{4} \cdot \frac{1}{2} \cdot 2\pi = \frac{\pi}{4}$.
>
> **Junte:**
>
> $$
> \frac{1}{2} \cdot 3 \cdot \frac{\pi}{4} = \frac{3\pi}{8} \approx 1,18
> $$
>
> São **três oitavos** do círculo em volta, que tem área $\pi$.

**20.** Um círculo de raio $r$ rola **por dentro** de um de raio $R$. Quantas voltas ele dá em torno de si até voltar ao começo? Teste com $R = 4$ e $r = 1$.

> [!resposta] Ver a resolução
>
> **O centro do pequeno** está sempre a $R - r$ do centro do grande. Em uma volta completa, ele anda:
>
> $$
> 2\pi(R - r)
> $$
>
> **Rolar sem escorregar:** cada giro do pequeno corresponde a um contorno seu andado pelo centro, $2\pi r$:
>
> $$
> \text{voltas} = \frac{2\pi(R - r)}{2\pi r} = \frac{R}{r} - 1
> $$
>
> **O teste**, com $R = 4$ e $r = 1$:
>
> $$
> \frac{4}{1} - 1 = 3
> $$
>
> São **3 voltas**, e não 4.
>
> Por dentro, o caminho em volta tira uma volta, porque o pequeno gira no sentido contrário ao do passeio. Por fora seria $\frac{R}{r} + 1 = 5$.
>
> Confira em um caso extremo, $R = r$: ele não cabe rolando, fica encaixado, e a fórmula dá $1 - 1 = 0$.

## Errou algum? Volte aqui

- **1, 2, 6, 7, 11, 15, 16 e 17:** [Cicloide: o caminho da roda](/conceitos/cicloide)
- **3, 8, 10, 12 e 20:** [Epicicloides e hipocicloides](/conceitos/epicicloides-e-hipocicloides)
- **4, 9, 13, 18 e 19:** [Astroide](/conceitos/astroide)
- **5 e 14:** [Evolvente: o barbante que se desenrola](/conceitos/evolvente)
