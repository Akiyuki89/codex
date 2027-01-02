> [!analogia] Três irmãs
>
> Elipse, hipérbole e parábola são irmãs: todas saem de cortar um cone. A elipse **fecha**. A parábola **quase** fecha, só que nunca. A hipérbole **desistiu** e tem dois pedaços. Olhe os sinais dos quadrados e você sabe qual irmã chegou.

```figura
titulo: A soma não muda
plano: -5.8 5.8 -3.8 3.8
altura: 260
controle: t 0 360 60 10
leitura: {5-4*cos(t*pi/180)} + {5+4*cos(t*pi/180)} = 10
parametrica verde: 5*cos(t) 3*sen(t) 0 2*pi
segmento ambar: 4 0 5*cos(t*pi/180) 3*sen(t*pi/180)
segmento lilas: -4 0 5*cos(t*pi/180) 3*sen(t*pi/180)
ponto ambar: 4 0
ponto lilas: -4 0
ponto verde: 5*cos(t*pi/180) 3*sen(t*pi/180)
```

## Um exercício feito do começo ao fim

Para ler uma cônica, primeiro deixe o lado direito igual a 1. Depois os números embaixo dos quadrados contam o resto. Atenção a uma troca: na elipse, $c^2$ é a **diferença**. Na hipérbole, é a **soma**.

Ache os focos e a excentricidade de $25x^2 + 169y^2 = 4225$ e de $9x^2 - 16y^2 = 144$.

```conta
A elipse
\frac{x^2}{169} + \frac{y^2}{25} = 1 | divida tudo por 4225: $\frac{4225}{25} = 169$ e $\frac{4225}{169} = 25$
a = 13, \quad b = 5 | raízes dos números: vai até 13 para os lados e 5 para cima
c^2 = 169 - 25 = 144 | na elipse, o foco fica **dentro**: subtraia
c = 12: \; \text{focos } (\pm 12, 0) | ficam no eixo do número maior, o do $x$
e = \frac{c}{a} = \frac{12}{13} \approx 0,92 | perto de 1: é bem achatada
```

```conta
A hipérbole
\frac{x^2}{16} - \frac{y^2}{9} = 1 | divida tudo por 144
a = 4, \quad b = 3 | o $x^2$ é o positivo: abre para os lados, a partir de $\pm 4$
c^2 = 16 + 9 = 25 | na hipérbole, o foco fica **além** da ponta: some
c = 5: \; \text{focos } (\pm 5, 0) | mais longe do centro que as pontas
e = \frac{5}{4} = 1,25 | maior que 1, como em toda hipérbole
```

Confira a elipse pela definição. No ponto $(0, 5)$, a distância até cada foco é $\sqrt{144 + 25} = 13$. A soma é $26$, que é $2a$.

## Fácil

**1.** Até onde vai $\frac{x^2}{36} + \frac{y^2}{9} = 1$ para os lados e para cima?

> [!resposta] Ver a resolução
>
> Veja até onde cada letra pode ir, com a outra em zero.
>
> **Para os lados**, $y = 0$:
>
> $$
> \frac{x^2}{36} = 1 \quad \Rightarrow \quad x = \pm 6
> $$
>
> **Para cima e para baixo**, $x = 0$:
>
> $$
> \frac{y^2}{9} = 1 \quad \Rightarrow \quad y = \pm 3
> $$
>
> Vai até **6** para os lados e **3** para cima. São as raízes dos números de baixo, e não os próprios números.

**2.** $\frac{x^2}{4} - \frac{y^2}{9} = 1$ é elipse ou hipérbole? Abre para onde?

> [!resposta] Ver a resolução
>
> Olhe os sinais dos quadrados: um é positivo, e o outro, negativo. Sinais diferentes: **hipérbole**.
>
> **Para onde abre?** Para o lado da letra positiva, que é o $x$: abre para os **lados**.
>
> Confira: com $y = 0$, $x = \pm 2$, e há pontos. Com $x = 0$, $-\frac{y^2}{9} = 1$ não tem solução. A curva não cruza o eixo $y$.

**3.** Onde fica o foco de $y^2 = 12x$?

> [!resposta] Ver a resolução
>
> A forma padrão da parábola deitada é $y^2 = 4px$, com foco em $(p, 0)$. Compare:
>
> $$
> 4p = 12 \quad \Rightarrow \quad p = 3
> $$
>
> O foco é **$(3, 0)$**. A diretriz fica do outro lado, em $x = -3$.
>
> Confira com um ponto da curva, $(3, 6)$: até o foco, 6. Até a diretriz, $3 + 3 = 6$.

**4.** Uma cônica tem $e = 1$. Qual é? E com $e = 0,3$?

> [!resposta] Ver a resolução
>
> A excentricidade diz qual é a irmã:
>
> $e = 0$: círculo. Entre 0 e 1: elipse. $e = 1$: parábola. Maior que 1: hipérbole.
>
> **$e = 1$:** **parábola**, bem na fronteira.
>
> **$e = 0,3$:** está entre 0 e 1, então é **elipse**. Como é perto de 0, é quase redonda.

**5.** Quais são as assíntotas de $\frac{x^2}{9} - \frac{y^2}{16} = 1$?

> [!resposta] Ver a resolução
>
> Muito longe do centro, o 1 da direita não faz mais diferença. Troque-o por 0:
>
> $$
> \frac{x^2}{9} - \frac{y^2}{16} = 0 \quad \Rightarrow \quad y^2 = \frac{16}{9}x^2
> $$
>
> Tire a raiz:
>
> $$
> y = \pm\frac{4}{3}x
> $$
>
> São as duas **assíntotas**.
>
> O número do $y$ vai em cima e o do $x$, embaixo: $\frac{b}{a} = \frac{4}{3}$.
>
> Confira longe, em $x = 30$: a curva dá $y = 4\sqrt{100 - 1} \approx 39,8$, e a reta, 40.

## Médio

**6.** Ache os focos de $\frac{x^2}{100} + \frac{y^2}{64} = 1$ e a excentricidade.

> [!resposta] Ver a resolução
>
> Na elipse, $a^2$ é o maior número: $a^2 = 100$ e $b^2 = 64$.
>
> $$
> c^2 = a^2 - b^2 = 100 - 64 = 36 \quad \Rightarrow \quad c = 6
> $$
>
> O maior está no $x$, então os focos estão nesse eixo: **$(\pm 6, 0)$**.
>
> **A excentricidade:**
>
> $$
> e = \frac{c}{a} = \frac{6}{10} = 0,6
> $$
>
> Confira: na ponta de cima, $(0, 8)$, a distância a cada foco é $\sqrt{36 + 64} = 10$. Somam 20, que é $2a$.

**7.** Ache os focos de $\frac{y^2}{144} - \frac{x^2}{25} = 1$.

> [!resposta] Ver a resolução
>
> Na hipérbole, os focos ficam **além** das pontas. Por isso se soma:
>
> $$
> c^2 = 144 + 25 = 169 \quad \Rightarrow \quad c = 13
> $$
>
> O $y^2$ é o positivo: a curva abre para cima e para baixo, e os focos ficam no eixo $y$:
>
> $$
> (0, 13) \quad \text{e} \quad (0, -13)
> $$
>
> Confira: as pontas estão em $(0, \pm 12)$, porque $\sqrt{144} = 12$. O foco, em 13, fica depois delas.

**8.** Escreva a elipse com focos $(\pm 3, 0)$ que passa por $(5, 0)$.

> [!resposta] Ver a resolução
>
> **O que se sabe.** Focos a 3 do centro: $c = 3$. Eles estão no eixo $x$, e a curva passa por $(5, 0)$, no mesmo eixo. Essa é a ponta: $a = 5$.
>
> **Falta o $b$:**
>
> $$
> b^2 = a^2 - c^2 = 25 - 9 = 16
> $$
>
> **Monte**, com o maior número embaixo do $x$:
>
> $$
> \frac{x^2}{25} + \frac{y^2}{16} = 1
> $$
>
> Confira: em $(5, 0)$, $\frac{25}{25} = 1$. As distâncias aos focos são 2 e 8, e somam 10.

**9.** Escreva a parábola com foco $(0, -2)$ e diretriz $y = 2$.

> [!resposta] Ver a resolução
>
> O vértice fica no meio, entre o foco e a diretriz. Entre $y = -2$ e $y = 2$, é a origem.
>
> **Para onde abre?** Para o lado do foco, que está embaixo.
>
> **O $p$** é a distância do vértice ao foco: 2.
>
> Para uma parábola que abre para baixo, a forma é $x^2 = -4py$:
>
> $$
> x^2 = -8y
> $$
>
> Confira com $(4, -2)$, que está na curva, porque $16 = 16$. Até o foco: 4. Até a diretriz: $2 + 2 = 4$.

**10.** Coloque $9x^2 + 4y^2 = 36$ na forma padrão. Os focos ficam em que eixo?

> [!resposta] Ver a resolução
>
> Divida tudo por 36, para o lado direito virar 1:
>
> $$
> \frac{9x^2}{36} + \frac{4y^2}{36} = 1 \quad \Rightarrow \quad \frac{x^2}{4} + \frac{y^2}{9} = 1
> $$
>
> O **maior** número está embaixo do $y$. Então a elipse é comprida em pé, e os focos ficam no eixo **vertical**.
>
> $$
> c^2 = 9 - 4 = 5 \quad \Rightarrow \quad c = \sqrt{5}
> $$
>
> Focos em **$(0, \pm\sqrt{5})$**, com $\sqrt{5} \approx 2,24$.
>
> Confira: eles têm de ficar antes da ponta, que está em 3. Ficam.

## Difícil

**11.** Um túnel tem a forma de meia elipse, com 12 m de largura e 4 m de altura no meio. Um caminhão de 4 m de largura e 3,6 m de altura passa pelo centro?

> [!resposta] Ver a resolução
>
> **A elipse.** A largura é 12, então vai até 6 para cada lado. A altura é 4:
>
> $$
> \frac{x^2}{36} + \frac{y^2}{16} = 1
> $$
>
> **O ponto perigoso.** O caminhão é mais alto que o túnel nas bordas, e o que bate primeiro é o **canto** de cima. Passando pelo centro, com 4 m de largura, o canto está em $x = 2$.
>
> **A altura do túnel ali:**
>
> $$
> \frac{y^2}{16} = 1 - \frac{4}{36} = \frac{8}{9}
> $$
>
> $$
> y = 4\sqrt{\frac{8}{9}} \approx 3,77 \text{ m}
> $$
>
> O caminhão tem 3,60 m. **Passa**, com uns 17 cm de folga.
>
> Se ele andasse 1 m fora do centro, o canto iria para $x = 3$, com altura $4\sqrt{0,75} \approx 3,46$ m. Bateria.

**12.** Uma antena parabólica tem 2 m de largura e 25 cm de fundo. Onde fica o receptor?

> [!resposta] Ver a resolução
>
> Ponha o fundo da antena na origem, virada para cima: $x^2 = 4py$. O receptor fica no foco, à altura $p$.
>
> **Um ponto da borda.** A largura é 2 m, então a borda está a 1 m do centro. O fundo é 25 cm: a borda está à altura $0,25$. Ponto $(1;\ 0,25)$.
>
> **Ponha na equação:**
>
> $$
> 1^2 = 4p \cdot 0,25 \quad \Rightarrow \quad 1 = p
> $$
>
> O receptor fica a **1 m** do fundo, bem acima da borda do prato, que está a 25 cm.
>
> Confira pela definição: da borda até o foco, $\sqrt{1 + 0,75^2} = 1,25$. Da borda até a diretriz, $0,25 + 1 = 1,25$.

**13.** Duas estações ouvem um trovão com 2 s de diferença e estão a 2 km uma da outra. O som faz 340 m/s. Em que curva está o raio?

> [!resposta] Ver a resolução
>
> As duas ouviram o mesmo trovão. Uma estava mais longe, e o som demorou 2 s a mais:
>
> $$
> 2 \cdot 340 = 680 \text{ m}
> $$
>
> Não se sabe a distância até cada uma, mas a **diferença** é fixa. Isso é a definição de **hipérbole**, com focos nas estações.
>
> **Os números.** A diferença é $2a$: $a = 340$ m.
>
> A distância entre os focos é $2c = 2000$: $c = 1000$ m.
>
> $$
> b = \sqrt{c^2 - a^2} = \sqrt{1000000 - 115600} \approx 940 \text{ m}
> $$
>
> O raio caiu em algum ponto do ramo mais perto da estação que ouviu primeiro.
>
> Com uma terceira estação, há outra hipérbole, e o cruzamento dá o lugar. O GPS usa uma ideia parecida.

**14.** Prove que, na elipse, o foco e a ponta do eixo menor ficam a uma distância $a$.

> [!resposta] Ver a resolução
>
> **A definição.** Em qualquer ponto da elipse, as distâncias aos dois focos somam $2a$.
>
> **O ponto especial.** A ponta do eixo menor, $(0, b)$, está bem no meio dos focos. Por simetria, as duas distâncias são **iguais**:
>
> $$
> d + d = 2a \quad \Rightarrow \quad d = a
> $$
>
> Está provado.
>
> **O que isso dá de brinde.** O centro, o foco e essa ponta formam um triângulo retângulo, com catetos $b$ e $c$ e hipotenusa $a$:
>
> $$
> a^2 = b^2 + c^2
> $$
>
> É daí que vem a fórmula do foco.
>
> Confira com $a = 5$, $b = 3$ e $c = 4$: da ponta $(0, 3)$ ao foco $(4, 0)$ são 5.

**15.** Dobre uma folha: marque um ponto $F$ dentro de um círculo e dobre a borda até encostar em $F$, muitas vezes. Que curva aparece?

> [!resposta] Ver a resolução
>
> Chame de $O$ o centro do círculo, de $R$ o raio e de $P$ o ponto da borda que encosta em $F$.
>
> **O que é a dobra.** Ela junta $P$ com $F$. Então é a **mediatriz** entre os dois: todo ponto dela está à mesma distância de $P$ e de $F$.
>
> **O ponto que interessa.** Chame de $X$ o encontro da dobra com o raio $OP$. Como $X$ está na dobra:
>
> $$
> XF = XP
> $$
>
> **A soma das distâncias** de $X$ até $F$ e até o centro:
>
> $$
> XF + XO = XP + XO = OP = R
> $$
>
> É o raio, sempre o mesmo. Soma fixa até dois pontos: $X$ desenha uma **elipse**, com focos em $F$ e no centro.
>
> As dobras são as tangentes dela. Por isso a curva aparece como a borda da região que nenhuma dobra atravessa.

## Muito difícil

**16.** Um ponto anda com distância até $(4, 0)$ igual à **metade** da distância até a reta $x = 16$. Que curva é?

> [!resposta] Ver a resolução
>
> Escreva a regra. Distância até $(4, 0)$ igual à metade da distância até a reta em pé:
>
> $$
> \sqrt{(x - 4)^2 + y^2} = \frac{\lvert x - 16 \rvert}{2}
> $$
>
> Eleve ao quadrado e multiplique por 4:
>
> $$
> 4\left[(x - 4)^2 + y^2\right] = (x - 16)^2
> $$
>
> Abra:
>
> $$
> 4x^2 - 32x + 64 + 4y^2 = x^2 - 32x + 256
> $$
>
> O $-32x$ cancela. Junte:
>
> $$
> 3x^2 + 4y^2 = 192
> $$
>
> Divida por 192:
>
> $$
> \frac{x^2}{64} + \frac{y^2}{48} = 1
> $$
>
> É uma **elipse**, com $a = 8$. O foco: $c = \sqrt{64 - 48} = 4$, que é o ponto dado. E $e = \frac{4}{8} = \frac{1}{2}$, que é a “metade” do enunciado.
>
> Confira em $(8, 0)$: até o foco, 4. Até a reta, 8.

**17.** Mostre que uma elipse e uma hipérbole com os mesmos focos se cruzam em ângulo reto. Faça com $\frac{x^2}{25} + \frac{y^2}{16} = 1$ e $\frac{x^2}{4} - \frac{y^2}{5} = 1$.

> [!resposta] Ver a resolução
>
> **Os focos são os mesmos.** Na elipse, $25 - 16 = 9$. Na hipérbole, $4 + 5 = 9$. Nas duas, $c = 3$.
>
> **As normais.** Duas curvas se cruzam em ângulo reto quando as normais são perpendiculares. O gradiente de cada uma, sem o 2:
>
> $$
> \left(\frac{x}{25}, \frac{y}{16}\right) \qquad \left(\frac{x}{4}, -\frac{y}{5}\right)
> $$
>
> O produto escalar:
>
> $$
> \frac{x^2}{100} - \frac{y^2}{80}
> $$
>
> **No cruzamento**, o ponto cumpre as duas equações. Subtraia a da elipse da outra. O 1 cancela:
>
> $$
> x^2\left(\frac{1}{4} - \frac{1}{25}\right) = y^2\left(\frac{1}{5} + \frac{1}{16}\right)
> $$
>
> $$
> \frac{21x^2}{100} = \frac{21y^2}{80}
> $$
>
> Divida por 21:
>
> $$
> \frac{x^2}{100} = \frac{y^2}{80}
> $$
>
> Então o produto escalar é **zero**: ângulo reto.
>
> No caso geral a conta é igual, desde que os dois $c$ sejam os mesmos.

**18.** Uma escada de 5 m escorrega na parede. Um balde está pendurado a 2 m da ponta de baixo. Que curva ele desenha?

> [!resposta] Ver a resolução
>
> Chame de $\theta$ o ângulo da escada com o chão.
>
> **O balde** está a 2 m da ponta de baixo, e então a 3 m da ponta de cima, que encosta na parede.
>
> **A distância até a parede.** Vá da ponta de cima até o balde: são 3 m de escada. Na horizontal:
>
> $$
> x = 3\cos\theta
> $$
>
> **A altura.** Vá da ponta de baixo até o balde: são 2 m. Na vertical:
>
> $$
> y = 2\sen\theta
> $$
>
> **Elimine o ângulo**, com $\cos^2\theta + \sen^2\theta = 1$:
>
> $$
> \frac{x^2}{9} + \frac{y^2}{4} = 1
> $$
>
> É um quarto de **elipse**, porque o balde fica sempre à direita da parede e acima do chão.
>
> Confira nos extremos. Escada deitada: o balde está a 3 da parede, no chão. Escada em pé: está a 2 de altura, na parede.
>
> Com o balde no meio da escada, seriam $2,5$ e $2,5$: um quarto de círculo.

**19.** Um avião voa mais rápido que o som, a 10 km de altura. O estrondo no chão chega ao longo de que curva? Por quê?

> [!resposta] Ver a resolução
>
> **A forma da onda.** O avião anda mais rápido que o som. As ondas que ele soltou antes são esferas que ficaram para trás, cada vez maiores. Todas encostam na superfície de um **cone**, com a ponta no avião e o eixo na direção do voo.
>
> **O chão.** O avião voa na horizontal, então o eixo do cone é horizontal, e o chão é um plano **paralelo** ao eixo.
>
> **O corte.** Um plano paralelo ao eixo é mais inclinado que a lateral do cone. Esse corte dá uma **hipérbole**. Só se vê um ramo, porque só há cone para trás do avião.
>
> Todos os que estão em cima da curva ouvem o estrondo ao mesmo tempo. Ela anda pelo chão junto com o avião.
>
> Se o chão cortasse o cone atravessado, seria uma elipse.

**20.** Uma corda da parábola $y^2 = 4px$ passa pelo foco e corta a curva em dois pontos. Mostre que $\frac{1}{d_1} + \frac{1}{d_2}$ é sempre a mesma coisa, com $d_1$ e $d_2$ as distâncias ao foco.

> [!resposta] Ver a resolução
>
> Ponha o foco na origem e use polares. A distância ao foco é o próprio $r$:
>
> $$
> r = \frac{2p}{1 - \cos\theta}
> $$
>
> **De onde vem:** na parábola, a distância ao foco é igual à distância à diretriz, que é $r\cos\theta + 2p$. Isolando o $r$ em $r = r\cos\theta + 2p$, sai a fórmula.
>
> **As duas pontas da corda** estão em direções opostas, $\theta$ e $\theta + 180°$. E $\cos(\theta + 180°) = -\cos\theta$:
>
> $$
> d_1 = \frac{2p}{1 - \cos\theta} \qquad d_2 = \frac{2p}{1 + \cos\theta}
> $$
>
> **Inverta e some:**
>
> $$
> \frac{1}{d_1} + \frac{1}{d_2} = \frac{1 - \cos\theta + 1 + \cos\theta}{2p}
> $$
>
> $$
> = \frac{2}{2p} = \frac{1}{p}
> $$
>
> O ângulo sumiu: é sempre **$\frac{1}{p}$**.
>
> Confira com a corda em pé, $\theta = 90°$: as duas distâncias são $2p$, e $\frac{1}{2p} + \frac{1}{2p} = \frac{1}{p}$.

## Errou algum? Volte aqui

- **1, 8, 10, 11, 14 e 17:** [Focos e eixos da elipse](/conceitos/focos-e-eixos-da-elipse)
- **2, 7 e 19:** [Hipérbole](/conceitos/hiperbole)
- **3, 9, 12 e 20:** [Parábola: foco e diretriz](/conceitos/parabola-foco-e-diretriz)
- **4, 6 e 16:** [Excentricidade](/conceitos/excentricidade)
- **5:** [Assíntotas da hipérbole](/conceitos/assintotas-da-hiperbole)
- **13, 15 e 18:** [Desenhar cônicas com barbante e papel](/conceitos/desenhar-conicas-com-barbante)
