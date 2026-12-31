> [!analogia] A mesa e o lápis
>
> O tampo da mesa é um plano, e um lápis em pé é a **normal**: diz tudo sobre a inclinação dela. Outro lápis, deitado no ar, é uma reta. Ele pode furar a mesa, ficar paralelo a ela ou estar encostado. E dois lápis no ar podem não se tocar **nem** ser paralelos: são as retas reversas.

```figura
titulo: A reta fura o plano
plano: -4 4 -2.8 3.2
altura: igual
eixos: nenhum
controle: h -1 1.5 0.5 0.25
leitura: plano na altura {h}, furado em ({0.5+h}, 0, {h})
superficie3 verde: u v h -2.4 2.4 -2.4 2.4
segmento3 ambar: -1.5 0 -2 3 0 2.5
ponto3 lilas: 0.5+h 0 h
```

## Fácil

**1.** Escreva a reta por $(1, 2, 3)$ na direção $(0, 1, -1)$.

> [!resposta] Ver a resolução
>
> $x = 1$, $\ y = 2 + t$, $\ z = 3 - t$

**2.** Qual é a normal do plano $5x - z = 3$?

> [!resposta] Ver a resolução
>
> $(5, 0, -1)$. O zero é do $y$, que não aparece.

**3.** Escreva o plano com normal $(2, -1, 4)$ por $(1, 1, 1)$.

> [!resposta] Ver a resolução
>
> $2x - y + 4z = 2 - 1 + 4$, então $2x - y + 4z = 5$.

**4.** O ponto $(3, 0, -1)$ está na reta $(1 + t,\ 2 - t,\ 3 - 2t)$?

> [!resposta] Ver a resolução
>
> $1 + t = 3$ dá $t = 2$.
>
> Confira as outras: $2 - 2 = 0$ e $3 - 4 = -1$. **Sim.**

**5.** Como estão os planos $x + 2y - z = 1$ e $2x + 4y - 2z = 7$?

> [!resposta] Ver a resolução
>
> A normal do segundo é o dobro da do primeiro. O dobro de 1 não é 7.
>
> **Paralelos**, sem ponto em comum.

## Médio

**6.** Ache o plano por $(1, 0, 2)$, $(3, 1, 2)$ e $(1, 2, 3)$.

> [!resposta] Ver a resolução
>
> $(2, 1, 0) \times (0, 2, 1) = (1, -2, 4)$
>
> $x - 2y + 4z = 9$. Confira com o segundo: $3 - 2 + 8 = 9$.

**7.** Onde a reta $(2 - t,\ 1 + t,\ 3t)$ fura o plano $x + 2y + z = 12$?

> [!resposta] Ver a resolução
>
> $(2 - t) + 2(1 + t) + 3t = 4 + 4t = 12$: $t = 2$.
>
> $(0, 3, 6)$

**8.** $(1 + t,\ 2t,\ 3 - t)$ e $(2s,\ 1 + s,\ 3s - 1)$ se cruzam?

> [!resposta] Ver a resolução
>
> $1 + t = 2s$ e $2t = 1 + s$: $t = 1$ e $s = 1$.
>
> Terceira: $3 - 1 = 2$ e $3 - 1 = 2$. **Sim**, em $(2, 2, 2)$.

**9.** Ache a reta comum a $x + y + z = 6$ e $x - y + z = 2$.

> [!resposta] Ver a resolução
>
> Subtraia: $2y = 4$, então $y = 2$.
>
> Sobra $x + z = 4$: $(t,\ 2,\ 4 - t)$.

**10.** Onde $2x + 3y - z = 6$ corta os três eixos?

> [!resposta] Ver a resolução
>
> Zere duas letras de cada vez: $(3, 0, 0)$, $(0, 2, 0)$ e $(0, 0, -6)$.

## Difícil

**11.** Ache o plano que contém a reta $(1 + t,\ 2,\ 3 - t)$ e o ponto $(0, 1, 1)$.

> [!resposta] Ver a resolução
>
> Duas direções: $(1, 0, -1)$ e, do ponto até a reta, $(1, 1, 2)$.
>
> Produto vetorial: $(1, -3, 1)$.
>
> $x - 3y + z = -2$. Confira com $(2, 2, 2)$: $2 - 6 + 2 = -2$.

**12.** Como estão as retas $(1 + 2t,\ t,\ 3)$ e $(2,\ 1 + s,\ 5 - s)$?

> [!resposta] Ver a resolução
>
> Direções $(2, 1, 0)$ e $(0, 1, -1)$: não são paralelas.
>
> $1 + 2t = 2$ dá $t = 0,5$, e $0,5 = 1 + s$ dá $s = -0,5$.
>
> Terceira: $3$ contra $5,5$. Não se cruzam: **reversas**.

**13.** Ache o plano que passa pela origem e pela reta comum a $x + y = 2$ e $y + z = 3$.

> [!resposta] Ver a resolução
>
> Feixe: $(x + y - 2) + k(y + z - 3) = 0$.
>
> Na origem: $-2 - 3k = 0$, então $k = -\frac{2}{3}$.
>
> Multiplique por 3: $3x + y - 2z = 0$.

**14.** Para que $k$ os planos $x + y = 3$, $y + z = 5$ e $x - z = k$ têm pontos em comum?

> [!resposta] Ver a resolução
>
> Primeiro menos segundo: $x - z = -2$.
>
> Com $k = -2$, os três dividem uma **reta** inteira.
>
> Com outro $k$, nada: formam um prisma, como uma barra de chocolate triangular.

**15.** O Sol brilha na direção $(1, 1, -2)$. Onde cai a sombra da ponta de um mastro em $(3, 4, 10)$?

> [!resposta] Ver a resolução
>
> $(3 + t,\ 4 + t,\ 10 - 2t)$ toca o chão em $t = 5$.
>
> $(8, 9, 0)$

## Muito difícil

**16.** Ache a reta por $(1, 2, 1)$ que encontra o eixo $x$ **e** a reta $(0, t, 3)$.

> [!resposta] Ver a resolução
>
> Ela está no plano que contém o ponto e o eixo $x$: $y = 2z$.
>
> Esse plano corta a outra reta em $t = 6$: $(0, 6, 3)$.
>
> Direção: $(-1, 4, 2)$.
>
> Confira: em $t = -\frac{1}{2}$, $(1,5;\ 0;\ 0)$, que está no eixo $x$.

**17.** Um cubo de lado 1 é cortado pelo plano $x + y + z = \frac{3}{2}$. Que figura aparece, e com que área?

> [!resposta] Ver a resolução
>
> O plano passa pelo meio de 6 arestas, como $\left(1, \frac{1}{2}, 0\right)$ e $\left(\frac{1}{2}, 1, 0\right)$.
>
> Vizinhos ficam a $\frac{\sqrt{2}}{2}$: é um **hexágono regular**.
>
> Área: $\frac{3\sqrt{3}}{2} \cdot \frac{1}{2} = \frac{3\sqrt{3}}{4} \approx 1,3$. Maior que uma face!

**18.** Ache os planos que dividem ao meio os ângulos entre $2x + 2y + z = 0$ e $z = 0$.

> [!resposta] Ver a resolução
>
> São os pontos à mesma distância dos dois: $\frac{\lvert 2x + 2y + z \rvert}{3} = \lvert z \rvert$.
>
> Com $+$: $2x + 2y + z = 3z$, ou $x + y - z = 0$.
>
> Com $-$: $x + y + 2z = 0$.
>
> São perpendiculares entre si: $1 + 1 - 2 = 0$.

**19.** Que plano por $(1, 2, 3)$ corta, com os eixos positivos, o tetraedro de **menor** volume?

> [!resposta] Ver a resolução
>
> $\frac{1}{a} + \frac{2}{b} + \frac{3}{c} = 1$, com volume $\frac{abc}{6}$.
>
> Três parcelas de soma fixa têm produto máximo quando são iguais: cada uma vale $\frac{1}{3}$.
>
> $a = 3$, $b = 6$, $c = 9$: $\frac{x}{3} + \frac{y}{6} + \frac{z}{9} = 1$, com volume **27**.

**20.** Em quantas partes, no máximo, 4 planos dividem o espaço?

> [!resposta] Ver a resolução
>
> Com 3 planos, são 8 partes.
>
> O quarto corta os outros três em 3 retas, que dividem **ele** em 7 regiões.
>
> Cada região parte um pedaço em dois: $8 + 7 = 15$.

## Errou algum? Volte aqui

- **1, 4 e 15:** [Retas no espaço](/conceitos/retas-no-espaco)
- **2 e 3:** [Vetor normal e equação do plano](/conceitos/equacao-do-plano)
- **6 e 11:** [Plano por três pontos](/conceitos/plano-por-tres-pontos)
- **8, 12 e 16:** [Duas retas no espaço](/conceitos/duas-retas-no-espaco)
- **7:** [Reta e plano](/conceitos/reta-e-plano)
- **5, 9 e 18:** [Dois planos](/conceitos/dois-planos)
- **10 e 19:** [Equações paramétricas e segmentária do plano](/conceitos/equacoes-parametricas-do-plano)
- **14, 17 e 20:** [Três planos](/conceitos/tres-planos)
- **13:** [Feixe de planos](/conceitos/feixe-de-planos)
