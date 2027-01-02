> [!analogia] O radar
>
> Um radar gira e marca, em cada direção, **a que distância** está a borda. Curva em polares é isso: gire o olhar e anote o $r$. Se o $r$ cresce sem parar, espiral. Se vai e volta ao zero, pétalas.

```figura
titulo: Mude o número de pétalas
plano: -3.4 3.4 -2.6 2.6
altura: igual
eixos: nenhum
controle: k 1 7 3 1
leitura: r = 2·cos({k}θ)
parametrica verde: 2*cos(k*t)*cos(t) 2*cos(k*t)*sen(t) 0 2*pi
```

## Um exercício feito do começo ao fim

Para desenhar uma curva em polares, faça uma tabela de ângulos. Para achar a área, some fatias finas, como as de uma pizza: cada uma vale $\frac{1}{2}r^2\, d\theta$.

Desenhe $r = 2\sen 2\theta$ e ache a área de uma pétala.

```conta
A tabela de uma pétala
\theta = 0°: \; r = 2\sen 0° = 0 | sai da origem
\theta = 22,5°: \; r = 2\sen 45° \approx 1,41 | o ângulo dobra antes do seno
\theta = 45°: \; r = 2\sen 90° = 2 | a ponta da pétala
\theta = 67,5°: \; r = 2\sen 135° \approx 1,41 | começa a voltar
\theta = 90°: \; r = 2\sen 180° = 0 | fechou: uma pétala em $90°$, e são 4 na volta
```

```conta
A área dela
\frac{1}{2}\int_0^{\pi/2} (2\sen 2\theta)^2\, d\theta | metade da integral de $r^2$, de zero a zero
= 2\int_0^{\pi/2} \sen^2 2\theta\, d\theta | $2^2 = 4$, e metade de 4 é 2
= \int_0^{\pi/2} (1 - \cos 4\theta)\, d\theta | use $\sen^2 u = \frac{1 - \cos 2u}{2}$, com $u = 2\theta$
= \left[\theta - \frac{\sen 4\theta}{4}\right]_0^{\pi/2} | integre
= \frac{\pi}{2} - 0 = \frac{\pi}{2} \approx 1,57 | $\sen 2\pi = 0$: sobra só o ângulo
```

As quatro pétalas somam $2\pi$: metade do círculo de raio 2 que as contém, que tem área $4\pi$.

## Fácil

**1.** Em $r = 3 + 2\cos\theta$, quanto vale $r$ em $0°$, $90°$ e $180°$?

> [!resposta] Ver a resolução
>
> Troque o ângulo e use os cossenos conhecidos:
>
> **$0°$:** $\cos 0° = 1$, e $r = 3 + 2 = 5$.
>
> **$90°$:** $\cos 90° = 0$, e $r = 3$.
>
> **$180°$:** $\cos 180° = -1$, e $r = 3 - 2 = 1$.
>
> Os valores são **5, 3 e 1**. A curva vai longe para a direita e chega perto da origem pela esquerda.

**2.** Quantas pétalas tem $r = \cos 5\theta$? E $r = \cos 4\theta$?

> [!resposta] Ver a resolução
>
> Olhe o número que multiplica o $\theta$.
>
> **Ímpar**, 5: são **5** pétalas, o próprio número.
>
> **Par**, 4: são **8** pétalas, o dobro.
>
> O motivo está no $r$ negativo. No ímpar, as pétalas negativas caem em cima das outras. No par, caem em lugares vazios e formam pétalas novas.

**3.** Em $r = \theta$, qual é a distância entre duas voltas seguidas?

> [!resposta] Ver a resolução
>
> Depois de uma volta completa, o ângulo aumentou $2\pi$. Como $r = \theta$, a distância à origem também:
>
> $$
> (\theta + 2\pi) - \theta = 2\pi \approx 6,28
> $$
>
> É **$2\pi$**, sempre a mesma, em qualquer direção. É a espiral de Arquimedes, como um tapete enrolado.

**4.** $r = 4$ é que curva? E $\theta = 45°$?

> [!resposta] Ver a resolução
>
> **$r = 4$:** a distância à origem é 4, em qualquer direção. É um **círculo** de raio 4.
>
> **$\theta = 45°$:** a direção é fixa, e a distância é livre. É uma **reta** inclinada que passa pela origem.
>
> Em $x$ e $y$: a primeira é $x^2 + y^2 = 16$, e a segunda, $y = x$.

**5.** $r = 2 + 2\cos\theta$ passa pela origem?

> [!resposta] Ver a resolução
>
> Passar pela origem é ter $r = 0$:
>
> $$
> 2 + 2\cos\theta = 0 \quad \Rightarrow \quad \cos\theta = -1 \quad \Rightarrow \quad \theta = 180°
> $$
>
> **Sim.** Ela chega à origem em $180°$ e volta, formando um bico. É a **cardioide**.
>
> Com $3 + 2\cos\theta$ não passaria, porque o menor valor seria 1.

## Médio

**6.** $r = 1 + 3\cos\theta$ tem laço por dentro? E $r = 3 + \cos\theta$?

> [!resposta] Ver a resolução
>
> O laço de dentro aparece quando $r$ fica **negativo** em algum ângulo. O menor valor do cosseno é $-1$. Teste ali.
>
> **$1 + 3\cos\theta$:** $1 - 3 = -2$. Fica negativo: **tem** laço.
>
> **$3 + \cos\theta$:** $3 - 1 = 2$. Nunca fica negativo: **não tem**.
>
> A regra: há laço quando o número do cosseno é maior que o que está sozinho. Se empatam, é a cardioide, com um bico.

**7.** Ache a área de $r = 2 + 2\cos\theta$.

> [!resposta] Ver a resolução
>
> A área em polares é metade da integral de $r^2$:
>
> $$
> \frac{1}{2}\int_0^{2\pi} (2 + 2\cos\theta)^2\, d\theta
> $$
>
> Abra o quadrado:
>
> $$
> 4 + 8\cos\theta + 4\cos^2\theta
> $$
>
> Integre cada pedaço em uma volta:
>
> O 4 dá $8\pi$. O $8\cos\theta$ dá 0. E $4\cos^2\theta = 2 + 2\cos 2\theta$ dá $4\pi$.
>
> $$
> \frac{1}{2}(8\pi + 0 + 4\pi) = 6\pi \approx 18,8
> $$
>
> A área é **$6\pi$**.
>
> Confira: ela cabe no círculo de raio 4, com área $16\pi$, e é maior que o de raio 2, com $4\pi$.

**8.** Ache a área de **uma** pétala de $r = \cos 3\theta$.

> [!resposta] Ver a resolução
>
> **Onde a pétala começa e acaba?** Em $r = 0$:
>
> $$
> \cos 3\theta = 0 \quad \Rightarrow \quad 3\theta = \pm 90° \quad \Rightarrow \quad \theta = \pm 30°
> $$
>
> Ela vai de $-\frac{\pi}{6}$ a $\frac{\pi}{6}$.
>
> **A área:**
>
> $$
> \frac{1}{2}\int_{-\pi/6}^{\pi/6} \cos^2 3\theta\, d\theta
> $$
>
> Use $\cos^2 u = \frac{1 + \cos 2u}{2}$:
>
> $$
> \frac{1}{4}\int_{-\pi/6}^{\pi/6} (1 + \cos 6\theta)\, d\theta
> $$
>
> O 1 dá o tamanho do intervalo, $\frac{\pi}{3}$. O cosseno dá $\frac{\sen\pi - \sen(-\pi)}{6} = 0$.
>
> $$
> \frac{1}{4} \cdot \frac{\pi}{3} = \frac{\pi}{12} \approx 0,26
> $$
>
> Confira: as três pétalas somam $\frac{\pi}{4}$, um quarto do círculo de raio 1.

**9.** A espiral $r = 2^{\theta/2\pi}$ faz o quê a cada volta?

> [!resposta] Ver a resolução
>
> Uma volta soma $2\pi$ ao ângulo. Veja o que acontece com o expoente:
>
> $$
> \frac{\theta + 2\pi}{2\pi} = \frac{\theta}{2\pi} + 1
> $$
>
> Somar 1 ao expoente de 2 multiplica por 2:
>
> $$
> r \to 2r
> $$
>
> A cada volta a distância **dobra**: 1, 2, 4, 8…
>
> É uma espiral **logarítmica**. Ampliada, ela fica igual a si mesma girada, e por isso tem a mesma forma em qualquer tamanho. É a da concha do náutilo.

**10.** Passe $r = 2\operatorname{sen}\theta$ para $x$ e $y$.

> [!resposta] Ver a resolução
>
> As trocas são $y = r\sen\theta$ e $r^2 = x^2 + y^2$. Falta um $r$ ao lado do seno. Multiplique os dois lados por $r$:
>
> $$
> r^2 = 2r\sen\theta \quad \Rightarrow \quad x^2 + y^2 = 2y
> $$
>
> Complete o quadrado no $y$, somando 1:
>
> $$
> x^2 + (y - 1)^2 = 1
> $$
>
> É um **círculo** de centro $(0, 1)$ e raio 1.
>
> Confira em $90°$: $r = 2$, o ponto $(0, 2)$, que é o alto do círculo.

## Difícil

**11.** Onde $r = 1$ e $r = 2\cos\theta$ se cruzam?

> [!resposta] Ver a resolução
>
> Nos cruzamentos, as duas têm o mesmo $r$ no mesmo ângulo:
>
> $$
> 2\cos\theta = 1 \quad \Rightarrow \quad \cos\theta = \frac{1}{2} \quad \Rightarrow \quad \theta = \pm 60°
> $$
>
> Passe para $x$ e $y$, com $r = 1$:
>
> $$
> x = \cos 60° = \frac{1}{2} \qquad y = \pm\sen 60° = \pm\frac{\sqrt{3}}{2}
> $$
>
> Os pontos são **$\left(\frac{1}{2}, \pm\frac{\sqrt{3}}{2}\right)$**.
>
> Confira pelos círculos: o segundo é $(x - 1)^2 + y^2 = 1$. Nele, $\frac{1}{4} + \frac{3}{4} = 1$.

**12.** Ache a área que está dentro de $r = 2\cos\theta$ e fora de $r = 1$.

> [!resposta] Ver a resolução
>
> **Os limites.** As curvas se cruzam em $\pm 60°$, pelo exercício 11. Entre esses ângulos, $2\cos\theta$ está mais longe da origem.
>
> **A área entre duas curvas** é metade da integral de “$r^2$ de fora menos $r^2$ de dentro”:
>
> $$
> \frac{1}{2}\int_{-\pi/3}^{\pi/3} (4\cos^2\theta - 1)\, d\theta
> $$
>
> Use $4\cos^2\theta = 2 + 2\cos 2\theta$:
>
> $$
> \frac{1}{2}\int_{-\pi/3}^{\pi/3} (1 + 2\cos 2\theta)\, d\theta = \frac{1}{2}\Big[\theta + \sen 2\theta\Big]_{-\pi/3}^{\pi/3}
> $$
>
> Nas pontas, com $\sen 120° = \frac{\sqrt{3}}{2}$:
>
> $$
> \frac{1}{2}\left(\frac{2\pi}{3} + \sqrt{3}\right) = \frac{\pi}{3} + \frac{\sqrt{3}}{2} \approx 1,91
> $$
>
> Confira: o círculo inteiro tem área $\pi \approx 3,14$. O que sobra para a parte comum, $1,23$, é menor que a metade dele. Plausível.

**13.** Na lemniscata $r^2 = 4\cos 2\theta$, em que direções não há curva?

> [!resposta] Ver a resolução
>
> O lado esquerdo é um quadrado, e não pode ser negativo. Então só há curva onde:
>
> $$
> \cos 2\theta \ge 0
> $$
>
> O cosseno é positivo de $-90°$ a $90°$. Com $2\theta$ nesse intervalo:
>
> $$
> -45° \le \theta \le 45°
> $$
>
> E também na direção oposta, de $135°$ a $225°$.
>
> **Não há curva** entre $45°$ e $135°$, para cima, nem entre $225°$ e $315°$, para baixo.
>
> Confira em $90°$: $r^2 = 4\cos 180° = -4$. Impossível.
>
> Por isso ela tem a forma de um oito deitado: dois laços, um de cada lado.

**14.** Mostre que, na espiral logarítmica $r = e^{\theta}$, o ângulo entre o raio e a curva é sempre $45°$.

> [!resposta] Ver a resolução
>
> Andando um pouco na curva, o ponto se move de duas maneiras: para **fora**, $dr$, e para o **lado**, $r\, d\theta$. O ângulo $\psi$ entre o raio e a curva cumpre:
>
> $$
> \tg\psi = \frac{\text{lado}}{\text{fora}} = \frac{r\, d\theta}{dr} = \frac{r}{r'}
> $$
>
> Aqui $r = e^{\theta}$, que é a própria derivada:
>
> $$
> \tg\psi = \frac{e^{\theta}}{e^{\theta}} = 1 \quad \Rightarrow \quad \psi = 45°
> $$
>
> Não sobrou $\theta$: é **$45°$** em todo lugar.
>
> É o voo da mariposa em volta da lâmpada. Ela tenta manter um ângulo fixo com a luz, como faria com a Lua, e acaba espiralando.

**15.** Por que $r = \cos 2\theta$ tem 4 pétalas e $r = \cos 3\theta$ só 3?

> [!resposta] Ver a resolução
>
> Nos dois casos, $r$ fica negativo em alguns ângulos. Um $r$ negativo é desenhado na direção **oposta**, a $180°$.
>
> **Com $\cos 2\theta$.** Em $90°$, $r = \cos 180° = -1$: o ponto vai para $270°$, para baixo. Ali não havia pétala. Ela ocupa um lugar **vazio**. São 2 positivas e 2 negativas: **4**.
>
> **Com $\cos 3\theta$.** Em $60°$, $r = \cos 180° = -1$: o ponto vai para $240°$. E em $240°$, $r = \cos 720° = 1$: **já há** uma pétala ali. Cai em cima. Sobram só **3**, e a curva é percorrida duas vezes.
>
> A conta geral: com $n$ ímpar, $r(\theta + 180°) = -r(\theta)$, que é o mesmo ponto. Com $n$ par, é outro.

## Muito difícil

**16.** Ache o comprimento da cardioide $r = 1 + \cos\theta$.

> [!resposta] Ver a resolução
>
> O pedacinho de comprimento em polares junta o passo para fora e o passo para o lado:
>
> $$
> ds = \sqrt{r^2 + (r')^2}\, d\theta
> $$
>
> Aqui $r' = -\sen\theta$. Abra $r^2$:
>
> $$
> 1 + 2\cos\theta + \cos^2\theta + \sen^2\theta = 2 + 2\cos\theta
> $$
>
> Use $1 + \cos\theta = 2\cos^2\frac{\theta}{2}$:
>
> $$
> \sqrt{4\cos^2\frac{\theta}{2}} = 2\left\lvert\cos\frac{\theta}{2}\right\rvert
> $$
>
> De 0 a $\pi$ esse cosseno não é negativo. Some a metade de cima:
>
> $$
> \int_0^{\pi} 2\cos\frac{\theta}{2}\, d\theta = \left[4\sen\frac{\theta}{2}\right]_0^{\pi} = 4
> $$
>
> A de baixo é igual. O total é **8**.
>
> O módulo é importante. Sem ele, a integral de 0 a $2\pi$ daria zero.

**17.** Ache a área do laço de dentro de $r = 1 + 2\cos\theta$.

> [!resposta] Ver a resolução
>
> **Onde o laço começa e acaba?** Em $r = 0$:
>
> $$
> 1 + 2\cos\theta = 0 \quad \Rightarrow \quad \cos\theta = -\frac{1}{2} \quad \Rightarrow \quad \theta = 120° \text{ e } 240°
> $$
>
> Entre os dois, $r$ é negativo: é o laço.
>
> **A área.** O quadrado some com o sinal:
>
> $$
> \frac{1}{2}\int_{2\pi/3}^{4\pi/3} (1 + 4\cos\theta + 4\cos^2\theta)\, d\theta
> $$
>
> Troque $4\cos^2\theta = 2 + 2\cos 2\theta$ e integre:
>
> $$
> \frac{1}{2}\Big[3\theta + 4\sen\theta + \sen 2\theta\Big]_{2\pi/3}^{4\pi/3}
> $$
>
> Cada parte, fim menos começo:
>
> $3\theta$: $3 \cdot \frac{2\pi}{3} = 2\pi$.
>
> $4\sen\theta$: $4\left(-\frac{\sqrt{3}}{2} - \frac{\sqrt{3}}{2}\right) = -4\sqrt{3}$.
>
> $\sen 2\theta$: $\frac{\sqrt{3}}{2} + \frac{\sqrt{3}}{2} = \sqrt{3}$.
>
> $$
> \frac{1}{2}(2\pi - 3\sqrt{3}) = \pi - \frac{3\sqrt{3}}{2} \approx 0,544
> $$
>
> Confira o tamanho: o laço vai da origem até $r = -1$, desenhado em $(1, 0)$. Uma gota de comprimento 1 com área de meio. Plausível.

**18.** Quatro formigas estão nos cantos de um quadrado de lado 1. Cada uma anda sempre em direção à seguinte. Quanto cada uma anda até se encontrarem?

> [!resposta] Ver a resolução
>
> **Elas formam sempre um quadrado.** Todas fazem a mesma coisa, giradas de $90°$. Então o quadrado só gira e encolhe.
>
> **Como a distância muda.** Olhe uma formiga e a seguinte. A primeira anda **direto** para a segunda: isso encurta a distância no ritmo em que ela anda.
>
> E a segunda? Ela anda na direção da terceira, que é **perpendicular** à linha entre as duas. De lado, ela nem foge nem se aproxima.
>
> Então a distância entre elas só diminui pelo andar da primeira. Começou em 1 e precisa chegar a 0:
>
> $$
> \text{caminho} = 1
> $$
>
> Cada uma anda **1**, o lado do quadrado.
>
> O desenho é uma espiral logarítmica, com infinitas voltas em volta do centro. E, mesmo assim, o comprimento é 1.
>
> Confira pela fórmula: ela anda a $45°$ da direção do centro, que está a $\frac{\sqrt{2}}{2}$. O caminho é $\frac{\sqrt{2}}{2} \div \cos 45° = 1$.

**19.** Todas as cordas da cardioide $r = 1 + \cos\theta$ que passam pela origem têm o mesmo tamanho. Mostre.

> [!resposta] Ver a resolução
>
> Uma corda pela origem vai de um ponto na direção $\theta$ até outro na direção contrária, $\theta + 180°$. O comprimento dela é a soma das duas distâncias à origem:
>
> $$
> r(\theta) + r(\theta + 180°)
> $$
>
> Girar $180°$ troca o sinal do cosseno:
>
> $$
> (1 + \cos\theta) + (1 - \cos\theta) = 2
> $$
>
> O $\theta$ sumiu: toda corda pela origem mede **2**. Está mostrado.
>
> Confira duas. Deitada: $r(0°) = 2$ e $r(180°) = 0$. Em pé: $r(90°) = 1$ e $r(270°) = 1$. As duas somam 2.
>
> Ter cordas iguais por um ponto parece coisa de círculo, mas a cardioide também tem.

**20.** Que curva é $r = \dfrac{1}{\cos\theta + \operatorname{sen}\theta}$? E $r = \dfrac{1}{1 + \cos\theta}$?

> [!resposta] Ver a resolução
>
> Use $x = r\cos\theta$, $y = r\sen\theta$ e $r^2 = x^2 + y^2$.
>
> **A primeira.** Multiplique em cruz:
>
> $$
> r\cos\theta + r\sen\theta = 1 \quad \Rightarrow \quad x + y = 1
> $$
>
> É uma **reta**.
>
> **A segunda.** Multiplique em cruz:
>
> $$
> r + r\cos\theta = 1 \quad \Rightarrow \quad r = 1 - x
> $$
>
> Eleve ao quadrado:
>
> $$
> x^2 + y^2 = 1 - 2x + x^2
> $$
>
> O $x^2$ cancela:
>
> $$
> y^2 = 1 - 2x
> $$
>
> É uma **parábola** deitada, aberta para a esquerda.
>
> Confira o foco na origem. O vértice está em $x = \frac{1}{2}$, e $4p = 2$ dá $p = \frac{1}{2}$. Andando $\frac{1}{2}$ para a esquerda do vértice, chega-se à origem.

## Errou algum? Volte aqui

- **1, 5, 6, 7, 16, 17 e 19:** [Cardioide e limaçons](/conceitos/cardioide-e-limacons)
- **2, 8 e 15:** [Rosáceas](/conceitos/rosaceas)
- **3, 9, 14 e 18:** [Espirais](/conceitos/espirais)
- **4, 10, 11, 12 e 20:** [Coordenadas polares](/conceitos/coordenadas-polares)
- **13:** [Lemniscata](/conceitos/lemniscata)
