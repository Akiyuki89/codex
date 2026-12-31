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

## Fácil

**1.** Ache $f_x$ e $f_y$ de $f(x, y) = 3x^2 + 5xy - y^3$.

> [!resposta] Ver a resolução
>
> Em $x$, com $y$ parado: $f_x = 6x + 5y$.
>
> Em $y$, com $x$ parado: $f_y = 5x - 3y^2$.

**2.** Ache $f_x$ de $f(x, y) = e^{xy}$.

> [!resposta] Ver a resolução
>
> O $y$ é só um número multiplicando: $f_x = y e^{xy}$.

**3.** Ache o gradiente de $f(x, y) = x^2 + 3y$ no ponto $(2, 1)$.

> [!resposta] Ver a resolução
>
> $\nabla f = (2x, 3) = (4, 3)$

**4.** Com $\nabla f = (4, 3)$, qual é a maior inclinação possível?

> [!resposta] Ver a resolução
>
> O tamanho do gradiente: $\sqrt{16 + 9} = 5$.

**5.** Quanto é $f_{xy}$ de $f(x, y) = x^3 y^2$? E $f_{yx}$?

> [!resposta] Ver a resolução
>
> $f_x = 3x^2 y^2$, então $f_{xy} = 6x^2 y$.
>
> $f_y = 2x^3 y$, então $f_{yx} = 6x^2 y$. A ordem não muda.

## Médio

**6.** Ache o plano tangente a $z = xy + x^2$ em $(1, 2)$.

> [!resposta] Ver a resolução
>
> $z = 2 + 1 = 3$. $z_x = y + 2x = 4$ e $z_y = x = 1$.
>
> $z = 3 + 4(x - 1) + (y - 2)$, ou $z = 4x + y - 3$.

**7.** Ache a derivada de $f(x, y) = x^2 y$ em $(1, 3)$, na direção de $(3, 4)$.

> [!resposta] Ver a resolução
>
> Vetor de tamanho 1: $\left(\frac{3}{5}, \frac{4}{5}\right)$.
>
> $\nabla f = (2xy, x^2) = (6, 1)$
>
> $6 \cdot 0,6 + 1 \cdot 0,8 = 4,4$

**8.** $z = x^2 + y^2$, com $x = \cos t$ e $y = \operatorname{sen} t$. Ache $\dfrac{dz}{dt}$ de dois jeitos.

> [!resposta] Ver a resolução
>
> Cadeia: $2x \cdot (-\operatorname{sen} t) + 2y \cdot \cos t = 0$.
>
> Direto: $z = \cos^2 t + \operatorname{sen}^2 t = 1$, constante. Derivada **0**.

**9.** Um cilindro mede $r = 5$ e $h = 10$ cm, com erro de até 0,1 cm em cada. Estime o erro no volume.

> [!resposta] Ver a resolução
>
> $V = \pi r^2 h$, então $dV = 2\pi rh\, dr + \pi r^2\, dh$.
>
> $\pi(100 \cdot 0,1 + 25 \cdot 0,1) = 12,5\pi \approx 39$ cm³, em uns 785.

**10.** Ache um vetor perpendicular à curva $x^2 y = 4$ no ponto $(2, 1)$.

> [!resposta] Ver a resolução
>
> É o gradiente de $x^2 y$: $(2xy, x^2) = (4, 4)$.
>
> Pode simplificar: $(1, 1)$.

## Difícil

**11.** A temperatura é $T(x, y) = 100 - x^2 - 2y^2$. Uma formiga em $(2, 1)$ quer esfriar o mais rápido possível. Para onde vai?

> [!resposta] Ver a resolução
>
> $\nabla T = (-4, -4)$ aponta para onde **esquenta** mais.
>
> Ela vai no sentido contrário: $(1, 1)$.
>
> A temperatura cai a $\sqrt{32} \approx 5,7$ graus por unidade.

**12.** Ache $\dfrac{\partial z}{\partial x}$ em $x^2 + y^2 + z^2 = 9$, no ponto $(1, 2, 2)$.

> [!resposta] Ver a resolução
>
> Derive em $x$, com $y$ parado e $z$ dependendo de $x$: $2x + 2z \cdot z_x = 0$.
>
> $z_x = -\frac{x}{z} = -\frac{1}{2}$

**13.** Existe função com $f_x = 2x + y$ e $f_y = 3x$?

> [!resposta] Ver a resolução
>
> As derivadas cruzadas precisam bater.
>
> $(f_x)_y = 1$ e $(f_y)_x = 3$. Não batem: **não existe**.

**14.** Mostre que $u(x, t) = \operatorname{sen}(x + ct)$ cumpre $u_{tt} = c^2 u_{xx}$.

> [!resposta] Ver a resolução
>
> Em $t$, cada derivada solta um $c$: $u_{tt} = -c^2\operatorname{sen}(x + ct)$.
>
> Em $x$: $u_{xx} = -\operatorname{sen}(x + ct)$.
>
> Uma é $c^2$ vezes a outra. É a equação da onda.

**15.** Em um ponto, a derivada para o leste é 2, e para o nordeste, $3\sqrt{2}$. Ache o gradiente.

> [!resposta] Ver a resolução
>
> Leste: $f_x = 2$.
>
> Nordeste, com $\left(\frac{\sqrt{2}}{2}, \frac{\sqrt{2}}{2}\right)$: $\frac{\sqrt{2}}{2}(f_x + f_y) = 3\sqrt{2}$.
>
> $f_x + f_y = 6$, então $f_y = 4$. Gradiente: $(2, 4)$.

## Muito difícil

**16.** $f(tx, ty) = t^n f(x, y)$ para todo $t > 0$. Mostre que $x f_x + y f_y = n f$.

> [!resposta] Ver a resolução
>
> Derive os dois lados em $t$. À esquerda, regra da cadeia: $x f_x(tx, ty) + y f_y(tx, ty)$. À direita: $nt^{n-1}f$.
>
> Ponha $t = 1$, e pronto. É o teorema de Euler.
>
> Teste com $x^2y$: $x \cdot 2xy + y \cdot x^2 = 3x^2y$, com $n = 3$.

**17.** $f(x, y) = \dfrac{xy}{x^2 + y^2}$, com $f(0, 0) = 0$. As derivadas parciais existem na origem? A função é contínua ali?

> [!resposta] Ver a resolução
>
> Em cima dos eixos, $f$ é sempre 0. Então $f_x(0, 0) = f_y(0, 0) = 0$: **existem**.
>
> Mas na reta $y = x$ ela vale $\frac{1}{2}$: **não é contínua**.
>
> As parciais só olham duas direções. Não enxergam o resto.

**18.** Em que ponto da superfície $z = x^2 + y^2$ o plano tangente é paralelo a $z = 4x - 6y$?

> [!resposta] Ver a resolução
>
> As inclinações do plano são 4 e $-6$.
>
> $2x = 4$ e $2y = -6$: $x = 2$ e $y = -3$.
>
> $z = 4 + 9 = 13$. Ponto $(2, -3, 13)$.

**19.** $u = f(x - y,\ y - x)$. Mostre que $u_x + u_y = 0$.

> [!resposta] Ver a resolução
>
> Chame $p = x - y$ e $q = y - x$.
>
> $u_x = f_p \cdot 1 + f_q \cdot (-1)$ e $u_y = f_p \cdot (-1) + f_q \cdot 1$.
>
> Somando, tudo cancela. No desenho: andando igual em $x$ e em $y$, as diferenças não mudam.

**20.** Mostre que todo plano tangente a $\sqrt{x} + \sqrt{y} + \sqrt{z} = 3$ corta os três eixos em pontos cuja soma é sempre a mesma.

> [!resposta] Ver a resolução
>
> O gradiente é $\left(\frac{1}{2\sqrt{x}}, \frac{1}{2\sqrt{y}}, \frac{1}{2\sqrt{z}}\right)$. No ponto $(a, b, c)$, o plano é $\frac{x}{\sqrt{a}} + \frac{y}{\sqrt{b}} + \frac{z}{\sqrt{c}} = \sqrt{a} + \sqrt{b} + \sqrt{c} = 3$.
>
> Ele corta os eixos em $3\sqrt{a}$, $3\sqrt{b}$ e $3\sqrt{c}$.
>
> Soma: $3 \cdot 3 = 9$, sempre.

## Errou algum? Volte aqui

- **1, 2 e 17:** [Derivadas parciais](/conceitos/derivadas-parciais)
- **5, 13 e 14:** [Derivadas de segunda ordem e o teorema de Schwarz](/conceitos/derivadas-parciais-de-segunda-ordem)
- **3, 4, 10 e 11:** [Gradiente](/conceitos/gradiente-de-uma-funcao)
- **6, 18 e 20:** [Plano tangente e aproximação linear](/conceitos/plano-tangente)
- **9:** [Diferencial total e propagação de erros](/conceitos/diferencial-total)
- **8, 16 e 19:** [Regra da cadeia em várias variáveis](/conceitos/regra-da-cadeia-em-varias-variaveis)
- **7 e 15:** [Derivada direcional](/conceitos/derivada-direcional)
- **12:** [Teorema da função implícita](/conceitos/teorema-da-funcao-implicita)
