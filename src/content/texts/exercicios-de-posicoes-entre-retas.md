> [!analogia] As ruas da cidade
>
> Duas ruas de um bairro ou se cruzam, ou correm lado a lado. Se cruzam, você quer a **esquina** e o ângulo. Se são paralelas, quer a **largura do quarteirão**. E, da sua casa até a avenida, o caminho mais curto sai sempre em ângulo reto.

```figura
titulo: O caminho mais curto sai em pé
plano: -0.6 6.6 -0.6 5.2
altura: 250
controle: t 0 6 1 0.5
leitura: andando até ({t}, {t/2+1}): {raiz((t-2)^2+(t/2-3.5)^2)}
curva verde: x/2+1
segmento lilas: 2 4.5 t t/2+1
ponto ambar: 2 4.5
ponto verde: t t/2+1
```

## Um exercício feito do começo ao fim

Do ponto até a reta, o caminho mais curto sai em ângulo reto. O lugar onde ele encosta se chama **pé da perpendicular**. Com ele, acham-se a distância e o reflexo.

Ache o pé da perpendicular de $(7, 1)$ até $y = 2x - 3$, a distância e o simétrico.

```conta
Do ponto até a reta
m = 2 \;\Rightarrow\; m_\perp = -\frac{1}{2} | perpendicular: inverta a inclinação e troque o sinal
y - 1 = -\frac{1}{2}(x - 7) | a perpendicular que passa pelo ponto $(7, 1)$
2x - 3 = 1 - \frac{x - 7}{2} | as duas se cruzam onde têm o mesmo $y$
4x - 6 = 2 - x + 7 | multiplique tudo por 2; menos vezes $-7$ dá $+7$
5x = 15 \;\Rightarrow\; x = 3, \; y = 3 | o pé é $(3, 3)$
\sqrt{(7 - 3)^2 + (1 - 3)^2} = \sqrt{20} | a distância do ponto ao pé: cerca de $4,47$
(2 \cdot 3 - 7,\ 2 \cdot 3 - 1) = (-1, 5) | o pé é o **meio** entre o ponto e o reflexo
```

Confira a distância pela fórmula, com a reta escrita como $2x - y - 3 = 0$. Dá $\frac{\lvert 14 - 1 - 3 \rvert}{\sqrt{5}} = \frac{10}{\sqrt{5}} = 2\sqrt{5}$, que é $\sqrt{20}$.

## Fácil

**1.** $y = 3x + 1$ e $6x - 2y = 9$ são paralelas?

> [!resposta] Ver a resolução
>
> Paralelas têm a mesma inclinação. Ponha a segunda na forma reduzida:
>
> $$
> 6x - 2y = 9 \quad \Rightarrow \quad -2y = -6x + 9
> $$
>
> Divida por $-2$:
>
> $$
> y = 3x - 4,5
> $$
>
> As duas têm inclinação **3**. As alturas em $x = 0$ são diferentes, $1$ e $-4,5$, então não são a mesma reta.
>
> **Sim**, são paralelas.

**2.** Que inclinação é perpendicular a $\frac{2}{5}$?

> [!resposta] Ver a resolução
>
> Para a perpendicular, **inverta** a fração e **troque o sinal**:
>
> $$
> \frac{2}{5} \;\to\; \frac{5}{2} \;\to\; -\frac{5}{2}
> $$
>
> É **$-\frac{5}{2}$**.
>
> Confira: o produto das duas tem de ser $-1$. $\frac{2}{5} \cdot \left(-\frac{5}{2}\right) = -1$.

**3.** Onde $y = x + 1$ e $y = -2x + 10$ se cruzam?

> [!resposta] Ver a resolução
>
> No cruzamento, as duas têm o mesmo $x$ e o mesmo $y$. Iguale os $y$:
>
> $$
> x + 1 = -2x + 10
> $$
>
> Junte os $x$:
>
> $$
> 3x = 9 \quad \Rightarrow \quad x = 3
> $$
>
> Ache o $y$ na primeira: $3 + 1 = 4$.
>
> O ponto é **$(3, 4)$**.
>
> Confira na segunda: $-6 + 10 = 4$.

**4.** Qual é a distância de $(4, 7)$ à reta $y = 2$?

> [!resposta] Ver a resolução
>
> A reta $y = 2$ está deitada. O caminho mais curto até ela é em pé, e só a altura conta:
>
> $$
> 7 - 2 = 5
> $$
>
> A distância é **5**. O $x = 4$ não entra na conta: qualquer ponto na altura 7 está à mesma distância.

**5.** Ache a paralela a $y = 4x$ por $(1, 9)$.

> [!resposta] Ver a resolução
>
> Paralela tem a mesma inclinação, 4. Falta a altura $n$:
>
> $$
> y = 4x + n
> $$
>
> Use o ponto $(1, 9)$:
>
> $$
> 9 = 4 \cdot 1 + n \quad \Rightarrow \quad n = 5
> $$
>
> $$
> y = 4x + 5
> $$
>
> Confira: em $x = 1$, $4 + 5 = 9$.

## Médio

**6.** Qual é a distância de $(2, 1)$ à reta $3x - 4y + 8 = 0$?

> [!resposta] Ver a resolução
>
> A fórmula: ponha o ponto na equação geral, tire o sinal e divida pelo tamanho de $(3, -4)$.
>
> **Em cima:**
>
> $$
> \lvert 3 \cdot 2 - 4 \cdot 1 + 8 \rvert = \lvert 10 \rvert = 10
> $$
>
> **Embaixo:**
>
> $$
> \sqrt{3^2 + (-4)^2} = 5
> $$
>
> $$
> \frac{10}{5} = 2
> $$
>
> A distância é **2**.
>
> Confira andando 2 na direção perpendicular: $(2, 1) - 2 \cdot \left(\frac{3}{5}, -\frac{4}{5}\right) = (0,8;\ 2,6)$. Na reta: $2,4 - 10,4 + 8 = 0$.

**7.** Ache a mediatriz entre $(1, 1)$ e $(5, 3)$.

> [!resposta] Ver a resolução
>
> A mediatriz passa pelo **meio** do segmento, em ângulo reto.
>
> **O meio:** $\left(\frac{1 + 5}{2}, \frac{1 + 3}{2}\right) = (3, 2)$.
>
> **A inclinação do segmento:** $\frac{3 - 1}{5 - 1} = \frac{1}{2}$. Da perpendicular: $-2$.
>
> **A reta:**
>
> $$
> y - 2 = -2(x - 3)
> $$
>
> $$
> y = -2x + 8
> $$
>
> Confira com um ponto dela, $(4, 0)$: até $(1, 1)$ são $\sqrt{9 + 1}$, e até $(5, 3)$, $\sqrt{1 + 9}$. À mesma distância.

**8.** Qual é a distância entre $x + y = 2$ e $x + y = 8$?

> [!resposta] Ver a resolução
>
> As retas são paralelas. Pegue um ponto de uma e meça até a outra. $(2, 0)$ está na primeira. Até $x + y - 8 = 0$:
>
> $$
> \frac{\lvert 2 + 0 - 8 \rvert}{\sqrt{1^2 + 1^2}} = \frac{6}{\sqrt{2}}
> $$
>
> Multiplique em cima e embaixo por $\sqrt{2}$:
>
> $$
> \frac{6\sqrt{2}}{2} = 3\sqrt{2} \approx 4,24
> $$
>
> Não são 6. Esse 6 é a distância na vertical, e as retas estão inclinadas. Em linha reta, o caminho é mais curto.
>
> Confira: de $(1, 1)$ a $(4, 4)$, na diagonal, são $\sqrt{18} = 3\sqrt{2}$.

**9.** Que ângulo formam $y = 3x$ e $y = \frac{x}{2}$?

> [!resposta] Ver a resolução
>
> As inclinações são $3$ e $\frac{1}{2}$. A tangente do ângulo entre duas retas:
>
> $$
> \tg\theta = \left\lvert \frac{m_1 - m_2}{1 + m_1m_2} \right\rvert
> $$
>
> Ponha os números:
>
> $$
> = \frac{3 - 0,5}{1 + 3 \cdot 0,5} = \frac{2,5}{2,5} = 1
> $$
>
> Tangente 1 é **$45°$**.
>
> Confira cada ângulo com o eixo: $\arctg 3 \approx 71,6°$ e $\arctg 0,5 \approx 26,6°$. A diferença é $45°$.

**10.** Ache o pé da perpendicular de $(5, 0)$ até $y = 2x$.

> [!resposta] Ver a resolução
>
> O pé é onde a perpendicular encontra a reta.
>
> **A perpendicular.** A reta tem inclinação 2, e a perpendicular, $-\frac{1}{2}$. Por $(5, 0)$:
>
> $$
> y = -\frac{1}{2}(x - 5)
> $$
>
> **O cruzamento:**
>
> $$
> 2x = -\frac{x}{2} + \frac{5}{2}
> $$
>
> Multiplique por 2:
>
> $$
> 4x = -x + 5 \quad \Rightarrow \quad x = 1, \; y = 2
> $$
>
> O pé é **$(1, 2)$**.
>
> Confira: de $(1, 2)$ a $(5, 0)$ é $(4, -2)$. Com a direção da reta, $(1, 2)$: $4 - 4 = 0$. Perpendicular.

## Difícil

**11.** Ache o simétrico de $(5, 0)$ em relação à reta $y = 2x$.

> [!resposta] Ver a resolução
>
> O reflexo fica do outro lado da reta, à mesma distância, no mesmo caminho perpendicular. Então o pé é o **meio** entre o ponto e o reflexo.
>
> O pé, do exercício 10, é $(1, 2)$. Se ele é a média, o outro lado é o dobro dele menos o ponto:
>
> $$
> (2 \cdot 1 - 5,\ 2 \cdot 2 - 0) = (-3, 4)
> $$
>
> O simétrico é **$(-3, 4)$**.
>
> Confira a média: $\frac{5 - 3}{2} = 1$ e $\frac{0 + 4}{2} = 2$. E a reta passa pela origem, que fica à mesma distância dos dois: 5 e 5.

**12.** Ache o ortocentro do triângulo $(0, 0)$, $(6, 0)$, $(2, 4)$.

> [!resposta] Ver a resolução
>
> Ortocentro é o cruzamento das **alturas**. Duas já dão o ponto.
>
> **A que sai de $(2, 4)$.** O lado oposto está no eixo $x$, deitado. A altura é em pé:
>
> $$
> x = 2
> $$
>
> **A que sai da origem.** O lado oposto vai de $(6, 0)$ a $(2, 4)$, com inclinação $\frac{4}{-4} = -1$. A perpendicular tem inclinação 1, e passa pela origem:
>
> $$
> y = x
> $$
>
> **O cruzamento:** $x = 2$ e $y = 2$.
>
> O ortocentro é **$(2, 2)$**.
>
> Confira pela terceira: de $(6, 0)$ a $(2, 2)$ é $(-4, 2)$. O lado oposto é $(2, 4)$, e $-8 + 8 = 0$.

**13.** Um feixe de luz sai de $(0, 4)$, bate no espelho do eixo $x$ e chega a $(9, 2)$. Onde ele bate?

> [!resposta] Ver a resolução
>
> No espelho, a luz faz o caminho mais curto. **Reflita a chegada** no eixo $x$: $(9, 2)$ vira $(9, -2)$. Agora o caminho é uma reta só, de $(0, 4)$ a $(9, -2)$.
>
> **A inclinação:**
>
> $$
> \frac{-2 - 4}{9 - 0} = -\frac{6}{9} = -\frac{2}{3}
> $$
>
> **A reta:** $y = -\frac{2}{3}x + 4$.
>
> **Onde toca o espelho**, $y = 0$:
>
> $$
> \frac{2}{3}x = 4 \quad \Rightarrow \quad x = 6
> $$
>
> Bate em **$(6, 0)$**.
>
> Confira os ângulos. Na ida, desce 4 em 6. Na volta, sobe 2 em 3. Os dois dão $\frac{2}{3}$: chega e sai com o mesmo ângulo.

**14.** Ache as bissetrizes entre $3x - 4y = 0$ e o eixo $x$.

> [!resposta] Ver a resolução
>
> A bissetriz é feita dos pontos à **mesma distância** das duas retas.
>
> **Até $3x - 4y = 0$:** $\frac{\lvert 3x - 4y \rvert}{5}$. **Até o eixo $x$:** $\lvert y \rvert$.
>
> $$
> \lvert 3x - 4y \rvert = 5\lvert y \rvert
> $$
>
> Tirar os módulos dá dois casos.
>
> **Sinais iguais:** $3x - 4y = 5y$, então $3x = 9y$:
>
> $$
> y = \frac{x}{3}
> $$
>
> **Sinais contrários:** $3x - 4y = -5y$, então $3x = -y$:
>
> $$
> y = -3x
> $$
>
> São duas: uma divide o ângulo agudo, e a outra, o obtuso. As inclinações multiplicadas dão $-1$: elas são perpendiculares entre si, como sempre.
>
> Confira com o ponto $(3, 1)$: até a primeira reta, $\frac{9 - 4}{5} = 1$. Até o eixo, 1.

**15.** Três torres de celular estão em $(0, 0)$, $(8, 0)$ e $(0, 6)$. Onde fica o ponto à mesma distância das três, e qual é ela?

> [!resposta] Ver a resolução
>
> O ponto à mesma distância de duas torres está na **mediatriz** entre elas. Com três torres, cruze duas mediatrizes.
>
> **Entre $(0, 0)$ e $(8, 0)$:** a reta em pé no meio, $x = 4$.
>
> **Entre $(0, 0)$ e $(0, 6)$:** a reta deitada no meio, $y = 3$.
>
> O cruzamento é **$(4, 3)$**. A distância até a origem:
>
> $$
> \sqrt{16 + 9} = 5
> $$
>
> Confira as outras. Até $(8, 0)$: $\sqrt{16 + 9} = 5$. Até $(0, 6)$: $\sqrt{16 + 9} = 5$.
>
> O triângulo é retângulo, e o ponto caiu bem no meio da hipotenusa, que vai de $(8, 0)$ a $(0, 6)$. Isso sempre acontece.

## Muito difícil

**16.** No triângulo $(0, 0)$, $(6, 0)$, $(2, 4)$, ache o baricentro, o ortocentro e o circuncentro. Mostre que estão na mesma reta.

> [!resposta] Ver a resolução
>
> **Baricentro**, a média dos cantos:
>
> $$
> \left(\frac{0 + 6 + 2}{3}, \frac{0 + 0 + 4}{3}\right) = \left(\frac{8}{3}, \frac{4}{3}\right)
> $$
>
> **Ortocentro**, do exercício 12: $(2, 2)$.
>
> **Circuncentro**, à mesma distância dos três. A mediatriz da base é $x = 3$. Chame o ponto de $(3, y)$ e iguale as distâncias até $(0, 0)$ e até $(2, 4)$:
>
> $$
> 9 + y^2 = 1 + (y - 4)^2
> $$
>
> $$
> 9 + y^2 = 1 + y^2 - 8y + 16 \quad \Rightarrow \quad 8y = 8 \quad \Rightarrow \quad y = 1
> $$
>
> É $(3, 1)$.
>
> **Na mesma reta?** De $(2, 2)$ a $(3, 1)$ a inclinação é $-1$: a reta é $x + y = 4$. O baricentro: $\frac{8}{3} + \frac{4}{3} = 4$. Está nela.
>
> É a **reta de Euler**. E o baricentro divide o trecho em 2 para 1:
>
> $$
> \frac{8}{3} - 2 = \frac{2}{3} \qquad 3 - \frac{8}{3} = \frac{1}{3}
> $$

**17.** Uma bola de sinuca sai de $(1, 1)$, bate no lado $y = 0$, depois no lado $x = 6$ e chega a $(4, 3)$. Onde ela bate em cada lado?

> [!resposta] Ver a resolução
>
> A cada batida, em vez de dobrar o caminho, **dobre a mesa**. No fim, a bola anda em linha reta até um alvo refletido.
>
> A bola bate primeiro em $y = 0$ e depois em $x = 6$. Reflita o alvo na ordem contrária:
>
> Em $x = 6$: $(4, 3)$ vira $(8, 3)$. Em $y = 0$: $(8, 3)$ vira $(8, -3)$.
>
> **A reta** de $(1, 1)$ a $(8, -3)$:
>
> $$
> m = \frac{-3 - 1}{8 - 1} = -\frac{4}{7}
> $$
>
> **Em $y = 0$.** Tem de descer 1:
>
> $$
> 1 - \frac{4}{7}(x - 1) = 0 \quad \Rightarrow \quad x = 1 + \frac{7}{4} = 2,75
> $$
>
> **Em $x = 6$.** Andou 5:
>
> $$
> y = 1 - \frac{4}{7} \cdot 5 = -\frac{13}{7}
> $$
>
> Na mesa de verdade, que não tem parte negativa, é $\frac{13}{7} \approx 1,86$.
>
> Bate em **$(2,75;\ 0)$** e em **$(6;\ 1,86)$**.
>
> Confira: todos os trechos têm inclinação $\frac{4}{7}$ em tamanho. O último, de $(6;\ 1,86)$ a $(4, 3)$: $\frac{1,14}{2} \approx 0,57$.

**18.** Ache o centro e o raio do círculo que cabe **dentro** do triângulo $(0, 0)$, $(8, 0)$, $(0, 6)$, tocando os três lados.

> [!resposta] Ver a resolução
>
> O centro está à mesma distância dos três lados. Dois deles são os eixos, então ele tem as duas coordenadas iguais ao raio: $(r, r)$.
>
> **O terceiro lado** corta os eixos em 8 e 6:
>
> $$
> \frac{x}{8} + \frac{y}{6} = 1 \quad \Rightarrow \quad 3x + 4y = 24
> $$
>
> **A distância até ele** também é $r$. O centro está do lado da origem, então $24 - 7r$ é positivo:
>
> $$
> \frac{24 - 3r - 4r}{5} = r
> $$
>
> $$
> 24 - 7r = 5r \quad \Rightarrow \quad 12r = 24 \quad \Rightarrow \quad r = 2
> $$
>
> Centro **$(2, 2)$** e raio **2**.
>
> Confira pela área. Ela é metade do perímetro vezes o raio: $\frac{6 + 8 + 10}{2} \cdot 2 = 24$. E o triângulo: $\frac{8 \cdot 6}{2} = 24$.

**19.** Ache a soma das distâncias de um ponto qualquer dentro de um triângulo equilátero até os três lados.

> [!resposta] Ver a resolução
>
> Chame o lado de $L$, a altura de $h$ e as três distâncias de $d_1$, $d_2$ e $d_3$.
>
> **Ligue o ponto aos três cantos.** O triângulo se divide em três menores. Cada um tem um lado do grande como base, $L$, e uma das distâncias como altura:
>
> $$
> \frac{Ld_1}{2} + \frac{Ld_2}{2} + \frac{Ld_3}{2}
> $$
>
> **Juntos, são o triângulo inteiro:**
>
> $$
> \frac{L(d_1 + d_2 + d_3)}{2} = \frac{Lh}{2}
> $$
>
> Corte o que é igual dos dois lados:
>
> $$
> d_1 + d_2 + d_3 = h
> $$
>
> A soma é sempre a **altura** do triângulo, esteja o ponto onde estiver. É o teorema de Viviani.
>
> Confira em um canto: duas distâncias são zero, e a terceira é a altura inteira. E no centro: três vezes um terço da altura.

**20.** Um rio tem margens $y = 0$ e $y = 2$. Uma vila está em $(0, -3)$ e outra em $(10, 4)$. A ponte tem de ser perpendicular ao rio. Onde construí-la para o caminho ser o menor?

> [!resposta] Ver a resolução
>
> A ponte atravessa o rio sempre em 2, não importa onde. Esse pedaço não muda, então **tire-o do mapa**: cole as duas margens.
>
> Para isso, desça em 2 tudo o que está depois do rio. A segunda vila vai de $(10, 4)$ para $(10, 2)$.
>
> Agora o caminho mais curto é uma **reta**, de $(0, -3)$ a $(10, 2)$:
>
> $$
> m = \frac{2 - (-3)}{10} = \frac{1}{2}
> $$
>
> **Onde ela chega ao rio**, $y = 0$? Precisa subir 3. Com inclinação $\frac{1}{2}$, anda 6.
>
> A ponte fica em **$x = 6$**.
>
> **O total:** a reta mais a ponte.
>
> $$
> \sqrt{10^2 + 5^2} + 2 = \sqrt{125} + 2 \approx 11,2 + 2 = 13,2
> $$
>
> Confira os trechos reais: de $(0, -3)$ a $(6, 0)$, $6,71$. Ponte, 2. De $(6, 2)$ a $(10, 4)$, $4,47$. Somam $13,2$.

## Errou algum? Volte aqui

- **1 e 5:** [Retas paralelas](/conceitos/retas-paralelas)
- **2 e 10:** [Retas perpendiculares](/conceitos/retas-perpendiculares)
- **3:** [Interseção de duas retas](/conceitos/intersecao-de-duas-retas)
- **4, 6 e 19:** [Distância de um ponto a uma reta](/conceitos/distancia-de-ponto-a-reta)
- **7 e 14:** [Mediatriz e bissetriz](/conceitos/mediatriz-e-bissetriz)
- **8:** [Distância entre retas paralelas](/conceitos/distancia-entre-retas-paralelas)
- **9:** [Ângulo entre duas retas](/conceitos/angulo-entre-duas-retas)
- **11, 13, 17 e 20:** [Simétrico de um ponto em relação a uma reta](/conceitos/simetrico-em-relacao-a-uma-reta)
- **12, 15, 16 e 18:** [Pontos notáveis do triângulo](/conceitos/pontos-notaveis-do-triangulo)
