> [!definicao]
>
> Se $f$ é contínua em $[a, b]$, derivável em $(a, b)$ e tem a **mesma altura** nas duas pontas, então existe **pelo menos um** $c$ no meio com $f'(c) = 0$.

> [!analogia] A bola para cima
>
> Você joga uma bola para cima e a pega na **mesma altura** de onde saiu. Em algum instante, a velocidade dela foi **zero**: no ponto mais alto. Não há como subir e descer sem parar por um momento. Pode ter sido um salto simples ou um voo cheio de voltas. Pelo menos uma vez, ela parou.

```figura
titulo: Mesma altura nas pontas: há um lugar plano
plano: -0.5 6 -0.5 5
altura: 270
tracejado lilas: 1 1.5 5 1.5
passo: A curva sai da altura 1,5 e volta a ela.
curva verde: 1.5+2.4*sen(pi*(x-1)/4) 1 5
ponto lilas: 1 1.5 | a @ 0.7 1.1
ponto lilas: 5 1.5 | b @ 5.3 1.1
passo: No meio do caminho, a tangente fica deitada.
curva verde: 1.5+2.4*sen(pi*(x-1)/4) 1 5
ponto lilas: 1 1.5 | a @ 0.7 1.1
ponto lilas: 5 1.5 | b @ 5.3 1.1
segmento ambar: 2 3.9 4 3.9
ponto ambar: 3 3.9 | c @ 3 4.5
passo: Pode haver mais de um. O teorema garante ao menos um.
curva verde: 1.5+1.6*sen(pi*(x-1)/2) 1 5
ponto lilas: 1 1.5 | a @ 0.7 1.1
ponto lilas: 5 1.5 | b @ 5.3 1.1
ponto ambar: 2 3.1
ponto ambar: 4 -0.1
```

## As três condições

| Condição | Se faltar |
| --- | --- |
| contínua em $[a, b]$ | a curva pode pular para fechar a altura |
| derivável em $(a, b)$ | pode haver um bico no lugar do topo liso |
| $f(a) = f(b)$ | ela pode simplesmente subir sem parar |

O exemplo do bico: $\lvert x \rvert$ em $[-1, 1]$. Mesma altura nas pontas, contínua, e a derivada é $-1$ ou $1$. **Nunca** zero. Faltou ser derivável em 0.

## Usar

**Confira o teorema em $f(x) = x^2 - 4x + 1$, no intervalo $[0, 4]$.**

```conta
Conferir e achar o $c$
\text{polinômio} | condições 1 e 2: contínuo e derivável em todo lugar
f(0) = 0 - 0 + 1 = 1 | a altura na ponta esquerda
f(4) = 16 - 16 + 1 = 1 | condição 3: a mesma altura na direita
f'(x) = 2x - 4 | o teorema promete um zero aqui
2c - 4 = 0 \Rightarrow c = 2 | está entre 0 e 4: promessa cumprida
```

## O uso de verdade: contar raízes

Entre duas raízes de $f$, a altura é a mesma, zero. Logo, entre elas há uma raiz de $f'$. Virando do avesso:

$$
f' \text{ tem } n \text{ raízes} \quad\Rightarrow\quad f \text{ tem no máximo } n + 1
$$

**Mostre que $x^3 + 5x - 2 = 0$ tem exatamente uma solução real.**

1. **Existe:** $f(0) = 0 + 0 - 2 = -2$ e $f(1) = 1 + 5 - 2 = 4$. Trocou de sinal, então há uma, pelo [valor intermediário](/conceitos/teorema-do-valor-intermediario).
2. **É única:** se houvesse duas, a derivada $3x^2 + 5$ teria uma raiz entre elas. Mas $x^2 \ge 0$, então $3x^2 + 5 \ge 5$: ela é sempre **positiva**. Contradição.

Um teorema garante a existência, e o outro, que não há mais.

Veja a contagem em um caso com três raízes:

```conta
As raízes de $f$ prendem as de $f'$
f(x) = x^3 - 4x = x(x - 2)(x + 2) | raízes de $f$: $-2$, 0 e 2
f'(x) = 3x^2 - 4 = 0 | procure os lugares planos
x^2 = \frac{4}{3} \Rightarrow x \approx -1,15 \text{ e } 1,15 | uma entre $-2$ e 0, outra entre 0 e 2
3 \le 2 + 1 | $f'$ tem 2 raízes: $f$ não poderia ter 4
```

> [!nao] O teorema não diz onde está o c
>
> Nem quantos há. Para achar, resolva $f'(x) = 0$.

> [!nao] Derivada zero no meio não prova alturas iguais
>
> $x^3$ tem $f'(0) = 0$ em $[-1, 2]$, e as pontas são $-1$ e $8$. O teorema só anda em um sentido.

## Indo mais fundo: a prova é uma soma de teoremas

1. $f$ é contínua em um intervalo fechado. Por [Weierstrass](/conceitos/teorema-de-weierstrass), tem máximo e mínimo.
2. Se **os dois** estão nas pontas, têm a mesma altura. Então a função é constante, e a derivada é zero em todo lugar.
3. Senão, **um** deles está no interior. Por [Fermat](/conceitos/teorema-de-fermat-e-pontos-criticos), ali a derivada é zero.

Fim. É assim que a matemática cresce: cada teorema é um tijolo do próximo. E este vai sustentar o [valor médio](/conceitos/teorema-do-valor-medio), que sustenta quase todo o resto.

Curiosidade: Michel Rolle, em 1691, provou o resultado só para polinômios. E ele era um **crítico** do Cálculo, que considerava uma coleção de erros engenhosos. Seu nome ficou preso para sempre à matéria que ele combatia.

## Treine

**1.** Rolle se aplica a $f(x) = \cos x$ em $[0, 2\pi]$? Ache os $c$.

> [!resposta] Ver a resposta
>
> Cosseno é contínuo e derivável, e $\cos 0 = \cos 2\pi = 1$. **Aplica-se.**
>
> $f'(c) = -\operatorname{sen} c = 0$ em $0$, $\pi$ e $2\pi$. No interior, só **$c = \pi$**.

**2.** E a $f(x) = \frac{1}{x^2}$ em $[-1, 1]$?

> [!resposta] Ver a resposta
>
> Não. As alturas são iguais, $f(-1) = f(1) = 1$, mas ela explode em 0: não é contínua.
>
> E, de fato, $f'(x) = -\frac{2}{x^3}$ nunca é zero.

**3.** A derivada de um polinômio tem 2 raízes reais. Quantas raízes reais ele pode ter, no máximo?

> [!resposta] Ver a resposta
>
> Entre duas raízes vizinhas do polinômio há uma da derivada. Com 4 raízes, haveria 3 espaços e pelo menos 3 raízes de $f'$. Só há 2.
>
> No máximo $2 + 1$ = **3**.
