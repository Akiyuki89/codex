> [!definicao]
>
> Se $g(x) \le f(x) \le h(x)$ perto de $a$, e $g$ e $h$ vão para o **mesmo** número $L$, então $f$ também vai para $L$. Ela não tem para onde fugir.

$$
g(x) \le f(x) \le h(x), \quad \lim_{x \to a} g = \lim_{x \to a} h = L \quad\Rightarrow\quad \lim_{x \to a} f = L
$$

> [!analogia] Dois policiais e um suspeito
>
> Dois policiais andam, um de cada lado, segurando um suspeito pelos braços. Os dois vão para a **mesma delegacia**. O suspeito pode espernear, cambalear, tentar correr. Não importa: vai para a delegacia também.

```figura
titulo: Presa entre as duas parábolas
plano: -1 1 -1 1
altura: 280
marcas: 0.5 0.5
passo: x² e −x² vão para 0 quando x vai para 0.
curva lilas: x^2
curva lilas: -x^2
texto lilas: -0.62 0.75 | x²
texto lilas: -0.62 -0.75 | −x²
passo: x²·sen(1/x) enlouquece, mas nunca sai do meio delas.
curva lilas: x^2
curva lilas: -x^2
curva verde: x^2*sen(1/x) -1 -0.02
curva verde: x^2*sen(1/x) 0.02 1
passo: No zero, as duas se fecham. A do meio é obrigada a ir para 0.
curva lilas: x^2
curva lilas: -x^2
curva verde: x^2*sen(1/x) -1 -0.02
curva verde: x^2*sen(1/x) 0.02 1
ponto ambar: 0 0 | limite 0 @ 0.3 -0.16
```

## Quando usar

Quando a função tem um pedaço que **oscila sem se decidir**, mas fica dentro de uma faixa. Os suspeitos de sempre:

$$
-1 \le \operatorname{sen}(\text{qualquer coisa}) \le 1 \qquad\qquad -1 \le \cos(\text{qualquer coisa}) \le 1
$$

## O exemplo clássico

**$\lim_{x \to 0} x^2 \operatorname{sen}\frac{1}{x}$.** As propriedades não ajudam, porque $\lim \operatorname{sen}\frac{1}{x}$ não existe.

```conta
Prender e fechar
-1 \le \sen\frac{1}{x} \le 1 | o seno de qualquer coisa fica nessa faixa
-x^2 \le x^2\sen\frac{1}{x} \le x^2 | multiplique por $x^2$, que nunca é negativo: os sinais $\le$ não viram
-x^2 \to 0 \qquad x^2 \to 0 | as duas de fora vão para o mesmo lugar
\lim_{x \to 0} x^2\sen\frac{1}{x} = 0 | a do meio vai junto
```

Com $x = 0,01$: a função está presa entre $-0,0001$ e $0,0001$, por mais que o seno oscile.

> [!atencao] Multiplicar por negativo vira a desigualdade
>
> Com $x$ no lugar de $x^2$, o sinal depende do lado. Nesse caso, use o módulo: $\left\lvert x \operatorname{sen}\frac{1}{x} \right\rvert \le \lvert x \rvert$.

## O atalho: zero vezes limitada

Esse exemplo se repete tanto que virou uma regra:

$$
\underbrace{f(x)}_{\to\, 0} \cdot \underbrace{g(x)}_{\text{limitada}} \;\to\; 0
$$

**Limitada** quer dizer que fica dentro de uma faixa fixa, mesmo sem ter limite. Algo que encolhe até nada, vezes algo que não passa de um certo tamanho, encolhe até nada.

> [!nao] Não vale se a outra não é limitada
>
> $x \cdot \frac{1}{x}$ é “zero vezes” algo que explode, e o resultado é 1. Confira a faixa antes de usar.

## No infinito também

**$\lim_{x \to \infty} \frac{\cos x}{x}$.**

```conta
Prender uma oscilação que não acaba
-1 \le \cos x \le 1 | a faixa do cosseno
-\frac{1}{x} \le \frac{\cos x}{x} \le \frac{1}{x} | divida por $x$, que é positivo lá longe
-\frac{1}{x} \to 0 \qquad \frac{1}{x} \to 0 | as duas de fora somem
\lim_{x \to \infty} \frac{\cos x}{x} = 0 | a do meio também
```

**$\lim_{x \to \infty} \frac{5x + \operatorname{sen} x}{x}$.** Separe: $\frac{5x}{x} + \frac{\operatorname{sen} x}{x} = 5 + \frac{\operatorname{sen} x}{x} \to 5 + 0 = 5$. A oscilação continua para sempre, mas, dividida por $x$, fica invisível.

## O que o teorema exige

As duas de fora têm de ir para o **mesmo** número. Se $-1 \le f(x) \le 1$, e só isso, você **não** pode concluir nada: $f$ pode ir para qualquer lugar no meio ou não ir para nenhum. Os policiais precisam ir para a **mesma** delegacia.

## Indo mais fundo: prender uma área

O teorema é usado para medir o que não tem fórmula. **Arquimedes** prendeu o círculo de raio 1 entre dois polígonos, um por dentro e outro por fora:

```figura
titulo: O círculo preso entre dois hexágonos
plano: -1.8 1.8 -1.35 1.35
altura: igual
eixos: nenhum
circulo verde: 0 0 1
passo: O de dentro é menor que o círculo.
poligono lilas: 1 0 0.5 raiz(3)/2 -0.5 raiz(3)/2 -1 0 -0.5 -raiz(3)/2 0.5 -raiz(3)/2
passo: O de fora é maior.
poligono ambar: 2/raiz(3) 0 1/raiz(3) 1 -1/raiz(3) 1 -2/raiz(3) 0 -1/raiz(3) -1 1/raiz(3) -1
passo: Com mais lados, os dois se fecham. No meio está o π.
poligono lilas: 1 0 cos(pi/6) 0.5 0.5 cos(pi/6) 0 1 -0.5 cos(pi/6) -cos(pi/6) 0.5 -1 0 -cos(pi/6) -0.5 -0.5 -cos(pi/6) 0 -1 0.5 -cos(pi/6) cos(pi/6) -0.5
circulo ambar: 0 0 1.035
```

```conta
O primeiro passo dele, com 6 lados e raio 1
6 \cdot 1 = 6 | o hexágono de dentro: cada lado é igual ao raio
6 \cdot \frac{2}{\sqrt{3}} = 4\sqrt{3} \approx 6,93 | o de fora: o raio é a **altura** de cada triângulo, e o lado vale $\frac{2}{\sqrt{3}}$
6 < 2\pi < 6,93 | a volta do círculo mede $2\pi$ e está presa entre as duas
3 < \pi < 3,47 | divida por 2
```

Depois ele dobrou os lados: 12, 24, 48, 96. A cada vez, as duas de fora se aproximam.

Com 96 lados, ele obteve pelos perímetros:

$$
3 + \frac{10}{71} < \pi < 3 + \frac{1}{7}
$$

Ou seja, entre $3,1408$ e $3,1429$. Dois mil anos antes do Cálculo, era o teorema do confronto em ação.

## Treine

**1.** Se $4 - x^2 \le f(x) \le 4 + x^2$ para todo $x$, quanto é $\lim_{x \to 0} f(x)$?

> [!resposta] Ver a resposta
>
> $\lim_{x \to 0} (4 - x^2) = 4 - 0 = 4$ e $\lim_{x \to 0} (4 + x^2) = 4 + 0 = 4$.
>
> As duas de fora vão para o mesmo número. Logo, $f$ também: **4**.

**2.** $\lim_{x \to 0} x \cos\frac{3}{x}$

> [!resposta] Ver a resposta
>
> $\left\lvert \cos\frac{3}{x} \right\rvert \le 1$. Multiplique por $\lvert x \rvert$:
>
> $$
> 0 \le \left\lvert x\cos\frac{3}{x} \right\rvert \le \lvert x \rvert
> $$
>
> Os dois de fora vão a zero: o limite é **0**.

**3.** Dá para usar “zero vezes limitada” em $\lim_{x \to 0} x \cdot \ln x$?

> [!resposta] Ver a resposta
>
> Não. $\ln x$ vai para $-\infty$, não é limitada. O limite é 0, mas por outro motivo: a [regra de L'Hôpital](/conceitos/regra-de-lhopital).
