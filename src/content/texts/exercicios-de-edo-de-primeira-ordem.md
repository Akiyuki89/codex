> [!analogia] Separar as roupas
>
> Antes de lavar, você separa brancas e coloridas. Aqui: tudo o que tem $y$ de um lado, tudo o que tem $x$ do outro. Deu para separar? Integre os dois montes. Não deu? Aí sim, abra a caixa dos outros métodos.

## Fácil

**1.** $y' = 5y$, $y(0) = 2$

> [!resposta] Ver a resolução
>
> Crescimento exponencial: $y = 2e^{5x}$.

**2.** $y' = \dfrac{x}{y}$, $y(0) = 3$

> [!resposta] Ver a resolução
>
> $y\, dy = x\, dx$, então $\frac{y^2}{2} = \frac{x^2}{2} + C$.
>
> Com $y(0) = 3$: $y^2 = x^2 + 9$, e $y = \sqrt{x^2 + 9}$.

**3.** Um remédio cai pela metade a cada 6 horas. Quanto sobra de 80 mg depois de 18 horas?

> [!resposta] Ver a resolução
>
> Três metades: $80 \to 40 \to 20 \to 10$ mg.

**4.** $y' = 2xy$, $y(0) = 1$

> [!resposta] Ver a resolução
>
> $\frac{dy}{y} = 2x\, dx$, então $\ln y = x^2 + C$.
>
> $y = e^{x^2}$

**5.** $P' = 0,2P\left(1 - \dfrac{P}{1000}\right)$. Para onde vai a população, a longo prazo?

> [!resposta] Ver a resolução
>
> Logística: vai para a capacidade, **1000**, começando de qualquer valor positivo.

## Médio

**6.** $y' + 2y = 6$, $y(0) = 0$

> [!resposta] Ver a resolução
>
> Fator integrante $e^{2x}$: $(e^{2x}y)' = 6e^{2x}$.
>
> $e^{2x}y = 3e^{2x} + C$, então $y = 3 + Ce^{-2x}$.
>
> $C = -3$: $y = 3 - 3e^{-2x}$

**7.** $y' + \dfrac{y}{x} = x$, para $x > 0$

> [!resposta] Ver a resolução
>
> Fator: $e^{\int 1/x\, dx} = x$.
>
> $(xy)' = x^2$, então $xy = \frac{x^3}{3} + C$.
>
> $y = \frac{x^2}{3} + \frac{C}{x}$

**8.** Um café a 90 °C esfria em uma sala a 20 °C e chega a 60 °C em 10 min. Qual é a temperatura aos 20 min?

> [!resposta] Ver a resolução
>
> A **diferença** cai em proporção: de 70 para 40 em 10 min, um fator $\frac{4}{7}$.
>
> Mais 10 min: $40 \cdot \frac{4}{7} \approx 22,9$.
>
> $20 + 22,9 \approx 42,9$ °C

**9.** $(2xy + 1)\, dx + (x^2 + 3y^2)\, dy = 0$

> [!resposta] Ver a resolução
>
> Cruzadas: $2x$ e $2x$. É **exata**.
>
> Potencial: $x^2 y + x + g(y)$, com $g' = 3y^2$.
>
> $x^2 y + x + y^3 = C$

**10.** Resolva o tanque de sal: $S' = 6 - \dfrac{S}{50}$, $S(0) = 0$. Quanto sal há em 50 min?

> [!resposta] Ver a resolução
>
> $S = 300 - 300e^{-t/50}$
>
> $S(50) = 300(1 - e^{-1}) \approx 190$ g

## Difícil

**11.** $y' = y - xy^2$. Use $u = \dfrac{1}{y}$ (Bernoulli).

> [!resposta] Ver a resolução
>
> $u' = -\frac{y'}{y^2} = -\frac{1}{y} + x = -u + x$
>
> $u' + u = x$ tem solução $u = x - 1 + Ce^{-x}$.
>
> $$
> y = \frac{1}{x - 1 + Ce^{-x}}
> $$

**12.** Um osso tem 30% do carbono-14 original. A meia-vida é 5.730 anos. Que idade ele tem?

> [!resposta] Ver a resolução
>
> $0,5^{t/5730} = 0,3$
>
> $t = 5730 \cdot \frac{\ln 0,3}{\ln 0,5} \approx 9.950$ anos

**13.** Uma dívida de R\$ 10.000 rende juros contínuos de 12% ao ano. Você paga R\$ 2.400 por ano, sem parar. Quando acaba?

> [!resposta] Ver a resolução
>
> $D' = 0,12D - 2400$. Equilíbrio: 20.000.
>
> $D = 20000 - 10000e^{0,12t}$
>
> Zera quando $e^{0,12t} = 2$: $t \approx 5,8$ anos.

**14.** $y' = \dfrac{x + y}{x}$, $y(1) = 2$

> [!resposta] Ver a resolução
>
> $y' = 1 + \frac{y}{x}$. Chame $v = \frac{y}{x}$: $y = vx$ e $y' = v + xv'$.
>
> $xv' = 1$, então $v = \ln x + C$.
>
> $y = x\ln x + Cx$, com $C = 2$: $y = x\ln x + 2x$.

**15.** Um peixe segue $P' = P\left(1 - \dfrac{P}{100}\right) - h$, em toneladas por ano. Qual é a maior pesca $h$ que não acaba com a espécie?

> [!resposta] Ver a resolução
>
> O crescimento $P - \frac{P^2}{100}$ tem máximo 25, em $P = 50$.
>
> Pescando mais que **25 t** por ano, $P' < 0$ em qualquer $P$: a espécie some.
>
> E 25 já é perigoso: abaixo de 50 t, um ano ruim basta.

## Muito difícil

**16.** Resolva $y' = (x + y)^2$, $y(0) = 0$.

> [!resposta] Ver a resolução
>
> Troque $u = x + y$: $u' = 1 + y' = 1 + u^2$.
>
> Separe: $\arctg u = x + c$, com $u(0) = 0$, então $c = 0$.
>
> $y = \tg x - x$, até $x = \frac{\pi}{2}$.

**17.** Ache as curvas que cruzam todas as parábolas $y = Cx^2$ em ângulo reto.

> [!resposta] Ver a resolução
>
> Nas parábolas, $C = \frac{y}{x^2}$, então $y' = 2Cx = \frac{2y}{x}$.
>
> As perpendiculares têm $y' = -\frac{x}{2y}$.
>
> Separe: $y^2 = -\frac{x^2}{2} + c$, ou $x^2 + 2y^2 = K$. São **elipses**.

**18.** Um tanque cilíndrico tem um furo embaixo, e a água sai com velocidade proporcional a $\sqrt{h}$. Ele leva 10 minutos para cair de 100 cm a 25 cm. Quanto falta para esvaziar?

> [!resposta] Ver a resolução
>
> $h' = -k\sqrt{h}$, então $\sqrt{h} = 10 - \frac{k}{2}t$.
>
> Em 10 min, $\sqrt{25} = 5$: a raiz perde 5 em 10 minutos, sempre no mesmo ritmo.
>
> Faltam 5: mais **10 minutos**. A última quarta parte demora tanto quanto as três primeiras.

**19.** Um paraquedista de 80 kg cai com freio do ar $cv^2$ e chega a 50 m/s no máximo. Quanto tempo leva até 25 m/s? Use $g = 10$.

> [!resposta] Ver a resolução
>
> No limite, $cv^2 = mg$. Então $v' = g\left(1 - \frac{v^2}{V^2}\right)$, com $V = 50$.
>
> Separe, com frações parciais: $t = \frac{V}{2g}\ln\frac{V + v}{V - v}$.
>
> $\frac{50}{20}\ln\frac{75}{25} = 2,5 \cdot 1,0986 \approx 2,75$ s

**20.** Um corpo é achado às 22 h com 30 °C, em uma sala a 20 °C. Às 23 h, tem 28 °C. Vivo, tinha 37 °C. A que horas morreu?

> [!resposta] Ver a resolução
>
> A diferença para a sala: de 10 para 8 em uma hora. Fator $0,8$ por hora.
>
> Na morte, a diferença era 17: $10 = 17 \cdot 0,8^t$.
>
> $t = \frac{\ln(1,7)}{\ln(1,25)} \approx 2,38$ h antes das 22 h: perto das **19h37**.

## Errou algum? Volte aqui

- **1, 3, 8, 12, 13 e 20:** [Crescimento e decaimento exponencial](/conceitos/crescimento-e-decaimento-exponencial)
- **2, 4, 17, 18 e 19:** [Equações separáveis](/conceitos/equacoes-separaveis)
- **5 e 15:** [Equação logística: crescimento com limite](/conceitos/equacao-logistica)
- **6, 7 e 10:** [Equações lineares de primeira ordem e o fator integrante](/conceitos/equacoes-lineares-de-primeira-ordem)
- **9:** [Equações exatas](/conceitos/equacoes-exatas)
- **11, 14 e 16:** [Substituições: homogêneas e Bernoulli](/conceitos/substituicoes-em-equacoes-diferenciais)
