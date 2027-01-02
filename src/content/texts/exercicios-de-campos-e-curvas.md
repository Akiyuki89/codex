> [!analogia] Pedalar no vento
>
> O campo é o vento: em cada ponto da cidade, uma seta. A integral de linha soma a **ajuda** que ele deu no caminho. A favor soma, contra subtrai, de lado não conta. Se o campo é conservativo, o vento é honesto: ir e voltar dá sempre zero.

```figura
titulo: Um campo que gira
plano: -3 3 -2.2 2.2
altura: 260
campo neutro: 0-y x 1
circulo verde: 0 0 1.5
seta ambar: 1.06 1.06 0.4 1.72
```

## Um exercício feito do começo ao fim

Há dois jeitos de achar o trabalho de um campo. O direto sempre serve: escreva tudo com uma letra só e integre. O atalho, pelo potencial, só serve se o campo é conservativo.

Ache o trabalho de $\vec{F} = (2x + y,\ x + 2y)$ na curva $y = x^2$, de $(0, 0)$ a $(2, 4)$.

```conta
Pelo caminho
(x, y) = (t, t^2), \quad 0 \le t \le 2 | escreva a curva com uma letra só
d\vec{r} = (1, 2t)\, dt | derive cada parte: é o passo dado em cada instante
\vec{F} = (2t + t^2,\ t + 2t^2) | troque $x$ por $t$ e $y$ por $t^2$ no campo
\vec{F} \cdot d\vec{r} = (2t + t^2) + 2t(t + 2t^2) | produto escalar: parte com parte, e some
= 2t + 3t^2 + 4t^3 | abra e junte os iguais
\int_0^2 (2t + 3t^2 + 4t^3)\, dt | some em todo o caminho
= \big[t^2 + t^3 + t^4\big]_0^2 = 4 + 8 + 16 = 28 | o trabalho é 28
```

```conta
Pelo potencial
P_y = 1 \qquad Q_x = 1 | as cruzadas são iguais: o campo é conservativo
f = x^2 + xy + g(y) | integre $2x + y$ em $x$; a “constante” pode ter $y$
f_y = x + g'(y) = x + 2y | derive em $y$ e compare com a segunda parte do campo
g(y) = y^2 | então $f = x^2 + xy + y^2$
f(2, 4) - f(0, 0) = 4 + 8 + 16 = 28 | fim menos começo: o mesmo 28
```

Dois caminhos, o mesmo resultado. No segundo, a curva nem entrou na conta.

## Fácil

**1.** $\vec{F}(x, y) = (2y, -x)$. Que seta fica no ponto $(3, 1)$?

> [!resposta] Ver a resolução
>
> O campo é uma regra: entra um ponto e sai uma seta. Troque $x = 3$ e $y = 1$:
>
> $$
> \vec{F}(3, 1) = (2 \cdot 1,\ -3) = (2, -3)
> $$
>
> A primeira parte é para os lados, e a segunda, para cima ou para baixo. A seta vai 2 para a direita e 3 para **baixo**.
>
> Ela é desenhada saindo do ponto $(3, 1)$, e não da origem.

**2.** Um fio reto vai de $(0, 0)$ a $(3, 4)$ e pesa 2 g por cm. Quanto pesa?

> [!resposta] Ver a resolução
>
> O peso é o comprimento vezes o peso de cada cm. Ache o comprimento por Pitágoras:
>
> $$
> \sqrt{3^2 + 4^2} = \sqrt{25} = 5 \text{ cm}
> $$
>
> Cada cm pesa 2 g:
>
> $$
> \int_C 2\, ds = 2 \cdot 5 = 10 \text{ g}
> $$
>
> O $ds$ é um pedacinho de comprimento. Como o peso por cm não muda, ele sai da integral.
>
> Confira pela parametrização $(3t, 4t)$, com $t$ de 0 a 1: $ds = 5\, dt$, e $\int_0^1 2 \cdot 5\, dt = 10$.

**3.** O vento é $(5, 0)$ em todo lugar. Que trabalho ele faz de $(0, 0)$ a $(0, 7)$?

> [!resposta] Ver a resolução
>
> Trabalho é o produto escalar da força com o deslocamento: só conta a parte da força na direção do caminho.
>
> O deslocamento é $(0, 7)$:
>
> $$
> (5, 0) \cdot (0, 7) = 5 \cdot 0 + 0 \cdot 7 = 0
> $$
>
> O vento sopra para a direita, e o caminho é para cima. Ele não ajuda nem atrapalha: **zero**.
>
> Se o caminho fosse de $(0, 0)$ a $(7, 0)$, o trabalho seria 35.

**4.** $f(x, y) = x^2 y$. Qual é o trabalho de $\nabla f$ de $(0, 0)$ a $(2, 3)$?

> [!resposta] Ver a resolução
>
> O campo é o gradiente de $f$. Nesse caso, o trabalho é quanto $f$ mudou, sem importar o caminho:
>
> $$
> f(2, 3) - f(0, 0)
> $$
>
> Calcule cada um:
>
> $$
> 2^2 \cdot 3 - 0 = 12
> $$
>
> O trabalho é **12**.
>
> Confira em linha reta, $(2t, 3t)$. O gradiente é $(2xy, x^2) = (12t^2, 4t^2)$, e o passo, $(2, 3)\, dt$. Dá $\int_0^1 36t^2\, dt = 12$.

**5.** $(2xy, x^2)$ é conservativo?

> [!resposta] Ver a resolução
>
> Chame as partes de $P = 2xy$ e $Q = x^2$. O teste compara as derivadas **cruzadas**:
>
> $$
> P_y = 2x \qquad Q_x = 2x
> $$
>
> São iguais, e o campo existe no plano todo, sem buracos. **Sim**, é conservativo.
>
> **O potencial:** uma função com $f_x = 2xy$ e $f_y = x^2$. Integre a primeira em $x$: $x^2y$. Derivando em $y$, dá $x^2$, que é a segunda.
>
> $$
> f = x^2y
> $$

## Médio

**6.** Calcule $\displaystyle\int_C \vec{F} \cdot d\vec{r}$ com $\vec{F} = (y, x^2)$ e $C$: $(t, t^2)$, de $t = 0$ a $1$.

> [!resposta] Ver a resolução
>
> Escreva tudo com $t$. Na curva, $x = t$ e $y = t^2$.
>
> **O campo:** $\vec{F} = (y, x^2) = (t^2, t^2)$.
>
> **O passo**, derivando a curva: $d\vec{r} = (1, 2t)\, dt$.
>
> **O produto escalar:**
>
> $$
> t^2 \cdot 1 + t^2 \cdot 2t = t^2 + 2t^3
> $$
>
> **A integral:**
>
> $$
> \int_0^1 (t^2 + 2t^3)\, dt = \left[\frac{t^3}{3} + \frac{t^4}{2}\right]_0^1 = \frac{1}{3} + \frac{1}{2} = \frac{5}{6}
> $$
>
> O trabalho é **$\frac{5}{6}$**.

**7.** Refaça com o mesmo $\vec{F}$, em linha reta de $(0, 0)$ a $(1, 1)$. Deu igual?

> [!resposta] Ver a resolução
>
> A reta de $(0, 0)$ a $(1, 1)$ é $(t, t)$, com $t$ de 0 a 1.
>
> **O campo:** $(y, x^2) = (t, t^2)$. **O passo:** $(1, 1)\, dt$.
>
> $$
> \int_0^1 (t + t^2)\, dt = \frac{1}{2} + \frac{1}{3} = \frac{5}{6}
> $$
>
> Deu igual. Isso prova que o campo é conservativo? Não. Faça o teste das cruzadas:
>
> $$
> P_y = 1 \qquad Q_x = 2x
> $$
>
> São diferentes. Foi **coincidência**.
>
> Um terceiro caminho mostra: ande pelo chão até $(1, 0)$ e depois suba. No chão, $y = 0$ e $dy = 0$: o trabalho é 0. Na subida, $x = 1$ e $dx = 0$: $\int_0^1 1^2\, dy = 1$.
>
> O total é **1**, diferente de $\frac{5}{6}$.

**8.** Ache o potencial de $\vec{F} = (y^2 + 1,\ 2xy + 3)$.

> [!resposta] Ver a resolução
>
> O potencial $f$ tem $f_x = y^2 + 1$ e $f_y = 2xy + 3$.
>
> **Integre a primeira em $x$**, com $y$ parado:
>
> $$
> f = xy^2 + x + g(y)
> $$
>
> O $g(y)$ faz o papel da constante. Ele some ao derivar em $x$, então pode ser qualquer coisa com $y$.
>
> **Derive em $y$** e compare com a segunda parte:
>
> $$
> 2xy + g'(y) = 2xy + 3 \quad \Rightarrow \quad g'(y) = 3 \quad \Rightarrow \quad g = 3y
> $$
>
> $$
> f = xy^2 + x + 3y
> $$
>
> Confira derivando: $f_x = y^2 + 1$ e $f_y = 2xy + 3$.

**9.** Use Green: $\displaystyle\oint_C (x - y)\, dx + (x + y)\, dy$, no círculo de raio 2, anti-horário.

> [!resposta] Ver a resolução
>
> Green troca a volta pela borda por uma integral na região de dentro:
>
> $$
> \oint P\, dx + Q\, dy = \iint (Q_x - P_y)\, dA
> $$
>
> Aqui $P = x - y$ e $Q = x + y$:
>
> $$
> Q_x = 1 \qquad P_y = -1 \qquad Q_x - P_y = 1 - (-1) = 2
> $$
>
> É constante. Então a integral é 2 vezes a área do disco de raio 2:
>
> $$
> 2 \cdot \pi \cdot 2^2 = 8\pi \approx 25,1
> $$
>
> Confira direto, com $x = 2\cos t$ e $y = 2\sen t$. O integrando vira $4\cos^2 t + 4\sen^2 t = 4$, porque o resto cancela. Em uma volta: $4 \cdot 2\pi = 8\pi$.

**10.** Calcule $\displaystyle\int_C x\, ds$ no quarto de círculo de raio 1, no primeiro quadrante.

> [!resposta] Ver a resolução
>
> Parametrize o arco: $(\cos t, \sen t)$, com $t$ de 0 a $\frac{\pi}{2}$.
>
> O $ds$ é o tamanho do passo. Derive e use Pitágoras:
>
> $$
> ds = \sqrt{\sen^2 t + \cos^2 t}\, dt = dt
> $$
>
> O $x$ vira $\cos t$:
>
> $$
> \int_0^{\pi/2} \cos t\, dt = \big[\sen t\big]_0^{\pi/2} = 1 - 0 = 1
> $$
>
> O resultado é **1**.
>
> Confira pela média: o arco mede $\frac{\pi}{2} \approx 1,57$. A média de $x$ nele é $\frac{1}{1,57} \approx 0,64$, entre 0 e 1.

## Difícil

**11.** Ache a área da elipse $x = a\cos t$, $y = b\operatorname{sen} t$ com Green.

> [!resposta] Ver a resolução
>
> Green dá uma área quando $Q_x - P_y = 1$. Uma escolha equilibrada é $P = -\frac{y}{2}$ e $Q = \frac{x}{2}$:
>
> $$
> \text{Área} = \frac{1}{2}\oint x\, dy - y\, dx
> $$
>
> Na elipse, $dx = -a\sen t\, dt$ e $dy = b\cos t\, dt$. Troque:
>
> $$
> x\, dy = a\cos t \cdot b\cos t\, dt = ab\cos^2 t\, dt
> $$
>
> $$
> -y\, dx = b\sen t \cdot a\sen t\, dt = ab\sen^2 t\, dt
> $$
>
> Some. Como $\cos^2 t + \sen^2 t = 1$, sobra $ab$:
>
> $$
> \frac{1}{2}\int_0^{2\pi} ab\, dt = \frac{1}{2} \cdot ab \cdot 2\pi = \pi ab
> $$
>
> A área é **$\pi ab$**.
>
> Confira com $a = b = r$: a elipse vira círculo, e a fórmula, $\pi r^2$.

**12.** $\vec{F} = \left(\dfrac{-y}{x^2 + y^2}, \dfrac{x}{x^2 + y^2}\right)$ tem as cruzadas iguais. Mesmo assim, a volta no círculo de raio 1 dá $2\pi$. Por quê?

> [!resposta] Ver a resolução
>
> **A volta dá mesmo $2\pi$.** No círculo de raio 1, $x^2 + y^2 = 1$, e o campo vira $(-\sen t, \cos t)$. O passo é $(-\sen t, \cos t)\, dt$:
>
> $$
> \oint = \int_0^{2\pi} (\sen^2 t + \cos^2 t)\, dt = 2\pi
> $$
>
> **Um conservativo daria 0** em curva fechada. E as cruzadas são iguais. Onde está o furo?
>
> Na origem, o denominador é zero: o campo **não existe** lá, e a origem está dentro do círculo.
>
> O teste das cruzadas só garante conservativo em região **sem buraco**. Aqui há um, e cada volta em torno dele soma $2\pi$.
>
> Em uma curva fechada que **não** dá a volta na origem, o trabalho é 0, como esperado.

**13.** Trabalho de $(e^x\cos y,\ -e^x\operatorname{sen} y)$ em uma curva complicada, de $(0, 0)$ a $(1, \pi)$.

> [!resposta] Ver a resolução
>
> A curva é complicada. Antes de tudo, teste se ela importa. Com $P = e^x\cos y$ e $Q = -e^x\sen y$:
>
> $$
> P_y = -e^x\sen y \qquad Q_x = -e^x\sen y
> $$
>
> São iguais, no plano todo: conservativo.
>
> **O potencial.** Integre $P$ em $x$: $f = e^x\cos y$. Derivando em $y$, dá $-e^x\sen y$, que é $Q$. Serve.
>
> **Fim menos começo:**
>
> $$
> f(1, \pi) = e \cdot \cos\pi = -e \qquad f(0, 0) = 1 \cdot 1 = 1
> $$
>
> $$
> -e - 1 \approx -3,72
> $$
>
> O sinal de menos diz que o campo mais atrapalhou do que ajudou.

**14.** Green em região com buraco: $\displaystyle\oint -y\, dx + x\, dy$ na borda do anel entre os raios 1 e 3.

> [!resposta] Ver a resolução
>
> Green continua valendo com buraco, desde que a borda inteira entre na conta, sempre com a região à **esquerda** de quem anda.
>
> **As derivadas.** $P = -y$ e $Q = x$:
>
> $$
> Q_x - P_y = 1 + 1 = 2
> $$
>
> **A área do anel** é o disco grande menos o pequeno:
>
> $$
> \pi \cdot 3^2 - \pi \cdot 1^2 = 8\pi
> $$
>
> $$
> 2 \cdot 8\pi = 16\pi
> $$
>
> Com a região à esquerda, a borda de fora gira no anti-horário, e a de dentro, no **horário**.
>
> Confira uma borda de cada vez. Nesse campo, um círculo de raio $r$ no anti-horário dá $2\pi r^2$. Fora: $18\pi$. Dentro, no horário: $-2\pi$. Somam $16\pi$.

**15.** Que curva fechada dá o maior valor de $\displaystyle\oint (y^3 - 4y)\, dx$?

> [!resposta] Ver a resolução
>
> Passe para dentro com Green. $P = y^3 - 4y$ e $Q = 0$:
>
> $$
> Q_x - P_y = 0 - (3y^2 - 4) = 4 - 3y^2
> $$
>
> A integral soma $4 - 3y^2$ em toda a região de dentro. Para ficar a maior possível, inclua os pontos em que isso é **positivo** e deixe fora os outros:
>
> $$
> 4 - 3y^2 > 0 \quad \Rightarrow \quad y^2 < \frac{4}{3} \quad \Rightarrow \quad \lvert y \rvert < \frac{2}{\sqrt{3}} \approx 1,15
> $$
>
> Isso é uma faixa deitada. Na vertical ela tem limite, mas na horizontal não: o $x$ não aparece na conta. Quanto mais comprida, maior o total.
>
> **Não existe** uma curva que seja a melhor. O que existe é a melhor **altura**, de $-1,15$ a $1,15$.
>
> Confira o ganho por unidade de comprimento: $\int_{-1,15}^{1,15} (4 - 3y^2)\, dy \approx 6,16$. Com comprimento 10, são $61,6$. Com 100, $616$.

## Muito difícil

**16.** Ache $\displaystyle\oint_C (y^2 + e^{x^2})\, dx + (3xy - \operatorname{sen} y^2)\, dy$ na borda do triângulo $(0, 0)$, $(1, 0)$, $(1, 1)$, anti-horária.

> [!resposta] Ver a resolução
>
> Direto seriam três lados, com $e^{x^2}$ e $\sen y^2$, que não têm antiderivada conhecida. Green resolve:
>
> $$
> P = y^2 + e^{x^2} \qquad Q = 3xy - \sen y^2
> $$
>
> **$P_y = 2y$**, porque $e^{x^2}$ não tem $y$ e some. **$Q_x = 3y$**, porque $\sen y^2$ não tem $x$ e some.
>
> $$
> Q_x - P_y = 3y - 2y = y
> $$
>
> **A região.** O triângulo tem $x$ de 0 a 1 e $y$ do chão até a reta $y = x$:
>
> $$
> \int_0^1\int_0^x y\, dy\, dx
> $$
>
> **Dentro:** $\left[\frac{y^2}{2}\right]_0^x = \frac{x^2}{2}$. **Fora:**
>
> $$
> \int_0^1 \frac{x^2}{2}\, dx = \left[\frac{x^3}{6}\right]_0^1 = \frac{1}{6}
> $$
>
> O resultado é **$\frac{1}{6}$**.
>
> Confira: a área é $\frac{1}{2}$, e a altura média do triângulo, um terço da altura, é $\frac{1}{3}$. O produto é $\frac{1}{6}$.

**17.** Com Green, ache a área do polígono de cantos $(0, 0)$, $(4, 0)$, $(5, 3)$ e $(1, 4)$.

> [!resposta] Ver a resolução
>
> Green dá a área pela borda:
>
> $$
> \text{Área} = \frac{1}{2}\oint x\, dy - y\, dx
> $$
>
> Em um lado reto, de $(x_1, y_1)$ a $(x_2, y_2)$, essa integral dá uma conta curta:
>
> $$
> x_1y_2 - x_2y_1
> $$
>
> Faça para cada lado, dando a volta no anti-horário:
>
> De $(0, 0)$ a $(4, 0)$: $0 \cdot 0 - 4 \cdot 0 = 0$.
>
> De $(4, 0)$ a $(5, 3)$: $4 \cdot 3 - 5 \cdot 0 = 12$.
>
> De $(5, 3)$ a $(1, 4)$: $5 \cdot 4 - 1 \cdot 3 = 17$.
>
> De $(1, 4)$ a $(0, 0)$: $1 \cdot 0 - 0 \cdot 4 = 0$.
>
> Some e divida por 2:
>
> $$
> \frac{12 + 17}{2} = \frac{29}{2} = 14,5
> $$
>
> É a fórmula do **cadarço**.
>
> Confira cortando da origem até $(5, 3)$. Um triângulo tem base 4 e altura 3: área 6. O outro tem área $\frac{17}{2} = 8,5$. Somam $14,5$.

**18.** Uma partícula vai de $(1, 0)$ a $(-1, 0)$ no campo $\left(\frac{-y}{x^2 + y^2}, \frac{x}{x^2 + y^2}\right)$. Compare o trabalho pelo semicírculo de cima e pelo de baixo.

> [!resposta] Ver a resolução
>
> **O que o campo mede.** Em um círculo em torno da origem, ele aponta sempre no sentido do giro. O trabalho dele é exatamente quanto o **ângulo** mudou.
>
> Confira no círculo de raio 1, $(\cos t, \sen t)$: o campo é $(-\sen t, \cos t)$, igual ao passo. O produto é 1, e sobra $\int dt$.
>
> **Por cima.** O ângulo vai de 0 a $\pi$:
>
> $$
> \int_0^{\pi} dt = \pi
> $$
>
> **Por baixo.** O ângulo vai de 0 a $-\pi$:
>
> $$
> \int_0^{-\pi} dt = -\pi
> $$
>
> Mesmo começo, mesmo fim, e trabalhos diferentes. A diferença:
>
> $$
> \pi - (-\pi) = 2\pi
> $$
>
> É uma volta inteira em torno da origem, onde o campo não existe. Por isso não há um potencial único: o “potencial” seria o ângulo, e ele aumenta $2\pi$ a cada volta.

**19.** Ache $a$ e $b$ para $\vec{F} = (axy + y^2,\ x^2 + bxy)$ ser conservativo. Depois calcule o trabalho de $(1, 1)$ a $(2, 3)$.

> [!resposta] Ver a resolução
>
> **As cruzadas têm de ser iguais.** $P = axy + y^2$ e $Q = x^2 + bxy$:
>
> $$
> P_y = ax + 2y \qquad Q_x = 2x + by
> $$
>
> Iguais para todo $x$ e todo $y$. Compare letra com letra: $a = 2$ e $b = 2$.
>
> **O potencial.** Agora $P = 2xy + y^2$. Integre em $x$:
>
> $$
> f = x^2y + xy^2 + g(y)
> $$
>
> Derive em $y$: $x^2 + 2xy + g'(y)$. Tem de ser $Q = x^2 + 2xy$, então $g' = 0$, e $g$ pode ser 0.
>
> **O trabalho**, fim menos começo:
>
> $$
> f(2, 3) = 4 \cdot 3 + 2 \cdot 9 = 30
> $$
>
> $$
> f(1, 1) = 1 + 1 = 2
> $$
>
> $$
> 30 - 2 = 28
> $$
>
> O trabalho é **28**.

**20.** Mostre que, em uma curva fechada, $\displaystyle\oint f\, \nabla g \cdot d\vec{r} = -\oint g\, \nabla f \cdot d\vec{r}$.

> [!resposta] Ver a resolução
>
> Comece pelo gradiente de um produto. É a regra do produto, em cada componente:
>
> $$
> \nabla(fg) = f\,\nabla g + g\,\nabla f
> $$
>
> Integre os dois lados na curva fechada:
>
> $$
> \oint \nabla(fg) \cdot d\vec{r} = \oint f\,\nabla g \cdot d\vec{r} + \oint g\,\nabla f \cdot d\vec{r}
> $$
>
> O lado esquerdo é o trabalho de um gradiente: o valor de $fg$ no fim menos o do começo. Em curva fechada os dois pontos são o mesmo. Dá **zero**:
>
> $$
> 0 = \oint f\,\nabla g \cdot d\vec{r} + \oint g\,\nabla f \cdot d\vec{r}
> $$
>
> Passe um deles para o outro lado:
>
> $$
> \oint f\,\nabla g \cdot d\vec{r} = -\oint g\,\nabla f \cdot d\vec{r}
> $$
>
> Está mostrado. É a integração por partes em uma curva, sem os termos das pontas, porque não há pontas.
>
> Confira com $f = x$ e $g = y$: diz que $\oint x\, dy = -\oint y\, dx$. As duas dão a área de dentro.

## Errou algum? Volte aqui

- **1:** [Campos vetoriais](/conceitos/campos-vetoriais)
- **2 e 10:** [Integral de linha de uma função](/conceitos/integral-de-linha-de-um-campo-escalar)
- **3, 6 e 7:** [Integral de linha de um campo: trabalho](/conceitos/integral-de-linha-de-um-campo-vetorial)
- **5, 8, 12, 18 e 19:** [Campos conservativos e função potencial](/conceitos/campos-conservativos)
- **4, 13 e 20:** [Teorema fundamental das integrais de linha](/conceitos/teorema-fundamental-das-integrais-de-linha)
- **9, 11, 14, 15, 16 e 17:** [Teorema de Green](/conceitos/teorema-de-green)
