> [!analogia] A banheira
>
> Jogue folhinhas na água da banheira. Perto da torneira, elas se afastam umas das outras: **divergente positivo**. No ralo, se juntam: **negativo**. Se uma folhinha **roda em torno de si mesma**, há rotacional. Dá para ter um sem o outro.

```figura
titulo: Fonte, ralo e redemoinho
plano: -3 3 -2.2 2.2
altura: 250
passo: Fonte: as setas saem. Divergente positivo.
campo verde: x y 1
passo: Ralo: as setas entram. Divergente negativo.
campo erro: 0-x 0-y 1
passo: Redemoinho: divergente zero, e rotacional positivo.
campo lilas: 0-y x 1
```

## Um exercício feito do começo ao fim

Escreva as três partes do campo com nomes: $\vec{F} = (P, Q, R)$. O divergente deriva cada parte na **própria** letra e soma. O rotacional usa as letras **trocadas** e subtrai.

Ache o divergente e o rotacional de $\vec{F} = (x^2y,\ yz,\ xz^2)$ no ponto $(1, 2, 3)$.

```conta
O divergente
P_x = 2xy | a primeira parte, $x^2y$, derivada em $x$
Q_y = z | a segunda, $yz$, derivada em $y$
R_z = 2xz | a terceira, $xz^2$, derivada em $z$
\nabla \cdot \vec{F} = 2xy + z + 2xz | some as três: é um número em cada ponto
= 4 + 3 + 6 = 13 | em $(1, 2, 3)$; positivo: ali brota
```

```conta
O rotacional
R_y - Q_z = 0 - y = -y | primeira componente: $xz^2$ não tem $y$
P_z - R_x = 0 - z^2 = -z^2 | segunda: repare na ordem, $P$ vem antes
Q_x - P_y = 0 - x^2 = -x^2 | terceira: é a única que aparece no plano
\nabla \times \vec{F} = (-y, -z^2, -x^2) | junte as três em um vetor
= (-2, -9, -1) | em $(1, 2, 3)$
```

Uma conferência que serve para qualquer campo: o divergente do rotacional tem de ser zero. Aqui, $-y$ não muda com $x$, $-z^2$ não muda com $y$, e $-x^2$ não muda com $z$. As três derivadas são 0, e a soma também.

## Fácil

**1.** Divergente de $(5x, 2y)$.

> [!resposta] Ver a resolução
>
> Derive cada parte na sua própria letra e some.
>
> A primeira, $5x$, em $x$: dá 5. A segunda, $2y$, em $y$: dá 2.
>
> $$
> 5 + 2 = 7
> $$
>
> O divergente é **7**, positivo e igual em todo ponto: brota em todo lugar.
>
> Um número, e não uma seta. A derivada de $5x$ em $y$ nem entra na conta.

**2.** Divergente de $(x^2, xy, z)$.

> [!resposta] Ver a resolução
>
> Cada parte na sua letra:
>
> $x^2$ em $x$: $2x$.
>
> $xy$ em $y$, com $x$ parado: $x$.
>
> $z$ em $z$: $1$.
>
> Some:
>
> $$
> 2x + x + 1 = 3x + 1
> $$
>
> Depende do lugar. Em $x = 1$ brota 4. Em $x = -1$ some 2.

**3.** Rotacional no plano de $(-y, x)$.

> [!resposta] Ver a resolução
>
> No plano, com $P = -y$ e $Q = x$, o rotacional é um número só:
>
> $$
> Q_x - P_y
> $$
>
> $Q_x = 1$, a derivada de $x$ em $x$. $P_y = -1$, a derivada de $-y$ em $y$.
>
> $$
> 1 - (-1) = 2
> $$
>
> É **2**, positivo: gira no anti-horário.
>
> Confira com uma seta: em $(1, 0)$ o campo é $(0, 1)$, para cima. É o sentido anti-horário mesmo.

**4.** Laplaciano de $x^2 + y^2$.

> [!resposta] Ver a resolução
>
> O laplaciano soma as segundas derivadas, uma de cada letra.
>
> Em $x$: $x^2$ vira $2x$ e depois $2$.
>
> Em $y$: $y^2$ vira $2y$ e depois $2$.
>
> $$
> 2 + 2 = 4
> $$
>
> O laplaciano é **4**.
>
> Positivo quer dizer que o ponto está abaixo da média dos vizinhos. Faz sentido: a figura é uma tigela.

**5.** O divergente de um campo é um número ou um vetor? E o rotacional?

> [!resposta] Ver a resolução
>
> **Divergente:** soma três derivadas, $P_x + Q_y + R_z$. Soma de números é um **número**. Ele diz quanto brota ali, e “quanto” não tem direção.
>
> **Rotacional:** em 3D são três contas separadas, uma para cada eixo. É um **vetor**. Ele aponta no eixo do giro, e o tamanho diz a força.
>
> No plano só há um eixo possível, o que sai do papel. Por isso ali o rotacional fica sendo um número.

## Médio

**6.** Rotacional de $(yz, xz, xy)$.

> [!resposta] Ver a resolução
>
> Dê os nomes: $P = yz$, $Q = xz$ e $R = xy$.
>
> **Primeira:** $R_y - Q_z = x - x = 0$.
>
> **Segunda:** $P_z - R_x = y - y = 0$.
>
> **Terceira:** $Q_x - P_y = z - z = 0$.
>
> $$
> \nabla \times \vec{F} = (0, 0, 0)
> $$
>
> Não gira em lugar nenhum. Isso sugere que o campo é o gradiente de alguma função, e é: derive $xyz$ em cada letra e saem $yz$, $xz$ e $xy$.

**7.** Rotacional de $(0, x, 0)$. As setas são todas verticais. Como pode girar?

> [!resposta] Ver a resolução
>
> Aqui $P = 0$, $Q = x$ e $R = 0$. Só $Q$ tem letra, e só em $x$:
>
> **Primeira:** $R_y - Q_z = 0$. **Segunda:** $P_z - R_x = 0$.
>
> **Terceira:** $Q_x - P_y = 1 - 0 = 1$.
>
> $$
> \nabla \times \vec{F} = (0, 0, 1)
> $$
>
> **Como pode girar?** As setas são todas verticais, mas não do mesmo tamanho. Em $x = 1$ a correnteza é 1, e em $x = 2$ é 2. Uma folhinha entre as duas é mais empurrada do lado direito, e **roda**.
>
> O rotacional mede o giro da folhinha em torno de si, e não se a água faz curva.

**8.** Ache $a$ para $(ax + y,\ 3y,\ 2z - x)$ não ter fontes nem ralos.

> [!resposta] Ver a resolução
>
> Sem fontes nem ralos quer dizer divergente zero. Cada parte na sua letra:
>
> $ax + y$ em $x$: $a$. $3y$ em $y$: $3$. $2z - x$ em $z$: $2$.
>
> $$
> a + 3 + 2 = 0
> $$
>
> $$
> a = -5
> $$
>
> O $+y$ e o $-x$ não contaram, porque estão na parte errada para o divergente.
>
> Confira: $-5 + 3 + 2 = 0$.

**9.** $f(x, y) = x^3 - 3xy^2$ é harmônica?

> [!resposta] Ver a resolução
>
> **Harmônica** é a função com laplaciano zero.
>
> Em $x$: $f_x = 3x^2 - 3y^2$, e de novo, $f_{xx} = 6x$.
>
> Em $y$: $f_y = -6xy$, e de novo, $f_{yy} = -6x$.
>
> Some:
>
> $$
> 6x + (-6x) = 0
> $$
>
> **Sim**, é harmônica.
>
> Ela sobe em $x$ na mesma medida em que desce em $y$. Cada ponto é a média dos que estão em volta.

**10.** Quais contas fazem sentido: $\nabla(\nabla \cdot \vec{F})$, $\ \nabla \cdot (\nabla f)$, $\ \nabla \times f$?

> [!resposta] Ver a resolução
>
> Olhe o que entra e o que sai. Gradiente: entra número, sai vetor. Divergente: entra vetor, sai número. Rotacional: entra vetor, sai vetor.
>
> **$\nabla(\nabla \cdot \vec{F})$:** o divergente dá um número, e o gradiente aceita número. **Sim.** Sai um vetor.
>
> **$\nabla \cdot (\nabla f)$:** o gradiente dá um vetor, e o divergente aceita vetor. **Sim.** Sai um número: é o laplaciano.
>
> **$\nabla \times f$:** o rotacional precisa de um vetor, e $f$ é número. **Não** faz sentido.

## Difícil

**11.** Existe campo $\vec{G}$ com $\nabla \times \vec{G} = (x, y, z)$?

> [!resposta] Ver a resolução
>
> Um fato ajuda: o divergente de um rotacional é **sempre** zero. Então, se $(x, y, z)$ fosse um rotacional, o divergente dele seria 0.
>
> Calcule:
>
> $$
> 1 + 1 + 1 = 3
> $$
>
> Não é zero. Esse campo brota em todo lugar, e um rotacional nunca brota. **Não existe** tal $\vec{G}$.
>
> Por que é sempre zero? No divergente de $(R_y - Q_z, P_z - R_x, Q_x - P_y)$ aparecem seis cruzadas, como $R_{yx}$ e $-R_{xy}$. Elas cancelam de duas em duas.

**12.** Um disco gira a 5 radianos por segundo. A velocidade é $(-5y, 5x)$. Compare o rotacional com a rotação.

> [!resposta] Ver a resolução
>
> Com $P = -5y$ e $Q = 5x$:
>
> $$
> Q_x - P_y = 5 - (-5) = 10
> $$
>
> O disco gira a 5 radianos por segundo, e o rotacional é **10**: o **dobro**.
>
> Vale para qualquer velocidade $w$. Em um corpo rígido, a velocidade é $(-wy, wx)$, e o rotacional, $w + w = 2w$.
>
> Por que o dobro? São duas partes que ajudam o giro: a velocidade para cima cresce com $x$, e a velocidade para a esquerda cresce com $y$. Cada uma dá $w$.

**13.** Mostre que $\nabla \times (\nabla f) = \vec{0}$, olhando a terceira componente.

> [!resposta] Ver a resolução
>
> O gradiente é $\nabla f = (f_x, f_y, f_z)$. Então $P = f_x$, $Q = f_y$ e $R = f_z$.
>
> A terceira componente do rotacional é $Q_x - P_y$:
>
> $$
> \frac{\partial}{\partial x}(f_y) - \frac{\partial}{\partial y}(f_x) = f_{yx} - f_{xy}
> $$
>
> São as mesmas duas derivadas em ordens diferentes. Quando elas são contínuas, a ordem não importa, e a diferença é **0**.
>
> As outras duas são iguais, com outras letras: $f_{zy} - f_{yz} = 0$ e $f_{xz} - f_{zx} = 0$.
>
> Está mostrado: gradiente não gira.
>
> Em palavras: andando em círculo em uma montanha, volta-se à mesma altura. Não dá para subir o tempo todo.

**14.** Calcule o divergente de $\dfrac{(x, y, z)}{r^3}$, com $r = \sqrt{x^2 + y^2 + z^2}$, fora da origem.

> [!resposta] Ver a resolução
>
> **A derivada de $r$.** $r = \sqrt{x^2 + y^2 + z^2}$, e a cadeia dá:
>
> $$
> r_x = \frac{2x}{2r} = \frac{x}{r}
> $$
>
> **A primeira parte**, $x \cdot r^{-3}$, pela regra do produto:
>
> $$
> \frac{1}{r^3} + x \cdot (-3)r^{-4} \cdot \frac{x}{r} = \frac{1}{r^3} - \frac{3x^2}{r^5}
> $$
>
> As outras são iguais, com $y^2$ e $z^2$.
>
> **Some as três:**
>
> $$
> \frac{3}{r^3} - \frac{3(x^2 + y^2 + z^2)}{r^5}
> $$
>
> O parêntese é $r^2$, e $\frac{3r^2}{r^5} = \frac{3}{r^3}$:
>
> $$
> \frac{3}{r^3} - \frac{3}{r^3} = 0
> $$
>
> O divergente é **0** fora da origem. É o campo da gravidade: nada brota no espaço vazio, só no ponto central.

**15.** Um cano tem água entrando a 3 m/s e saindo a 5 m/s, sem furo e sem mudar de largura. É possível, com água incompressível?

> [!resposta] Ver a resolução
>
> Água incompressível não se espreme nem se estica. Em cada pedaço do cano, o que entra por segundo tem de sair por segundo. Isso é divergente zero.
>
> Quanto passa por segundo é velocidade vezes a área $A$ da abertura:
>
> $$
> \text{entra: } 3A \qquad \text{sai: } 5A
> $$
>
> Com a mesma largura, sai $2A$ a mais do que entra. De onde viria essa água? **Impossível**.
>
> Para dar certo, ou o cano **estreita**, ou há uma entrada no meio.
>
> Confira o estreitamento: $3A = 5A'$ pede $A' = \frac{3}{5}A$, 60% da área. É o que o dedo faz na ponta da mangueira.

## Muito difícil

**16.** Para que $n$ o campo $r^n(x, y, z)$ não tem fontes fora da origem?

> [!resposta] Ver a resolução
>
> A primeira parte é $r^n \cdot x$. Use a regra do produto e $r_x = \frac{x}{r}$:
>
> $$
> r^n + x \cdot nr^{n-1} \cdot \frac{x}{r} = r^n + nr^{n-2}x^2
> $$
>
> As outras duas são iguais, com $y^2$ e $z^2$. Some:
>
> $$
> 3r^n + nr^{n-2}(x^2 + y^2 + z^2)
> $$
>
> O parêntese é $r^2$, e $r^{n-2} \cdot r^2 = r^n$:
>
> $$
> 3r^n + nr^n = (3 + n)r^n
> $$
>
> Fora da origem, $r^n$ não é zero. Então:
>
> $$
> 3 + n = 0 \quad \Rightarrow \quad n = -3
> $$
>
> Só **$n = -3$**. É o campo da gravidade e o da carga elétrica. O tamanho dele é $r^{-3} \cdot r = \frac{1}{r^2}$: a lei do inverso do quadrado.
>
> Confira com $n = 0$: o campo é $(x, y, z)$, e a fórmula dá 3, que é o divergente dele.

**17.** Mostre que $\nabla \cdot (f\vec{F}) = \nabla f \cdot \vec{F} + f\, \nabla \cdot \vec{F}$.

> [!resposta] Ver a resolução
>
> Escreva $\vec{F} = (P, Q, R)$. Então $f\vec{F} = (fP, fQ, fR)$.
>
> Derive cada parte na sua letra, com a regra do produto:
>
> $$
> (fP)_x = f_xP + fP_x
> $$
>
> $$
> (fQ)_y = f_yQ + fQ_y
> $$
>
> $$
> (fR)_z = f_zR + fR_z
> $$
>
> Some e separe em dois grupos.
>
> **Os que derivam $f$:** $f_xP + f_yQ + f_zR$. É o produto escalar $\nabla f \cdot \vec{F}$.
>
> **Os que derivam o campo:** $f(P_x + Q_y + R_z)$. É $f\, \nabla \cdot \vec{F}$.
>
> $$
> \nabla \cdot (f\vec{F}) = \nabla f \cdot \vec{F} + f\, \nabla \cdot \vec{F}
> $$
>
> Está mostrado.
>
> Confira com $f = x$ e $\vec{F} = (x, 0, 0)$. Direto: $(x^2)_x = 2x$. Pela fórmula: $1 \cdot x + x \cdot 1 = 2x$.

**18.** Ache todas as funções $f(r)$ harmônicas no plano que dependem só da distância $r$ até a origem.

> [!resposta] Ver a resolução
>
> **O laplaciano de $f(r)$.** No plano, $r_x = \frac{x}{r}$. Derivando duas vezes em cada letra e somando, chega-se a:
>
> $$
> f'' + \frac{f'}{r}
> $$
>
> Esse formato tem um atalho. Pela regra do produto, $(rf')' = f' + rf''$, que é $r$ vezes isso. Então o laplaciano é:
>
> $$
> \frac{(rf')'}{r}
> $$
>
> **Iguale a zero:** $(rf')' = 0$. Se a derivada é zero, $rf'$ é constante:
>
> $$
> rf' = a \quad \Rightarrow \quad f' = \frac{a}{r}
> $$
>
> **Integre:**
>
> $$
> f = a\ln r + b
> $$
>
> São todas: $a$ e $b$ são números quaisquer.
>
> Confira com $f = \ln r$: $f' = \frac{1}{r}$ e $f'' = -\frac{1}{r^2}$. A soma $-\frac{1}{r^2} + \frac{1}{r} \cdot \frac{1}{r}$ é 0.
>
> É o potencial de um fio carregado, visto de cima.

**19.** Ache um campo $\vec{G}$ com $\nabla \times \vec{G} = (0, 0, 2x)$.

> [!resposta] Ver a resolução
>
> **Pode existir?** O divergente de um rotacional é zero. O de $(0, 0, 2x)$ é $\frac{\partial(2x)}{\partial z} = 0$. Pode.
>
> **Ache um.** Chame $\vec{G} = (P, Q, R)$. A terceira componente do rotacional tem de ser $2x$:
>
> $$
> Q_x - P_y = 2x
> $$
>
> A escolha mais curta é $P = 0$ e $Q_x = 2x$. Então $Q = x^2$.
>
> As outras componentes têm de dar 0. Com $R = 0$ e $Q$ sem $z$, dão.
>
> $$
> \vec{G} = (0, x^2, 0)
> $$
>
> Confira: $R_y - Q_z = 0$, $P_z - R_x = 0$ e $Q_x - P_y = 2x$.
>
> A resposta não é única. Somar um gradiente qualquer não muda o rotacional, porque gradiente não gira.

**20.** Um fluido gira com velocidade $\vec{v} = \omega(r) \cdot (-y, x)$. Que $\omega(r)$ dá rotacional zero fora do centro, mesmo com tudo girando?

> [!resposta] Ver a resolução
>
> A velocidade é $P = -\omega y$ e $Q = \omega x$, e $\omega$ depende de $r$. Use a regra do produto, com $r_x = \frac{x}{r}$ e $r_y = \frac{y}{r}$:
>
> $$
> Q_x = \omega + x\,\omega'\,\frac{x}{r} \qquad P_y = -\omega - y\,\omega'\,\frac{y}{r}
> $$
>
> Subtraia:
>
> $$
> Q_x - P_y = 2\omega + \omega'\,\frac{x^2 + y^2}{r} = 2\omega + r\omega'
> $$
>
> **Iguale a zero** e separe:
>
> $$
> \frac{\omega'}{\omega} = -\frac{2}{r}
> $$
>
> Integre: $\ln\omega = -2\ln r + \text{constante}$. Desfaça o logaritmo:
>
> $$
> \omega = \frac{c}{r^2}
> $$
>
> As voltas de fora são mais lentas, na medida certa. Uma folha dá a volta no ralo **sem girar** em torno de si: aponta sempre para o mesmo lado.
>
> Confira: $\omega' = -\frac{2c}{r^3}$, e $2 \cdot \frac{c}{r^2} - r \cdot \frac{2c}{r^3} = 0$.

## Errou algum? Volte aqui

- **1, 2, 5, 8, 15 e 16:** [Divergente](/conceitos/divergente)
- **3, 7, 12, 19 e 20:** [Rotacional](/conceitos/rotacional)
- **4, 6, 9, 10, 11, 13, 14, 17 e 18:** [Propriedades do operador nabla e o laplaciano](/conceitos/propriedades-do-operador-nabla)
