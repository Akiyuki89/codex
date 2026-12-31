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

## Fácil

**1.** Divergente de $(5x, 2y)$.

> [!resposta] Ver a resolução
>
> $5 + 2 = 7$. Brota em todo lugar.

**2.** Divergente de $(x^2, xy, z)$.

> [!resposta] Ver a resolução
>
> $2x + x + 1 = 3x + 1$

**3.** Rotacional no plano de $(-y, x)$.

> [!resposta] Ver a resolução
>
> $Q_x - P_y = 1 - (-1) = 2$: gira no anti-horário.

**4.** Laplaciano de $x^2 + y^2$.

> [!resposta] Ver a resolução
>
> Some as segundas derivadas: $2 + 2 = 4$.

**5.** O divergente de um campo é um número ou um vetor? E o rotacional?

> [!resposta] Ver a resolução
>
> Divergente: **número**. Rotacional, em 3D: **vetor**, que aponta no eixo do giro.

## Médio

**6.** Rotacional de $(yz, xz, xy)$.

> [!resposta] Ver a resolução
>
> Primeira: $\frac{\partial(xy)}{\partial y} - \frac{\partial(xz)}{\partial z} = x - x = 0$. As outras, igual.
>
> $(0, 0, 0)$: é o gradiente de $xyz$.

**7.** Rotacional de $(0, x, 0)$. As setas são todas verticais. Como pode girar?

> [!resposta] Ver a resolução
>
> $(0, 0, 1)$.
>
> À direita, a correnteza é mais forte que à esquerda. Uma folhinha é mais empurrada de um lado e **roda**, mesmo sem curva nenhuma.

**8.** Ache $a$ para $(ax + y,\ 3y,\ 2z - x)$ não ter fontes nem ralos.

> [!resposta] Ver a resolução
>
> Divergente: $a + 3 + 2 = 0$, então $a = -5$.

**9.** $f(x, y) = x^3 - 3xy^2$ é harmônica?

> [!resposta] Ver a resolução
>
> $f_{xx} = 6x$ e $f_{yy} = -6x$. Soma **zero**: é harmônica.

**10.** Quais contas fazem sentido: $\nabla(\nabla \cdot \vec{F})$, $\ \nabla \cdot (\nabla f)$, $\ \nabla \times f$?

> [!resposta] Ver a resolução
>
> Primeira: gradiente de um número. **Sim.**
>
> Segunda: divergente de um vetor. **Sim**, é o laplaciano.
>
> Terceira: rotacional de um número. **Não.**

## Difícil

**11.** Existe campo $\vec{G}$ com $\nabla \times \vec{G} = (x, y, z)$?

> [!resposta] Ver a resolução
>
> O divergente de um rotacional é sempre zero.
>
> Aqui ele é $1 + 1 + 1 = 3$. **Não existe.**

**12.** Um disco gira a 5 radianos por segundo. A velocidade é $(-5y, 5x)$. Compare o rotacional com a rotação.

> [!resposta] Ver a resolução
>
> Rotacional: $5 + 5 = 10$, o **dobro** da rotação. Vale para qualquer corpo rígido.

**13.** Mostre que $\nabla \times (\nabla f) = \vec{0}$, olhando a terceira componente.

> [!resposta] Ver a resolução
>
> $\frac{\partial}{\partial x}(f_y) - \frac{\partial}{\partial y}(f_x) = f_{yx} - f_{xy}$
>
> As cruzadas são iguais: dá **0**. As outras componentes, do mesmo jeito.

**14.** Calcule o divergente de $\dfrac{(x, y, z)}{r^3}$, com $r = \sqrt{x^2 + y^2 + z^2}$, fora da origem.

> [!resposta] Ver a resolução
>
> $\frac{\partial}{\partial x}\left(\frac{x}{r^3}\right) = \frac{1}{r^3} - \frac{3x^2}{r^5}$
>
> Some as três: $\frac{3}{r^3} - \frac{3r^2}{r^5} = 0$.
>
> É o campo da gravidade: nada brota, a não ser no ponto central.

**15.** Um cano tem água entrando a 3 m/s e saindo a 5 m/s, sem furo e sem mudar de largura. É possível, com água incompressível?

> [!resposta] Ver a resolução
>
> Incompressível quer dizer divergente **zero**: o que entra tem de sair igual.
>
> Aqui sai mais do que entra. **Impossível**: ou o cano estreita, ou entra água no meio.

## Muito difícil

**16.** Para que $n$ o campo $r^n(x, y, z)$ não tem fontes fora da origem?

> [!resposta] Ver a resolução
>
> $\frac{\partial}{\partial x}(r^n x) = r^n + nr^{n-2}x^2$.
>
> Somando as três: $3r^n + nr^{n-2} \cdot r^2 = (3 + n)r^n$.
>
> Zero só em $n = -3$. É o campo da gravidade e o da carga elétrica.

**17.** Mostre que $\nabla \cdot (f\vec{F}) = \nabla f \cdot \vec{F} + f\, \nabla \cdot \vec{F}$.

> [!resposta] Ver a resolução
>
> Na primeira componente: $(fP)_x = f_xP + fP_x$.
>
> As outras duas são iguais, com $y$ e $z$.
>
> Junte: os termos com derivada de $f$ formam $\nabla f \cdot \vec{F}$, e os outros, $f$ vezes o divergente.

**18.** Ache todas as funções $f(r)$ harmônicas no plano que dependem só da distância $r$ até a origem.

> [!resposta] Ver a resolução
>
> No plano, o laplaciano de $f(r)$ é $f'' + \frac{f'}{r} = \frac{(rf')'}{r}$.
>
> Zero: $rf' = a$, então $f' = \frac{a}{r}$.
>
> $f = a\ln r + b$. É o potencial de um fio carregado visto de cima.

**19.** Ache um campo $\vec{G}$ com $\nabla \times \vec{G} = (0, 0, 2x)$.

> [!resposta] Ver a resolução
>
> Primeiro, a condição: o divergente de $(0, 0, 2x)$ é 0. Pode existir.
>
> Só a terceira componente importa: $Q_x - P_y = 2x$.
>
> $\vec{G} = (0, x^2, 0)$ serve. Somar um gradiente qualquer dá outra resposta certa.

**20.** Um fluido gira com velocidade $\vec{v} = \omega(r) \cdot (-y, x)$. Que $\omega(r)$ dá rotacional zero fora do centro, mesmo com tudo girando?

> [!resposta] Ver a resolução
>
> $Q_x - P_y = 2\omega + r\omega'$.
>
> Zero: $\frac{\omega'}{\omega} = -\frac{2}{r}$, então $\omega = \frac{c}{r^2}$.
>
> As voltas de fora são mais lentas, na medida certa: uma folha dá a volta no ralo **sem girar** em torno de si.

## Errou algum? Volte aqui

- **1, 2, 5, 8, 15 e 16:** [Divergente](/conceitos/divergente)
- **3, 7, 12, 19 e 20:** [Rotacional](/conceitos/rotacional)
- **4, 6, 9, 10, 11, 13, 14, 17 e 18:** [Propriedades do operador nabla e o laplaciano](/conceitos/propriedades-do-operador-nabla)
