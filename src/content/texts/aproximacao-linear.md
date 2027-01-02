> [!definicao]
>
> Bem perto de um ponto, a curva quase não se distingue da **reta tangente**. Então use a reta, que é fácil de calcular:

$$
f(x) \approx \underbrace{f(a)}_{\text{valor conhecido}} + \underbrace{f'(a)(x - a)}_{\text{correção}}
$$

> [!analogia] O atalho na calçada
>
> Para ir até a padaria da esquina, ninguém leva em conta que a Terra é redonda. O chão, ali, é **reto o bastante**. Para ir ao Japão, a curvatura importa. A aproximação linear é fingir que o mundo é plano, **perto de casa**.

```figura
titulo: Afaste-se do ponto e o erro aparece
plano: 0 10 0 4.2
altura: 270
controle: x 0.25 9.75 5 0.25
leitura: √{x} = {raiz(x)}   pela reta: {2+(x-4)/4}
curva verde: raiz(x)
curva lilas: 2+(x-4)/4
ponto neutro: 4 2
ponto verde: x raiz(x)
ponto lilas: x 2+(x-4)/4
```

## Usar: raiz de cabeça

**Quanto é $\sqrt{26}$?**

```conta
De 25 até 26, pela reta
f(x) = \sqrt{x} \qquad a = 25 | o vizinho em que a conta é fácil
f(25) = 5 | o valor conhecido
f'(x) = \frac{1}{2\sqrt{x}} \Rightarrow f'(25) = \frac{1}{10} = 0,1 | a inclinação ali
f'(a)(x - a) = 0,1 \cdot (26 - 25) = 0,1 | a correção
\sqrt{26} \approx 5 + 0,1 = 5,1 | valor mais correção
```

O valor real é $5,0990$. Erro de **um milésimo**.

## As que valem decorar

Perto de $x = 0$:

| Função | Aproximação |
| --- | --- |
| $\operatorname{sen} x$ | $x$ |
| $\cos x$ | $1$ |
| $e^x$ | $1 + x$ |
| $\ln(1 + x)$ | $x$ |
| $(1 + x)^n$ | $1 + nx$ |
| $\frac{1}{1 + x}$ | $1 - x$ |

Duas linhas da tabela, deduzidas:

```conta
Com $a = 0$: $f(x) \approx f(0) + f'(0) \cdot x$
f(x) = (1 + x)^n \Rightarrow f(0) = 1 | o valor conhecido
f'(x) = n(1 + x)^{n-1} \Rightarrow f'(0) = n | cadeia; $1^{n-1} = 1$
(1 + x)^n \approx 1 + nx | monte a reta
f(x) = \sen x: \; f(0) = 0, \; f'(0) = \cos 0 = 1 | agora o seno
\sen x \approx 0 + 1 \cdot x = x | por exemplo, $\operatorname{sen} 0,1 = 0,0998$
```

Com elas: $1,02^5 \approx 1 + 5 \cdot 0,02 = 1,10$. O exato é $1,104$. E $\frac{1}{1,03} \approx 0,97$. O exato é $0,9709$.

> [!atencao] Radianos
>
> $\operatorname{sen} x \approx x$ só vale com $x$ em radianos.

## A diferencial

É a mesma ideia com outra roupa. $dx$ é um passinho na entrada, e $dy$, o quanto a **reta** sobe:

$$
dy = f'(x)\, dx
$$

```figura
titulo: dy na reta, Δy na curva
plano: -0.4 5 -0.5 6.5
altura: 280
marcas: 0 0
curva verde: 0.6+0.32*x^2 0 4.3
segmento lilas: 1.2 0.6 4 4.44
ponto ambar: 2 1.88
passo: Ande dx para o lado.
segmento neutro: 2 1.88 3.6 1.88 | dx @ 2.8 1.4
passo: A reta tangente sobe dy.
segmento neutro: 2 1.88 3.6 1.88 | dx @ 2.8 1.4
segmento lilas: 3.6 1.88 3.6 3.928 | dy @ 4 2.9
passo: A curva sobe um pouco mais, Δy. A sobra é o erro.
segmento neutro: 2 1.88 3.6 1.88 | dx @ 2.8 1.4
segmento lilas: 3.6 1.88 3.6 3.928 | dy @ 4 2.9
segmento erro: 3.6 3.928 3.6 4.747 | erro @ 3 4.6
```

## Erros de medida

**O raio de uma esfera mede 10 cm, com erro de até 0,1 cm. Qual é o erro no volume?**

```conta
Do erro no raio ao erro no volume
V = \frac{4}{3}\pi r^3 \Rightarrow dV = 4\pi r^2\, dr | a derivada vezes o passinho
dV = 4\pi \cdot 100 \cdot 0,1 = 40\pi \approx 126\ \text{cm}^3 | $r = 10$ e $dr = 0,1$
\frac{dV}{V} = \frac{4\pi r^2\, dr}{\frac{4}{3}\pi r^3} = 3\frac{dr}{r} | compare com o volume: quase tudo cancela
= 3 \cdot \frac{0,1}{10} = 3\% | três vezes o erro relativo do raio
```

Em porcentagem, o erro no raio é 1%, e no volume, **3%**. O expoente multiplica o erro relativo.

## Quão boa é?

O erro é controlado pela [segunda derivada](/conceitos/derivadas-de-ordem-superior), que mede o quanto a curva **entorta**:

$$
\lvert \text{erro} \rvert \le \frac{M}{2}(x - a)^2
$$

$M$ é o maior valor de $\lvert f'' \rvert$ no caminho. No exemplo de $\sqrt{26}$:

```conta
O teto do erro
f''(x) = \left(\frac{1}{2}x^{-\frac{1}{2}}\right)' = -\frac{1}{4}x^{-\frac{3}{2}} | derive de novo
\lvert f''(25) \rvert = \frac{1}{4 \cdot 125} = 0,002 | entre 25 e 26, o maior valor está no 25
\frac{0,002}{2} \cdot 1^2 = 0,001 | a fórmula, com distância 1
5,1 - 5,09902 = 0,00098 | o erro real: dentro do teto
```

O quadrado é a boa notícia: na **metade** da distância, o erro é um **quarto**.

E o sinal de $f''$ diz o lado: em uma tigela, a reta passa **por baixo**, e a estimativa é menor que o real. Em um boné, como a raiz, é maior.

> [!nao] Usar longe do ponto
>
> $\sqrt{100}$ a partir de $a = 25$ daria $5 + 0,1 \cdot 75 = 12,5$. O certo é 10. Mude de vizinho.

## Indo mais fundo: o relógio de pêndulo

A força que puxa um pêndulo de volta depende de $\operatorname{sen}\theta$, e a equação com o seno **não** tem solução com funções comuns. Trocando $\operatorname{sen}\theta$ por $\theta$, ela vira a da mola, e a solução é uma onda simples. Daí sai a fórmula famosa do período:

$$
T \approx 2\pi\sqrt{\frac{\ell}{g}}
$$

O ângulo não aparece: por isso o pêndulo serve de **relógio**. Mas é uma aproximação. Com balanço de 10°, o erro é de $0,2\%$, quase 3 minutos por dia. Os relojoeiros sabiam disso e faziam os pêndulos longos, com balanço curto. A física está cheia dessas trocas. “Para ângulos pequenos” é o jeito educado de dizer “usei a reta tangente”.

## Treine

**1.** Estime $\sqrt{98}$.

> [!resposta] Ver a resposta
>
> $a = 100$: $\sqrt{100} = 10$ e $f'(100) = \frac{1}{2 \cdot 10} = 0,05$.
>
> $10 + 0,05 \cdot (98 - 100) = 10 - 0,1$ = **9,9**. O exato é $9,8995$.

**2.** Estime $e^{0,05}$.

> [!resposta] Ver a resposta
>
> $a = 0$: $e^0 = 1$ e a derivada também é 1.
>
> $1 + 1 \cdot 0,05$ = **1,05**. O exato é $1,0513$.

**3.** A estimativa de $\ln(1,1)$ pela reta dá mais ou menos que o real?

> [!resposta] Ver a resposta
>
> Pela reta: $\ln(1 + x) \approx x$, e dá $0,1$. O exato é $0,0953$: a estimativa dá **mais**.
>
> O motivo: $(\ln x)'' = -\frac{1}{x^2}$ é negativa. É um boné, e a tangente passa por cima.
