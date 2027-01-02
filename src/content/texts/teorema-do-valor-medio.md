> [!definicao]
>
> Se $f$ é contínua em $[a, b]$ e derivável em $(a, b)$, existe um $c$ no meio em que a taxa **instantânea** é igual à taxa **média**:

$$
\verde{f'(c)} = \lilas{\frac{f(b) - f(a)}{b - a}}
$$

> [!analogia] O radar de trecho
>
> Dois radares, a 100 km um do outro. O limite é 80 km/h. Você passa pelo primeiro às 14 h e pelo segundo às **15 h**. Nos dois, ia a 60. Mesmo assim, recebe a multa. Você fez 100 km em 1 hora: média de 100 km/h. O teorema garante que, em **algum instante**, o velocímetro marcou **exatamente** 100. Não se sabe onde. Mas marcou.

```figura
titulo: Uma tangente paralela à reta das pontas
plano: -0.5 6 -0.5 6
altura: 280
curva verde: 0.5+2*raiz(x) 0 5.8
passo: Ligue as pontas. A inclinação dessa reta é a taxa média.
segmento lilas: 0.25 1.5 4 4.5
ponto lilas: 0.25 1.5 | a @ 0.6 1.1
ponto lilas: 4 4.5 | b @ 4.3 4.05
passo: Deslize a reta até só encostar na curva. Ali está o c.
segmento lilas: 0.25 1.5 4 4.5
ponto lilas: 0.25 1.5 | a @ 0.6 1.1
ponto lilas: 4 4.5 | b @ 4.3 4.05
segmento ambar: 0.2 1.91 3.6 4.63
ponto ambar: 1.5625 3 | c @ 1.4 3.6
```

## Achar o c

**$f(x) = x^3$ em $[0, 3]$.**

```conta
Igualar as duas taxas
\frac{f(3) - f(0)}{3 - 0} = \frac{27 - 0}{3} = 9 | a taxa **média** do intervalo
f'(x) = 3x^2 | a taxa **instantânea**
3c^2 = 9 \Rightarrow c^2 = 3 | iguale as duas
c = \sqrt{3} \approx 1,73 | está entre 0 e 3
```

O $-\sqrt{3}$ também resolve a equação, mas está fora do intervalo.

## É o teorema de Rolle inclinado

Em [Rolle](/conceitos/teorema-de-rolle), as pontas têm a mesma altura, a taxa média é zero, e há um ponto plano. Incline a folha de papel: é o valor médio. A prova faz literalmente isso. Ela subtrai da curva a reta das pontas, e sobra uma função que vale 0 nos dois lados.

```conta
Do valor médio a Rolle
m = \frac{f(b) - f(a)}{b - a} | a inclinação da reta das pontas
g(x) = f(x) - f(a) - m(x - a) | a curva menos a reta
g(a) = f(a) - f(a) - 0 = 0 | na ponta esquerda, as duas se encontram
g(b) = f(b) - f(a) - m(b - a) = 0 | na direita também: $m(b - a)$ é $f(b) - f(a)$
g'(c) = 0 | Rolle: mesma altura nas pontas
f'(c) - m = 0 \Rightarrow f'(c) = m | $g'(x) = f'(x) - m$: é o teorema
```

No exemplo de $x^3$ em $[0, 3]$: $g(x) = x^3 - 9x$. Vale 0 em 0 e em 3, e $g'(x) = 3x^2 - 9$ zera em $\sqrt{3}$.

## As consequências, que são o que importa

O teorema raramente é usado para achar o $c$. Ele serve para provar fatos que “todo mundo sabe”:

**1. Derivada positiva quer dizer que sobe.** Pegue dois pontos quaisquer, $x_1 < x_2$. Então $f(x_2) - f(x_1) = f'(c)(x_2 - x_1)$, positivo vezes positivo. Logo, $f(x_2) > f(x_1)$.

**2. Derivada zero em todo o intervalo quer dizer constante.** Pela mesma conta, $f(x_2) - f(x_1) = 0 \cdot (x_2 - x_1) = 0$: as duas alturas são iguais.

**3. Mesma derivada quer dizer a mesma função, a menos de uma constante.** Se $f' = g'$, então $(f - g)' = 0$, e $f - g$ é constante. É daqui que vem o “$+\,C$” das [integrais](/conceitos/antiderivadas).

**4. Derivada limitada controla o quanto a função anda.** Se $\lvert f' \rvert \le M$, então:

$$
\lvert f(b) - f(a) \rvert \le M \cdot \lvert b - a \rvert
$$

Quem nunca passa de 80 km/h não anda mais que 160 km em 2 horas.

## Exemplo de controle

**Mostre que $\lvert \operatorname{sen} a - \operatorname{sen} b \rvert \le \lvert a - b \rvert$.**

```conta
O valor médio no seno
\frac{\sen a - \sen b}{a - b} = \cos c | o teorema, para algum $c$ entre $b$ e $a$
\left\lvert \frac{\sen a - \sen b}{a - b} \right\rvert = \lvert \cos c \rvert \le 1 | o cosseno nunca passa de 1
\lvert \sen a - \sen b \rvert \le \lvert a - b \rvert | multiplique por $\lvert a - b \rvert$
\lvert \sen 1 - \sen 0,5 \rvert \approx 0,362 \le 0,5 | um teste com $a = 1$ e $b = 0,5$
```

> [!nao] “Média das velocidades das pontas”
>
> O teorema não diz que $f'(c)$ é a média entre $f'(a)$ e $f'(b)$. É a inclinação da reta entre os **pontos** da curva.

> [!atencao] As condições de novo
>
> $\lvert x \rvert$ em $[-1, 2]$ tem taxa média $\frac{2 - 1}{3} = \frac{1}{3}$. A derivada só vale $-1$ ou $1$. Nenhum $c$ serve, porque há um bico no caminho.

## Indo mais fundo: por que constante precisa de prova

“Se a derivada é zero, a função não muda, é óbvio.” Será? A derivada olha para **um ponto**, com uma lente. “Ser constante” fala de pontos **distantes**. Passar do local para o global é um salto, e o valor médio é a ponte.

Existe até um contraexemplo que mostra o perigo. A **escada do diabo** é uma função contínua que sobe de 0 a 1, e tem derivada zero em **quase** todos os pontos. Ela sobe sem que ninguém a veja subir. O teorema não falha, porque há pontos em que ela não é derivável, e uma das condições não se cumpre. A palavra “todos” faz todo o trabalho.

## Treine

**1.** Ache o $c$ de $f(x) = x^2$ em $[1, 5]$.

> [!resposta] Ver a resposta
>
> Média: $\frac{25 - 1}{5 - 1} = \frac{24}{4} = 6$. Derivada: $2c$.
>
> $2c = 6$, então **$c = 3$**, o meio de 1 e 5. Em parábolas, é sempre o meio.

**2.** $f(0) = 2$ e $f'(x) \le 3$ sempre. Qual é o maior valor possível de $f(4)$?

> [!resposta] Ver a resposta
>
> $f(4) - f(0) = f'(c) \cdot 4 \le 3 \cdot 4 = 12$.
>
> Então $f(4) \le 2 + 12$ = **14**. A reta $2 + 3x$ chega lá.

**3.** Duas pessoas largam juntas e terminam empatadas. Houve um instante em que tinham a mesma velocidade?

> [!resposta] Ver a resposta
>
> **Sim.** Seja $d(t) = s_1(t) - s_2(t)$. No começo, $d = 0$. No fim, $d = 0$.
>
> Por Rolle, $d'(c) = 0$ em algum instante: $v_1(c) - v_2(c) = 0$, e as velocidades são iguais.
