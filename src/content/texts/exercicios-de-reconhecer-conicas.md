> [!analogia] Disfarces
>
> A mesma pessoa de óculos, chapéu e barba falsa. Uma cônica com muitos termos é uma elipse, parábola ou hipérbole **disfarçada**: foi empurrada (termos $x$ e $y$) ou girada (termo $xy$). Tire um disfarce por vez.

## Um exercício feito do começo ao fim

Os termos $x$ e $y$ sozinhos dizem que a cônica foi empurrada. Completar os quadrados desfaz o empurrão e mostra o centro.

Que curva é $4x^2 - y^2 - 16x - 2y + 11 = 0$?

```conta
Tirando o disfarce
4(x^2 - 4x) - (y^2 + 2y) = -11 | junte cada letra; o $-1$ em evidência troca o sinal do $2y$
4(x^2 - 4x + 4) - (y^2 + 2y + 1) = -11 + 16 - 1 | complete: entram $4 \cdot 4 = 16$ e $-1$, e vão também para a direita
4(x - 2)^2 - (y + 1)^2 = 4 | escreva como quadrados
(x - 2)^2 - \frac{(y + 1)^2}{4} = 1 | divida por 4, para a direita virar 1
\text{sinais diferentes} | é uma **hipérbole**, aberta para os lados
\text{centro } (2, -1) | os sinais trocam
a = 1: \; (1, -1) \;\text{e}\; (3, -1) | as pontas: ande 1 para cada lado do centro
c^2 = 1 + 4 = 5 | focos a $\sqrt{5} \approx 2,24$ do centro
```

Confira uma ponta na equação do começo. Em $(3, -1)$: $36 - 1 - 48 + 2 + 11 = 0$.

O engano mais comum é o número de fora do parêntese. Ao somar 4 dentro de $4(\ldots)$, a conta ganha 16, e não 4.

## Fácil

**1.** $3x^2 + 5y^2 = 15$

> [!resposta] Ver a resolução
>
> Olhe só os quadrados.
>
> Há dois, $3x^2$ e $5y^2$, com o **mesmo sinal**. Então fecha: é elipse ou círculo.
>
> Os números são **diferentes**, 3 e 5. Não é círculo: é **elipse**.
>
> Divida por 15 para ver as medidas:
>
> $$
> \frac{x^2}{5} + \frac{y^2}{3} = 1
> $$
>
> Vai até $\sqrt{5} \approx 2,24$ para os lados e $\sqrt{3} \approx 1,73$ para cima.

**2.** $y^2 + 4x - 1 = 0$

> [!resposta] Ver a resolução
>
> Há **um quadrado só**, o do $y$. O $x$ aparece sem quadrado. É uma **parábola**.
>
> Isole o $x$ para ver a posição:
>
> $$
> 4x = 1 - y^2 \quad \Rightarrow \quad x = \frac{1 - y^2}{4}
> $$
>
> O $x$ depende do quadrado do $y$: está **deitada**. O sinal de menos diz que abre para a esquerda.
>
> Confira: em $y = 0$, $x = 0,25$. Em $y = 3$, $x = -2$. Foi para a esquerda.

**3.** $x^2 - 6y^2 = 6$

> [!resposta] Ver a resolução
>
> Dois quadrados com **sinais contrários**: $x^2$ positivo e $y^2$ negativo. É **hipérbole**.
>
> Divida por 6:
>
> $$
> \frac{x^2}{6} - y^2 = 1
> $$
>
> O $x^2$ é o positivo: abre para os lados, com pontas em $\pm\sqrt{6} \approx \pm 2,45$.

**4.** $\frac{(x - 2)^2}{9} + \frac{(y + 1)^2}{4} = 1$: onde é o centro?

> [!resposta] Ver a resolução
>
> O centro é onde os dois parênteses zeram:
>
> $$
> x - 2 = 0 \;\Rightarrow\; x = 2 \qquad y + 1 = 0 \;\Rightarrow\; y = -1
> $$
>
> É **$(2, -1)$**. Os sinais trocam em relação ao que está escrito.
>
> Confira: é a elipse $\frac{x^2}{9} + \frac{y^2}{4} = 1$, empurrada 2 para a direita e 1 para baixo.

**5.** Que figura é $x^2 + y^2 + 9 = 0$?

> [!resposta] Ver a resolução
>
> Passe o 9:
>
> $$
> x^2 + y^2 = -9
> $$
>
> Um quadrado nunca é negativo, e a soma de dois também não. O lado esquerdo é zero ou mais, e o direito é $-9$.
>
> Não há ponto nenhum: a figura é **vazia**.
>
> Compare: com $-9$ no lugar do $+9$, seria um círculo de raio 3. Com 0, um ponto só, a origem.

## Médio

**6.** Reconheça $x^2 + 4y^2 - 6x + 8y + 9 = 0$.

> [!resposta] Ver a resolução
>
> Junte cada letra com a sua. No $y$, ponha o 4 em evidência:
>
> $$
> (x^2 - 6x) + 4(y^2 + 2y) = -9
> $$
>
> Complete os quadrados. No $x$, entra 9. No $y$, entra 1 **dentro** do parêntese, que vale 4 na conta:
>
> $$
> (x - 3)^2 + 4(y + 1)^2 = -9 + 9 + 4 = 4
> $$
>
> Divida por 4:
>
> $$
> \frac{(x - 3)^2}{4} + (y + 1)^2 = 1
> $$
>
> Mesmo sinal, números diferentes: **elipse**, de centro $(3, -1)$, com semieixos 2 e 1.
>
> Confira com a ponta $(5, -1)$: $25 + 4 - 30 - 8 + 9 = 0$.

**7.** Reconheça $x^2 + 4xy + y^2 = 5$ sem girar.

> [!resposta] Ver a resolução
>
> Com o termo $xy$, olhar os sinais dos quadrados engana. Aqui os dois são positivos, e mesmo assim não é elipse. Use o discriminante, com $A = 1$, $B = 4$ e $C = 1$:
>
> $$
> B^2 - 4AC = 16 - 4 = 12
> $$
>
> Positivo: **hipérbole**. (Negativo seria elipse, e zero, parábola.)
>
> Confira procurando pontos longe. Com $y = -x$: $x^2 - 4x^2 + x^2 = -2x^2$, negativo. Com $y = x$: $6x^2$, positivo. A conta muda de sinal conforme a direção, e isso só acontece na hipérbole.

**8.** Ache o vértice e o foco de $y^2 - 6y - 8x + 25 = 0$.

> [!resposta] Ver a resolução
>
> Há um quadrado só: é uma parábola, deitada. Junte o $y$ e passe o resto:
>
> $$
> y^2 - 6y = 8x - 25
> $$
>
> Complete o quadrado, somando 9:
>
> $$
> (y - 3)^2 = 8x - 16
> $$
>
> Ponha o 8 em evidência:
>
> $$
> (y - 3)^2 = 8(x - 2)
> $$
>
> **O vértice** é onde os dois parênteses zeram: **$(2, 3)$**.
>
> **O foco.** Compare com $4p = 8$: $p = 2$. Abre para a direita, então ande 2 para lá: **$(4, 3)$**.
>
> Confira com o ponto $(4, 7)$, que está na curva, porque $16 = 16$. Até o foco, 4. Até a diretriz, $x = 0$, também 4.

**9.** O que é $x^2 - 4y^2 = 0$?

> [!resposta] Ver a resolução
>
> Fatore a diferença de quadrados:
>
> $$
> (x - 2y)(x + 2y) = 0
> $$
>
> Um produto é zero quando um dos dois é:
>
> $$
> x = 2y \qquad \text{ou} \qquad x = -2y
> $$
>
> São **duas retas** que se cruzam na origem.
>
> É uma hipérbole **degenerada**. Compare com $x^2 - 4y^2 = 1$: aquelas duas retas são as assíntotas dela. Trocando o 1 por 0, a curva encolheu até virar as próprias assíntotas.

**10.** Um planeta tem periélio de 1 UA e afélio de 3 UA. Ache $a$, $e$ e o período.

> [!resposta] Ver a resolução
>
> O Sol está em um **foco**. O periélio e o afélio são as duas pontas do eixo maior, vistas de lá.
>
> **O semieixo maior.** As duas distâncias, juntas, dão o eixo inteiro:
>
> $$
> 2a = 1 + 3 \quad \Rightarrow \quad a = 2 \text{ UA}
> $$
>
> **A excentricidade.** O foco está a 1 da ponta, e o centro, a 2. Então $c = 2 - 1 = 1$:
>
> $$
> e = \frac{c}{a} = \frac{1}{2} = 0,5
> $$
>
> **O período**, pela terceira lei de Kepler, com anos e UA:
>
> $$
> T^2 = a^3 = 8 \quad \Rightarrow \quad T = \sqrt{8} \approx 2,83 \text{ anos}
> $$
>
> Confira: $a(1 - e) = 2 \cdot 0,5 = 1$ e $a(1 + e) = 2 \cdot 1,5 = 3$. São as distâncias dadas.

## Difícil

**11.** Gire $5x^2 + 6xy + 5y^2 = 8$ de $45°$ e diga o que é.

> [!resposta] Ver a resolução
>
> As letras novas, com os eixos girados $45°$:
>
> $$
> x = \frac{X - Y}{\sqrt{2}} \qquad y = \frac{X + Y}{\sqrt{2}}
> $$
>
> **Os pedaços.** A soma dos quadrados não muda ao girar:
>
> $$
> x^2 + y^2 = X^2 + Y^2
> $$
>
> E o produto:
>
> $$
> xy = \frac{(X - Y)(X + Y)}{2} = \frac{X^2 - Y^2}{2}
> $$
>
> **Troque na equação**, escrita como $5(x^2 + y^2) + 6xy = 8$:
>
> $$
> 5X^2 + 5Y^2 + 3X^2 - 3Y^2 = 8
> $$
>
> $$
> 8X^2 + 2Y^2 = 8
> $$
>
> Divida por 8:
>
> $$
> X^2 + \frac{Y^2}{4} = 1
> $$
>
> É uma **elipse** inclinada, com semieixos 1 e 2.
>
> Confira: $B^2 - 4AC = 36 - 100 < 0$, elipse. E na diagonal $y = x$, $16x^2 = 8$ dá o ponto $(0,71;\ 0,71)$, a 1 da origem.

**12.** Que cônica é $r = \dfrac{6}{2 + \cos\theta}$, em polares? Ache os dois vértices.

> [!resposta] Ver a resolução
>
> A forma padrão tem 1 embaixo. Divida em cima e embaixo por 2:
>
> $$
> r = \frac{3}{1 + 0,5\cos\theta}
> $$
>
> O número que multiplica o cosseno é a excentricidade: $e = 0,5$. Entre 0 e 1: **elipse**, com um foco na origem.
>
> **Os vértices** estão onde o cosseno é extremo.
>
> Em $\theta = 0$: $r = \frac{6}{3} = 2$. Ponto **$(2, 0)$**.
>
> Em $\theta = 180°$: $r = \frac{6}{2 - 1} = 6$. Ponto **$(-6, 0)$**.
>
> Confira a excentricidade. O eixo mede $2 + 6 = 8$, então $a = 4$. O centro está em $(-2, 0)$, a 2 do foco: $c = 2$. E $\frac{2}{4} = 0,5$.

**13.** Onde $x^2 + y^2 = 5$ e $xy = 2$ se cruzam?

> [!resposta] Ver a resolução
>
> Dava para isolar o $y$, mas somar e subtrair é mais curto. Lembre que $(x + y)^2 = x^2 + y^2 + 2xy$:
>
> $$
> (x + y)^2 = 5 + 2 \cdot 2 = 9 \quad \Rightarrow \quad x + y = \pm 3
> $$
>
> $$
> (x - y)^2 = 5 - 2 \cdot 2 = 1 \quad \Rightarrow \quad x - y = \pm 1
> $$
>
> Combine os sinais. Somando as duas contas, sai $2x$:
>
> $3$ e $1$: $x = 2$, $y = 1$.
>
> $3$ e $-1$: $x = 1$, $y = 2$.
>
> $-3$ e $1$: $x = -1$, $y = -2$.
>
> $-3$ e $-1$: $x = -2$, $y = -1$.
>
> São **quatro** pontos: $(2, 1)$, $(1, 2)$, $(-1, -2)$ e $(-2, -1)$.
>
> Confira: $4 + 1 = 5$ e $2 \cdot 1 = 2$, em todos.

**14.** Para que valores de $k$ a curva $x^2 + kxy + y^2 = 1$ é elipse, parábola ou hipérbole?

> [!resposta] Ver a resolução
>
> Calcule o discriminante, com $A = 1$, $B = k$ e $C = 1$:
>
> $$
> B^2 - 4AC = k^2 - 4
> $$
>
> **Negativo**, com $-2 < k < 2$: **elipse**. Em $k = 0$, é o círculo.
>
> **Positivo**, com $k > 2$ ou $k < -2$: **hipérbole**.
>
> **Zero**, com $k = \pm 2$: seria parábola. Veja de perto, com $k = 2$:
>
> $$
> x^2 + 2xy + y^2 = (x + y)^2 = 1
> $$
>
> $$
> x + y = 1 \quad \text{ou} \quad x + y = -1
> $$
>
> São **duas retas paralelas**: a parábola degenerada.
>
> No desenho, conforme $k$ chega perto de 2, a elipse vai ficando comprida, até que as pontas somem no infinito e sobram só os dois lados.

**15.** A Terra está a 147 milhões de km do Sol em janeiro e a 152 em julho. No verão do Brasil estamos mais perto. É por isso que é verão?

> [!resposta] Ver a resolução
>
> **Quanto a distância muda?** Calcule a excentricidade:
>
> $$
> e = \frac{152 - 147}{152 + 147} = \frac{5}{299} \approx 0,017
> $$
>
> É quase um círculo.
>
> **Quanto a luz muda?** Ela cai com o quadrado da distância:
>
> $$
> \left(\frac{152}{147}\right)^2 \approx 1,07
> $$
>
> Uns 7% a mais em janeiro. É pouco para explicar o verão.
>
> **A prova contrária.** Em janeiro, o hemisfério norte está à mesma distância do Sol e é **inverno** lá. Se a causa fosse a distância, o verão seria no planeta todo ao mesmo tempo.
>
> **Não.** A causa é a **inclinação** do eixo da Terra. Em janeiro, o sul está virado para o Sol: a luz chega mais em pé, e os dias são mais longos.

## Muito difícil

**16.** Ache a cônica que passa por $(0, 0)$, $(2, 0)$, $(0, 2)$, $(2, 2)$ e $(3, 1)$.

> [!resposta] Ver a resolução
>
> Cinco pontos definem uma cônica. Em vez de um sistema de 5 contas, use a forma dos quatro primeiros: são os cantos de um quadrado.
>
> **Quem passa pelos quatro?** $x(x - 2)$ é zero em todos, porque o $x$ de cada um é 0 ou 2. E $y(y - 2)$ também. Então toda mistura serve:
>
> $$
> a \cdot x(x - 2) + b \cdot y(y - 2) = 0
> $$
>
> **O quinto ponto**, $(3, 1)$:
>
> $$
> a \cdot 3 \cdot 1 + b \cdot 1 \cdot (-1) = 3a - b = 0
> $$
>
> $$
> b = 3a
> $$
>
> Escolha $a = 1$ e $b = 3$:
>
> $$
> x^2 - 2x + 3y^2 - 6y = 0
> $$
>
> **Complete os quadrados**, somando 1 e 3:
>
> $$
> (x - 1)^2 + 3(y - 1)^2 = 4
> $$
>
> É uma **elipse** de centro $(1, 1)$.
>
> Confira: $(0, 0)$ dá $1 + 3 = 4$, e $(3, 1)$ dá $4 + 0 = 4$.

**17.** Para que ângulo a rotação elimina o termo $xy$ de $x^2 + \sqrt{3}xy + 2y^2 = 5$?

> [!resposta] Ver a resolução
>
> Na equação, $A = 1$, $B = \sqrt{3}$ e $C = 2$. O ângulo que some com o $xy$ cumpre:
>
> $$
> \cotg 2\theta = \frac{A - C}{B} = \frac{1 - 2}{\sqrt{3}} = -\frac{1}{\sqrt{3}}
> $$
>
> Cotangente negativa está no 2º quadrante. $\cotg 60° = \frac{1}{\sqrt{3}}$, então $2\theta = 180° - 60° = 120°$:
>
> $$
> \theta = 60°
> $$
>
> **A curva nova.** O número do $u^2$, com $\cos 60° = \frac{1}{2}$ e $\sen 60° = \frac{\sqrt{3}}{2}$:
>
> $$
> A\cos^2\theta + B\cos\theta\sen\theta + C\sen^2\theta = \frac{1}{4} + \frac{3}{4} + \frac{6}{4} = \frac{5}{2}
> $$
>
> A soma dos dois números não muda ao girar: $1 + 2 = 3$. Então o do $v^2$ é $3 - \frac{5}{2} = \frac{1}{2}$.
>
> $$
> \frac{5}{2}u^2 + \frac{1}{2}v^2 = 5
> $$
>
> Mesmo sinal: é uma **elipse**.
>
> Confira pelo discriminante, que também não muda: $3 - 8 = -5$, e $0 - 4 \cdot \frac{5}{2} \cdot \frac{1}{2} = -5$.

**18.** Um satélite vai da órbita circular de raio 1 para a de raio 4 por uma elipse que encosta nas duas. Qual é a excentricidade, e quanto dura a viagem, se a órbita menor dá uma volta em 1,5 h?

> [!resposta] Ver a resolução
>
> **O tamanho da elipse.** Ela encosta nas duas órbitas, e a Terra está em um foco. As distâncias extremas são 1 e 4:
>
> $$
> 2a = 1 + 4 \quad \Rightarrow \quad a = 2,5
> $$
>
> **A excentricidade.** O foco está a 1 da ponta: $c = 2,5 - 1 = 1,5$.
>
> $$
> e = \frac{1,5}{2,5} = 0,6
> $$
>
> **O tempo.** Kepler: o período cresce com $a^{3/2}$. Compare com a órbita de raio 1, que leva 1,5 h:
>
> $$
> 1,5 \cdot 2,5^{3/2} \approx 1,5 \cdot 3,953 \approx 5,93 \text{ h}
> $$
>
> Essa é a volta **inteira**. A viagem vai de uma ponta à outra: **metade**.
>
> $$
> \frac{5,93}{2} \approx 2,96 \text{ h} \approx 2\text{h}58
> $$
>
> É a transferência de Hohmann, a que gasta menos combustível.
>
> Confira o bom senso: fica entre meia volta da órbita menor, 45 min, e meia da maior, que é $0,75 \cdot 8 = 6$ h.

**19.** Mostre que $x = \frac{1 - t^2}{1 + t^2}$, $y = \frac{2t}{1 + t^2}$ é um círculo e use para achar triângulos retângulos de lados inteiros.

> [!resposta] Ver a resolução
>
> **É um círculo?** Some os quadrados. Como o denominador é o mesmo, olhe o de cima:
>
> $$
> (1 - t^2)^2 + (2t)^2 = 1 - 2t^2 + t^4 + 4t^2
> $$
>
> $$
> = 1 + 2t^2 + t^4 = (1 + t^2)^2
> $$
>
> É o quadrado do denominador. Então $x^2 + y^2 = 1$: o círculo de raio 1.
>
> **Os triângulos.** Ponha uma fração no lugar do $t$, $t = \frac{m}{n}$, e multiplique tudo por $n^2$:
>
> $$
> (n^2 - m^2)^2 + (2mn)^2 = (n^2 + m^2)^2
> $$
>
> Com $m$ e $n$ inteiros, os três números são inteiros, e formam um triângulo retângulo.
>
> $t = \frac{1}{2}$: $4 - 1 = 3$, $2 \cdot 2 = 4$ e $4 + 1 = 5$. É o **3, 4, 5**.
>
> $t = \frac{2}{3}$: $5$, $12$ e $13$.
>
> $t = \frac{1}{4}$: $15$, $8$ e $17$.
>
> Confira o último: $225 + 64 = 289 = 17^2$.

**20.** Duas elipses diferentes podem se cruzar em quantos pontos, no máximo? E por que 5 pontos bastam para definir uma cônica?

> [!resposta] Ver a resolução
>
> **Quantos cruzamentos.** Cada elipse é uma equação de grau 2. Duas curvas de graus $m$ e $n$ se cruzam no máximo $m \cdot n$ vezes, se não tiverem um pedaço em comum:
>
> $$
> 2 \cdot 2 = 4
> $$
>
> Dá para chegar a **4**: desenhe uma elipse deitada e outra em pé, com o mesmo centro.
>
> **Por que 5 pontos.** A equação geral tem 6 números:
>
> $$
> Ax^2 + Bxy + Cy^2 + Dx + Ey + F = 0
> $$
>
> Mas multiplicar todos por um mesmo número não muda a curva. Então sobram **5** escolhas de verdade. Cada ponto dá uma equação. Cinco pontos fixam tudo (se não houver 4 deles alinhados).
>
> **As duas ideias combinam.** Se duas elipses tivessem 5 pontos em comum, seriam a mesma. Por isso duas diferentes param em 4.

## Errou algum? Volte aqui

- **1, 2, 3, 7 e 14:** [Reconhecer uma cônica pela equação](/conceitos/reconhecer-uma-conica-pela-equacao)
- **4:** [Translação de eixos](/conceitos/translacao-de-eixos)
- **6, 8 e 16:** [Cônicas fora da origem](/conceitos/conicas-fora-da-origem)
- **5 e 9:** [Cônicas degeneradas](/conceitos/conicas-degeneradas)
- **11 e 17:** [Rotação de eixos](/conceitos/rotacao-de-eixos)
- **12:** [Cônicas em coordenadas polares](/conceitos/conicas-em-coordenadas-polares)
- **13, 19 e 20:** [Interseção de duas cônicas](/conceitos/intersecao-de-duas-conicas)
- **10, 15 e 18:** [Órbitas dos planetas](/conceitos/orbitas-dos-planetas)
