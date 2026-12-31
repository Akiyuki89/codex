> [!analogia] O pão de forma
>
> Para saber o volume de um pão torto, corte em fatias finas, ache o volume de **uma** e some todas. Toda aplicação da integral é isso. Só muda o que é a fatia: um retângulo, um disco, uma casca, um pedacinho de caminho.

```figura
titulo: A de cima menos a de baixo
plano: -0.4 2.6 -0.5 4.6
altura: 240
controle: c 0.2 1.8 1 0.1
leitura: em x = {c}, a fatia tem altura {2*c-c^2}
entre lilas: 2*x x^2 0 2
curva verde: 2*x
curva ambar: x^2
segmento neutro: c c^2 c 2*c
```

## Fácil

**1.** Uma bomba enche a $4t$ litros por minuto. Quanto entra nos 5 primeiros minutos?

> [!resposta] Ver a resolução
>
> $\int_0^5 4t\, dt = \big[2t^2\big]_0^5 = 50$ litros

**2.** Área entre $y = 2x$ e $y = x^2$.

> [!resposta] Ver a resolução
>
> Cruzam em $x = 0$ e $x = 2$. A reta fica em cima.
>
> $\int_0^2 (2x - x^2)\, dx = 4 - \frac{8}{3} = \frac{4}{3}$

**3.** Gire $y = \sqrt{x}$, de 0 a 4, em torno do eixo $x$. Qual é o volume?

> [!resposta] Ver a resolução
>
> Cada fatia é um disco de raio $\sqrt{x}$ e área $\pi x$.
>
> $\int_0^4 \pi x\, dx = 8\pi$

**4.** Uma mola tem $k = 200$ N/m. Quanto trabalho estica de 0 a 0,1 m?

> [!resposta] Ver a resolução
>
> $\int_0^{0,1} 200x\, dx = 100 \cdot 0,01 = 1$ joule

**5.** Pesos de 2 kg em $x = 0$ e 6 kg em $x = 4$. Onde fica o centro de massa?

> [!resposta] Ver a resolução
>
> $\frac{2 \cdot 0 + 6 \cdot 4}{8} = 3$. Mais perto do mais pesado.

## Médio

**6.** Área entre $y = 4 - x^2$ e $y = x + 2$.

> [!resposta] Ver a resolução
>
> Cruzam onde $4 - x^2 = x + 2$: $x = -2$ e $x = 1$.
>
> $\int_{-2}^{1} (2 - x - x^2)\, dx = \frac{9}{2}$

**7.** Gire a região entre $y = x$ e $y = x^2$ em torno do eixo $x$.

> [!resposta] Ver a resolução
>
> Anel: disco de raio $x$ menos disco de raio $x^2$.
>
> $\pi\int_0^1 (x^2 - x^4)\, dx = \pi\left(\frac{1}{3} - \frac{1}{5}\right) = \frac{2\pi}{15}$

**8.** Gire a região embaixo de $y = x^2$, de 0 a 2, em torno do eixo $y$, com cascas.

> [!resposta] Ver a resolução
>
> Casca: volta $2\pi x$, altura $x^2$.
>
> $\int_0^2 2\pi x^3\, dx = 2\pi \cdot 4 = 8\pi$

**9.** Uma partícula tem $v(t) = t^2 - 4$ m/s, de 0 a 3 s. Deslocamento e distância?

> [!resposta] Ver a resolução
>
> Deslocamento: $\left[\frac{t^3}{3} - 4t\right]_0^3 = -3$ m.
>
> Ela inverte em $t = 2$. Trechos: $-\frac{16}{3}$ e $+\frac{7}{3}$.
>
> Distância: $\frac{23}{3} \approx 7,67$ m.

**10.** Comprimento de $y = \frac{2}{3}x^{\frac{3}{2}}$, de 0 a 3.

> [!resposta] Ver a resolução
>
> $y' = \sqrt{x}$, então o pedacinho é $\sqrt{1 + x}\, dx$.
>
> $\left[\frac{2}{3}(1 + x)^{\frac{3}{2}}\right]_0^3 = \frac{2}{3}(8 - 1) = \frac{14}{3}$

## Difícil

**11.** Mostre que o volume de uma esfera de raio $R$ é $\frac{4}{3}\pi R^3$.

> [!resposta] Ver a resolução
>
> Gire o meio círculo $y = \sqrt{R^2 - x^2}$ em torno do eixo $x$.
>
> $\pi\int_{-R}^{R} (R^2 - x^2)\, dx = \pi\left(2R^3 - \frac{2R^3}{3}\right) = \frac{4}{3}\pi R^3$

**12.** Um tanque em forma de caixa tem 2 m por 3 m de base e 4 m de água. Quanto trabalho tira toda a água por cima? Use 10.000 N por m³.

> [!resposta] Ver a resolução
>
> A fatia na profundidade $y$ pesa $10000 \cdot 6\, dy$ e sobe $y$.
>
> $\int_0^4 60000y\, dy = 60000 \cdot 8 = 480.000$ joules

**13.** Gire $y = \frac{1}{x}$, de 1 até o infinito, em torno do eixo $x$. O volume é infinito?

> [!resposta] Ver a resolução
>
> $\pi\int_1^{\infty} \frac{1}{x^2}\, dx = \pi$. **Finito!**
>
> Mas a área da superfície é infinita. Cabe só $\pi$ de tinta dentro, e nenhuma lata pintaria a parede. É a trombeta de Gabriel.

**14.** Ache a altura do centro de massa de meio disco de raio $R$.

> [!resposta] Ver a resolução
>
> Pappus: girar o meio disco faz uma esfera. Volume = área vezes caminho do centro.
>
> $\frac{4}{3}\pi R^3 = \frac{\pi R^2}{2} \cdot 2\pi\bar{y}$
>
> $$
> \bar{y} = \frac{4R}{3\pi} \approx 0,42R
> $$

**15.** Que reta horizontal $y = c$ divide ao meio a área entre $y = x^2$ e $y = 4$?

> [!resposta] Ver a resolução
>
> Até a altura $c$, a área é $2\int_0^c \sqrt{y}\, dy = \frac{4}{3}c^{\frac{3}{2}}$.
>
> Inteira ($c = 4$): $\frac{32}{3}$. Metade: $c^{\frac{3}{2}} = 4$.
>
> $c = 4^{\frac{2}{3}} \approx 2,52$. Acima do meio, porque a tigela é mais larga em cima.

## Muito difícil

**16.** Um furo cilíndrico atravessa uma esfera bem pelo centro, e o anel que sobra tem 6 cm de altura. Qual é o volume do anel?

> [!resposta] Ver a resolução
>
> Esfera de raio $R$, furo de raio $a$, com $R^2 - a^2 = 9$.
>
> Fatia na altura $z$: $\pi(R^2 - z^2) - \pi a^2 = \pi(9 - z^2)$.
>
> $\pi\int_{-3}^{3} (9 - z^2)\, dz = 36\pi$. O tamanho da esfera **não importa**!

**17.** Dois canos de raio 1 se cruzam em ângulo reto. Qual é o volume da parte comum?

> [!resposta] Ver a resolução
>
> Cortado na altura $z$, cada cano é uma faixa de largura $2\sqrt{1 - z^2}$. A parte comum é um **quadrado**.
>
> $\int_{-1}^{1} 4(1 - z^2)\, dz = \frac{16}{3}$. Curioso: não aparece $\pi$.

**18.** Uma corrente de 8 m e 16 kg está pendurada para fora de um prédio. Quanto trabalho a puxa toda, com $g = 10$? E só a metade dela?

> [!resposta] Ver a resolução
>
> 2 kg por metro, 20 N. O pedaço a $y$ do topo sobe $y$: $\int_0^8 20y\, dy = 640$ J.
>
> Puxar 4 m: os 4 de cima sobem até o topo ($\int_0^4 20y\, dy = 160$), e os 4 de baixo sobem 4 m cada ($80 \cdot 4 = 320$).
>
> **480 J**: a primeira metade custa três quartos do total.

**19.** Ache a área total entre $y = \operatorname{sen} x$ e $y = \operatorname{sen} 2x$, de $0$ a $\pi$.

> [!resposta] Ver a resolução
>
> Cruzam onde $\operatorname{sen} x(2\cos x - 1) = 0$: em $x = \frac{\pi}{3}$.
>
> De 0 a $\frac{\pi}{3}$, a do dobro fica em cima: $\frac{1}{4}$. Depois, embaixo: $\frac{9}{4}$.
>
> Total: $\frac{5}{2}$.

**20.** Uma tigela é a parábola $y = x^2$ girada em torno do eixo $y$. Despejando água a uma taxa fixa $q$, como o nível $h$ cresce com o tempo?

> [!resposta] Ver a resolução
>
> Volume até $h$: $\int_0^h \pi y\, dy = \frac{\pi h^2}{2}$.
>
> $\frac{\pi h^2}{2} = qt$, então $h = \sqrt{\frac{2qt}{\pi}}$.
>
> Cresce com a **raiz** do tempo: para dobrar o nível, 4 vezes mais água.

## Errou algum? Volte aqui

- **1 e 9:** [Integral de uma taxa: deslocamento e acúmulo](/conceitos/integral-de-uma-taxa)
- **2, 6, 15 e 19:** [Área entre curvas](/conceitos/area-entre-curvas)
- **3, 7, 11, 13, 16, 17 e 20:** [Volume de sólidos: discos e arruelas](/conceitos/volume-por-discos)
- **8:** [Volume de sólidos: cascas cilíndricas](/conceitos/volume-por-cascas)
- **10:** [Comprimento de arco](/conceitos/comprimento-de-arco)
- **4, 12 e 18:** [Trabalho de uma força variável](/conceitos/trabalho-de-uma-forca-variavel)
- **5 e 14:** [Centro de massa](/conceitos/centro-de-massa)
