> [!analogia] O farol do carro
>
> A lâmpada fica no foco da parábola, e a luz sai toda **paralela**, em linha reta para a estrada. Ao contrário, a antena junta tudo o que chega em um ponto só. Essas propriedades não são mágica: vêm da reta tangente, que faz o papel de espelho.

## Um exercício feito do começo ao fim

Uma tangente encosta na curva em um ponto só. Nas contas, isso aparece como uma solução **dupla**. Dá para achar a reta por um atalho e depois provar que está certa com essa ideia.

Ache a tangente a $x^2 + 3y^2 = 12$ no ponto $(3, 1)$.

```conta
Achar e provar
3^2 + 3 \cdot 1^2 = 9 + 3 = 12 | primeiro, confira que o ponto está na curva
3 \cdot x + 3 \cdot 1 \cdot y = 12 | o atalho: troque **um** $x$ por 3 e **um** $y$ por 1
x + y = 4 | divida por 3: essa é a tangente
x^2 + 3(4 - x)^2 = 12 | agora prove: ponha $y = 4 - x$ na elipse
4x^2 - 24x + 36 = 0 | abra $3(16 - 8x + x^2)$ e junte tudo
x^2 - 6x + 9 = (x - 3)^2 = 0 | divida por 4: é um quadrado perfeito
x = 3 \;\text{(dupla)} | uma solução só: a reta **encosta**, e não atravessa
```

Uma reta que atravessasse daria duas soluções diferentes. Por exemplo, $x + y = 2$ dá $x^2 - 3x = 0$, com $x = 0$ e $x = 3$.

## Fácil

**1.** Qual é a área de $\frac{x^2}{49} + \frac{y^2}{9} = 1$?

> [!resposta] Ver a resolução
>
> A área da elipse é $\pi$ vezes os dois semieixos. Ache-os, tirando as raízes:
>
> $$
> a = \sqrt{49} = 7 \qquad b = \sqrt{9} = 3
> $$
>
> $$
> \pi \cdot 7 \cdot 3 = 21\pi \approx 66
> $$
>
> Confira o tamanho: a elipse cabe em um retângulo de 14 por 6, com área 84. Ela ocupa uns 79% dele, como o círculo no quadrado.

**2.** Escreva as paramétricas de $\frac{x^2}{16} + \frac{y^2}{4} = 1$.

> [!resposta] Ver a resolução
>
> Os semieixos são $\sqrt{16} = 4$ e $\sqrt{4} = 2$. Comece do círculo, $(\cos t, \sen t)$, e estique cada direção:
>
> $$
> x = 4\cos t \qquad y = 2\sen t
> $$
>
> Confira, pondo na equação:
>
> $$
> \frac{16\cos^2 t}{16} + \frac{4\sen^2 t}{4} = \cos^2 t + \sen^2 t = 1
> $$

**3.** Onde $y = 4$ corta $y = x^2$?

> [!resposta] Ver a resolução
>
> Nos cortes, as duas têm o mesmo $y$:
>
> $$
> x^2 = 4 \quad \Rightarrow \quad x = 2 \;\text{ ou }\; x = -2
> $$
>
> A altura é 4 nos dois. Os pontos são **$(2, 4)$** e **$(-2, 4)$**.
>
> Duas soluções diferentes: a reta **atravessa** a parábola. Com $y = 0$ haveria uma só, e ela encostaria.

**4.** Uma bola de sinuca elíptica sai de um foco. Por onde passa depois de bater?

> [!resposta] Ver a resolução
>
> Na elipse, a tangente forma ângulos iguais com as linhas até os dois focos. E uma bola bate e sai com ângulos iguais. Então, vindo de um foco, ela sai exatamente na direção do **outro foco**, seja onde for que bata.
>
> Todos os caminhos entre os focos com uma batida têm o mesmo comprimento, $2a$.
>
> É por isso que, em salas com teto de elipse, um sussurro em um foco é ouvido no outro.

**5.** Que curva é $x = 2t$, $y = t^2$?

> [!resposta] Ver a resolução
>
> Elimine o $t$. Isole na primeira:
>
> $$
> t = \frac{x}{2}
> $$
>
> Troque na segunda:
>
> $$
> y = \left(\frac{x}{2}\right)^2 = \frac{x^2}{4}
> $$
>
> É uma **parábola**, com vértice na origem.
>
> Confira com $t = 2$: o ponto é $(4, 4)$, e $\frac{16}{4} = 4$.

## Médio

**6.** Ache a tangente a $\frac{x^2}{18} + \frac{y^2}{8} = 1$ em $(3, 2)$.

> [!resposta] Ver a resolução
>
> **O ponto está na curva?** $\frac{9}{18} + \frac{4}{8} = \frac{1}{2} + \frac{1}{2} = 1$. Está.
>
> **O atalho da tangente:** em cada quadrado, troque uma das letras pelo número do ponto.
>
> $$
> \frac{3 \cdot x}{18} + \frac{2 \cdot y}{8} = 1
> $$
>
> Simplifique:
>
> $$
> \frac{x}{6} + \frac{y}{4} = 1
> $$
>
> Multiplique por 12:
>
> $$
> 2x + 3y = 12
> $$
>
> Confira a inclinação, derivando a elipse: $\frac{2x}{18} + \frac{2y\,y'}{8} = 0$. Em $(3, 2)$: $\frac{1}{3} + \frac{y'}{2} = 0$, então $y' = -\frac{2}{3}$. É a da reta.

**7.** Para que $k$ a reta $y = 2x + k$ é tangente a $y = x^2$?

> [!resposta] Ver a resolução
>
> Iguale as duas, para achar os pontos em comum:
>
> $$
> x^2 = 2x + k \quad \Rightarrow \quad x^2 - 2x - k = 0
> $$
>
> Tangente quer dizer **uma** solução. O discriminante é zero:
>
> $$
> \Delta = (-2)^2 - 4 \cdot 1 \cdot (-k) = 4 + 4k = 0
> $$
>
> $$
> k = -1
> $$
>
> **Onde toca?** $x^2 - 2x + 1 = (x - 1)^2 = 0$: em $x = 1$, no ponto $(1, 1)$.
>
> Confira pela derivada: $y' = 2x$, e em $x = 1$ a inclinação é 2, a mesma da reta.

**8.** Quantas vezes $y = x + 5$ corta $\frac{x^2}{9} + \frac{y^2}{4} = 1$?

> [!resposta] Ver a resolução
>
> Troque $y$ por $x + 5$ na elipse. Antes, tire os denominadores, multiplicando por 36:
>
> $$
> 4x^2 + 9y^2 = 36
> $$
>
> $$
> 4x^2 + 9(x^2 + 10x + 25) = 36
> $$
>
> $$
> 13x^2 + 90x + 189 = 0
> $$
>
> Conte as soluções pelo discriminante:
>
> $$
> \Delta = 90^2 - 4 \cdot 13 \cdot 189 = 8100 - 9828 = -1728
> $$
>
> É negativo: não há solução. A reta não corta **nenhuma** vez.

**9.** Um espelho de $y = \frac{x^2}{8}$ recebe a luz do Sol de cima. Onde acender o fogo?

> [!resposta] Ver a resolução
>
> A luz do Sol chega paralela ao eixo, e a parábola junta tudo no **foco**. Ache onde ele fica:
>
> $$
> y = \frac{x^2}{8} \quad \Rightarrow \quad x^2 = 8y
> $$
>
> Compare com $x^2 = 4py$:
>
> $$
> 4p = 8 \quad \Rightarrow \quad p = 2
> $$
>
> Acenda no ponto **$(0, 2)$**.
>
> Confira com um raio que bate em $(4, 2)$. Até o foco são 4, na horizontal. Até a diretriz, $y = -2$, também 4.

**10.** Qual é o maior retângulo que cabe em $\frac{x^2}{25} + \frac{y^2}{9} = 1$?

> [!resposta] Ver a resolução
>
> O retângulo tem os quatro cantos na elipse. Descreva o do 1º quadrante com um ângulo:
>
> $$
> (5\cos t,\ 3\sen t)
> $$
>
> A largura é o dobro do $x$, e a altura, o dobro do $y$:
>
> $$
> \text{Área} = 10\cos t \cdot 6\sen t = 60\sen t\cos t
> $$
>
> Use $2\sen t\cos t = \sen 2t$:
>
> $$
> = 30\sen 2t
> $$
>
> O seno chega no máximo a 1, quando $2t = 90°$, ou $t = 45°$:
>
> A maior área é **30**.
>
> Confira as medidas: $10 \cdot 0,707 = 7,07$ e $6 \cdot 0,707 = 4,24$. O produto é 30.

## Difícil

**11.** Mostre que a tangente à parábola $x^2 = 4py$, em um ponto, corta o eixo $y$ tão abaixo do vértice quanto o ponto está acima.

> [!resposta] Ver a resolução
>
> Chame o ponto de $(a, b)$. Ele está na curva: $a^2 = 4pb$.
>
> **A tangente.** Troque um $x$ por $a$. O $y$ não tem quadrado, então vira a média, $\frac{y + b}{2}$:
>
> $$
> ax = 4p \cdot \frac{y + b}{2} = 2p(y + b)
> $$
>
> Confira esse atalho pela derivada: $y = \frac{x^2}{4p}$ tem inclinação $\frac{2a}{4p} = \frac{a}{2p}$, e a reta acima também.
>
> **Onde corta o eixo $y$?** Ponha $x = 0$:
>
> $$
> 0 = 2p(y + b) \quad \Rightarrow \quad y = -b
> $$
>
> O ponto está à altura $b$, e a reta corta em $-b$: a mesma distância do vértice, para baixo. Está mostrado.
>
> É um jeito rápido de desenhar tangentes com régua: marque o ponto espelhado no eixo e ligue.
>
> Confira com $y = x^2$ em $(3, 9)$: a tangente é $y = 6x - 9$, e corta em $-9$.

**12.** Um retângulo de elástico de 4 por 4 com um círculo de raio 2 é esticado para 10 por 4. Qual é a área da figura nova?

> [!resposta] Ver a resolução
>
> Esticar de 4 para 10 na horizontal multiplica o $x$ por:
>
> $$
> \frac{10}{4} = 2,5
> $$
>
> Na vertical, nada muda. O círculo de raio 2 vira uma **elipse**, com semieixos:
>
> $$
> 2 \cdot 2,5 = 5 \qquad \text{e} \qquad 2
> $$
>
> $$
> \pi \cdot 5 \cdot 2 = 10\pi \approx 31,4
> $$
>
> Há outro caminho, que confere. Esticar em uma direção multiplica a área pelo mesmo fator. A antiga era $4\pi$:
>
> $$
> 4\pi \cdot 2,5 = 10\pi
> $$
>
> É daí que vem a fórmula da área da elipse.

**13.** Ache as tangentes a $x^2 + 4y^2 = 8$ com inclinação $\frac{1}{2}$.

> [!resposta] Ver a resolução
>
> Toda reta com inclinação $\frac{1}{2}$ é $y = \frac{x}{2} + n$. Falta o $n$.
>
> Ponha na elipse. Como $4y^2 = (2y)^2$ e $2y = x + 2n$:
>
> $$
> x^2 + (x + 2n)^2 = 8
> $$
>
> $$
> 2x^2 + 4nx + 4n^2 - 8 = 0
> $$
>
> **Tangente:** discriminante zero.
>
> $$
> \Delta = (4n)^2 - 4 \cdot 2 \cdot (4n^2 - 8) = 0
> $$
>
> $$
> 16n^2 - 32n^2 + 64 = 0 \quad \Rightarrow \quad n^2 = 4
> $$
>
> $n = 2$ ou $n = -2$:
>
> $$
> y = \frac{x}{2} + 2 \qquad y = \frac{x}{2} - 2
> $$
>
> Confira com $n = 2$: $2x^2 + 8x + 8 = 2(x + 2)^2$. Toca em $x = -2$, $y = 1$, e $4 + 4 = 8$.

**14.** Estime o perímetro de $\frac{x^2}{25} + \frac{y^2}{9} = 1$. É maior ou menor que o do círculo de raio 4?

> [!resposta] Ver a resolução
>
> Os semieixos são 5 e 3. O perímetro da elipse não tem fórmula exata com as funções comuns. Use a aproximação de Ramanujan:
>
> $$
> \pi\left[3(a + b) - \sqrt{(3a + b)(a + 3b)}\right]
> $$
>
> Por partes:
>
> $3(5 + 3) = 24$.
>
> $(15 + 3)(5 + 9) = 18 \cdot 14 = 252$, com raiz $\approx 15,87$.
>
> $$
> \pi(24 - 15,87) \approx \pi \cdot 8,13 \approx 25,53
> $$
>
> **O círculo de raio 4**, que é a média dos dois:
>
> $$
> 2\pi \cdot 4 = 8\pi \approx 25,13
> $$
>
> A elipse é um pouco **maior**.
>
> Já na área ela perde: $15\pi$ contra $16\pi$. Mais contorno e menos área: o círculo é a forma mais econômica.

**15.** Por que uma reta paralela ao eixo da parábola corta a curva uma vez só e não é tangente?

> [!resposta] Ver a resolução
>
> Veja um caso. Na parábola $y = x^2$, a reta em pé $x = 3$ dá:
>
> $$
> y = 9
> $$
>
> Um ponto só, $(3, 9)$. Mas ali a curva passa de um lado da reta para o outro: ela é **atravessada**. Não é tangente.
>
> **Onde está a diferença?** Na tangente, a conta é de grau 2 com uma solução **dupla**: dois cortes que se juntaram. Aqui a conta virou de grau 1, com uma solução simples. O outro corte “foi para o infinito”.
>
> Para ver isso, incline um pouco a reta. Com inclinação 1.000 por $(3, 9)$, o outro corte existe: está em $x = 997$. Quanto mais em pé, mais longe.
>
> Então “um ponto só” não garante tangência. Veja se a solução é dupla.

## Muito difícil

**16.** Que curva formam os pontos de onde se vê uma elipse $\frac{x^2}{a^2} + \frac{y^2}{b^2} = 1$ com tangentes **perpendiculares**?

> [!resposta] Ver a resolução
>
> **As tangentes de inclinação $m$.** Ponha $y = mx + n$ na elipse e peça discriminante zero. Sai:
>
> $$
> n^2 = a^2m^2 + b^2
> $$
>
> **De um ponto $(X, Y)$.** A reta passa por ele, então $n = Y - mX$:
>
> $$
> (Y - mX)^2 = a^2m^2 + b^2
> $$
>
> Arrume como uma equação em $m$:
>
> $$
> (X^2 - a^2)m^2 - 2XYm + (Y^2 - b^2) = 0
> $$
>
> As duas soluções são as inclinações das duas tangentes que saem do ponto.
>
> **Perpendiculares:** o produto das inclinações é $-1$. E o produto das raízes é o último número dividido pelo primeiro:
>
> $$
> \frac{Y^2 - b^2}{X^2 - a^2} = -1
> $$
>
> $$
> Y^2 - b^2 = a^2 - X^2
> $$
>
> $$
> X^2 + Y^2 = a^2 + b^2
> $$
>
> É um **círculo** em volta da elipse, com raio $\sqrt{a^2 + b^2}$.
>
> Confira com o ponto $(a, b)$. As tangentes que saem dele são $x = a$ e $y = b$, em ângulo reto. E ele está no círculo.

**17.** Mostre que o ponto da corda $AB$ de $y = x^2$ bem em cima do meio tem tangente paralela à corda.

> [!resposta] Ver a resolução
>
> Chame as pontas da corda de $(a, a^2)$ e $(b, b^2)$.
>
> **A inclinação da corda**, com $b^2 - a^2 = (b - a)(b + a)$:
>
> $$
> \frac{b^2 - a^2}{b - a} = a + b
> $$
>
> **A tangente no meio.** O meio entre $a$ e $b$ é $\frac{a + b}{2}$. A derivada de $x^2$ é $2x$:
>
> $$
> 2 \cdot \frac{a + b}{2} = a + b
> $$
>
> São iguais: a tangente é **paralela** à corda. Está mostrado.
>
> Confira com $a = 1$ e $b = 3$: a corda tem inclinação $\frac{9 - 1}{2} = 4$, e a tangente em $x = 2$ também, $2 \cdot 2 = 4$.

**18.** Arquimedes: a área entre a corda e a parábola é $\frac{4}{3}$ da do triângulo com o ponto do exercício 17. Confira em $y = x^2$, de $-1$ a $3$.

> [!resposta] Ver a resolução
>
> **A corda** vai de $(-1, 1)$ a $(3, 9)$. Inclinação $\frac{8}{4} = 2$, e a reta é $y = 2x + 3$.
>
> **A área entre a corda e a curva:**
>
> $$
> \int_{-1}^{3} (2x + 3 - x^2)\, dx = \left[x^2 + 3x - \frac{x^3}{3}\right]_{-1}^{3}
> $$
>
> Em 3: $9 + 9 - 9 = 9$. Em $-1$: $1 - 3 + \frac{1}{3} = -\frac{5}{3}$.
>
> $$
> 9 + \frac{5}{3} = \frac{32}{3}
> $$
>
> **O triângulo.** O ponto do exercício 17 está no meio, $x = 1$: é $(1, 1)$. Os cantos são $(-1, 1)$, $(3, 9)$ e $(1, 1)$.
>
> Dois deles estão na altura 1. A base vai de $-1$ a 1 e mede 2. A altura vai de 1 a 9 e mede 8:
>
> $$
> \frac{2 \cdot 8}{2} = 8
> $$
>
> **Compare:**
>
> $$
> \frac{4}{3} \cdot 8 = \frac{32}{3}
> $$
>
> Certo. Arquimedes chegou a isso uns 1.900 anos antes do cálculo.

**19.** Ache o menor triângulo que a tangente a $\frac{x^2}{16} + \frac{y^2}{9} = 1$, no 1º quadrante, forma com os eixos.

> [!resposta] Ver a resolução
>
> **O ponto de toque**, com um ângulo: $(4\cos t, 3\sen t)$.
>
> **A tangente ali.** Troque um $x$ e um $y$ e simplifique:
>
> $$
> \frac{x\cos t}{4} + \frac{y\sen t}{3} = 1
> $$
>
> **Os cortes nos eixos:**
>
> $$
> x = \frac{4}{\cos t} \qquad y = \frac{3}{\sen t}
> $$
>
> **A área do triângulo:**
>
> $$
> \frac{1}{2} \cdot \frac{4}{\cos t} \cdot \frac{3}{\sen t} = \frac{6}{\sen t\cos t}
> $$
>
> Use $\sen t\cos t = \frac{\sen 2t}{2}$:
>
> $$
> = \frac{12}{\sen 2t}
> $$
>
> Para a fração ser pequena, o de baixo tem de ser grande. O seno chega a 1 em $t = 45°$.
>
> A menor área é **12**, que é o produto dos semieixos, $4 \cdot 3$.
>
> Confira com $t = 30°$: $\frac{12}{0,866} \approx 13,9$. Maior.

**20.** Dois faróis em $F_1$ e $F_2$. Um barco quer ir de um a outro tocando uma praia reta. Mostre, com uma elipse, que o melhor ponto da praia tem ângulos iguais.

> [!resposta] Ver a resolução
>
> **A família de elipses.** Todas as elipses com focos $F_1$ e $F_2$ são feitas de pontos com a mesma soma de distâncias até os faróis. Uma elipse maior tem uma soma maior.
>
> **Infle a elipse.** Comece com uma fina, que não chega à praia. Vá aumentando a soma até ela encostar. Chame o ponto de toque de $T$.
>
> **$T$ é o melhor ponto.** Os outros pontos da praia estão **fora** dessa elipse. Fora dela a soma é maior. Então $T$ tem a menor soma.
>
> **Os ângulos.** A praia só encosta na elipse em $T$: é a **tangente** ali. E a elipse tem a propriedade da reflexão: a tangente forma ângulos iguais com as linhas até os dois focos.
>
> Logo, no melhor ponto, o barco chega e sai com **ângulos iguais**. Está mostrado.
>
> É a mesma resposta do truque do espelho: refletir um dos faróis na praia e ligar com uma reta.

## Errou algum? Volte aqui

- **1, 12 e 14:** [Área e perímetro da elipse](/conceitos/area-e-perimetro-da-elipse)
- **2, 5 e 10:** [Equações paramétricas das cônicas](/conceitos/equacoes-parametricas-das-conicas)
- **3, 7, 8, 15 e 18:** [Reta e cônica](/conceitos/reta-e-conica)
- **6, 11, 13, 16, 17 e 19:** [Reta tangente a uma cônica](/conceitos/reta-tangente-a-uma-conica)
- **4, 9 e 20:** [Propriedades de reflexão das cônicas](/conceitos/propriedades-de-reflexao-das-conicas)
