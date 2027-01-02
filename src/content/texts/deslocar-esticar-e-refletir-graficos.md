> [!definicao]
>
> **Transformar** um gráfico é movê-lo, esticá-lo ou virá-lo mexendo na fórmula. Quem conhece a curva básica desenha todas as parentes sem calcular ponto por ponto.

> [!analogia] Editar uma foto
>
> No celular, você arrasta a foto, estica pelas pontas e aperta o botão de espelhar. A foto continua sendo a mesma. Com gráficos é igual, só que os botões são números na fórmula: um arrasta, outro estica, e um sinal de menos espelha.

```figura
titulo: Mexa nos botões de y = a · (x − h)² + k
plano: -6 6 -6 8
altura: 280
controle: a -2 2 1 0.5
controle: h -4 4 0 1
controle: k -4 4 0 1
leitura: y = {a}(x − {h})² + {k}
curva neutro: x^2
curva verde: a*(x-h)^2+k
ponto ambar: h k
```

A curva cinza é a original, $x^2$. Mexa em **um botão por vez** e observe para onde o ponto vai.

## Fora mexe na vertical

O que se faz **depois** de calcular $f(x)$ mexe na **altura**, e faz exatamente o que parece:

| Fórmula | O que acontece |
| --- | --- |
| $f(x) + 3$ | sobe 3 |
| $f(x) - 3$ | desce 3 |
| $2 \cdot f(x)$ | estica: todas as alturas dobram |
| $\frac{1}{2} \cdot f(x)$ | achata: todas caem pela metade |
| $-f(x)$ | vira de cabeça para baixo |

## Dentro mexe na horizontal, e ao contrário

O que se faz **antes**, junto do $x$, mexe para os lados, e parece trocado:

| Fórmula | O que acontece |
| --- | --- |
| $f(x - 3)$ | anda 3 para a **direita** |
| $f(x + 3)$ | anda 3 para a **esquerda** |
| $f(2x)$ | **espreme**: tudo acontece na metade do caminho |
| $f\left(\frac{x}{2}\right)$ | **estica** ao dobro |
| $f(-x)$ | espelha da esquerda para a direita |

```figura
titulo: Por que x − 3 vai para a direita
plano: -3 6 -1 6
altura: 240
passo: A curva x² tem o fundo no lugar em que o x vale zero.
curva neutro: x^2
ponto ambar: 0 0 | x = 0 @ 0.9 -0.5
passo: Em (x − 3)², o parêntese só zera quando x é 3. O fundo foi para lá.
curva neutro: x^2
curva verde: (x-3)^2
ponto ambar: 3 0 | x − 3 = 0 @ 3.2 -0.5
seta ambar: 0.3 0.6 2.7 0.6
```

> [!sim] Pergunte onde o parêntese zera
>
> Em $f(x + 5)$, o parêntese zera em $x = -5$. Então o ponto que estava no zero foi para o $-5$, à **esquerda**. Não é preciso decorar.

```conta
Com números: $f(x) = x^2$ e $y = (x - 3)^2$
f(0) = 0 \quad f(1) = 1 \quad f(2) = 4 | as alturas da original em 0, 1 e 2
x = 3: \; (3 - 3)^2 = 0 | a altura 0 agora acontece no 3
x = 4: \; (4 - 3)^2 = 1 | a altura 1, no 4
x = 5: \; (5 - 3)^2 = 4 | a altura 4, no 5: cada uma chegou 3 passos **depois**
```

Outro jeito de sentir: $f(x + 1)$ é um relógio **adiantado** uma hora. Ele mostra agora o que o normal só mostraria depois. No gráfico, tudo acontece mais cedo, mais para a esquerda.

## Vários ao mesmo tempo

$$
y = \verde{a} \cdot f\big(\lilas{b}(x - \ambar{h})\big) + \erro{k}
$$

- **$\verde{a}$:** estica na vertical; negativo, vira.
- **$\lilas{b}$:** espreme na horizontal; negativo, espelha.
- **$\ambar{h}$:** desloca para o lado.
- **$\erro{k}$:** sobe ou desce.

**Exemplo:** desenhar $y = -2(x - 1)^2 + 4$ a partir de $x^2$.

1. Ande 1 para a direita.
2. Estique ao dobro.
3. Vire de cabeça para baixo.
4. Suba 4.

```conta
Siga o ponto $(2, 4)$ de $x^2$
(2, 4) \to (3, 4) | ande 1 para a direita
(3, 4) \to (3, 8) | dobre a altura
(3, 8) \to (3, -8) | vire
(3, -8) \to (3, -4) | suba 4
-2(3 - 1)^2 + 4 = -8 + 4 = -4 | prova: ponha $x = 3$ na fórmula
```

O ponto mais baixo, $(0, 0)$, virou o mais **alto**, em $(1, 4)$.

> [!atencao] A ordem importa
>
> Virar e depois subir 4 não é o mesmo que subir 4 e depois virar. No segundo caso, o 4 também vira, e a curva termina em $-4$. Com a fórmula acima, faça primeiro as multiplicações e deixe a subida para o fim.

> [!nao] O deslocamento escondido
>
> Em $f(2x - 6)$, a curva **não** anda 6. Coloque o 2 em evidência: $f(2(x - 3))$. Ela anda **3** para a direita e é espremida pela metade.

## O módulo também transforma

$\lvert f(x) \rvert$ pega o que estava abaixo do chão e **rebate para cima**. $f(\lvert x \rvert)$ apaga o lado esquerdo e põe no lugar um **espelho** do direito.

```figura
titulo: Duas maneiras de usar o módulo em x² − 2x − 1
plano: -4 4 -3 6
altura: 250
passo: A curva original.
curva verde: x^2-2*x-1
passo: Módulo por fora: a parte negativa é rebatida para cima.
curva neutro: x^2-2*x-1
curva ambar: abs(x^2-2*x-1)
passo: Módulo só no x: o lado direito é copiado no esquerdo.
curva neutro: x^2-2*x-1
curva lilas: x^2-2*abs(x)-1
```

## Indo mais fundo: por que o dentro é ao contrário

Tome um ponto $(p, q)$ do gráfico de $f$, então $f(p) = q$. Em $y = f(b(x - h))$, para qual $x$ a saída é o mesmo $q$? Quando o que entra na $f$ é $p$:

```conta
Achar o novo $x$
b(x - h) = p | o que entra na $f$ tem de ser $p$
x - h = \frac{p}{b} | divida por $b$
x = \frac{p}{b} + h | some $h$
y = a \cdot f(p) + k = aq + k | a altura sai direto: multiplique e some
```

Para achar o novo $x$, foi preciso **desfazer** o que está dentro: dividir por $b$ e somar $h$. Por isso o efeito é o inverso do escrito. Já a altura não precisa ser desfeita, $y = aq + k$. O ponto vai de

$$
(p, q) \quad\to\quad \left(\frac{p}{b} + h,\; aq + k\right)
$$

Essa linha resume o artigo inteiro. Em $y = 3f(2(x - 1)) + 5$, o ponto $(4, 2)$ vai para $\left(\frac{4}{2} + 1,\; 3 \cdot 2 + 5\right) = (3, 11)$.

## Treine

**1.** Descreva como sair de $\sqrt{x}$ e chegar em $\sqrt{x + 4} - 1$.

> [!resposta] Ver a resposta
>
> Dentro, $x + 4$ zera em $-4$: ande 4 para a **esquerda**.
>
> Fora, $-1$: desça 1.
>
> A curva começava em $(0, 0)$ e passa a começar em **$(-4, -1)$**. Prova: $\sqrt{-4 + 4} - 1 = -1$.

**2.** O ponto $(2, 5)$ está no gráfico de $f$. Que ponto está no de $y = 3f(x - 1) + 2$?

> [!resposta] Ver a resposta
>
> O de dentro tem de ser 2: $x - 1 = 2$, então $x = 3$.
>
> $y = 3 \cdot f(2) + 2 = 3 \cdot 5 + 2 = 17$.
>
> O ponto **$(3, 17)$**.

**3.** Escreva a função que é $x^2$ virada de cabeça para baixo, com o topo em $(-2, 3)$.

> [!resposta] Ver a resposta
>
> Virada: $a = -1$. Topo em $(h, k) = (-2, 3)$.
>
> $y = a(x - h)^2 + k = -1 \cdot (x - (-2))^2 + 3$.
>
> **$y = -(x + 2)^2 + 3$**. Prova: em $x = -2$, $y = 3$; em $x = -1$, $y = 2$, mais baixo.
