> [!analogia] Separar as roupas
>
> Antes de lavar, você separa brancas e coloridas. Aqui: tudo o que tem $y$ de um lado, tudo o que tem $x$ do outro. Deu para separar? Integre os dois montes. Não deu? Aí sim, abra a caixa dos outros métodos.

## Um exercício feito do começo ao fim

Dois métodos resolvem quase toda a lista. Se dá para juntar os $y$ de um lado e os $x$ do outro, **separe**. Se não dá e a forma é $y' + p\,y = q$, use o **fator integrante**.

Resolva $y' = \dfrac{3x^2}{2y}$ com $y(0) = 2$, e depois $y' + 3y = e^{-x}$ com $y(0) = 2$.

```conta
Separando: $y' = \frac{3x^2}{2y}$
\frac{dy}{dx} = \frac{3x^2}{2y} | escreva a derivada como fração, para mover os pedaços
2y\, dy = 3x^2\, dx | multiplique em cruz: $y$ de um lado, $x$ do outro
y^2 = x^3 + C | integre os dois lados; uma constante só já serve
4 = 0 + C \;\Rightarrow\; C = 4 | use o começo: $x = 0$ e $y = 2$
y = \sqrt{x^3 + 4} | raiz positiva, porque $y(0) = 2$ é positivo
```

```conta
Fator integrante: $y' + 3y = e^{-x}$
\mu = e^{\int 3\, dx} = e^{3x} | o fator é $e$ elevado à integral do que acompanha o $y$
e^{3x}y' + 3e^{3x}y = e^{2x} | multiplique **tudo** por ele: $e^{3x} \cdot e^{-x} = e^{2x}$
(e^{3x}y)' = e^{2x} | o lado esquerdo virou a derivada de um produto
e^{3x}y = \frac{e^{2x}}{2} + C | integre os dois lados
y = \frac{e^{-x}}{2} + Ce^{-3x} | divida tudo por $e^{3x}$, inclusive o $C$
2 = \frac{1}{2} + C \;\Rightarrow\; C = \frac{3}{2} | use o começo
y = \frac{e^{-x} + 3e^{-3x}}{2} | a solução
```

Confira a segunda em $x = 0$. $y' = \frac{-1 - 9}{2} = -5$, e $y' + 3y = -5 + 6 = 1$, que é $e^0$.

## Fácil

**1.** $y' = 5y$, $y(0) = 2$

> [!resposta] Ver a resolução
>
> “A derivada é 5 vezes a própria função”: é o crescimento exponencial. Veja de onde vem, separando:
>
> $$
> \frac{dy}{y} = 5\, dx \quad \Rightarrow \quad \ln y = 5x + c
> $$
>
> Desfaça o logaritmo. A constante passa a multiplicar:
>
> $$
> y = Ce^{5x}
> $$
>
> O começo, $y(0) = 2$, dá $C = 2$:
>
> $$
> y = 2e^{5x}
> $$
>
> Confira: $y' = 10e^{5x}$, que é $5 \cdot 2e^{5x}$.

**2.** $y' = \dfrac{x}{y}$, $y(0) = 3$

> [!resposta] Ver a resolução
>
> Separe, multiplicando em cruz:
>
> $$
> y\, dy = x\, dx
> $$
>
> Integre os dois lados:
>
> $$
> \frac{y^2}{2} = \frac{x^2}{2} + C
> $$
>
> Multiplique por 2. O dobro de uma constante continua constante:
>
> $$
> y^2 = x^2 + K
> $$
>
> O começo, $x = 0$ e $y = 3$: $9 = K$.
>
> $$
> y = \sqrt{x^2 + 9}
> $$
>
> A raiz é a positiva porque $y(0)$ é positivo.
>
> Confira em $x = 4$: $y = 5$, e a derivada é $\frac{x}{\sqrt{x^2 + 9}} = \frac{4}{5}$, que é $\frac{x}{y}$.

**3.** Um remédio cai pela metade a cada 6 horas. Quanto sobra de 80 mg depois de 18 horas?

> [!resposta] Ver a resolução
>
> Quantas vezes 6 horas cabem em 18?
>
> $$
> 18 \div 6 = 3
> $$
>
> São três cortes pela metade:
>
> $$
> 80 \to 40 \to 20 \to 10
> $$
>
> Sobram **10 mg**.
>
> Em uma conta só: $80 \cdot \left(\frac{1}{2}\right)^3 = \frac{80}{8} = 10$.

**4.** $y' = 2xy$, $y(0) = 1$

> [!resposta] Ver a resolução
>
> Separe: divida por $y$.
>
> $$
> \frac{dy}{y} = 2x\, dx
> $$
>
> Integre:
>
> $$
> \ln y = x^2 + C
> $$
>
> O começo, $y(0) = 1$: $\ln 1 = 0$, então $C = 0$. Desfaça o logaritmo:
>
> $$
> y = e^{x^2}
> $$
>
> Confira pela cadeia: $y' = 2x\,e^{x^2} = 2xy$.

**5.** $P' = 0,2P\left(1 - \dfrac{P}{1000}\right)$. Para onde vai a população, a longo prazo?

> [!resposta] Ver a resolução
>
> Olhe onde a população para de mudar: $P' = 0$.
>
> $$
> 0,2P\left(1 - \frac{P}{1000}\right) = 0 \quad \Rightarrow \quad P = 0 \;\text{ ou }\; P = 1000
> $$
>
> Agora o sinal entre eles e além:
>
> **Entre 0 e 1000**, o parêntese é positivo: cresce.
>
> **Acima de 1000**, é negativo: diminui.
>
> Dos dois lados ela vai para **1000**, a capacidade do lugar, começando de qualquer valor positivo.
>
> Confira com $P = 500$: $P' = 0,2 \cdot 500 \cdot 0,5 = 50$ por ano, subindo. Com $P = 1200$: $240 \cdot (-0,2) = -48$, descendo.

## Médio

**6.** $y' + 2y = 6$, $y(0) = 0$

> [!resposta] Ver a resolução
>
> Forma $y' + py = q$, com $p = 2$. O fator integrante é $e^{\int 2\, dx} = e^{2x}$. Multiplique tudo:
>
> $$
> e^{2x}y' + 2e^{2x}y = 6e^{2x}
> $$
>
> O lado esquerdo é a derivada do produto $e^{2x}y$. Foi para isso que o fator serviu:
>
> $$
> (e^{2x}y)' = 6e^{2x}
> $$
>
> Integre:
>
> $$
> e^{2x}y = 3e^{2x} + C
> $$
>
> Divida por $e^{2x}$:
>
> $$
> y = 3 + Ce^{-2x}
> $$
>
> O começo, $y(0) = 0$: $0 = 3 + C$, então $C = -3$.
>
> $$
> y = 3 - 3e^{-2x}
> $$
>
> Confira: $y' = 6e^{-2x}$, e $6e^{-2x} + 2(3 - 3e^{-2x}) = 6$.

**7.** $y' + \dfrac{y}{x} = x$, para $x > 0$

> [!resposta] Ver a resolução
>
> Aqui $p = \frac{1}{x}$. O fator:
>
> $$
> e^{\int \frac{1}{x}\, dx} = e^{\ln x} = x
> $$
>
> Multiplique tudo por $x$:
>
> $$
> xy' + y = x^2
> $$
>
> O lado esquerdo é a derivada de $xy$:
>
> $$
> (xy)' = x^2 \quad \Rightarrow \quad xy = \frac{x^3}{3} + C
> $$
>
> Divida por $x$, inclusive a constante:
>
> $$
> y = \frac{x^2}{3} + \frac{C}{x}
> $$
>
> Confira: $y' = \frac{2x}{3} - \frac{C}{x^2}$ e $\frac{y}{x} = \frac{x}{3} + \frac{C}{x^2}$. Somam $x$.

**8.** Um café a 90 °C esfria em uma sala a 20 °C e chega a 60 °C em 10 min. Qual é a temperatura aos 20 min?

> [!resposta] Ver a resolução
>
> Na lei de Newton, o que cai em proporção fixa é a **diferença** para a sala, e não a temperatura.
>
> No começo: $90 - 20 = 70$. Aos 10 min: $60 - 20 = 40$.
>
> O fator de 10 minutos:
>
> $$
> \frac{40}{70} = \frac{4}{7}
> $$
>
> Mais 10 minutos, o mesmo fator de novo:
>
> $$
> 40 \cdot \frac{4}{7} = \frac{160}{7} \approx 22,9
> $$
>
> Essa é a diferença. Some a sala:
>
> $$
> 20 + 22,9 = 42,9 \text{ °C}
> $$
>
> Nos primeiros 10 minutos caiu 30 graus, e nos outros 10, só 17. Quanto mais perto da sala, mais devagar.

**9.** $(2xy + 1)\, dx + (x^2 + 3y^2)\, dy = 0$

> [!resposta] Ver a resolução
>
> Chame $M = 2xy + 1$, que acompanha o $dx$, e $N = x^2 + 3y^2$, que acompanha o $dy$. Teste as cruzadas:
>
> $$
> M_y = 2x \qquad N_x = 2x
> $$
>
> São iguais: é **exata**. Existe um potencial $f$ com $f_x = M$ e $f_y = N$, e a equação diz que $f$ não muda.
>
> **Integre $M$ em $x$:**
>
> $$
> f = x^2y + x + g(y)
> $$
>
> **Derive em $y$** e compare com $N$:
>
> $$
> x^2 + g'(y) = x^2 + 3y^2 \quad \Rightarrow \quad g = y^3
> $$
>
> A solução é $f$ igual a uma constante:
>
> $$
> x^2y + x + y^3 = C
> $$
>
> Confira derivando: em $x$, $2xy + 1$. Em $y$, $x^2 + 3y^2$.

**10.** Resolva o tanque de sal: $S' = 6 - \dfrac{S}{50}$, $S(0) = 0$. Quanto sal há em 50 min?

> [!resposta] Ver a resolução
>
> Passe o $S$ para a esquerda: $S' + \frac{S}{50} = 6$. O fator é $e^{t/50}$:
>
> $$
> \left(e^{t/50}S\right)' = 6e^{t/50}
> $$
>
> Integre. Dividir por $\frac{1}{50}$ é multiplicar por 50:
>
> $$
> e^{t/50}S = 300e^{t/50} + C
> $$
>
> $$
> S = 300 + Ce^{-t/50}
> $$
>
> O começo, $S(0) = 0$: $C = -300$.
>
> $$
> S = 300\left(1 - e^{-t/50}\right)
> $$
>
> Em 50 minutos o expoente é $-1$:
>
> $$
> S(50) = 300(1 - e^{-1}) \approx 300 \cdot 0,632 \approx 190 \text{ g}
> $$
>
> Confira: o limite é 300 g, que é o equilíbrio de $6 = \frac{S}{50}$. Aos 50 min já está em 63% dele.

## Difícil

**11.** $y' = y - xy^2$. Use $u = \dfrac{1}{y}$ (Bernoulli).

> [!resposta] Ver a resolução
>
> O $y^2$ impede de usar o fator integrante. A troca $u = \frac{1}{y}$ resolve isso.
>
> **A derivada de $u$**, pela cadeia:
>
> $$
> u' = -\frac{y'}{y^2}
> $$
>
> Troque $y'$ por $y - xy^2$ e divida termo a termo:
>
> $$
> u' = -\frac{y - xy^2}{y^2} = -\frac{1}{y} + x = -u + x
> $$
>
> Agora é linear:
>
> $$
> u' + u = x
> $$
>
> **Fator $e^x$:** $(e^xu)' = xe^x$. Por partes, $\int xe^x\, dx = (x - 1)e^x + C$. Divida por $e^x$:
>
> $$
> u = x - 1 + Ce^{-x}
> $$
>
> **Volte:** $y = \frac{1}{u}$.
>
> $$
> y = \frac{1}{x - 1 + Ce^{-x}}
> $$
>
> Há também a solução $y = 0$, perdida ao dividir por $y^2$.
>
> Confira o passo do meio: $u' = 1 - Ce^{-x}$, e $u' + u = x$.

**12.** Um osso tem 30% do carbono-14 original. A meia-vida é 5.730 anos. Que idade ele tem?

> [!resposta] Ver a resolução
>
> A cada 5.730 anos a quantidade cai pela metade. Em $t$ anos são $\frac{t}{5730}$ metades. Sobraram 30%:
>
> $$
> 0,5^{t/5730} = 0,3
> $$
>
> O $t$ está no expoente. Tire o logaritmo dos dois lados, e o expoente desce:
>
> $$
> \frac{t}{5730} \cdot \ln 0,5 = \ln 0,3
> $$
>
> Isole:
>
> $$
> t = 5730 \cdot \frac{\ln 0,3}{\ln 0,5} = 5730 \cdot \frac{-1,204}{-0,693}
> $$
>
> $$
> t \approx 5730 \cdot 1,737 \approx 9.950 \text{ anos}
> $$
>
> Confira: duas metades, 25%, seriam 11.460 anos. Como sobrou um pouco mais, 30%, a idade é um pouco menor.

**13.** Uma dívida de R\$ 10.000 rende juros contínuos de 12% ao ano. Você paga R\$ 2.400 por ano, sem parar. Quando acaba?

> [!resposta] Ver a resolução
>
> A dívida **cresce** com os juros e **cai** com o pagamento:
>
> $$
> D' = 0,12D - 2400
> $$
>
> **O equilíbrio:** $0,12D = 2400$ dá $D = 20.000$. É a dívida em que o pagamento só cobre os juros. A sua é menor, então ela cai.
>
> **A diferença** para o equilíbrio cresce em exponencial, com taxa $0,12$. No começo ela é $10.000 - 20.000 = -10.000$:
>
> $$
> D = 20000 - 10000e^{0,12t}
> $$
>
> **Quando zera?**
>
> $$
> 10000e^{0,12t} = 20000 \quad \Rightarrow \quad e^{0,12t} = 2
> $$
>
> $$
> t = \frac{\ln 2}{0,12} \approx \frac{0,693}{0,12} \approx 5,8 \text{ anos}
> $$
>
> Confira o total: $5,8 \cdot 2400 \approx 13.900$ reais. São os 10 mil da dívida e 3,9 mil de juros.

**14.** $y' = \dfrac{x + y}{x}$, $y(1) = 2$

> [!resposta] Ver a resolução
>
> Divida a fração em duas:
>
> $$
> y' = 1 + \frac{y}{x}
> $$
>
> Tudo depende de $\frac{y}{x}$. Dê um nome: $v = \frac{y}{x}$, ou $y = vx$. Pela regra do produto, $y' = v + xv'$. Troque:
>
> $$
> v + xv' = 1 + v
> $$
>
> O $v$ cancela:
>
> $$
> xv' = 1 \quad \Rightarrow \quad v' = \frac{1}{x} \quad \Rightarrow \quad v = \ln x + C
> $$
>
> Volte para $y = vx$:
>
> $$
> y = x\ln x + Cx
> $$
>
> O começo, $y(1) = 2$: $0 + C = 2$.
>
> $$
> y = x\ln x + 2x
> $$
>
> Confira: $y' = \ln x + 1 + 2$, e $1 + \frac{y}{x} = 1 + \ln x + 2$.

**15.** Um peixe segue $P' = P\left(1 - \dfrac{P}{100}\right) - h$, em toneladas por ano. Qual é a maior pesca $h$ que não acaba com a espécie?

> [!resposta] Ver a resolução
>
> Sem pesca, os peixes crescem $P - \frac{P^2}{100}$ por ano. Dá para pescar isso sem diminuir a população. Procure o **maior** crescimento possível.
>
> Derive em $P$ e iguale a zero:
>
> $$
> 1 - \frac{2P}{100} = 0 \quad \Rightarrow \quad P = 50
> $$
>
> $$
> 50 - \frac{2500}{100} = 50 - 25 = 25
> $$
>
> A maior pesca é **25 toneladas** por ano.
>
> Pescando mais que isso, $P' < 0$ em qualquer população: a espécie some.
>
> E 25 exatas já são perigosas. Com $P = 50$ fica parado, mas abaixo disso o crescimento é menor que 25, e a população cai até acabar. Um ano ruim pode empurrar para lá.
>
> Confira com $h = 21$: $P - \frac{P^2}{100} = 21$ dá $P = 30$ e $P = 70$. O de 70 é estável, com folga.

## Muito difícil

**16.** Resolva $y' = (x + y)^2$, $y(0) = 0$.

> [!resposta] Ver a resolução
>
> O $x$ e o $y$ estão grudados. Dê um nome à soma: $u = x + y$. Derive:
>
> $$
> u' = 1 + y' = 1 + u^2
> $$
>
> Agora separa:
>
> $$
> \frac{du}{1 + u^2} = dx
> $$
>
> Integre. À esquerda é o arco tangente:
>
> $$
> \arctg u = x + c
> $$
>
> No começo, $u = 0 + 0 = 0$, e $\arctg 0 = 0$, então $c = 0$:
>
> $$
> u = \tg x
> $$
>
> Volte: $y = u - x$.
>
> $$
> y = \tg x - x
> $$
>
> Vale até $x = \frac{\pi}{2}$, em que a tangente explode.
>
> Confira: $y' = \frac{1}{\cos^2 x} - 1 = \tg^2 x$, e $(x + y)^2 = \tg^2 x$.

**17.** Ache as curvas que cruzam todas as parábolas $y = Cx^2$ em ângulo reto.

> [!resposta] Ver a resolução
>
> **A inclinação das parábolas.** $y = Cx^2$ tem $y' = 2Cx$. Mas $C$ muda de uma para outra. Elimine: $C = \frac{y}{x^2}$.
>
> $$
> y' = 2 \cdot \frac{y}{x^2} \cdot x = \frac{2y}{x}
> $$
>
> **A perpendicular.** Inverta e troque o sinal:
>
> $$
> y' = -\frac{x}{2y}
> $$
>
> **Separe e integre:**
>
> $$
> 2y\, dy = -x\, dx \quad \Rightarrow \quad y^2 = -\frac{x^2}{2} + c
> $$
>
> Multiplique por 2 e junte as letras:
>
> $$
> x^2 + 2y^2 = K
> $$
>
> São **elipses** com centro na origem.
>
> Confira em $(1, 1)$: a parábola $y = x^2$ tem inclinação 2, e a elipse, $-\frac{1}{2}$. O produto é $-1$.

**18.** Um tanque cilíndrico tem um furo embaixo, e a água sai com velocidade proporcional a $\sqrt{h}$. Ele leva 10 minutos para cair de 100 cm a 25 cm. Quanto falta para esvaziar?

> [!resposta] Ver a resolução
>
> A altura cai com ritmo proporcional à raiz dela:
>
> $$
> h' = -k\sqrt{h}
> $$
>
> Separe e integre:
>
> $$
> \frac{dh}{\sqrt{h}} = -k\, dt \quad \Rightarrow \quad 2\sqrt{h} = -kt + c
> $$
>
> No começo, $h = 100$ e $\sqrt{h} = 10$:
>
> $$
> \sqrt{h} = 10 - \frac{k}{2}t
> $$
>
> É a **raiz** da altura que desce em linha reta.
>
> Em 10 minutos, $\sqrt{h}$ foi de 10 para $\sqrt{25} = 5$. Perdeu 5.
>
> Para esvaziar, falta ir de 5 a 0. São mais 5, no mesmo ritmo: **10 minutos**.
>
> O último quarto da água demora tanto quanto os três primeiros, porque com pouca altura a pressão é pequena.
>
> Confira: $\frac{k}{2} = 0,5$, e em $t = 20$, $\sqrt{h} = 10 - 10 = 0$.

**19.** Um paraquedista de 80 kg cai com freio do ar $cv^2$ e chega a 50 m/s no máximo. Quanto tempo leva até 25 m/s? Use $g = 10$.

> [!resposta] Ver a resolução
>
> **A equação.** O peso puxa, e o ar segura: $mv' = mg - cv^2$.
>
> Na velocidade máxima, $V = 50$, não há mais aceleração: $cV^2 = mg$, então $c = \frac{mg}{V^2}$. Troque e divida por $m$:
>
> $$
> v' = g\left(1 - \frac{v^2}{V^2}\right)
> $$
>
> A massa sumiu.
>
> **Separe:**
>
> $$
> g\, dt = \frac{V^2}{V^2 - v^2}\, dv
> $$
>
> **Frações parciais**, com $V^2 - v^2 = (V - v)(V + v)$:
>
> $$
> \frac{V^2}{V^2 - v^2} = \frac{V}{2}\left(\frac{1}{V - v} + \frac{1}{V + v}\right)
> $$
>
> **Integre** a partir do repouso, $v = 0$:
>
> $$
> t = \frac{V}{2g}\ln\frac{V + v}{V - v}
> $$
>
> **Números:**
>
> $$
> t = \frac{50}{20}\ln\frac{75}{25} = 2,5 \cdot \ln 3 \approx 2,75 \text{ s}
> $$
>
> Confira: sem ar seriam $\frac{25}{10} = 2,5$ s. Com ar demora um pouco mais.

**20.** Um corpo é achado às 22 h com 30 °C, em uma sala a 20 °C. Às 23 h, tem 28 °C. Vivo, tinha 37 °C. A que horas morreu?

> [!resposta] Ver a resolução
>
> Trabalhe com a **diferença** para a sala de 20 °C.
>
> Às 22 h: $30 - 20 = 10$. Às 23 h: $28 - 20 = 8$.
>
> Em uma hora ela é multiplicada por:
>
> $$
> \frac{8}{10} = 0,8
> $$
>
> Na hora da morte, a diferença era $37 - 20 = 17$. Chame de $t$ as horas entre a morte e as 22 h:
>
> $$
> 17 \cdot 0,8^t = 10
> $$
>
> Divida por 17 e inverta os dois lados, com $\frac{1}{0,8} = 1,25$:
>
> $$
> 1,25^t = 1,7
> $$
>
> Tire o logaritmo:
>
> $$
> t = \frac{\ln 1,7}{\ln 1,25} \approx \frac{0,531}{0,223} \approx 2,38 \text{ h}
> $$
>
> São 2 horas e 23 minutos antes das 22 h: perto das **19h37**.
>
> Confira: $17 \cdot 0,8 = 13,6$ e $13,6 \cdot 0,8 \approx 10,9$. Em duas horas ainda não chegou a 10, e em três passa. Está entre elas.

## Errou algum? Volte aqui

- **1, 3, 8, 12, 13 e 20:** [Crescimento e decaimento exponencial](/conceitos/crescimento-e-decaimento-exponencial)
- **2, 4, 17, 18 e 19:** [Equações separáveis](/conceitos/equacoes-separaveis)
- **5 e 15:** [Equação logística: crescimento com limite](/conceitos/equacao-logistica)
- **6, 7 e 10:** [Equações lineares de primeira ordem e o fator integrante](/conceitos/equacoes-lineares-de-primeira-ordem)
- **9:** [Equações exatas](/conceitos/equacoes-exatas)
- **11, 14 e 16:** [Substituições: homogêneas e Bernoulli](/conceitos/substituicoes-em-equacoes-diferenciais)
