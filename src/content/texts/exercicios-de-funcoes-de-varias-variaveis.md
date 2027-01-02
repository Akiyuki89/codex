> [!analogia] O mapa da serra
>
> Duas entradas, o lugar no mapa. Uma saída, a altitude. O mapa de trilhas mostra a montanha inteira em um papel plano, com **linhas de mesma altura**. Linhas juntas: subida forte. Linhas longe: quase plano. É tudo o que você precisa imaginar aqui.

```figura
titulo: Cada anel tem a mesma altura
plano: -4 4 -3 3
altura: 260
controle: c 1 8 4 1
leitura: altura {c}: raio {raiz(c)}
nivel neutro: x^2+y^2 1 2 4 8
circulo verde: 0 0 raiz(c)
```

## Um exercício feito do começo ao fim

Para conhecer uma função de duas variáveis sem desenhar em 3D, corte-a em várias alturas. Cada corte é uma curva no mapa: a **curva de nível**.

Ache as curvas de nível de $f(x, y) = x^2 + y^2 - 4x$ e desenhe a do nível 5.

```conta
Cortar na altura $c$
x^2 + y^2 - 4x = c | curva de nível: todos os pontos em que $f$ vale o mesmo $c$
(x^2 - 4x + 4) + y^2 = c + 4 | complete o quadrado: metade de 4 é 2, e $2^2 = 4$ entra nos dois lados
(x - 2)^2 + y^2 = c + 4 | o parêntese é o quadrado de $(x - 2)$
\text{centro } (2, 0), \quad \text{raio } \sqrt{c + 4} | é a equação de um **círculo**
c = 5: \; \text{raio } \sqrt{9} = 3 | no nível 5, o círculo tem raio 3
```

São círculos com o mesmo centro, cada vez maiores conforme a altura cresce: uma tigela com o fundo em $(2, 0)$. O fundo está na altura $c = -4$, em que o raio é zero. Confira um ponto do nível 5: andando 3 para a direita do centro, chega-se a $(5, 0)$, e $f(5, 0) = 25 + 0 - 20 = 5$.

## Fácil

**1.** $f(x, y) = x^2 y - 3y$. Quanto é $f(2, 5)$?

> [!resposta] Ver a resolução
>
> O primeiro número entra no lugar do $x$, e o segundo, no lugar do $y$. Então $x = 2$ e $y = 5$:
>
> $$
> f(2, 5) = 2^2 \cdot 5 - 3 \cdot 5
> $$
>
> Primeiro a potência, depois as multiplicações:
>
> $$
> = 4 \cdot 5 - 15 = 20 - 15 = 5
> $$
>
> Cuidado com a ordem. $f(5, 2)$ seria outra coisa: $25 \cdot 2 - 6 = 44$.

**2.** Qual é o domínio de $f(x, y) = \sqrt{x - y}$?

> [!resposta] Ver a resolução
>
> Raiz quadrada não aceita número negativo. O de dentro tem de ser zero ou mais:
>
> $$
> x - y \ge 0
> $$
>
> Some $y$ dos dois lados:
>
> $$
> x \ge y, \quad \text{ou} \quad y \le x
> $$
>
> No mapa, $y = x$ é a reta inclinada que passa pela origem. O domínio é essa reta e tudo o que está **embaixo** dela.
>
> Confira com dois pontos. $(3, 1)$ está embaixo: $\sqrt{3 - 1} = \sqrt{2}$, existe. $(1, 3)$ está em cima: $\sqrt{-2}$, não existe.

**3.** Que forma têm as curvas de nível de $f(x, y) = y - x^2$?

> [!resposta] Ver a resolução
>
> Curva de nível são os pontos em que a função vale um mesmo número $c$:
>
> $$
> y - x^2 = c
> $$
>
> Isole o $y$:
>
> $$
> y = x^2 + c
> $$
>
> É a parábola $y = x^2$, empurrada $c$ para cima. Para $c = 0, 1, 2$, são $y = x^2$, $y = x^2 + 1$ e $y = x^2 + 2$.
>
> São **parábolas** iguais, uma em cima da outra.
>
> Confira um ponto: $(2, 5)$ está em $y = x^2 + 1$, e $f(2, 5) = 5 - 4 = 1$.

**4.** Que superfície é $z = 6$? E $x^2 + y^2 = 4$, no espaço?

> [!resposta] Ver a resolução
>
> No espaço há três letras. A que não aparece na equação está **livre**: pode ter qualquer valor.
>
> **$z = 6$:** a altura é sempre 6, e $x$ e $y$ estão livres. É um piso plano, paralelo ao chão, na altura 6.
>
> **$x^2 + y^2 = 4$:** no chão, é um círculo de raio $\sqrt{4} = 2$. O $z$ está livre, então esse círculo se repete em toda altura. É um **cano** em pé, de raio 2.
>
> No plano, a mesma equação seria só o círculo. O que muda é haver uma terceira direção.

**5.** $\displaystyle\lim_{(x, y) \to (1, 2)} (3x + y^2)$

> [!resposta] Ver a resolução
>
> Só há multiplicação, soma e potência. Nada quebra, então o limite é o valor no ponto. Troque $x$ por 1 e $y$ por 2:
>
> $$
> 3 \cdot 1 + 2^2 = 3 + 4 = 7
> $$
>
> O limite é **7**, qualquer que seja o caminho até $(1, 2)$.

## Médio

**6.** Qual é o domínio de $f(x, y) = \ln(9 - x^2 - y^2)$?

> [!resposta] Ver a resolução
>
> O logaritmo só aceita número **positivo**. Zero também não pode:
>
> $$
> 9 - x^2 - y^2 > 0
> $$
>
> Passe os quadrados para o outro lado:
>
> $$
> x^2 + y^2 < 9
> $$
>
> $x^2 + y^2$ é a distância até a origem, ao quadrado. Então a distância é menor que $\sqrt{9} = 3$.
>
> O domínio é o **interior** do círculo de raio 3, sem a borda.
>
> Confira: em $(0, 0)$ dá $\ln 9$, existe. Em $(3, 0)$, na borda, daria $\ln 0$, que não existe.

**7.** As curvas de nível de $f(x, y) = x^2 + 4y^2$ são o quê? Desenhe a do nível 4.

> [!resposta] Ver a resolução
>
> Iguale ao nível:
>
> $$
> x^2 + 4y^2 = c
> $$
>
> Os dois quadrados têm números diferentes na frente, então é um círculo achatado: uma **elipse**.
>
> Para o nível 4, divida tudo por 4, para o lado direito virar 1:
>
> $$
> \frac{x^2}{4} + y^2 = 1
> $$
>
> **Para os lados**, com $y = 0$: $x^2 = 4$, então $x = \pm 2$.
>
> **Para cima e para baixo**, com $x = 0$: $y^2 = 1$, então $y = \pm 1$.
>
> Desenhe a elipse que passa por $(2, 0)$, $(0, 1)$, $(-2, 0)$ e $(0, -1)$.
>
> Confira: $f(2, 0) = 4$ e $f(0, 1) = 4$.

**8.** $\displaystyle\lim_{(x, y) \to (0, 0)} \frac{xy}{x^2 + y^2}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{0}{0}$. Em duas variáveis há infinitos caminhos até a origem. Se dois levam a lugares diferentes, não há limite.
>
> **Pelo eixo $x$**, $y = 0$:
>
> $$
> \frac{x \cdot 0}{x^2 + 0} = 0
> $$
>
> **Pela reta $y = x$:**
>
> $$
> \frac{x \cdot x}{x^2 + x^2} = \frac{x^2}{2x^2} = \frac{1}{2}
> $$
>
> Chegando por um lado, a altura é 0. Por outro, é $\frac{1}{2}$, por mais perto que se esteja.
>
> O limite **não existe**.
>
> Confira com números: em $(0,01;\ 0)$ dá 0, e em $(0,01;\ 0,01)$ dá $0,5$.

**9.** $\vec{r}(t) = (2t, t^2, 1)$. Ache a velocidade e a rapidez em $t = 1$.

> [!resposta] Ver a resolução
>
> A posição tem três partes, e a velocidade é a derivada de cada uma:
>
> $2t$ vira $2$. $t^2$ vira $2t$. O $1$ não muda, então vira $0$.
>
> $$
> \vec{r}\,'(t) = (2, 2t, 0)
> $$
>
> Em $t = 1$:
>
> $$
> \vec{r}\,'(1) = (2, 2, 0)
> $$
>
> A **rapidez** é o tamanho desse vetor, por Pitágoras:
>
> $$
> \sqrt{2^2 + 2^2 + 0^2} = \sqrt{8} = 2\sqrt{2} \approx 2,83
> $$
>
> A velocidade é um vetor, com direção. A rapidez é um número, o do velocímetro.

**10.** Que superfície é $z = x^2 - y^2$? Descreva os cortes.

> [!resposta] Ver a resolução
>
> Corte a superfície com planos e veja a curva em cada corte.
>
> **Com $y = 0$:** $z = x^2$. Parábola para **cima**.
>
> **Com $x = 0$:** $z = -y^2$. Parábola para **baixo**.
>
> **Em uma altura fixa $c$:** $x^2 - y^2 = c$, que são hipérboles. Na altura 0, $x^2 = y^2$: duas retas cruzadas.
>
> Andando para um lado ela sobe, e para o outro, desce. No centro é plana. É a **sela** de cavalo.
>
> Confira em volta da origem: $f(1, 0) = 1$, acima, e $f(0, 1) = -1$, abaixo.

## Difícil

**11.** $\displaystyle\lim_{(x, y) \to (0, 0)} \frac{x^2 y}{x^2 + y^2}$

> [!resposta] Ver a resolução
>
> Direto dá $\frac{0}{0}$. Separe a fração em um pedaço que não cresce e outro que vai a zero:
>
> $$
> \frac{x^2y}{x^2 + y^2} = \frac{x^2}{x^2 + y^2} \cdot y
> $$
>
> **O primeiro pedaço.** O de baixo é o de cima mais $y^2$, que não é negativo. Então a fração fica entre 0 e 1:
>
> $$
> 0 \le \frac{x^2}{x^2 + y^2} \le 1
> $$
>
> **O tamanho do total**, então, não passa do tamanho de $y$:
>
> $$
> \left\lvert \frac{x^2y}{x^2 + y^2} \right\rvert \le \lvert y \rvert
> $$
>
> Chegando à origem, por qualquer caminho, $\lvert y \rvert \to 0$. O valor está espremido entre 0 e algo que vai a 0: o limite é **0**.
>
> Confira em $(0,01;\ 0,01)$: dá $0,005$, menor que $0,01$.

**12.** $\displaystyle\lim_{(x, y) \to (0, 0)} \frac{x^2 y}{x^4 + y^2}$. Teste retas e depois $y = x^2$.

> [!resposta] Ver a resolução
>
> **Pelas retas $y = mx$.** Troque $y$:
>
> $$
> \frac{x^2 \cdot mx}{x^4 + m^2x^2} = \frac{mx^3}{x^2(x^2 + m^2)} = \frac{mx}{x^2 + m^2}
> $$
>
> Com $x \to 0$, em cima vai a 0 e embaixo vai a $m^2$. Dá **0**, para toda reta com $m \ne 0$. Com $m = 0$ a fração já é 0, e no eixo vertical, $x = 0$, também.
>
> Todas as retas dizem 0. Parece resolvido.
>
> **Pela parábola $y = x^2$:**
>
> $$
> \frac{x^2 \cdot x^2}{x^4 + (x^2)^2} = \frac{x^4}{2x^4} = \frac{1}{2}
> $$
>
> Esse caminho leva a $\frac{1}{2}$. Dois caminhos, duas respostas: o limite **não existe**.
>
> Testar só retas engana. Retas são apenas alguns dos caminhos.

**13.** Parametrize a hélice de raio 2 que sobe 6 a cada volta. Quanto mede uma volta?

> [!resposta] Ver a resolução
>
> **O círculo.** Raio 2 no chão: $x = 2\cos t$ e $y = 2\sen t$. Uma volta é $t$ de 0 a $2\pi$.
>
> **A subida.** Sobe 6 enquanto $t$ anda $2\pi$. Por unidade de $t$:
>
> $$
> \frac{6}{2\pi} = \frac{3}{\pi}
> $$
>
> $$
> \vec{r}(t) = \left(2\cos t,\ 2\sen t,\ \frac{3t}{\pi}\right)
> $$
>
> **O comprimento.** Desenrole o cano, como um rótulo de garrafa. A hélice vira a hipotenusa de um triângulo. A base é a volta do círculo, $2\pi \cdot 2 = 4\pi$, e a altura é 6:
>
> $$
> \sqrt{(4\pi)^2 + 6^2} = \sqrt{16\pi^2 + 36} \approx 13,9
> $$
>
> Confira pela rapidez. $\vec{r}\,' = \left(-2\sen t, 2\cos t, \frac{3}{\pi}\right)$ tem tamanho $\sqrt{4 + \frac{9}{\pi^2}} \approx 2,216$, sempre o mesmo. Vezes $2\pi$ dá $13,9$.

**14.** No mapa, as curvas de nível de 100, 110 e 120 m estão a 5 mm uma da outra em um lado do morro e a 1 mm no outro. Que lado é mais íngreme, e quantas vezes?

> [!resposta] Ver a resolução
>
> Inclinação é quanto sobe dividido por quanto anda no chão. Entre duas linhas vizinhas, a subida é sempre a mesma: 10 m.
>
> No lado das linhas a **5 mm**, anda-se 5 mm de mapa para subir 10 m:
>
> $$
> \frac{10}{5} = 2 \text{ m por mm de mapa}
> $$
>
> No lado das linhas a **1 mm**:
>
> $$
> \frac{10}{1} = 10 \text{ m por mm de mapa}
> $$
>
> Compare: $\frac{10}{2} = 5$.
>
> O lado das linhas a **1 mm** é mais íngreme, **5 vezes** mais.
>
> Linhas juntas no mapa querem dizer subida forte.

**15.** Qual superfície é $x^2 + y^2 - z^2 = 1$? E com $-1$ no lugar do $1$?

> [!resposta] Ver a resolução
>
> Corte em uma altura $z$ fixa e veja o que aparece.
>
> **Com 1.** Passe o $z^2$:
>
> $$
> x^2 + y^2 = 1 + z^2
> $$
>
> Em qualquer altura é um círculo, de raio $\sqrt{1 + z^2}$. O menor é em $z = 0$, com raio 1. Para cima e para baixo, ele abre. É uma **ampulheta de uma peça só**, como uma torre de usina.
>
> **Com $-1$:**
>
> $$
> x^2 + y^2 = z^2 - 1
> $$
>
> O lado esquerdo não pode ser negativo, então $z^2 \ge 1$: só há pontos com $z \ge 1$ ou $z \le -1$. No meio não há nada.
>
> Em $z = 1$ o raio é 0, um ponto só, e depois abre. São **duas tigelas** separadas, uma virada para cima e outra para baixo.
>
> Confira em $z = 2$: na primeira, raio $\sqrt{5} \approx 2,24$. Na segunda, raio $\sqrt{3} \approx 1,73$.

## Muito difícil

**16.** $\displaystyle\lim_{(x, y) \to (0, 0)} \frac{\operatorname{sen}(x^2 + y^2)}{x^2 + y^2}$

> [!resposta] Ver a resolução
>
> $x^2 + y^2$ aparece em cima e embaixo. Em polares ele é $r^2$, a distância até a origem ao quadrado:
>
> $$
> \frac{\sen(x^2 + y^2)}{x^2 + y^2} = \frac{\sen(r^2)}{r^2}
> $$
>
> O ângulo sumiu. Ir até a origem, por qualquer caminho, é fazer $r \to 0$. Virou um limite de uma variável só.
>
> Chame $u = r^2$, que também vai a 0:
>
> $$
> \lim_{u \to 0} \frac{\sen u}{u} = 1
> $$
>
> O limite é **1**, por qualquer caminho.
>
> Confira em $(0,1;\ 0,1)$: $u = 0,02$, e $\frac{\sen 0,02}{0,02} \approx 0,99993$.

**17.** Para que valores de $p > 0$ o limite de $\dfrac{\lvert x \rvert^p \lvert y \rvert}{x^2 + y^2}$ na origem existe?

> [!resposta] Ver a resolução
>
> Passe para polares, com $x = r\cos\theta$ e $y = r\sen\theta$:
>
> $$
> \frac{r^p\lvert\cos\theta\rvert^p \cdot r\lvert\sen\theta\rvert}{r^2}
> $$
>
> Junte as potências de $r$: $p + 1 - 2 = p - 1$.
>
> $$
> = r^{p - 1} \cdot \lvert\cos\theta\rvert^p\lvert\sen\theta\rvert
> $$
>
> A parte do ângulo nunca passa de 1. Quem decide é $r^{p-1}$.
>
> **Se $p > 1$**, o expoente é positivo, e $r^{p-1} \to 0$. O total é espremido para 0, em qualquer ângulo. O limite **existe** e é 0.
>
> **Se $p = 1$**, $r^0 = 1$. Sobra $\lvert\cos\theta\rvert\lvert\sen\theta\rvert$, que muda com o ângulo: 0 no eixo, $\frac{1}{2}$ a $45°$. **Não existe**.
>
> **Se $p < 1$**, o expoente é negativo, e $r^{p-1}$ explode quando $\theta$ não está em um eixo. **Não existe**.
>
> Resposta: só para **$p > 1$**.
>
> Confira com $p = 2$: é o exercício 11, com limite 0. Com $p = 1$, é o exercício 8, sem limite.

**18.** Uma mosca voa por $\vec{r}(t) = (\cos t, \operatorname{sen} t, t)$. Em que momentos a velocidade é perpendicular à posição?

> [!resposta] Ver a resolução
>
> Dois vetores são perpendiculares quando o produto escalar deles é zero. Ache os dois.
>
> Posição: $\vec{r} = (\cos t, \sen t, t)$.
>
> Velocidade, derivando cada parte: $\vec{r}\,' = (-\sen t, \cos t, 1)$.
>
> Multiplique parte com parte e some:
>
> $$
> \cos t \cdot (-\sen t) + \sen t \cdot \cos t + t \cdot 1
> $$
>
> Os dois primeiros são iguais com sinais trocados, e cancelam:
>
> $$
> \vec{r} \cdot \vec{r}\,' = t
> $$
>
> Zero só em **$t = 0$**.
>
> O que isso quer dizer: a distância ao quadrado até a origem é $\cos^2 t + \sen^2 t + t^2 = 1 + t^2$. Ela é a menor possível em $t = 0$. Ali a mosca nem se aproxima nem se afasta, e por isso a velocidade é perpendicular à posição.

**19.** Ache a curva em que o paraboloide $z = x^2 + y^2$ encontra o plano $z = 2x + 3$. Que forma tem a sombra dela no chão?

> [!resposta] Ver a resolução
>
> Os pontos da curva estão nas duas superfícies, com o mesmo $z$. Iguale:
>
> $$
> x^2 + y^2 = 2x + 3
> $$
>
> O $z$ sumiu. Essa é a sombra no chão. Passe o $2x$ e complete o quadrado, somando 1 dos dois lados:
>
> $$
> x^2 - 2x + 1 + y^2 = 3 + 1
> $$
>
> $$
> (x - 1)^2 + y^2 = 4
> $$
>
> É um **círculo** de centro $(1, 0)$ e raio 2.
>
> **A curva no espaço.** Percorra o círculo com um ângulo $t$:
>
> $$
> x = 1 + 2\cos t \qquad y = 2\sen t
> $$
>
> A altura sai do plano:
>
> $$
> z = 2x + 3 = 2(1 + 2\cos t) + 3 = 5 + 4\cos t
> $$
>
> Confira em $t = 0$: o ponto é $(3, 0, 9)$. No paraboloide, $9 + 0 = 9$. No plano, $6 + 3 = 9$.

**20.** Mostre que a curva $\vec{r}(t)$ com rapidez constante tem aceleração sempre perpendicular à velocidade.

> [!resposta] Ver a resolução
>
> Chame de $\vec{v}$ a velocidade e de $\vec{a}$ a aceleração, que é a derivada dela. A rapidez $c$ é constante:
>
> $$
> \lvert \vec{v} \rvert = c
> $$
>
> O tamanho ao quadrado é o produto escalar do vetor com ele mesmo:
>
> $$
> \vec{v} \cdot \vec{v} = c^2
> $$
>
> Derive os dois lados em relação ao tempo. À direita há um número fixo, e dá 0. À esquerda é um produto:
>
> $$
> \vec{a} \cdot \vec{v} + \vec{v} \cdot \vec{a} = 0
> $$
>
> Os dois pedaços são iguais:
>
> $$
> 2\,\vec{v} \cdot \vec{a} = 0 \quad \Rightarrow \quad \vec{v} \cdot \vec{a} = 0
> $$
>
> Produto escalar zero: são **perpendiculares**.
>
> Confira no círculo $\vec{r} = (\cos t, \sen t)$. $\vec{v} = (-\sen t, \cos t)$ e $\vec{a} = (-\cos t, -\sen t)$. O produto é $\sen t\cos t - \sen t\cos t = 0$.
>
> Em uma curva a 60 km/h fixos, você sente a força só para o lado, e não para a frente.

## Errou algum? Volte aqui

- **1, 2 e 6:** [Funções de várias variáveis](/conceitos/funcoes-de-varias-variaveis)
- **3, 7 e 14:** [Curvas de nível](/conceitos/curvas-de-nivel)
- **4, 10, 15 e 19:** [Superfícies mais comuns](/conceitos/superficies-mais-comuns)
- **5, 8, 11, 12, 16 e 17:** [Limites e continuidade em várias variáveis](/conceitos/limites-em-varias-variaveis)
- **9, 13, 18 e 20:** [Curvas paramétricas e funções vetoriais](/conceitos/curvas-parametricas-e-funcoes-vetoriais)
