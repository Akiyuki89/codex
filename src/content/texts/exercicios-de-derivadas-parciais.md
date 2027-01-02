> [!analogia] A mesa de som
>
> Uma mesa de som tem vários botões. A derivada parcial é mexer em **um só**, com os outros parados, e ver quanto o som muda. O gradiente junta todos: diz a combinação de botões que aumenta mais rápido.

```figura
titulo: O gradiente corta as curvas de nível em pé
plano: -4 4 -3 3
altura: 260
controle: a 0 360 30 15
leitura: ponto ({2*cos(a*pi/180)}, {2*sen(a*pi/180)})
nivel neutro: x^2+y^2 1 4 9
seta verde: 2*cos(a*pi/180) 2*sen(a*pi/180) 3.1*cos(a*pi/180) 3.1*sen(a*pi/180)
ponto ambar: 2*cos(a*pi/180) 2*sen(a*pi/180)
```

## Um exercício feito do começo ao fim

A derivada parcial é uma derivada comum com uma regra a mais: as outras letras ficam **paradas**, como se fossem números. Com as parciais se monta o gradiente, e com ele se responde quase tudo.

Seja $f(x, y) = x^2y + 3xy^2$. Ache o gradiente em $(2, 1)$ e a inclinação na direção de $(4, 3)$.

```conta
O gradiente em $(2, 1)$
f_x = 2xy + 3y^2 | derive em $x$ com $y$ parado: $x^2y$ vira $2xy$, e $3xy^2$ vira $3y^2$
f_y = x^2 + 6xy | derive em $y$ com $x$ parado: $x^2y$ vira $x^2$, e $3xy^2$ vira $6xy$
f_x(2, 1) = 4 + 3 = 7 | troque $x$ por 2 e $y$ por 1
f_y(2, 1) = 4 + 12 = 16 | o mesmo na outra
\nabla f(2, 1) = (7, 16) | junte as duas: é a direção da subida mais forte
```

```conta
A inclinação na direção $(4, 3)$
\sqrt{4^2 + 3^2} = 5 | meça o vetor da direção
\vec{u} = \left(\frac{4}{5}, \frac{3}{5}\right) | divida por 5, para ele ficar com tamanho 1
\nabla f \cdot \vec{u} = 7 \cdot \frac{4}{5} + 16 \cdot \frac{3}{5} | produto escalar: parte com parte, e some
= \frac{28 + 48}{5} = \frac{76}{5} = 15,2 | sobe $15,2$ para cada 1 que anda nessa direção
```

Confira andando um pouquinho de verdade: $0,01$ nessa direção leva a $(2,008;\ 1,006)$. A função passa de $10$ para cerca de $10,153$. Subiu $0,153$ em $0,01$, perto de $15,2$ por unidade.

## Fácil

**1.** Ache $f_x$ e $f_y$ de $f(x, y) = 3x^2 + 5xy - y^3$.

> [!resposta] Ver a resolução
>
> **Em $x$**, trate o $y$ como um número qualquer, por exemplo 7.
>
> $3x^2$ vira $6x$. $5xy$ é $5y$ vezes $x$, e vira $5y$. $-y^3$ não tem $x$: é constante e vira 0.
>
> $$
> f_x = 6x + 5y
> $$
>
> **Em $y$**, agora o $x$ fica parado.
>
> $3x^2$ não tem $y$ e vira 0. $5xy$ vira $5x$. $-y^3$ vira $-3y^2$.
>
> $$
> f_y = 5x - 3y^2
> $$

**2.** Ache $f_x$ de $f(x, y) = e^{xy}$.

> [!resposta] Ver a resolução
>
> O $y$ fica parado. Pense em $e^{7x}$: a cadeia dá a própria exponencial vezes a derivada do expoente, que é 7.
>
> Aqui o expoente é $xy$. Em $x$, com $y$ parado, a derivada dele é $y$:
>
> $$
> f_x = e^{xy} \cdot y = y\,e^{xy}
> $$
>
> Em $y$ seria o contrário: $f_y = x\,e^{xy}$.
>
> Confira em $(0, 3)$: a fórmula dá $3e^0 = 3$. E $f(0,01;\ 3) = e^{0,03} \approx 1,0305$: subiu $0,0305$ em $0,01$, perto de 3.

**3.** Ache o gradiente de $f(x, y) = x^2 + 3y$ no ponto $(2, 1)$.

> [!resposta] Ver a resolução
>
> O gradiente junta as duas parciais em um vetor. Ache cada uma:
>
> $f_x$: $x^2$ vira $2x$, e $3y$ é constante. Dá $2x$.
>
> $f_y$: $x^2$ é constante, e $3y$ vira $3$. Dá $3$.
>
> $$
> \nabla f = (2x, 3)
> $$
>
> Troque pelo ponto, $x = 2$:
>
> $$
> \nabla f(2, 1) = (2 \cdot 2, 3) = (4, 3)
> $$
>
> O $y = 1$ não foi usado, porque nenhuma parcial depende dele.

**4.** Com $\nabla f = (4, 3)$, qual é a maior inclinação possível?

> [!resposta] Ver a resolução
>
> O gradiente aponta para a subida mais forte, e o **tamanho** dele diz quanto se sobe nessa direção. Pitágoras:
>
> $$
> \sqrt{4^2 + 3^2} = \sqrt{16 + 9} = \sqrt{25} = 5
> $$
>
> A maior inclinação é **5**.
>
> Confira andando na direção do próprio gradiente, $\left(\frac{4}{5}, \frac{3}{5}\right)$: $4 \cdot \frac{4}{5} + 3 \cdot \frac{3}{5} = \frac{25}{5} = 5$. Em outra direção, como para a direita, dá só 4.

**5.** Quanto é $f_{xy}$ de $f(x, y) = x^3 y^2$? E $f_{yx}$?

> [!resposta] Ver a resolução
>
> $f_{xy}$ quer dizer: derive em $x$ e depois em $y$.
>
> Em $x$, com $y^2$ parado: $f_x = 3x^2y^2$.
>
> Agora em $y$, com $3x^2$ parado:
>
> $$
> f_{xy} = 3x^2 \cdot 2y = 6x^2y
> $$
>
> $f_{yx}$ é a outra ordem. Em $y$: $f_y = 2x^3y$. Agora em $x$:
>
> $$
> f_{yx} = 2y \cdot 3x^2 = 6x^2y
> $$
>
> Deram **iguais**. Isso acontece sempre que as segundas derivadas são contínuas.

## Médio

**6.** Ache o plano tangente a $z = xy + x^2$ em $(1, 2)$.

> [!resposta] Ver a resolução
>
> O plano tangente precisa do ponto e das duas inclinações.
>
> **A altura:** $z = 1 \cdot 2 + 1^2 = 3$.
>
> **Inclinação em $x$:** $z_x = y + 2x = 2 + 2 = 4$.
>
> **Inclinação em $y$:** $z_y = x = 1$.
>
> Monte: altura, mais o que sobe ao andar em $x$, mais o que sobe ao andar em $y$.
>
> $$
> z = 3 + 4(x - 1) + 1(y - 2)
> $$
>
> Abra e junte: $3 - 4 - 2 = -3$.
>
> $$
> z = 4x + y - 3
> $$
>
> Confira perto dali, em $(1,1;\ 2)$: a superfície dá $2,2 + 1,21 = 3,41$, e o plano, $4,4 + 2 - 3 = 3,4$.

**7.** Ache a derivada de $f(x, y) = x^2 y$ em $(1, 3)$, na direção de $(3, 4)$.

> [!resposta] Ver a resolução
>
> **O vetor de tamanho 1.** $(3, 4)$ mede $\sqrt{9 + 16} = 5$. Divida por 5:
>
> $$
> \vec{u} = \left(\frac{3}{5}, \frac{4}{5}\right) = (0,6;\ 0,8)
> $$
>
> **O gradiente.** $f_x = 2xy$ e $f_y = x^2$. Em $(1, 3)$:
>
> $$
> \nabla f = (2 \cdot 1 \cdot 3, \; 1^2) = (6, 1)
> $$
>
> **O produto escalar:**
>
> $$
> 6 \cdot 0,6 + 1 \cdot 0,8 = 3,6 + 0,8 = 4,4
> $$
>
> Andando nessa direção, a função sobe **4,4** por unidade.
>
> Confira: não pode passar do tamanho do gradiente, $\sqrt{37} \approx 6,08$. Não passa.

**8.** $z = x^2 + y^2$, com $x = \cos t$ e $y = \operatorname{sen} t$. Ache $\dfrac{dz}{dt}$ de dois jeitos.

> [!resposta] Ver a resolução
>
> **Pela cadeia.** $z$ depende de $x$ e de $y$, e os dois dependem de $t$. Some os dois caminhos:
>
> $$
> \frac{dz}{dt} = z_x \cdot x' + z_y \cdot y'
> $$
>
> As peças: $z_x = 2x$, $x' = -\sen t$, $z_y = 2y$, $y' = \cos t$.
>
> $$
> = 2x \cdot (-\sen t) + 2y \cdot \cos t
> $$
>
> Troque $x = \cos t$ e $y = \sen t$:
>
> $$
> = -2\cos t\sen t + 2\sen t\cos t = 0
> $$
>
> **Direto.** Troque antes de derivar:
>
> $$
> z = \cos^2 t + \sen^2 t = 1
> $$
>
> É constante, e a derivada é **0**.
>
> Faz sentido: o ponto anda em um círculo, que é uma curva de nível de $z$. A altura não muda.

**9.** Um cilindro mede $r = 5$ e $h = 10$ cm, com erro de até 0,1 cm em cada. Estime o erro no volume.

> [!resposta] Ver a resolução
>
> O volume é $V = \pi r^2h$. O diferencial diz quanto ele muda quando $r$ e $h$ mudam um pouco:
>
> $$
> dV = V_r\, dr + V_h\, dh
> $$
>
> As parciais: $V_r = 2\pi rh$ (com $h$ parado) e $V_h = \pi r^2$ (com $r$ parado). Em $r = 5$ e $h = 10$:
>
> $$
> V_r = 2\pi \cdot 50 = 100\pi \qquad V_h = 25\pi
> $$
>
> No pior caso, os dois erros são para o mesmo lado, $0,1$ cada:
>
> $$
> dV = 100\pi \cdot 0,1 + 25\pi \cdot 0,1 = 12,5\pi \approx 39 \text{ cm}^3
> $$
>
> O volume é $250\pi \approx 785$ cm³. O erro é de uns **5%**.
>
> Confira com a conta exata: $\pi \cdot 5,1^2 \cdot 10,1 \approx 825,3$, que é $39,9$ a mais.

**10.** Ache um vetor perpendicular à curva $x^2 y = 4$ no ponto $(2, 1)$.

> [!resposta] Ver a resolução
>
> A curva $x^2y = 4$ é uma curva de nível de $f(x, y) = x^2y$. E o gradiente é sempre perpendicular à curva de nível: nela a função não muda, e ele aponta para onde ela mais muda.
>
> $$
> \nabla f = (2xy, x^2)
> $$
>
> No ponto $(2, 1)$:
>
> $$
> (2 \cdot 2 \cdot 1, \; 2^2) = (4, 4)
> $$
>
> Só a direção importa. Divida por 4: **$(1, 1)$**.
>
> Confira pela inclinação da curva. Isolando, $y = \frac{4}{x^2}$, com derivada $-\frac{8}{x^3}$, que em $x = 2$ vale $-1$. A tangente tem direção $(1, -1)$, e $(1, 1) \cdot (1, -1) = 0$.

## Difícil

**11.** A temperatura é $T(x, y) = 100 - x^2 - 2y^2$. Uma formiga em $(2, 1)$ quer esfriar o mais rápido possível. Para onde vai?

> [!resposta] Ver a resolução
>
> Ache o gradiente da temperatura:
>
> $$
> \nabla T = (-2x, -4y)
> $$
>
> Em $(2, 1)$:
>
> $$
> \nabla T = (-4, -4)
> $$
>
> Ele aponta para onde **esquenta** mais rápido. Para esfriar mais rápido, vá no sentido contrário: troque os sinais.
>
> $$
> -\nabla T = (4, 4)
> $$
>
> Em direção, é **$(1, 1)$**: para longe da origem, na diagonal.
>
> A rapidez da queda é o tamanho:
>
> $$
> \sqrt{4^2 + 4^2} = \sqrt{32} \approx 5,7
> $$
>
> Cai cerca de **5,7 graus** por unidade andada.
>
> Confira: em $(2, 1)$ faz $94$ graus. Andando $0,1$ nessa direção, a $(2,071;\ 1,071)$, faz uns $93,42$. Caiu $0,58$ em $0,1$.

**12.** Ache $\dfrac{\partial z}{\partial x}$ em $x^2 + y^2 + z^2 = 9$, no ponto $(1, 2, 2)$.

> [!resposta] Ver a resolução
>
> O $z$ não está isolado, mas depende de $x$ e de $y$. Derive a equação toda em $x$, com $y$ parado.
>
> $x^2$ vira $2x$. $y^2$ é constante e vira 0. $z^2$ é uma cadeia: vira $2z \cdot z_x$. O 9 vira 0.
>
> $$
> 2x + 2z \cdot z_x = 0
> $$
>
> Isole:
>
> $$
> z_x = -\frac{2x}{2z} = -\frac{x}{z}
> $$
>
> No ponto $(1, 2, 2)$, $x = 1$ e $z = 2$:
>
> $$
> z_x = -\frac{1}{2}
> $$
>
> Confira isolando o $z$: $z = \sqrt{9 - x^2 - y^2}$. Com $y = 2$ e $x = 1,01$, $z = \sqrt{3,9799} \approx 1,99497$. Mudou $-0,00503$ em $0,01$: perto de $-0,5$.

**13.** Existe função com $f_x = 2x + y$ e $f_y = 3x$?

> [!resposta] Ver a resolução
>
> Se a função existisse, derivar em $x$ e depois em $y$ daria o mesmo que na ordem contrária. Confira com o que foi dado.
>
> Derive $f_x = 2x + y$ em $y$:
>
> $$
> f_{xy} = 1
> $$
>
> Derive $f_y = 3x$ em $x$:
>
> $$
> f_{yx} = 3
> $$
>
> $1 \ne 3$. As cruzadas não batem: essa função **não existe**.
>
> Veja o que acontece tentando achá-la. Integrar $f_x$ em $x$ dá $x^2 + xy + g(y)$. Derivado em $y$, dá $x + g'(y)$. Isso teria de ser $3x$, e pediria $g'(y) = 2x$. Mas $g$ não depende de $x$.

**14.** Mostre que $u(x, t) = \operatorname{sen}(x + ct)$ cumpre $u_{tt} = c^2 u_{xx}$.

> [!resposta] Ver a resolução
>
> São duas derivadas em cada letra, sempre com a cadeia. O miolo é $x + ct$.
>
> **Em $t$.** A derivada do miolo é $c$:
>
> $$
> u_t = c\cos(x + ct)
> $$
>
> $$
> u_{tt} = -c^2\sen(x + ct)
> $$
>
> **Em $x$.** A derivada do miolo é 1:
>
> $$
> u_x = \cos(x + ct)
> $$
>
> $$
> u_{xx} = -\sen(x + ct)
> $$
>
> Compare: $u_{tt}$ é $c^2$ vezes $u_{xx}$.
>
> $$
> u_{tt} = c^2u_{xx}
> $$
>
> Está mostrado. É a equação da onda, e $c$ é a velocidade com que ela anda.

**15.** Em um ponto, a derivada para o leste é 2, e para o nordeste, $3\sqrt{2}$. Ache o gradiente.

> [!resposta] Ver a resolução
>
> O gradiente é $(f_x, f_y)$. São dois números a descobrir, e há duas informações.
>
> **Leste.** A direção é $(1, 0)$:
>
> $$
> f_x \cdot 1 + f_y \cdot 0 = 2 \quad \Rightarrow \quad f_x = 2
> $$
>
> **Nordeste.** É a diagonal $(1, 1)$, que mede $\sqrt{2}$. Com tamanho 1: $\left(\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2}\right)$.
>
> $$
> \frac{\sqrt{2}}{2}(f_x + f_y) = 3\sqrt{2}
> $$
>
> Divida os dois lados por $\sqrt{2}$ e multiplique por 2:
>
> $$
> f_x + f_y = 6
> $$
>
> Como $f_x = 2$, sobra $f_y = 4$.
>
> O gradiente é **$(2, 4)$**.
>
> Confira: $\frac{\sqrt{2}}{2} \cdot (2 + 4) = 3\sqrt{2}$.

## Muito difícil

**16.** $f(tx, ty) = t^n f(x, y)$ para todo $t > 0$. Mostre que $x f_x + y f_y = n f$.

> [!resposta] Ver a resolução
>
> A equação vale para todo $t$. Derive os dois lados em relação a $t$, com $x$ e $y$ parados.
>
> **Lado esquerdo**, $f(tx, ty)$. É uma cadeia com dois caminhos. A primeira entrada, $tx$, tem derivada $x$. A segunda, $ty$, tem derivada $y$:
>
> $$
> x\,f_x(tx, ty) + y\,f_y(tx, ty)
> $$
>
> **Lado direito**, $t^nf(x, y)$. Só $t^n$ depende de $t$:
>
> $$
> n\,t^{n-1}f(x, y)
> $$
>
> Os dois são iguais para todo $t$. Escolha $t = 1$, que faz $tx = x$, $ty = y$ e $t^{n-1} = 1$:
>
> $$
> x\,f_x + y\,f_y = n\,f
> $$
>
> É o teorema de Euler.
>
> Confira com $f = x^2y$. Primeiro, $f(tx, ty) = t^2x^2 \cdot ty = t^3x^2y$, então $n = 3$. E $x \cdot 2xy + y \cdot x^2 = 3x^2y$, que é $3f$.

**17.** $f(x, y) = \dfrac{xy}{x^2 + y^2}$, com $f(0, 0) = 0$. As derivadas parciais existem na origem? A função é contínua ali?

> [!resposta] Ver a resolução
>
> **As parciais na origem.** Use a definição, andando só em $x$:
>
> $$
> f_x(0, 0) = \lim_{h \to 0} \frac{f(h, 0) - f(0, 0)}{h}
> $$
>
> $f(h, 0) = \frac{h \cdot 0}{h^2} = 0$. Então é $\frac{0 - 0}{h} = 0$. Andando só em $y$, é igual. As duas **existem** e valem 0.
>
> **Contínua?** O limite na origem teria de ser $f(0, 0) = 0$. Chegue pela reta $y = x$:
>
> $$
> \frac{x \cdot x}{x^2 + x^2} = \frac{1}{2}
> $$
>
> Não vai a 0. **Não é contínua.**
>
> Parece estranho: em uma variável, ter derivada garante ser contínua. Em duas, as parciais só olham os dois eixos, e não enxergam o que acontece nas diagonais.

**18.** Em que ponto da superfície $z = x^2 + y^2$ o plano tangente é paralelo a $z = 4x - 6y$?

> [!resposta] Ver a resolução
>
> Dois planos são paralelos quando têm as mesmas inclinações em $x$ e em $y$.
>
> No plano $z = 4x - 6y$, elas são os números da frente: $4$ e $-6$.
>
> Na superfície, as inclinações do plano tangente são as parciais:
>
> $$
> z_x = 2x \qquad z_y = 2y
> $$
>
> Iguale:
>
> $$
> 2x = 4 \quad \Rightarrow \quad x = 2
> $$
>
> $$
> 2y = -6 \quad \Rightarrow \quad y = -3
> $$
>
> A altura sai da superfície:
>
> $$
> z = 2^2 + (-3)^2 = 4 + 9 = 13
> $$
>
> O ponto é **$(2, -3, 13)$**.
>
> Confira: o plano tangente ali é $z = 13 + 4(x - 2) - 6(y + 3)$, ou $z = 4x - 6y - 13$. Mesmas inclinações, outra altura.

**19.** $u = f(x - y,\ y - x)$. Mostre que $u_x + u_y = 0$.

> [!resposta] Ver a resolução
>
> A $f$ tem duas entradas. Dê um nome a cada uma:
>
> $$
> p = x - y \qquad q = y - x
> $$
>
> **Derivada em $x$**, somando os dois caminhos. $p_x = 1$ e $q_x = -1$:
>
> $$
> u_x = f_p \cdot 1 + f_q \cdot (-1) = f_p - f_q
> $$
>
> **Derivada em $y$.** $p_y = -1$ e $q_y = 1$:
>
> $$
> u_y = f_p \cdot (-1) + f_q \cdot 1 = -f_p + f_q
> $$
>
> Some:
>
> $$
> u_x + u_y = f_p - f_q - f_p + f_q = 0
> $$
>
> Está mostrado, para qualquer $f$.
>
> No desenho: andando o mesmo tanto em $x$ e em $y$, a diferença $x - y$ não muda, e $u$ também não.
>
> Confira com $f(p, q) = p \cdot q$: $u = -(x - y)^2$, com $u_x = -2(x - y)$ e $u_y = 2(x - y)$. Soma 0.

**20.** Mostre que todo plano tangente a $\sqrt{x} + \sqrt{y} + \sqrt{z} = 3$ corta os três eixos em pontos cuja soma é sempre a mesma.

> [!resposta] Ver a resolução
>
> A superfície é o nível 3 de $F = \sqrt{x} + \sqrt{y} + \sqrt{z}$. O gradiente é perpendicular a ela:
>
> $$
> \nabla F = \left(\frac{1}{2\sqrt{x}}, \frac{1}{2\sqrt{y}}, \frac{1}{2\sqrt{z}}\right)
> $$
>
> Tome um ponto $(a, b, c)$ da superfície. O plano que passa por ele e é perpendicular ao gradiente, já multiplicado por 2, é:
>
> $$
> \frac{x - a}{\sqrt{a}} + \frac{y - b}{\sqrt{b}} + \frac{z - c}{\sqrt{c}} = 0
> $$
>
> Como $\frac{a}{\sqrt{a}} = \sqrt{a}$, passe os números para a direita:
>
> $$
> \frac{x}{\sqrt{a}} + \frac{y}{\sqrt{b}} + \frac{z}{\sqrt{c}} = \sqrt{a} + \sqrt{b} + \sqrt{c}
> $$
>
> O ponto está na superfície, então o lado direito vale **3**.
>
> **Onde corta o eixo $x$?** Ali $y = z = 0$:
>
> $$
> \frac{x}{\sqrt{a}} = 3 \quad \Rightarrow \quad x = 3\sqrt{a}
> $$
>
> Nos outros eixos, $3\sqrt{b}$ e $3\sqrt{c}$. Some os três:
>
> $$
> 3(\sqrt{a} + \sqrt{b} + \sqrt{c}) = 3 \cdot 3 = 9
> $$
>
> A soma é sempre **9**, seja qual for o ponto.
>
> Confira em $(1, 1, 1)$: o plano é $x + y + z = 3$, que corta em 3, 3 e 3.

## Errou algum? Volte aqui

- **1, 2 e 17:** [Derivadas parciais](/conceitos/derivadas-parciais)
- **5, 13 e 14:** [Derivadas de segunda ordem e o teorema de Schwarz](/conceitos/derivadas-parciais-de-segunda-ordem)
- **3, 4, 10 e 11:** [Gradiente](/conceitos/gradiente-de-uma-funcao)
- **6, 18 e 20:** [Plano tangente e aproximação linear](/conceitos/plano-tangente)
- **9:** [Diferencial total e propagação de erros](/conceitos/diferencial-total)
- **8, 16 e 19:** [Regra da cadeia em várias variáveis](/conceitos/regra-da-cadeia-em-varias-variaveis)
- **7 e 15:** [Derivada direcional](/conceitos/derivada-direcional)
- **12:** [Teorema da função implícita](/conceitos/teorema-da-funcao-implicita)
