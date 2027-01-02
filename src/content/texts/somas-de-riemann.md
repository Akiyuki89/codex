> [!definicao]
>
> Uma **soma de Riemann** aproxima a área embaixo de uma curva por **retângulos**. A integral é o limite dessa soma quando os retângulos ficam infinitamente finos:

$$
\int_a^b f(x)\, dx = \lim_{n \to \infty} \sum_{k=1}^{n} \verde{f(x_k)} \cdot \ambar{\Delta x} \qquad \Delta x = \frac{b - a}{n}
$$

> [!analogia] A foto em pixels
>
> Uma foto digital é feita de quadradinhos. Com 20, você vê borrões. Com 20 mil, reconhece o rosto. Com 20 milhões, nem percebe que há quadradinhos. Os retângulos são os **pixels** da área.

```figura
titulo: Aumente n e escolha onde medir a altura
plano: -0.2 2.2 -0.3 4.3
altura: 290
marcas: 0.5 1
controle: n 2 60 4 1
controle: onde 0 1 0 0.5
leitura: soma = {soma(((k-1+onde)*2/n)^2*2/n,1,n)}   área exata = {8/3}
retangulos lilas: x^2 0 2 n onde
curva verde: x^2 0 2.08
```

Em **onde**, 0 mede a altura na **esquerda** de cada pedaço, 0,5 no **meio** e 1 na **direita**.

## Com quatro retângulos

**$f(x) = x^2$ de 0 a 2.**

```conta
Medindo a altura na direita de cada pedaço
\Delta x = \frac{2 - 0}{4} = 0,5 | o intervalo tem tamanho 2; são 4 pedaços
x = 0,5;\ 1;\ 1,5;\ 2 | a beirada direita de cada pedaço: ande de 0,5 em 0,5
f(x) = 0,25;\ 1;\ 2,25;\ 4 | as alturas: eleve cada um ao quadrado
0,25 + 1 + 2,25 + 4 = 7,5 | some as alturas
7,5 \cdot 0,5 = 3,75 | a largura é a mesma em todos: multiplique uma vez só
```

```conta
Medindo na esquerda
x = 0;\ 0,5;\ 1;\ 1,5 | a beirada esquerda de cada pedaço
f(x) = 0;\ 0,25;\ 1;\ 2,25 | os quadrados
(0 + 0,25 + 1 + 2,25) \cdot 0,5 = 3,5 \cdot 0,5 = 1,75 | some e multiplique pela largura
```

```conta
Medindo no meio
x = 0,25;\ 0,75;\ 1,25;\ 1,75 | o ponto do meio de cada pedaço
f(x) = 0,0625;\ 0,5625;\ 1,5625;\ 3,0625 | os quadrados
5,25 \cdot 0,5 = 2,625 | as alturas somam 5,25
```

A área exata é $\frac{8}{3} \approx 2,667$. Ela está **entre** a esquerda, $1,75$, e a direita, $3,75$. O meio quase acertou.

| Escolha | Em função crescente |
| --- | --- |
| esquerda | dá **menos** |
| direita | dá **mais** |
| meio | erra pouco |

## Levar até o infinito

Agora com $n$ retângulos, para chegar ao valor **exato**.

```conta
Escrever a soma com $n$ retângulos
\Delta x = \frac{2 - 0}{n} = \frac{2}{n} | a largura de cada um
x_k = k \cdot \frac{2}{n} = \frac{2k}{n} | a beirada direita do pedaço número $k$
f(x_k) = \left(\frac{2k}{n}\right)^2 = \frac{4k^2}{n^2} | a altura: eleve ao quadrado em cima e embaixo
f(x_k) \cdot \Delta x = \frac{4k^2}{n^2} \cdot \frac{2}{n} = \frac{8k^2}{n^3} | altura vezes largura
S_n = \frac{8}{n^3}\sum_{k=1}^{n} k^2 | some todos; $\frac{8}{n^3}$ é igual em todas as parcelas e sai
```

Falta somar os quadrados, $1^2 + 2^2 + \ldots + n^2$. A [soma dos quadrados](/conceitos/somatorios) tem fórmula, e ela vem de um truque com cubos.

```conta
De onde vem a soma dos quadrados, $Q$
(k + 1)^3 - k^3 = 3k^2 + 3k + 1 | abra o cubo: o $k^3$ cancela
(n + 1)^3 - 1 = 3Q + 3 \cdot \frac{n(n + 1)}{2} + n | some de $k = 1$ até $n$: na esquerda, só sobram as pontas
3Q = (n + 1)^3 - (n + 1) - \frac{3n(n + 1)}{2} | isole; note que $1 + n$ é $(n + 1)$
3Q = (n + 1)\left[(n + 1)^2 - 1 - \frac{3n}{2}\right] | ponha $(n + 1)$ em evidência
3Q = (n + 1)\left[n^2 + \frac{n}{2}\right] | abra: $n^2 + 2n + 1 - 1 - \frac{3n}{2}$
3Q = \frac{n(n + 1)(2n + 1)}{2} | $n^2 + \frac{n}{2} = \frac{n(2n + 1)}{2}$
Q = \frac{n(n + 1)(2n + 1)}{6} | divida por 3
```

Teste com $n = 4$: $1 + 4 + 9 + 16 = 30$, e a fórmula dá $\frac{4 \cdot 5 \cdot 9}{6} = \frac{180}{6} = 30$.

```conta
Deixar $n$ crescer sem parar
S_n = \frac{8}{n^3} \cdot \frac{n(n + 1)(2n + 1)}{6} | troque a soma dos quadrados pela fórmula
S_n = \frac{8}{6} \cdot \frac{n + 1}{n} \cdot \frac{2n + 1}{n} | um $n$ de cima cancela um $n$ de baixo
S_n = \frac{4}{3}\left(1 + \frac{1}{n}\right)\left(2 + \frac{1}{n}\right) | divida cada parcela por $n$
\lim_{n \to \infty} S_n = \frac{4}{3} \cdot 1 \cdot 2 = \frac{8}{3} | $\frac{1}{n}$ vai a zero
```

Com $n = 4$, a fórmula dá $\frac{4}{3} \cdot 1,25 \cdot 2,25 = 3,75$: o mesmo número que somamos à mão.

## Reconhecer uma integral disfarçada

Às vezes o caminho é o contrário. **Quanto é $\lim_{n \to \infty} \sum_{k=1}^{n} \frac{1}{n}\sqrt{\frac{k}{n}}$?**

- $\frac{1}{n}$ é a largura: intervalo de tamanho 1.
- $\frac{k}{n}$ é o $x$, que vai de 0 a 1.
- A altura é $\sqrt{x}$.

```conta
Resolver a integral que apareceu
\int_0^1 \sqrt{x}\, dx = \int_0^1 x^{\frac{1}{2}}\, dx | escreva a raiz como expoente
= \left[\frac{2}{3}x^{\frac{3}{2}}\right]_0^1 | some 1 ao expoente e divida por $\frac{3}{2}$
= \frac{2}{3} \cdot 1 - \frac{2}{3} \cdot 0 = \frac{2}{3} | ponta de cima menos ponta de baixo
```

A soma assustadora virou uma integral de três linhas. Com $n = 4$, a soma dá $\frac{0,5 + 0,707 + 0,866 + 1}{4} = 0,768$; com $n = 1.000$, $0,667$.

> [!nao] Esquecer a largura
>
> Somar só as alturas não dá área. $0,25 + 1 + 2,25 + 4 = 7,5$ é uma pilha de alturas. Falta multiplicar por $0,5$.

> [!atencao] Abaixo do eixo, o retângulo é negativo
>
> A altura $f(x_k)$ leva o sinal junto. A soma já desconta sozinha.

## Quando o limite existe

Se $f$ é **contínua** em $[a, b]$, o limite existe e é o mesmo para qualquer escolha de pontos. Alguns saltos também não atrapalham: um degrau tem largura zero e não contribui com área.

## Indo mais fundo: por que as sobras somem

Em uma função crescente, a diferença entre a soma da direita e a da esquerda pode ser empilhada em uma coluna só:

```figura
titulo: Todas as sobras cabem em uma coluna
plano: -0.3 5.2 -0.3 4.4
altura: 260
marcas: 0 0
curva verde: 0.25*x^2 0 4
passo: As sobras, em cada pedaço.
retangulo ambar: 0 0 1 0.25
retangulo ambar: 1 0.25 1 0.75
retangulo ambar: 2 1 1 1.25
retangulo ambar: 3 2.25 1 1.75
passo: Deslize todas para a direita: uma torre de largura Δx.
retangulo ambar: 4.1 0 1 0.25
retangulo ambar: 4.1 0.25 1 0.75
retangulo ambar: 4.1 1 1 1.25
retangulo ambar: 4.1 2.25 1 1.75
```

A torre tem altura $f(b) - f(a)$, que é fixa, e largura $\Delta x$, que vai a **zero**. O erro total é menor que ela:

$$
\text{erro} \le \big(f(b) - f(a)\big) \cdot \Delta x \;\to\; 0
$$

```conta
A torre com números: $f(x) = x^2$ de 0 a 2
f(2) - f(0) = 4 - 0 = 4 | a altura da torre, que nunca muda
4 \cdot 0,5 = 2 | com 4 retângulos, $\Delta x = 0,5$
3,75 - 1,75 = 2 | confira: direita menos esquerda, lá de cima
4 \cdot 0,005 = 0,02 | com 400 retângulos, a torre quase sumiu
```

As duas somas são espremidas para o mesmo número, e é o [teorema do confronto](/conceitos/teorema-do-confronto) que termina a prova. Foi **Bernhard Riemann**, em 1854, quem deu a essa ideia a forma cuidadosa que leva seu nome.

## Treine

**1.** Aproxime $\int_0^3 x\, dx$ com 3 retângulos, pela direita. Qual é o exato?

> [!resposta] Ver a resposta
>
> Largura: $\Delta x = \frac{3 - 0}{3} = 1$. Pontos da direita: 1, 2 e 3, e as alturas são esses mesmos números.
>
> $$
> (1 + 2 + 3) \cdot 1 = 6
> $$
>
> O exato é um triângulo de base 3 e altura 3: $\frac{3 \cdot 3}{2} = 4,5$. A direita passou **1,5**.

**2.** E pelo meio?

> [!resposta] Ver a resposta
>
> Os pontos do meio são $0,5$, $1,5$ e $2,5$.
>
> $$
> (0,5 + 1,5 + 2,5) \cdot 1 = 4,5
> $$
>
> É o valor exato. Em retas, o triângulo que sobra de um lado tampa o que falta do outro.

**3.** Que integral é $\lim \sum_{k=1}^{n} \left(1 + \frac{2k}{n}\right)^3 \cdot \frac{2}{n}$?

> [!resposta] Ver a resposta
>
> A largura é $\Delta x = \frac{2}{n}$: o intervalo tem tamanho 2.
>
> O ponto é $x_k = 1 + \frac{2k}{n}$. Com $k = 0$, vale 1; com $k = n$, vale $1 + 2 = 3$.
>
> A altura é $x_k^3$. Então a integral é $\int_1^3 x^3\, dx = \frac{81}{4} - \frac{1}{4}$ = **20**.
