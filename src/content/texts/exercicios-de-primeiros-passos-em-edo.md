> [!analogia] O mapa sem o caminho
>
> Uma equação diferencial é um mapa de setas: em cada lugar, ela diz **para onde ir**, mas não diz de onde você saiu. Com o ponto de partida, as setas mostram o caminho inteiro. Sem ele, há uma família de caminhos.

```figura
titulo: Siga as setas
plano: -0.3 5.3 -1.4 5.4
altura: 250
controle: p -1 5 1 0.5
leitura: começando em {p}, a curva vai para 2
direcoes neutro: 2-y 0.5
tracejado ambar: 0 2 5.3 2
curva verde: 2+(p-2)*exp(-x) 0 5.3
ponto verde: 0 p
```

## Um exercício feito do começo ao fim

Antes de resolver qualquer equação diferencial, aprenda a **conferir** uma solução. São duas perguntas: ela cumpre a equação? Ela passa pelo ponto de partida?

Mostre que $y = Ce^{2x} - 3$ resolve $y' = 2y + 6$. Depois ache a que tem $y(0) = 1$.

```conta
Conferir e achar o $C$
y' = 2Ce^{2x} | derive a função dada; o $-3$ é constante e some
2y + 6 = 2(Ce^{2x} - 3) + 6 | monte o outro lado, trocando $y$ pela função
= 2Ce^{2x} - 6 + 6 = 2Ce^{2x} | abra o parêntese: o 6 cancela
y' = 2y + 6 | os dois lados são iguais, para **qualquer** $C$
1 = Ce^0 - 3 = C - 3 | agora o ponto de partida: $x = 0$ e $y = 1$
C = 4 \;\Rightarrow\; y = 4e^{2x} - 3 | uma só das curvas da família passa por ali
```

Veja também o equilíbrio. $y' = 0$ pede $2y + 6 = 0$, ou $y = -3$. É a curva com $C = 0$. Como as outras têm $e^{2x}$, que cresce, elas fogem do $-3$: ele é instável.

## Fácil

**1.** Qual é a ordem de $y'' + 3(y')^4 = x^5$?

> [!resposta] Ver a resolução
>
> A ordem é a da **maior derivada** que aparece. Ache as derivadas da equação:
>
> $y''$ é a segunda derivada. $y'$ é a primeira.
>
> A maior é a segunda: **ordem 2**.
>
> O expoente 4 e o $x^5$ não contam. $(y')^4$ é a primeira derivada multiplicada por ela mesma, e não a quarta derivada, que se escreve $y^{(4)}$.

**2.** $y = x^2 + 1$ resolve $y' = 2x$, com $y(0) = 1$?

> [!resposta] Ver a resolução
>
> São duas perguntas.
>
> **Cumpre a equação?** Derive: $y = x^2 + 1$ dá $y' = 2x$. É o que se pede.
>
> **Passa pelo ponto de partida?** Ponha $x = 0$:
>
> $$
> y(0) = 0^2 + 1 = 1
> $$
>
> Também confere. **Sim**, é a solução.
>
> Compare com $y = x^2 + 5$: ela cumpre a equação, mas tem $y(0) = 5$. Falharia na segunda pergunta.

**3.** Resolva $y' = 6x^2$, com $y(1) = 5$.

> [!resposta] Ver a resolução
>
> O lado direito só tem $x$. Então é uma integral comum: que função tem derivada $6x^2$?
>
> $$
> y = 6 \cdot \frac{x^3}{3} + C = 2x^3 + C
> $$
>
> Use o ponto de partida, $x = 1$ e $y = 5$:
>
> $$
> 5 = 2 \cdot 1^3 + C \quad \Rightarrow \quad C = 3
> $$
>
> $$
> y = 2x^3 + 3
> $$
>
> Confira: $y' = 6x^2$, e $y(1) = 2 + 3 = 5$.

**4.** Em $y' = x - y$, qual é a inclinação em $(4, 1)$?

> [!resposta] Ver a resolução
>
> A equação já diz a inclinação em cada ponto. Troque $x = 4$ e $y = 1$:
>
> $$
> y' = 4 - 1 = 3
> $$
>
> A curva que passa por $(4, 1)$ sobe ali com inclinação **3**: anda 1 para a direita e sobe 3.
>
> Não foi preciso resolver nada. É assim que se desenha um campo de direções, um tracinho por ponto.

**5.** Quais são os equilíbrios de $y' = y(3 - y)$?

> [!resposta] Ver a resolução
>
> No equilíbrio, nada muda: $y' = 0$. Iguale o lado direito a zero:
>
> $$
> y(3 - y) = 0
> $$
>
> Um produto só é zero se um dos fatores é zero:
>
> $$
> y = 0 \quad \text{ou} \quad 3 - y = 0 \;\Rightarrow\; y = 3
> $$
>
> Os equilíbrios são **$y = 0$** e **$y = 3$**. Quem começa em um deles fica lá para sempre.

## Médio

**6.** Quais equilíbrios do exercício 5 são estáveis?

> [!resposta] Ver a resolução
>
> Veja o sinal de $y' = y(3 - y)$ em cada pedaço, com um número de teste.
>
> **Abaixo de 0**, com $y = -1$: $-1 \cdot 4 = -4$. Desce.
>
> **Entre 0 e 3**, com $y = 1$: $1 \cdot 2 = 2$. Sobe.
>
> **Acima de 3**, com $y = 4$: $4 \cdot (-1) = -4$. Desce.
>
> Junte em volta de cada um:
>
> **Em 0:** quem está acima sobe, quem está abaixo desce. Todos fogem. **Instável**.
>
> **Em 3:** quem está abaixo sobe, quem está acima desce. Todos vêm. **Estável**.

**7.** Para que valor de $k$ a função $y = e^{kx}$ resolve $y' + 4y = 0$?

> [!resposta] Ver a resolução
>
> Derive o palpite e ponha na equação. $y = e^{kx}$ dá $y' = ke^{kx}$:
>
> $$
> ke^{kx} + 4e^{kx} = 0
> $$
>
> Ponha $e^{kx}$ em evidência:
>
> $$
> (k + 4)e^{kx} = 0
> $$
>
> A exponencial nunca é zero. Então o parêntese tem de ser:
>
> $$
> k = -4
> $$
>
> Confira: $y = e^{-4x}$ tem $y' = -4e^{-4x}$, e $-4e^{-4x} + 4e^{-4x} = 0$.

**8.** Mostre que $y = Ce^{-x} + 2$ resolve $y' = 2 - y$, para qualquer $C$.

> [!resposta] Ver a resolução
>
> Calcule os dois lados separados e compare.
>
> **Esquerdo.** Derive: o 2 some, e a cadeia traz um $-1$.
>
> $$
> y' = -Ce^{-x}
> $$
>
> **Direito.** Troque $y$ pela função:
>
> $$
> 2 - y = 2 - (Ce^{-x} + 2) = -Ce^{-x}
> $$
>
> São **iguais**, sem que $C$ precise valer nada especial. Está mostrado.
>
> Cada $C$ é um ponto de partida: $y(0) = C + 2$. E como $e^{-x}$ vai a zero, todas as curvas chegam perto de 2.

**9.** Escreva como equação: “a velocidade com que o boato se espalha é proporcional ao número de quem sabe vezes o de quem não sabe”, em uma escola de 500.

> [!resposta] Ver a resolução
>
> Traduza aos poucos. Chame de $B$ quantas pessoas sabem.
>
> “A velocidade com que se espalha”: é a derivada, $B'$.
>
> “O número de quem sabe”: $B$.
>
> “O de quem não sabe”: são os outros, $500 - B$.
>
> “Proporcional a”: vezes uma constante $k$.
>
> $$
> B' = kB(500 - B)
> $$
>
> Confira nos extremos. Se ninguém sabe, $B = 0$ e $B' = 0$: não há quem conte. Se todos sabem, $B = 500$ e $B' = 0$: não há para quem contar. O meio é quando mais se espalha.

**10.** Na equação $y' = y^2$, uma solução pode cruzar a reta $y = 0$?

> [!resposta] Ver a resolução
>
> Primeiro, veja que a reta $y = 0$ também é solução: nela $y' = 0$, e $y^2 = 0$. Confere.
>
> Agora use a **unicidade**. Como $y^2$ e a derivada dela, $2y$, são contínuas, por cada ponto passa uma solução só.
>
> Se uma outra solução cruzasse a reta, pelo ponto de encontro passariam duas. Não pode.
>
> **Não cruza.** Quem começa positivo fica positivo para sempre, e quem começa negativo fica negativo.

## Difícil

**11.** Um tanque tem 100 L de água pura. Entram 2 L por minuto com 3 g de sal por litro, e sai o mesmo tanto da mistura. Escreva a equação do sal.

> [!resposta] Ver a resolução
>
> A regra de todo tanque: o que muda é o que **entra** menos o que **sai**. Chame de $S$ os gramas de sal.
>
> **Entra:** 2 litros por minuto, com 3 g em cada.
>
> $$
> 2 \cdot 3 = 6 \text{ g por minuto}
> $$
>
> **Sai:** também são 2 litros por minuto, mas da mistura. O volume continua em 100 L, então cada litro tem $\frac{S}{100}$ gramas.
>
> $$
> 2 \cdot \frac{S}{100} = \frac{S}{50}
> $$
>
> $$
> S' = 6 - \frac{S}{50} \qquad S(0) = 0
> $$
>
> O zero é porque a água começa pura.
>
> Confira pelo equilíbrio: $6 = \frac{S}{50}$ dá $S = 300$ g. São 3 g por litro, a mesma água que entra. Faz sentido.

**12.** Mostre que $y' = 3y^{\frac{2}{3}}$, com $y(0) = 0$, tem duas soluções. Que condição falhou?

> [!resposta] Ver a resolução
>
> **A primeira:** $y = 0$. A derivada é 0, e $3 \cdot 0^{2/3} = 0$. Confere, e passa por $(0, 0)$.
>
> **A segunda:** $y = x^3$. A derivada é $3x^2$. O outro lado:
>
> $$
> 3(x^3)^{2/3} = 3x^2
> $$
>
> São iguais, e $y(0) = 0$. Também confere.
>
> Duas soluções saindo do mesmo ponto: não há unicidade.
>
> **O que falhou?** O teorema pede que o lado direito tenha derivada em $y$ contínua perto do ponto:
>
> $$
> \frac{d}{dy}\left(3y^{2/3}\right) = 2y^{-1/3} = \frac{2}{y^{1/3}}
> $$
>
> Em $y = 0$, há uma divisão por zero: ela **explode**. A garantia não vale justo ali.

**13.** $y' = y - y^3$. Ache os equilíbrios e diga para onde vai quem começa em $0,1$ e em $-0,1$.

> [!resposta] Ver a resolução
>
> **Equilíbrios.** Fatore e iguale a zero:
>
> $$
> y - y^3 = y(1 - y^2) = 0 \quad \Rightarrow \quad y = 0, \; y = 1, \; y = -1
> $$
>
> **Começando em $0,1$:**
>
> $$
> y' = 0,1 - 0,001 = 0,099 > 0
> $$
>
> Sobe. Entre 0 e 1 a derivada é sempre positiva, e ele não pode cruzar o equilíbrio. Vai até **1**.
>
> **Começando em $-0,1$:**
>
> $$
> y' = -0,1 + 0,001 = -0,099 < 0
> $$
>
> Desce, e vai até **$-1$**.
>
> O zero é instável: um empurrãozinho decide o futuro. Os estáveis são $1$ e $-1$.

**14.** Ache a equação diferencial da família de círculos $x^2 + y^2 = C$.

> [!resposta] Ver a resolução
>
> A equação da família não pode ter $C$, que muda de um círculo para outro. Derive, e ele some:
>
> $$
> 2x + 2y \cdot y' = 0
> $$
>
> O $y^2$ virou $2y \cdot y'$ pela cadeia, porque $y$ depende de $x$.
>
> Isole:
>
> $$
> y' = -\frac{2x}{2y} = -\frac{x}{y}
> $$
>
> Confira no ponto $(3, 4)$: a inclinação é $-\frac{3}{4}$. O raio até lá tem inclinação $\frac{4}{3}$. Multiplicadas dão $-1$: a tangente é perpendicular ao raio, como em todo círculo.

**15.** E a família de curvas que cruza todos esses círculos em ângulo reto?

> [!resposta] Ver a resolução
>
> Duas retas são perpendiculares quando o produto das inclinações é $-1$. Os círculos têm $y' = -\frac{x}{y}$. **Inverta e troque o sinal:**
>
> $$
> y' = \frac{y}{x}
> $$
>
> **Resolva**, separando as letras:
>
> $$
> \frac{dy}{y} = \frac{dx}{x} \quad \Rightarrow \quad \ln\lvert y \rvert = \ln\lvert x \rvert + c
> $$
>
> Desfaça o logaritmo. A soma vira produto:
>
> $$
> y = Cx
> $$
>
> São as **retas que saem do centro**, mais a vertical. Faz sentido: são os raios.
>
> Confira: $y = Cx$ tem $y' = C$, e $\frac{y}{x} = C$.

## Muito difícil

**16.** Que curvas têm a tangente, em cada ponto, passando também por $(0, 1)$?

> [!resposta] Ver a resolução
>
> A tangente passa pelo ponto $(x, y)$ da curva e por $(0, 1)$. A inclinação dela é subida por distância:
>
> $$
> \frac{y - 1}{x - 0}
> $$
>
> Mas a inclinação da tangente é $y'$. Então:
>
> $$
> y' = \frac{y - 1}{x}
> $$
>
> Separe as letras e integre:
>
> $$
> \frac{dy}{y - 1} = \frac{dx}{x} \quad \Rightarrow \quad \ln\lvert y - 1 \rvert = \ln\lvert x \rvert + c
> $$
>
> Desfaça o logaritmo:
>
> $$
> y - 1 = Cx \quad \Rightarrow \quad y = 1 + Cx
> $$
>
> São as **retas** que passam por $(0, 1)$. Faz sentido: a tangente de uma reta é ela mesma.
>
> Confira: $y' = C$, e $\frac{y - 1}{x} = \frac{Cx}{x} = C$.

**17.** $y' = y^2$, $y(0) = 1$. Até que $x$ a solução existe?

> [!resposta] Ver a resolução
>
> Separe as letras:
>
> $$
> \frac{dy}{y^2} = dx
> $$
>
> Integre. A antiderivada de $y^{-2}$ é $-\frac{1}{y}$:
>
> $$
> -\frac{1}{y} = x + C
> $$
>
> O começo, $x = 0$ e $y = 1$: $-1 = C$. Então:
>
> $$
> -\frac{1}{y} = x - 1 \quad \Rightarrow \quad y = \frac{1}{1 - x}
> $$
>
> Em $x = 1$, o denominador zera, e $y$ vai para o infinito. A solução que começa em $x = 0$ só existe para **$x < 1$**.
>
> A equação não tem nada estranho, e mesmo assim a solução **explode** em tempo finito. Quanto maior $y$, mais rápido ele cresce, e isso se alimenta.
>
> Confira em $x = 0,5$: $y = 2$, $y' = \frac{1}{(0,5)^2} = 4$, e $y^2 = 4$.

**18.** Um aquecedor segue $y' = a - y^2$. Conforme $a$ passa de negativo a positivo, o que acontece com os equilíbrios?

> [!resposta] Ver a resolução
>
> Equilíbrio é $y' = 0$:
>
> $$
> a - y^2 = 0 \quad \Rightarrow \quad y^2 = a
> $$
>
> **Com $a < 0$:** um quadrado não pode ser negativo. **Nenhum** equilíbrio, e $y' < 0$ sempre: $y$ cai sem parar.
>
> **Com $a = 0$:** só $y = 0$. Como $y' = -y^2$ é negativo dos dois lados, quem vem de cima para no 0, e quem está embaixo foge. É meio estável.
>
> **Com $a > 0$:** dois, $\sqrt{a}$ e $-\sqrt{a}$. Entre eles $y'$ é positivo, e fora, negativo. Então $\sqrt{a}$ é **estável** e $-\sqrt{a}$, **instável**.
>
> Os equilíbrios **nascem em par**, no instante em que $a$ passa por zero. Isso se chama **bifurcação**.
>
> Confira com $a = 4$: em $y = 1$, $y' = 3$, sobe para 2. Em $y = 3$, $y' = -5$, desce para 2.

**19.** Sem resolver, mostre que a solução de $y' = \operatorname{sen}(y)$, com $y(0) = 1$, nunca passa de $\pi$.

> [!resposta] Ver a resolução
>
> Ache as soluções constantes: $\sen y = 0$ em $y = 0$ e em $y = \pi$. As duas são retas deitadas.
>
> **Use a unicidade.** O seno e a derivada dele são contínuos, então duas soluções nunca se tocam.
>
> A nossa começa em 1, que está entre $0$ e $\pi \approx 3,14$. Para passar de $\pi$, teria de encostar na reta $y = \pi$. **Não pode.**
>
> **Para onde ela vai?** Entre $0$ e $\pi$ o seno é positivo, então $y' > 0$: ela sobe sempre. Presa embaixo de $\pi$ e subindo, ela se aproxima dele sem chegar.
>
> Nada disso precisou da fórmula da solução.

**20.** Neva sem parar, no mesmo ritmo, desde antes do meio-dia. Um limpador sai às 12 h e anda 2 km na primeira hora e 1 km na segunda. A velocidade é inversamente proporcional à altura da neve. A que horas começou a nevar?

> [!resposta] Ver a resolução
>
> **As letras.** Chame de $T$ quantas horas antes do meio-dia começou a nevar. Às 12 h mais $t$, a neve já cai há $t + T$ horas, e a altura é proporcional a isso.
>
> **A velocidade** é inversa à altura:
>
> $$
> x' = \frac{k}{t + T}
> $$
>
> **A distância** é a integral, $k\ln(t + T)$, entre as duas horas.
>
> Primeira hora, $t$ de 0 a 1: $k\ln\frac{1 + T}{T} = 2$.
>
> Segunda hora, $t$ de 1 a 2: $k\ln\frac{2 + T}{1 + T} = 1$.
>
> **Compare.** A primeira é o dobro da segunda, e o dobro de um logaritmo é o do quadrado. O $k$ some:
>
> $$
> \frac{1 + T}{T} = \left(\frac{2 + T}{1 + T}\right)^2
> $$
>
> Multiplique em cruz: $(1 + T)^3 = T(2 + T)^2$. Abra os dois lados:
>
> $$
> 1 + 3T + 3T^2 + T^3 = 4T + 4T^2 + T^3
> $$
>
> $$
> T^2 + T - 1 = 0
> $$
>
> Bhaskara, ficando com a raiz positiva:
>
> $$
> T = \frac{-1 + \sqrt{5}}{2} \approx 0,618 \text{ h} \approx 37 \text{ min}
> $$
>
> Começou perto das **11h23**.
>
> Confira: $\frac{1,618}{0,618} \approx 2,618$ e $\left(\frac{2,618}{1,618}\right)^2 \approx 2,618$.

## Errou algum? Volte aqui

- **1, 2, 3, 7, 8, 9, 11, 14, 15, 16 e 20:** [O que é uma equação diferencial](/conceitos/o-que-e-uma-equacao-diferencial)
- **4, 5, 6, 13 e 18:** [Campo de direções](/conceitos/campo-de-direcoes)
- **10, 12, 17 e 19:** [Teorema de existência e unicidade](/conceitos/teorema-de-existencia-e-unicidade)
