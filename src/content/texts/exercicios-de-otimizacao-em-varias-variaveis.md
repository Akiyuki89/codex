> [!analogia] A bola na cama elástica
>
> Solte uma bola em uma lona cheia de altos e baixos. Ela para onde o chão é plano: no fundo de um buraco (**mínimo**), ou, com muita sorte, em cima de um morro (**máximo**). Na **sela** também é plano, mas um sopro a derruba para o lado. A hessiana diz qual dos três é.

```figura
titulo: A sela
plano: -2.2 2.2 -1.7 1.7
altura: 260
eixos: nenhum
controle: g -90 90 -35 5
vista: g 28
superficie verde: 0.7*(x^2-y^2) -1.1 1.1 -1.1 1.1
ponto3 ambar: 0 0 0
```

## Um exercício feito do começo ao fim

Achar e classificar um ponto crítico são dois trabalhos separados. Primeiro, **onde** o chão é plano. Depois, **que tipo** de lugar plano é aquele.

Ache e classifique os pontos críticos de $f(x, y) = x^2 + xy + y^2 - 5x - 4y$.

```conta
Onde o chão é plano
f_x = 2x + y - 5 | derive em $x$, com $y$ parado
f_y = x + 2y - 4 | derive em $y$, com $x$ parado
2x + y = 5 \qquad x + 2y = 4 | as **duas** têm de ser zero ao mesmo tempo: é um sistema
y = 5 - 2x | isole o $y$ na primeira
x + 2(5 - 2x) = 4 | troque na segunda, para sobrar só o $x$
-3x = -6 \;\Rightarrow\; x = 2 | abra: $x - 4x = -3x$ e $4 - 10 = -6$
y = 5 - 4 = 1 | volte e ache o $y$: o ponto crítico é $(2, 1)$
```

```conta
Que tipo de ponto é
f_{xx} = 2 \qquad f_{yy} = 2 \qquad f_{xy} = 1 | derive mais uma vez cada parcial
D = f_{xx}f_{yy} - (f_{xy})^2 | o determinante da hessiana
D = 2 \cdot 2 - 1^2 = 3 | positivo: não é sela
D > 0 \; \text{e} \; f_{xx} > 0 | a curva abre para cima nas duas direções: **mínimo**
f(2, 1) = 4 + 2 + 1 - 10 - 4 = -7 | a altura do fundo
```

Confira com vizinhos: $f(2, 2) = -6$, $f(3, 1) = -6$ e $f(1, 1) = -6$. Todos ficam acima de $-7$.

## Fácil

**1.** Ache o ponto crítico de $f(x, y) = x^2 + y^2 - 2x - 8y$.

> [!resposta] Ver a resolução
>
> No ponto crítico, as duas parciais valem zero.
>
> **Em $x$:** $x^2$ vira $2x$, $-2x$ vira $-2$, e o resto não tem $x$.
>
> $$
> f_x = 2x - 2 = 0 \quad \Rightarrow \quad x = 1
> $$
>
> **Em $y$:**
>
> $$
> f_y = 2y - 8 = 0 \quad \Rightarrow \quad y = 4
> $$
>
> O ponto crítico é **$(1, 4)$**.
>
> Confira completando os quadrados: $f = (x - 1)^2 + (y - 4)^2 - 17$. O fundo da tigela é mesmo em $(1, 4)$.

**2.** Em um ponto crítico, $f_{xx} = 2$, $f_{yy} = 5$ e $f_{xy} = 1$. O que há ali?

> [!resposta] Ver a resolução
>
> O teste usa o determinante da hessiana:
>
> $$
> D = f_{xx} \cdot f_{yy} - (f_{xy})^2
> $$
>
> Troque os números:
>
> $$
> D = 2 \cdot 5 - 1^2 = 10 - 1 = 9
> $$
>
> **$D$ é positivo:** a superfície entorta para o mesmo lado em todas as direções. É topo ou fundo, e não sela.
>
> **$f_{xx} = 2$ é positivo:** entorta para cima.
>
> É um **mínimo** local.

**3.** E se $f_{xx} = 1$, $f_{yy} = 1$ e $f_{xy} = 3$?

> [!resposta] Ver a resolução
>
> O mesmo teste:
>
> $$
> D = 1 \cdot 1 - 3^2 = 1 - 9 = -8
> $$
>
> **$D$ é negativo: sela**, sem mais perguntas.
>
> Parece estranho, porque as duas curvaturas são positivas: andando nos eixos, ela sobe. Mas o termo cruzado é forte. Veja um exemplo com esses números:
>
> $$
> f = \frac{x^2}{2} + \frac{y^2}{2} + 3xy
> $$
>
> Na diagonal $y = -x$: $f = x^2 - 3x^2 = -2x^2$. Ela **desce**. Sobe em umas direções e desce em outras: sela.

**4.** Qual é o menor valor de $f(x, y) = (x - 3)^2 + (y + 1)^2 + 5$?

> [!resposta] Ver a resolução
>
> Um quadrado nunca é negativo. O menor que cada um pode ser é zero.
>
> $(x - 3)^2 = 0$ quando $x = 3$.
>
> $(y + 1)^2 = 0$ quando $y = -1$.
>
> Dá para zerar os dois ao mesmo tempo, porque $x$ e $y$ são livres. Sobra:
>
> $$
> 0 + 0 + 5 = 5
> $$
>
> O menor valor é **5**, em $(3, -1)$.
>
> Não foi preciso derivar. Confira: $f_x = 2(x - 3)$ e $f_y = 2(y + 1)$ zeram no mesmo ponto.

**5.** Dê um passo de gradiente descendente em $f(x, y) = x^2 + y^2$, de $(4, 2)$, com $\alpha = 0,25$.

> [!resposta] Ver a resolução
>
> Gradiente descendente: ache para onde a função sobe mais e ande um pouco no sentido **contrário**.
>
> O gradiente:
>
> $$
> \nabla f = (2x, 2y)
> $$
>
> Em $(4, 2)$: $(8, 4)$.
>
> O passo é $\alpha$ vezes isso:
>
> $$
> 0,25 \cdot (8, 4) = (2, 1)
> $$
>
> Subtraia da posição:
>
> $$
> (4, 2) - (2, 1) = (2, 1)
> $$
>
> O novo ponto é **$(2, 1)$**.
>
> Confira se desceu: antes, $16 + 4 = 20$. Depois, $4 + 1 = 5$.

## Médio

**6.** Ache e classifique os críticos de $f(x, y) = x^3 + y^2 - 12x$.

> [!resposta] Ver a resolução
>
> **Os críticos.** As duas parciais iguais a zero:
>
> $$
> f_x = 3x^2 - 12 = 0 \quad \Rightarrow \quad x^2 = 4 \quad \Rightarrow \quad x = \pm 2
> $$
>
> $$
> f_y = 2y = 0 \quad \Rightarrow \quad y = 0
> $$
>
> São dois: $(2, 0)$ e $(-2, 0)$.
>
> **O teste.** As segundas derivadas: $f_{xx} = 6x$, $f_{yy} = 2$ e $f_{xy} = 0$.
>
> $$
> D = 6x \cdot 2 - 0^2 = 12x
> $$
>
> Em $(2, 0)$: $D = 24 > 0$ e $f_{xx} = 12 > 0$. **Mínimo**, com valor $8 - 24 = -16$.
>
> Em $(-2, 0)$: $D = -24 < 0$. **Sela**.
>
> Confira a sela: saindo de $(-2, 0)$, onde $f = 16$, em $y$ ela sobe ($f(-2, 1) = 17$), e em $x$ ela desce ($f(-1, 0) = 11$).

**7.** Ache o maior valor de $xy$ com $x + y = 10$, por Lagrange.

> [!resposta] Ver a resolução
>
> Queremos o maior $f = xy$ respeitando a regra $g = x + y = 10$. Lagrange diz que, no melhor ponto, os dois gradientes apontam na mesma direção:
>
> $$
> \nabla f = \lambda\nabla g
> $$
>
> Os gradientes são $(y, x)$ e $(1, 1)$. Parte com parte:
>
> $$
> y = \lambda \cdot 1 \qquad x = \lambda \cdot 1
> $$
>
> Os dois são iguais a $\lambda$, então $x = y$. Use a regra:
>
> $$
> x + x = 10 \quad \Rightarrow \quad x = 5, \; y = 5
> $$
>
> $$
> xy = 5 \cdot 5 = 25
> $$
>
> O maior produto é **25**.
>
> Confira com outros pares que somam 10: $4 \cdot 6 = 24$ e $3 \cdot 7 = 21$.

**8.** Ache o ponto da reta $x + 2y = 10$ mais perto da origem.

> [!resposta] Ver a resolução
>
> A distância até a origem é $\sqrt{x^2 + y^2}$. Onde ela é a menor, o quadrado dela também é. Então minimize $f = x^2 + y^2$, sem a raiz, com a regra $x + 2y = 10$.
>
> Gradientes: $(2x, 2y)$ e $(1, 2)$. Lagrange:
>
> $$
> 2x = \lambda \qquad 2y = 2\lambda
> $$
>
> Da primeira, $\lambda = 2x$. Troque na segunda:
>
> $$
> 2y = 2 \cdot 2x \quad \Rightarrow \quad y = 2x
> $$
>
> Use a regra:
>
> $$
> x + 2 \cdot 2x = 5x = 10 \quad \Rightarrow \quad x = 2, \; y = 4
> $$
>
> O ponto é **$(2, 4)$**, à distância $\sqrt{4 + 16} = \sqrt{20} \approx 4,47$.
>
> Confira com a geometria: o caminho mais curto é perpendicular à reta. A reta tem inclinação $-\frac{1}{2}$, e o caminho até $(2, 4)$ tem inclinação 2. Multiplicadas, dão $-1$.

**9.** Ache o máximo e o mínimo de $f(x, y) = x^2 + y^2 - 2x$ no disco $x^2 + y^2 \le 4$.

> [!resposta] Ver a resolução
>
> Em região fechada, o maior e o menor valor estão em um crítico **por dentro** ou na **borda**.
>
> **Por dentro:**
>
> $$
> 2x - 2 = 0 \quad \text{e} \quad 2y = 0 \quad \Rightarrow \quad (1, 0)
> $$
>
> Está no disco, e $f(1, 0) = 1 - 2 = -1$.
>
> **Na borda**, $x^2 + y^2 = 4$. Troque na função:
>
> $$
> f = (x^2 + y^2) - 2x = 4 - 2x
> $$
>
> No círculo de raio 2, o $x$ vai de $-2$ a $2$. Como $4 - 2x$ é uma reta que desce, os extremos estão nas pontas:
>
> Em $x = 2$: $4 - 4 = 0$. Em $x = -2$: $4 + 4 = 8$.
>
> Compare $-1$, $0$ e $8$. Mínimo **$-1$** em $(1, 0)$ e máximo **8** em $(-2, 0)$.
>
> Confira: $f = (x - 1)^2 + y^2 - 1$ é a distância até $(1, 0)$, ao quadrado, menos 1. O ponto do disco mais longe de $(1, 0)$ é mesmo $(-2, 0)$: $9 - 1 = 8$.

**10.** Uma caixa **sem tampa** precisa ter 32 cm³. Que medidas gastam menos papelão?

> [!resposta] Ver a resolução
>
> Base $x$ por $y$ e altura $z$. O volume amarra as três: $xyz = 32$, então $z = \frac{32}{xy}$.
>
> O papelão: o fundo, $xy$, mais duas laterais $xz$ e duas $yz$. Sem tampa.
>
> $$
> A = xy + 2x \cdot \frac{32}{xy} + 2y \cdot \frac{32}{xy} = xy + \frac{64}{y} + \frac{64}{x}
> $$
>
> Parciais iguais a zero:
>
> $$
> A_x = y - \frac{64}{x^2} = 0 \quad \Rightarrow \quad x^2y = 64
> $$
>
> $$
> A_y = x - \frac{64}{y^2} = 0 \quad \Rightarrow \quad xy^2 = 64
> $$
>
> Os dois são 64, então $x^2y = xy^2$. Divida por $xy$: $x = y$. Agora:
>
> $$
> x^3 = 64 \quad \Rightarrow \quad x = 4, \; y = 4
> $$
>
> $$
> z = \frac{32}{16} = 2
> $$
>
> Medidas: **4 por 4 por 2 cm**, com 48 cm² de papelão.
>
> Confira com outra caixa de mesmo volume, $4 \times 2 \times 4$: $8 + 32 + 16 = 56$. Gasta mais.

## Difícil

**11.** Ache e classifique os críticos de $f(x, y) = x^3 + y^3 - 3xy$.

> [!resposta] Ver a resolução
>
> **Os críticos.**
>
> $$
> f_x = 3x^2 - 3y = 0 \quad \Rightarrow \quad y = x^2
> $$
>
> $$
> f_y = 3y^2 - 3x = 0 \quad \Rightarrow \quad x = y^2
> $$
>
> Troque a primeira na segunda:
>
> $$
> x = (x^2)^2 = x^4 \quad \Rightarrow \quad x(x^3 - 1) = 0
> $$
>
> $x = 0$, com $y = 0$, ou $x = 1$, com $y = 1$.
>
> **O teste.** $f_{xx} = 6x$, $f_{yy} = 6y$ e $f_{xy} = -3$:
>
> $$
> D = 6x \cdot 6y - (-3)^2 = 36xy - 9
> $$
>
> Em $(0, 0)$: $D = -9$, negativo. **Sela**.
>
> Em $(1, 1)$: $D = 27$, positivo, e $f_{xx} = 6$, positivo. **Mínimo**, com valor $1 + 1 - 3 = -1$.
>
> Confira o mínimo com um vizinho: $f(1,1;\ 1) = 1,331 + 1 - 3,3 = -0,969$, acima de $-1$.

**12.** O teste da hessiana dá $D = 0$ em $(0, 0)$ para $f(x, y) = x^4 + y^4$. E agora?

> [!resposta] Ver a resolução
>
> As segundas derivadas são $12x^2$ e $12y^2$, e a cruzada é 0. Na origem todas são zero, e $D = 0$. O teste **não decide**. Volte à função e olhe direto.
>
> $x^4$ e $y^4$ nunca são negativos, porque o expoente é par. Então:
>
> $$
> x^4 + y^4 \ge 0
> $$
>
> e só vale 0 quando os dois são 0, na origem. Em volta dela, tudo é mais alto. É um **mínimo**.
>
> Agora compare com $x^4 - y^4$. O $D$ na origem também é 0. Mas no eixo $x$ ela vale $x^4$, positivo, e no eixo $y$, $-y^4$, negativo. Sobe para um lado e desce para o outro: **sela**.
>
> Com o mesmo $D = 0$, respostas diferentes. Por isso o teste se cala.

**13.** Ache o maior volume de uma caixa com diagonal igual a $\sqrt{12}$.

> [!resposta] Ver a resolução
>
> A diagonal da caixa, por Pitágoras em três dimensões, cumpre $x^2 + y^2 + z^2 = 12$. Maximize o volume $xyz$.
>
> Gradientes: $(yz, xz, xy)$ e $(2x, 2y, 2z)$. Lagrange:
>
> $$
> yz = 2\lambda x \qquad xz = 2\lambda y \qquad xy = 2\lambda z
> $$
>
> Multiplique cada uma pela sua letra. O lado esquerdo fica $xyz$ nas três:
>
> $$
> xyz = 2\lambda x^2 = 2\lambda y^2 = 2\lambda z^2
> $$
>
> Então $x^2 = y^2 = z^2$ (o $\lambda$ não é zero, porque a caixa tem volume). Use a regra:
>
> $$
> 3x^2 = 12 \quad \Rightarrow \quad x^2 = 4 \quad \Rightarrow \quad x = 2
> $$
>
> É um cubo de lado 2, com volume $2 \cdot 2 \cdot 2 = 8$. O maior volume é **8**.
>
> Confira com outra caixa: lados $1$, $\sqrt{2}$ e $3$ têm $1 + 2 + 9 = 12$, e volume $3\sqrt{2} \approx 4,24$. Menor.

**14.** Uma empresa gasta $x$ e $y$ mil reais em dois anúncios e vende $20\sqrt{x} + 10\sqrt{y}$ unidades. Com 50 mil, como dividir?

> [!resposta] Ver a resolução
>
> Queremos o maior $20\sqrt{x} + 10\sqrt{y}$, com $x + y = 50$.
>
> Gradiente das vendas, com $(\sqrt{x})' = \frac{1}{2\sqrt{x}}$:
>
> $$
> \left(\frac{10}{\sqrt{x}}, \frac{5}{\sqrt{y}}\right)
> $$
>
> O da regra é $(1, 1)$. Lagrange: as duas partes são iguais ao mesmo $\lambda$.
>
> $$
> \frac{10}{\sqrt{x}} = \frac{5}{\sqrt{y}}
> $$
>
> Em português: o último real rende o mesmo nos dois anúncios. Se não rendesse, valeria a pena mudar um real de lugar.
>
> Multiplique em cruz:
>
> $$
> 10\sqrt{y} = 5\sqrt{x} \quad \Rightarrow \quad \sqrt{x} = 2\sqrt{y} \quad \Rightarrow \quad x = 4y
> $$
>
> Use a regra: $4y + y = 50$, então $y = 10$ e $x = 40$.
>
> **40 mil** no primeiro e **10 mil** no segundo.
>
> Confira: $20\sqrt{40} + 10\sqrt{10} \approx 158,1$. Dividindo por igual, $30\sqrt{25} = 150$.

**15.** Em $f(x, y) = x^2 + 25y^2$, que passo $\alpha$ faz o gradiente descendente explodir?

> [!resposta] Ver a resolução
>
> O gradiente é $(2x, 50y)$. Um passo leva a:
>
> $$
> x - \alpha \cdot 2x = (1 - 2\alpha)x
> $$
>
> $$
> y - \alpha \cdot 50y = (1 - 50\alpha)y
> $$
>
> Cada passo **multiplica** as letras por um número fixo. Para chegar a 0, esse número tem de ser menor que 1 em tamanho.
>
> No $y$:
>
> $$
> -1 < 1 - 50\alpha < 1
> $$
>
> Tire 1 dos três: $-2 < -50\alpha < 0$. Divida por $-50$, e os sinais viram:
>
> $$
> 0 < \alpha < 0,04
> $$
>
> No $x$, a mesma conta pede só $\alpha < 1$. O $y$ é quem manda.
>
> Com **$\alpha$ acima de $0,04$**, ele explode. Exatamente em $0,04$, o $y$ fica pulando de um lado para o outro.
>
> Confira com $\alpha = 0,05$: $1 - 2,5 = -1,5$. De $y = 1$ vai para $-1,5$, depois $2,25$, depois $-3,375$.

## Muito difícil

**16.** Ache a reta $y = ax + b$ que melhor passa por $(0, 1)$, $(1, 3)$ e $(2, 4)$, somando os quadrados dos erros.

> [!resposta] Ver a resolução
>
> O erro em cada ponto é a altura da reta menos a altura do ponto. Em $x = 0$ a reta vale $b$, em $x = 1$, $a + b$, e em $x = 2$, $2a + b$:
>
> $$
> E = (b - 1)^2 + (a + b - 3)^2 + (2a + b - 4)^2
> $$
>
> Derive em $a$ e iguale a zero, dividindo por 2. O primeiro não tem $a$, e o terceiro traz um 2 do miolo:
>
> $$
> (a + b - 3) + 2(2a + b - 4) = 0
> $$
>
> $$
> 5a + 3b = 11
> $$
>
> Derive em $b$:
>
> $$
> (b - 1) + (a + b - 3) + (2a + b - 4) = 0
> $$
>
> $$
> 3a + 3b = 8
> $$
>
> Subtraia a segunda da primeira: $2a = 3$, então $a = \frac{3}{2}$.
>
> Volte: $\frac{9}{2} + 3b = 8$, então $3b = \frac{7}{2}$ e $b = \frac{7}{6}$.
>
> A reta é **$y = \frac{3}{2}x + \frac{7}{6}$**.
>
> Confira: nos três pontos ela dá $1,17$, $2,67$ e $4,17$, perto de $1$, $3$ e $4$. Os erros, $\frac{1}{6}$, $-\frac{1}{3}$ e $\frac{1}{6}$, somam zero. É assim que se acha a reta da regressão.

**17.** Ache o máximo e o mínimo de $x + 2y + 2z$ na esfera $x^2 + y^2 + z^2 = 9$.

> [!resposta] Ver a resolução
>
> Maximize $f = x + 2y + 2z$ com a regra $x^2 + y^2 + z^2 = 9$. Lagrange:
>
> $$
> (1, 2, 2) = \lambda(2x, 2y, 2z)
> $$
>
> Isole cada letra:
>
> $$
> x = \frac{1}{2\lambda} \qquad y = \frac{1}{\lambda} \qquad z = \frac{1}{\lambda}
> $$
>
> Então $y = 2x$ e $z = 2x$: o ponto está na direção de $(1, 2, 2)$. Use a regra:
>
> $$
> x^2 + 4x^2 + 4x^2 = 9x^2 = 9 \quad \Rightarrow \quad x = \pm 1
> $$
>
> Os pontos são $(1, 2, 2)$ e $(-1, -2, -2)$. Os valores:
>
> $$
> 1 + 2 \cdot 2 + 2 \cdot 2 = 9
> $$
>
> $$
> -1 - 4 - 4 = -9
> $$
>
> Máximo **9** e mínimo **$-9$**.
>
> Confira com outro ponto da esfera, $(0, 3, 0)$: dá 6, entre os dois.

**18.** $f(x, y) = (y - x^2)(y - 3x^2)$. Em toda reta que passa pela origem, ela tem mínimo em $(0, 0)$. A origem é um mínimo?

> [!resposta] Ver a resolução
>
> **Em uma reta $y = mx$**, com $m \ne 0$, perto da origem $x^2$ é muito menor que $mx$. Os dois parênteses ficam quase iguais a $mx$:
>
> $$
> (mx - x^2)(mx - 3x^2) \approx m^2x^2 > 0
> $$
>
> Na reta $y = 0$: $(-x^2)(-3x^2) = 3x^4 > 0$. No eixo vertical: $y^2 > 0$. Em toda reta, a origem é o ponto mais baixo.
>
> **Agora ande por uma curva** que passe entre as duas parábolas, $y = 2x^2$:
>
> $$
> (2x^2 - x^2)(2x^2 - 3x^2) = x^2 \cdot (-x^2) = -x^4
> $$
>
> É **negativo**, por mais perto da origem que se esteja. E $f(0, 0) = 0$.
>
> Há pontos mais baixos colados na origem. Ela **não é** mínimo.
>
> Testar todas as retas não prova nada: há curvas que escapam delas.
>
> Confira em $x = 0,1$ e $y = 0,02$: $(0,01)(-0,01) = -0,0001$.

**19.** Mostre, com Lagrange, que a média geométrica de três números positivos nunca passa da média aritmética.

> [!resposta] Ver a resolução
>
> Fixe a soma dos três, $x + y + z = S$, e procure o maior produto $xyz$.
>
> Gradientes: $(yz, xz, xy)$ e $(1, 1, 1)$. Lagrange:
>
> $$
> yz = \lambda \qquad xz = \lambda \qquad xy = \lambda
> $$
>
> De $yz = xz$, com $z$ positivo, vem $y = x$. Do mesmo jeito, $z = y$. São todos iguais, e a soma é $S$:
>
> $$
> x = y = z = \frac{S}{3}
> $$
>
> É mesmo o máximo? Na borda da região, algum dos três é zero, e o produto é zero. Aqui ele é positivo. Então sim.
>
> $$
> xyz \le \left(\frac{S}{3}\right)^3
> $$
>
> Tire a raiz cúbica e troque $S$ pela soma:
>
> $$
> \sqrt[3]{xyz} \le \frac{x + y + z}{3}
> $$
>
> A média geométrica, à esquerda, nunca passa da média aritmética. Só são iguais quando os três números são iguais.
>
> Confira com 1, 3 e 9: $\sqrt[3]{27} = 3$ e $\frac{13}{3} \approx 4,33$.

**20.** Ache os pontos de $x^2 + xy + y^2 = 3$ mais perto e mais longe da origem.

> [!resposta] Ver a resolução
>
> Use a distância ao quadrado, $f = x^2 + y^2$, com a regra $g = x^2 + xy + y^2 = 3$. Lagrange:
>
> $$
> 2x = \lambda(2x + y)
> $$
>
> $$
> 2y = \lambda(x + 2y)
> $$
>
> **Some** as duas: $2(x + y) = 3\lambda(x + y)$. Ou $x + y = 0$, ou $\lambda = \frac{2}{3}$.
>
> **Subtraia:** $2(x - y) = \lambda(x - y)$. Ou $x = y$, ou $\lambda = 2$.
>
> O $\lambda$ não pode ser dois números ao mesmo tempo. Então ou $x = y$, ou $x = -y$.
>
> **Se $x = y$:** $x^2 + x^2 + x^2 = 3$, então $x = \pm 1$. Pontos $\pm(1, 1)$, à distância $\sqrt{1 + 1} = \sqrt{2} \approx 1,41$.
>
> **Se $y = -x$:** $x^2 - x^2 + x^2 = 3$, então $x = \pm\sqrt{3}$. Pontos $\pm(\sqrt{3}, -\sqrt{3})$, à distância $\sqrt{3 + 3} = \sqrt{6} \approx 2,45$.
>
> Mais perto: **$\pm(1, 1)$**. Mais longe: **$\pm(\sqrt{3}, -\sqrt{3})$**.
>
> Confira com outro ponto da curva, $(\sqrt{3}, 0)$: distância $1,73$, entre as duas.

## Errou algum? Volte aqui

- **1, 4 e 16:** [Pontos críticos e ponto de sela](/conceitos/pontos-criticos-em-varias-variaveis)
- **2, 3, 6, 11, 12 e 18:** [Teste da segunda derivada: a Hessiana](/conceitos/teste-da-hessiana)
- **9 e 10:** [Máximos e mínimos em uma região fechada](/conceitos/maximos-e-minimos-em-uma-regiao)
- **7, 8, 13, 14, 17, 19 e 20:** [Multiplicadores de Lagrange](/conceitos/multiplicadores-de-lagrange)
- **5 e 15:** [Gradiente descendente: descer a montanha](/conceitos/gradiente-descendente-no-calculo)
