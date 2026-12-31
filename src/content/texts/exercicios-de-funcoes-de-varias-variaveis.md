> [!analogia] O mapa da serra
>
> Duas entradas, o lugar no mapa. Uma saída, a altitude. O mapa de trilhas mostra a montanha inteira em um papel plano, com **linhas de mesma altura**. Linhas juntas: subida forte. Linhas longe: quase plano. É tudo o que você precisa imaginar aqui.

```figura
titulo: Cada anel tem a mesma altura
plano: -4 4 -3 3
altura: 260
controle: c 1 8 4 1
leitura: altura {c}: raio {raiz(c)}
nivel neutro: x^2+y^2 1 2 4 8
circulo verde: 0 0 raiz(c)
```

## Aquecimento

**1.** $f(x, y) = x^2 y - 3y$. Quanto é $f(2, 5)$?

> [!resposta] Ver a resolução
>
> $4 \cdot 5 - 15 = 5$

**2.** Qual é o domínio de $f(x, y) = \sqrt{x - y}$?

> [!resposta] Ver a resolução
>
> $x - y \ge 0$, ou $y \le x$: a reta $y = x$ e tudo o que está **embaixo** dela.

**3.** Que forma têm as curvas de nível de $f(x, y) = y - x^2$?

> [!resposta] Ver a resolução
>
> $y - x^2 = c$ dá $y = x^2 + c$: **parábolas** iguais, uma em cima da outra.

**4.** Que superfície é $z = 6$? E $x^2 + y^2 = 4$, no espaço?

> [!resposta] Ver a resolução
>
> $z = 6$: um piso plano, na altura 6.
>
> $x^2 + y^2 = 4$: o $z$ está livre. É um **cano** de raio 2, em pé.

**5.** $\displaystyle\lim_{(x, y) \to (1, 2)} (3x + y^2)$

> [!resposta] Ver a resolução
>
> Sem armadilha, troque: $3 + 4 = 7$.

## Para firmar

**6.** Qual é o domínio de $f(x, y) = \ln(9 - x^2 - y^2)$?

> [!resposta] Ver a resolução
>
> $x^2 + y^2 < 9$: o **interior** do círculo de raio 3, sem a borda.

**7.** As curvas de nível de $f(x, y) = x^2 + 4y^2$ são o quê? Desenhe a do nível 4.

> [!resposta] Ver a resolução
>
> $\frac{x^2}{4} + y^2 = 1$: **elipse** que vai até 2 para os lados e até 1 para cima.

**8.** $\displaystyle\lim_{(x, y) \to (0, 0)} \frac{xy}{x^2 + y^2}$

> [!resposta] Ver a resolução
>
> Pelo eixo $x$ ($y = 0$): dá 0.
>
> Pela reta $y = x$: $\frac{x^2}{2x^2} = \frac{1}{2}$.
>
> Dois caminhos, duas respostas: **não existe**.

**9.** $\vec{r}(t) = (2t, t^2, 1)$. Ache a velocidade e a rapidez em $t = 1$.

> [!resposta] Ver a resolução
>
> $\vec{r}'(t) = (2, 2t, 0)$. Em $t = 1$: $(2, 2, 0)$.
>
> Rapidez: $\sqrt{4 + 4} = 2\sqrt{2} \approx 2,83$.

**10.** Que superfície é $z = x^2 - y^2$? Descreva os cortes.

> [!resposta] Ver a resolução
>
> Com $y = 0$: parábola para cima. Com $x = 0$: parábola para baixo.
>
> Sobe para um lado e desce para o outro: é a **sela**.

## Desafio

**11.** $\displaystyle\lim_{(x, y) \to (0, 0)} \frac{x^2 y}{x^2 + y^2}$

> [!resposta] Ver a resolução
>
> $\frac{x^2}{x^2 + y^2}$ nunca passa de 1.
>
> Então $\left\lvert \frac{x^2 y}{x^2 + y^2} \right\rvert \le \lvert y \rvert \to 0$.
>
> Espremido: o limite é **0**.

**12.** $\displaystyle\lim_{(x, y) \to (0, 0)} \frac{x^2 y}{x^4 + y^2}$. Teste retas e depois $y = x^2$.

> [!resposta] Ver a resolução
>
> Em qualquer reta $y = mx$: $\frac{mx^3}{x^4 + m^2x^2} \to 0$. Parece 0.
>
> Mas em $y = x^2$: $\frac{x^4}{2x^4} = \frac{1}{2}$.
>
> **Não existe.** Testar só retas engana.

**13.** Parametrize a hélice de raio 2 que sobe 6 a cada volta. Quanto mede uma volta?

> [!resposta] Ver a resolução
>
> $\vec{r}(t) = \left(2\cos t, 2\operatorname{sen} t, \frac{3t}{\pi}\right)$
>
> Desenrole o cano: vira um triângulo de catetos $4\pi$ e 6.
>
> $\sqrt{16\pi^2 + 36} \approx 13,9$

**14.** No mapa, as curvas de nível de 100, 110 e 120 m estão a 5 mm uma da outra em um lado do morro e a 1 mm no outro. Que lado é mais íngreme, e quantas vezes?

> [!resposta] Ver a resolução
>
> Mesma subida em 5 vezes menos chão: o lado das linhas a **1 mm** é 5 vezes mais íngreme.

**15.** Qual superfície é $x^2 + y^2 - z^2 = 1$? E com $-1$ no lugar do $1$?

> [!resposta] Ver a resolução
>
> Com 1: em qualquer altura há um círculo, o menor em $z = 0$. É uma **ampulheta de uma peça só**.
>
> Com $-1$: $x^2 + y^2 = z^2 - 1$ só existe se $\lvert z \rvert \ge 1$. São **duas tigelas** separadas.

## Errou algum? Volte aqui

- **1, 2 e 6:** [Funções de várias variáveis](/conceitos/funcoes-de-varias-variaveis)
- **3, 7 e 14:** [Curvas de nível](/conceitos/curvas-de-nivel)
- **4, 10 e 15:** [Superfícies mais comuns](/conceitos/superficies-mais-comuns)
- **5, 8, 11 e 12:** [Limites e continuidade em várias variáveis](/conceitos/limites-em-varias-variaveis)
- **9 e 13:** [Curvas paramétricas e funções vetoriais](/conceitos/curvas-parametricas-e-funcoes-vetoriais)
