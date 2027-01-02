> [!definicao]
>
> O **teorema de Taylor** diz que o erro do polinômio de grau $n$ é, para algum $c$ entre $a$ e $x$:

$$
R_n(x) = \frac{f^{(n+1)}(c)}{(n + 1)!}(x - a)^{n+1}
$$

Se a derivada nunca passa de $M$ no caminho, $\lvert R_n(x) \rvert \le \frac{M}{(n + 1)!}\lvert x - a \rvert^{n+1}$.

> [!analogia] O orçamento do pedreiro
>
> Um bom pedreiro diz “fica em 5 mil” e completa: “no máximo **200 a mais ou a menos**”. A segunda frase vale tanto quanto a primeira. Um valor aproximado sem a margem de erro não serve para decidir nada. O resto de Taylor é essa margem, com garantia assinada.

```figura
titulo: O erro ao imitar eˣ, conforme o grau
plano: -0.2 2.6 -1 13.5
altura: 280
marcas: 0.5 2
controle: n 0 6 1 1
leitura: em x = 2: aproximação {soma(2^k/fat(k),0,n)}   erro {exp(2)-soma(2^k/fat(k),0,n)}
curva neutro: exp(x) 0 2.55
curva verde: soma(x^k/fat(k),0,n) 0 2.55
segmento erro: 2 soma(2^k/fat(k),0,n) 2 exp(2)
ponto neutro: 2 exp(2)
ponto verde: 2 soma(2^k/fat(k),0,n)
```

## Ler a fórmula

É o **próximo termo** da série, com uma diferença: a derivada está em $c$, um ponto que ninguém conhece. Não faz mal. Você não quer o erro exato, só um **teto**. Então use o pior caso.

## De onde vem o teto

Veja no grau 1, a reta tangente, com $a = 0$ e $x > 0$. Suponha que a segunda derivada nunca passe de $M$.

```conta
Integrar o teto, duas vezes
\lvert f''(t) \rvert \le M | o ponto de partida: a curvatura tem limite
\lvert f'(x) - f'(0) \rvert \le \int_0^x M\, dt = Mx | integre: a inclinação muda no máximo $M$ por unidade andada
\lvert f(x) - f(0) - f'(0)x \rvert \le \int_0^x Mt\, dt | integre de novo: à esquerda aparece o erro da reta
\lvert R_1(x) \rvert \le \frac{Mx^2}{2} | cada integral soma 1 ao expoente e divide: nasce o $2!$
\lvert R_n(x) \rvert \le \frac{M}{(n + 1)!}\,x^{n+1} | com mais derivadas, integre mais vezes: surge o fatorial
```

## Usar

**Estime $\cos(0,3)$ com $1 - \frac{x^2}{2}$ e diga o erro.**

```conta
A conta inteira
1 - \frac{0,3^2}{2} = 1 - \frac{0,09}{2} = 0,955 | o valor aproximado
R_3(x) = \frac{f^{(4)}(c)}{4!}x^4 | o termo em $x^3$ é zero: o polinômio já é o de grau 3, e o erro usa o grau **4**
\lvert f^{(4)}(c) \rvert = \lvert \cos c \rvert \le 1 | a quarta derivada do cosseno é o cosseno: $M = 1$
\frac{0,3^4}{4!} = \frac{0,0081}{24} = 0,0003375 | o teto do erro
```

O exato é $0,955336$: erro de $0,000336$. O teto foi certeiro.

> [!sim] Pule o termo nulo
>
> No seno e no cosseno, o polinômio de grau 2 já é também o de grau 3. Usar o grau 4 no erro é permitido, e dá um teto bem melhor.

## Quantos termos?

**Calcule $e$ com erro menor que 0,000001.**

```conta
Achar o grau
f^{(n+1)}(c) = e^c < e^1 < 3 | todas as derivadas são $e^x$, e $c$ está entre 0 e 1: use $M = 3$
\frac{3}{(n + 1)!} \cdot 1^{n+1} < 0,000001 | o teto precisa ficar abaixo do erro pedido
(n + 1)! > \frac{3}{0,000001} = 3.000.000 | passe o fatorial para um lado
9! = 362.880 \qquad 10! = 3.628.800 | teste: o primeiro que passa é o 10
n + 1 = 10 \Rightarrow n = 9 | vá até o termo $\frac{1}{9!}$: **dez termos**, contando o de ordem zero
```

## Em séries alternadas, mais fácil

Se os sinais trocam e os termos diminuem, o erro é menor que o [primeiro termo de fora](/conceitos/teste-de-leibniz). Para $\operatorname{sen}(0,5) \approx 0,5 - \frac{0,125}{6}$, o erro é menor que $\frac{0,5^5}{120} \approx 0,00026$. De fato: a aproximação dá $0,479167$, o exato é $0,479426$, e a diferença é $0,000259$.

## Dois jeitos de melhorar

| Jeito | Efeito no erro |
| --- | --- |
| aumentar o **grau** | mais um fatorial embaixo |
| chegar **perto** do centro | potência de um número menor |

Na metade da distância, o erro de grau $n$ cai $2^{n+1}$ vezes, porque $\left(\frac{d}{2}\right)^{n+1} = \frac{d^{n+1}}{2^{n+1}}$. Com grau 3, são $2^4 = 16$ vezes. Por isso, antes de somar mais termos, **aproxime-se**: para $\operatorname{sen} 100$, tire as voltas completas primeiro.

```conta
Calcular $\operatorname{sen} 100$ (radianos)
\frac{100}{2\pi} \approx 15,9 | quase 16 voltas
100 - 16 \cdot 2\pi = 100 - 100,531 = -0,531 | o mesmo ponto do círculo, pertinho do zero
-0,531 + \frac{0,531^3}{6} - \frac{0,531^5}{120} = -0,5064 | três termos do seno resolvem
```

> [!nao] Achar M no lugar errado
>
> $M$ é o maior valor da derivada em **todo** o caminho de $a$ até $x$, e não só no centro. Para $e^x$ até 2, use $e^2$, e não $e^0$.

> [!nao] Usar n em vez de n + 1
>
> O erro começa no termo que você **não** pôs. Grau 3, erro com a quarta derivada, $4!$ e potência 4.

## A série chega à função?

Uma série de Taylor vale a função quando $R_n(x) \to 0$. Para seno, cosseno e exponencial, o fatorial embaixo vence qualquer potência em cima, para **todo** $x$. É essa a prova de que as três séries valem na reta inteira.

Com $x = 10$ no seno, onde $M = 1$: o teto $\frac{10^{n+1}}{(n + 1)!}$ vale $2.756$ para $n + 1 = 10$. Um horror. Para $n + 1 = 20$, $41$. Para $n + 1 = 30$, $0,004$. Com termos bastantes, o erro some até longe do centro.

## Indo mais fundo: o valor médio, de novo

Faça $n = 0$ no teorema de Taylor:

$$
f(x) = f(a) + f'(c)(x - a)
$$

É o [teorema do valor médio](/conceitos/teorema-do-valor-medio), sem tirar nem pôr. O teorema de Taylor é ele com mais derivadas: o mesmo $c$ misterioso, a mesma ideia de Rolle por trás da prova.

E as calculadoras? Muitas não usam Taylor puro. O polinômio de Taylor é perfeito no centro e péssimo na borda. Para um botão de seno, é melhor um polinômio que erre **igualmente pouco** em todo o intervalo. Esses se chamam **minimax**, e Chebyshev estudou seus parentes ao projetar peças de máquinas a vapor. Com o mesmo grau, o maior erro pode ser dezenas de vezes menor. Taylor ensina a ideia. A engenharia ajusta os coeficientes.

## Treine

**1.** Teto do erro de $e^{0,1} \approx 1 + 0,1 + 0,005$.

> [!resposta] Ver a resposta
>
> Grau 2, erro com a terceira derivada: $e^c \le e^{0,1} < 1,2$. Use $M = 1,2$.
>
> $$
> \frac{1,2 \cdot 0,1^3}{3!} = \frac{1,2 \cdot 0,001}{6} = 0,0002
> $$
>
> O erro de verdade é $1,105171 - 1,105 = 0,000171$: cabe.

**2.** Quantos termos de $\cos 1 = 1 - \frac{1}{2!} + \frac{1}{4!} - \ldots$ dão erro menor que 0,001?

> [!resposta] Ver a resposta
>
> É alternada: o erro é menor que o primeiro termo de fora.
>
> $\frac{1}{6!} = \frac{1}{720} \approx 0,0014$ é grande demais para ficar de fora.
>
> $\frac{1}{8!} = \frac{1}{40.320} \approx 0,00002$ já serve.
>
> Some até $\frac{1}{6!}$: $1$, $\frac{1}{2!}$, $\frac{1}{4!}$ e $\frac{1}{6!}$, ou seja, **4 termos**.

**3.** Por que a reta tangente erra menos em curvas pouco tortas?

> [!resposta] Ver a resposta
>
> O erro do grau 1 é:
>
> $$
> \frac{f''(c)}{2}(x - a)^2
> $$
>
> $f''$ mede o quanto a curva entorta. Pouco torta, $f''$ pequena, erro pequeno. Em uma reta, $f'' = 0$, e o erro é zero.
